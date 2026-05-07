from __future__ import annotations

import os
from datetime import datetime
from pathlib import Path

from flask import Flask, jsonify, render_template, request, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename

from scanner.recovery_engine import recover_file
from scanner.scanner import ALLOWED_EXTENSIONS, get_recycle_bin_candidates, iter_allowed_files

BASE_DIR = Path(__file__).resolve().parent
UPLOAD_DIR = BASE_DIR / "uploads"
RECOVERED_DIR = BASE_DIR / "recovered_files"
TEMPLATES_DIR = BASE_DIR / "templates"
STATIC_DIR = BASE_DIR / "static"

UPLOAD_DIR.mkdir(exist_ok=True)
RECOVERED_DIR.mkdir(exist_ok=True)

app = Flask(__name__, template_folder=str(TEMPLATES_DIR), static_folder=str(STATIC_DIR))
CORS(app)

app.config["MAX_CONTENT_LENGTH"] = 25 * 1024 * 1024

status_store: dict = {
    "scan_running": False,
    "scan_progress": 0,
    "recovery_progress": 0,
    "ai_status": "IDLE",
    "logs": [],
    "scanned": [],
    "recoverable": [],
    "recovered": [],
    "last_error": None,
}


def log(message: str) -> None:
    timestamp = datetime.now().strftime("%H:%M:%S")
    status_store["logs"].append(f"[{timestamp}] {message}")
    status_store["logs"] = status_store["logs"][-120:]


def allowed_file(filename: str) -> bool:
    suffix = Path(filename).suffix.lower()
    return suffix in ALLOWED_EXTENSIONS


def normalize_input_path(raw_path: str | None) -> Path | None:
    if not raw_path:
        return None
    path = Path(os.path.expandvars(raw_path)).expanduser()
    if not path.exists():
        return None
    return path


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/health")
def health():
    return jsonify({"ok": True, "status": "online"})


@app.route("/upload", methods=["POST"])
def upload():
    file = request.files.get("file")
    if not file:
        return jsonify({"error": "No file provided"}), 400

    safe_name = secure_filename(file.filename or "")
    if not safe_name:
        return jsonify({"error": "Invalid filename"}), 400
    if not allowed_file(safe_name):
        return jsonify({"error": "File type not supported"}), 400

    save_path = UPLOAD_DIR / safe_name
    file.save(save_path)
    log(f"Uploaded file accepted: {safe_name}")
    return jsonify({"message": "Upload successful", "filename": safe_name, "path": str(save_path)})


@app.route("/scan", methods=["POST"])
def scan():
    payload = request.get_json(silent=True) or {}
    filename = payload.get("filename")
    scan_path_input = payload.get("scan_path")

    status_store["scan_running"] = True
    status_store["scan_progress"] = 0
    status_store["recovery_progress"] = 0
    status_store["ai_status"] = "SCANNING"
    status_store["last_error"] = None
    status_store["scanned"] = []
    status_store["recoverable"] = []
    status_store["recovered"] = []

    try:
        paths_to_scan: list[Path] = []
        if filename:
            file_path = UPLOAD_DIR / secure_filename(filename)
            if file_path.exists():
                paths_to_scan.append(file_path)

        user_scan_path = normalize_input_path(scan_path_input)
        if user_scan_path:
            paths_to_scan.append(user_scan_path)

        recycle_locations = get_recycle_bin_candidates()
        paths_to_scan.extend(recycle_locations)

        if not paths_to_scan:
            return jsonify({"error": "No valid input file or scan path found"}), 400

        status_store["scan_progress"] = 20
        log("Scan initialized")
        log(f"Targets: {len(paths_to_scan)} location(s)")

        discovered_files = iter_allowed_files(paths_to_scan)
        status_store["scan_progress"] = 60
        log(f"Found {len(discovered_files)} supported file(s)")

        recoverable = []
        for item in discovered_files:
            confidence = 70 + (hash(str(item)) % 30)
            recoverable.append(
                {
                    "name": item.name,
                    "path": str(item),
                    "type": item.suffix.lower().replace(".", "").upper(),
                    "confidence": confidence,
                    "size": item.stat().st_size if item.exists() else 0,
                    "ai_status": "READY",
                }
            )

        status_store["scanned"] = [str(path) for path in discovered_files]
        status_store["recoverable"] = recoverable
        status_store["scan_progress"] = 100
        status_store["scan_running"] = False
        status_store["ai_status"] = "SCAN_COMPLETE"
        log("Scan completed")

        return jsonify(
            {
                "message": "Scan completed",
                "scan_progress": status_store["scan_progress"],
                "recoverable_count": len(recoverable),
                "recoverable_files": recoverable,
            }
        )
    except Exception as exc:
        status_store["scan_running"] = False
        status_store["ai_status"] = "ERROR"
        status_store["last_error"] = str(exc)
        log(f"Scan failed: {exc}")
        return jsonify({"error": "Scan failed", "details": str(exc)}), 500


@app.route("/recover", methods=["POST"])
def recover():
    payload = request.get_json(silent=True) or {}
    requested_paths = payload.get("paths")

    try:
        candidates = status_store["recoverable"]
        if requested_paths:
            requested_set = set(requested_paths)
            candidates = [entry for entry in candidates if entry["path"] in requested_set]

        if not candidates:
            return jsonify({"error": "No recoverable files available"}), 400

        status_store["ai_status"] = "RECOVERING"
        status_store["recovery_progress"] = 0
        recovered_items = []
        total = len(candidates)

        for idx, entry in enumerate(candidates, start=1):
            src = Path(entry["path"])
            if not src.exists():
                continue
            recovered_path, confidence = recover_file(src, RECOVERED_DIR)
            recovered_items.append(
                {
                    "name": recovered_path.name,
                    "source_name": src.name,
                    "path": str(recovered_path),
                    "confidence": confidence,
                    "size": recovered_path.stat().st_size,
                    "ai_status": "RECOVERED",
                }
            )
            status_store["recovery_progress"] = int((idx / total) * 100)
            log(f"Recovered: {src.name} -> {recovered_path.name}")

        status_store["recovered"] = recovered_items
        status_store["ai_status"] = "RECOVERY_COMPLETE"
        log("Recovery simulation completed")

        return jsonify(
            {
                "message": "Recovery completed",
                "recovered_count": len(recovered_items),
                "recovery_progress": status_store["recovery_progress"],
                "recovered_files": recovered_items,
            }
        )
    except Exception as exc:
        status_store["ai_status"] = "ERROR"
        status_store["last_error"] = str(exc)
        log(f"Recovery failed: {exc}")
        return jsonify({"error": "Recovery failed", "details": str(exc)}), 500


@app.route("/status", methods=["GET"])
def status():
    return jsonify(
        {
            "scan_running": status_store["scan_running"],
            "scan_progress": status_store["scan_progress"],
            "recovery_progress": status_store["recovery_progress"],
            "ai_status": status_store["ai_status"],
            "logs": status_store["logs"],
            "recoverable_count": len(status_store["recoverable"]),
            "recovered_count": len(status_store["recovered"]),
            "last_error": status_store["last_error"],
        }
    )


@app.route("/files", methods=["GET"])
def files():
    return jsonify(
        {
            "recoverable_files": status_store["recoverable"],
            "recovered_files": status_store["recovered"],
        }
    )


@app.route("/download/<path:filename>", methods=["GET"])
def download(filename: str):
    return send_from_directory(RECOVERED_DIR, filename, as_attachment=True)


if __name__ == "__main__":
    app.run(debug=True)
