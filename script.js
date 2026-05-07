// ============================================================
//  LOST DATA RETRIEVAL SYSTEM — script.js  (Enhanced)
// ============================================================

/* ── Loader ─────────────────────────────────────────────────── */
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('loader');
    if (loader) loader.classList.add('hidden');
  }, 1800);
});

/* ── Background Particle Canvas ─────────────────────────────── */
(function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];
  const COUNT = 90;
  const COLORS = ['#00d4ff', '#00ffea', '#7b2fff', '#00ff88'];

  function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
  function mkP() {
    return { x: Math.random()*W, y: Math.random()*H, r: Math.random()*1.8+0.4,
             vx: (Math.random()-0.5)*0.4, vy: (Math.random()-0.5)*0.4,
             color: COLORS[Math.floor(Math.random()*COLORS.length)], alpha: Math.random()*0.6+0.2 };
  }
  function draw() {
    ctx.clearRect(0,0,W,H);
    for (let i=0; i<particles.length; i++) {
      for (let j=i+1; j<particles.length; j++) {
        const dx=particles[i].x-particles[j].x, dy=particles[i].y-particles[j].y;
        const d=Math.sqrt(dx*dx+dy*dy);
        if (d<130) { ctx.save(); ctx.globalAlpha=(1-d/130)*0.18; ctx.strokeStyle=particles[i].color; ctx.lineWidth=0.6; ctx.beginPath(); ctx.moveTo(particles[i].x,particles[i].y); ctx.lineTo(particles[j].x,particles[j].y); ctx.stroke(); ctx.restore(); }
      }
    }
    particles.forEach(p => {
      ctx.save(); ctx.globalAlpha=p.alpha; ctx.fillStyle=p.color; ctx.shadowColor=p.color; ctx.shadowBlur=8; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill(); ctx.restore();
      p.x+=p.vx; p.y+=p.vy;
      if (p.x<0||p.x>W) p.vx*=-1;
      if (p.y<0||p.y>H) p.vy*=-1;
    });
    requestAnimationFrame(draw);
  }
  window.addEventListener('resize', resize);
  resize(); particles = Array.from({length:COUNT}, mkP); draw();
})();

/* ── Navbar ─────────────────────────────────────────────────── */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');
hamburger && hamburger.addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks && navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));

/* ── Typing Animation ───────────────────────────────────────── */
const typingPhrases = [
  'Powered by Machine Learning...',
  'Recover Deleted & Corrupted Files...',
  'AI-Driven Intelligent Scanning...',
  'Multi-Format File Reconstruction...',
  'Cybersecurity meets Data Recovery...'
];
let tpIdx=0, tpChar=0, tpDel=false;
const typingEl = document.getElementById('typingText');
function typeWriter() {
  if (!typingEl) return;
  const cur = typingPhrases[tpIdx];
  if (!tpDel) { typingEl.textContent = cur.slice(0,tpChar+1); tpChar++; if(tpChar===cur.length){tpDel=true; setTimeout(typeWriter,1800); return;} }
  else { typingEl.textContent = cur.slice(0,tpChar-1); tpChar--; if(tpChar===0){tpDel=false; tpIdx=(tpIdx+1)%typingPhrases.length;} }
  setTimeout(typeWriter, tpDel?45:75);
}
setTimeout(typeWriter, 2000);

/* ── Animated Counters ──────────────────────────────────────── */
function animateCounter(el) {
  const target = parseFloat(el.dataset.target);
  const isFloat = String(target).includes('.');
  const start = performance.now();
  (function step(now) {
    const p = Math.min((now-start)/2000,1), e = 1-Math.pow(1-p,3), v = e*target;
    el.textContent = isFloat ? v.toFixed(1) : Math.floor(v).toLocaleString();
    if (p<1) requestAnimationFrame(step);
    else el.textContent = isFloat ? target.toFixed(1) : target.toLocaleString();
  })(start);
}

/* ── Recovery Progress Bars, Compare Bars ───────────────────── */
function animateRecBars() {
  document.querySelectorAll('.rec-fill').forEach(b => { b.style.width = b.dataset.width || '0%'; });
}
function animateCompareBars() {
  document.querySelectorAll('.compare-fill').forEach(b => {
    b.style.width='0'; setTimeout(()=>{ b.style.transition='width 1.4s ease'; b.style.width=b.dataset.width; },100);
  });
}

/* ── Scroll Reveal ──────────────────────────────────────────── */
const revealEls    = document.querySelectorAll('.reveal');
const counterEls   = document.querySelectorAll('.count-num');
let countersOn=false, recOn=false, compareOn=false;
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('visible');
    if (!countersOn && e.target.closest('#dashboard')) { countersOn=true; counterEls.forEach(animateCounter); }
    if (!recOn     && e.target.closest('#proposed'))   { recOn=true;     setTimeout(animateRecBars,300);   }
    if (!compareOn && e.target.closest('#existing'))   { compareOn=true; setTimeout(animateCompareBars,300); }
    observer.unobserve(e.target);
  });
}, {threshold:0.12});
revealEls.forEach(el => observer.observe(el));

/* ── Donut SVG Animation ─────────────────────────────────────── */
window.addEventListener('load', () => {
  document.querySelectorAll('.donut-ring').forEach(circle => {
    const pct = parseFloat(circle.dataset.pct) || 75;
    const circ = 2*Math.PI*40;
    circle.style.strokeDasharray = `${(pct/100)*circ} ${circ}`;
  });
});

/* ── Smooth Scroll ───────────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault();
    const t = document.querySelector(a.getAttribute('href'));
    if (t) t.scrollIntoView({behavior:'smooth', block:'start'});
  });
});

/* ── Navbar highlight on scroll ──────────────────────────────── */
const sections = document.querySelectorAll('section[id]');
const navItems  = document.querySelectorAll('.nav-links a');
window.addEventListener('scroll', () => {
  let cur = '';
  sections.forEach(s => { if (window.scrollY >= s.offsetTop-120) cur = s.id; });
  navItems.forEach(a => { a.style.color = a.getAttribute('href')===`#${cur}` ? 'var(--neon-blue)' : ''; });
});

/* ═══════════════════════════════════════════════════════════════
   ENHANCED UPLOAD SIMULATION
════════════════════════════════════════════════════════════════ */

// DOM refs
const uploadZone      = document.getElementById('uploadZone');
const realFileInput   = document.getElementById('realFileInput');
const uploadZoneInner = document.getElementById('uploadZoneInner');
const fileInfoCard    = document.getElementById('fileInfoCard');
const fileInfoIcon    = document.getElementById('fileInfoIcon');
const fileInfoName    = document.getElementById('fileInfoName');
const fileInfoMeta    = document.getElementById('fileInfoMeta');
const fileInfoBadge   = document.getElementById('fileInfoBadge');
const newScanBtn      = document.getElementById('newScanBtn');
const scanHint        = document.getElementById('scanHint');
const scanEnginePanel = document.getElementById('scanEnginePanel');
const masterBarFill   = document.getElementById('masterBarFill');
const masterBarGlow   = document.getElementById('masterBarGlow');
const phaseLabelText  = document.getElementById('phaseLabelText');
const phasePctBadge   = document.getElementById('phasePctBadge');
const hexLogBody      = document.getElementById('hexLogBody');
const hexBadge        = document.getElementById('hexBadge');
const resultsPanel    = document.getElementById('resultsPanel');

// file type → emoji map
const fileIcons = {
  pdf:'📄', docx:'📝', doc:'📝', txt:'📋', xlsx:'📊', xls:'📊',
  jpg:'🖼️', jpeg:'🖼️', png:'🖼️', mp4:'🎥', zip:'🗜️', default:'💾'
};
function getExt(name) { return name.split('.').pop().toLowerCase(); }
function getIcon(name) { return fileIcons[getExt(name)] || fileIcons.default; }
function fmtSize(bytes) {
  if (bytes < 1024) return bytes+'  B';
  if (bytes < 1024*1024) return (bytes/1024).toFixed(1)+' KB';
  return (bytes/(1024*1024)).toFixed(2)+' MB';
}
function rand(min, max) { return Math.random()*(max-min)+min; }
function randInt(min, max) { return Math.floor(rand(min, max+1)); }

let currentFile = null;

// ── File picked handler
function handleFile(file) {
  if (!file) return;
  currentFile = file;
  const ext  = getExt(file.name);
  const icon = getIcon(file.name);

  // Update upload zone
  uploadZone.classList.add('has-file');
  uploadZoneInner.innerHTML = `
    <div class="upload-icon-ring" style="border-color:var(--neon-green);box-shadow:0 0 20px rgba(0,255,136,0.4);">
      <span class="upload-icon-emoji">${icon}</span>
    </div>
    <p class="upload-title" style="color:var(--neon-green);">File Loaded ✔</p>
    <p class="upload-sub" style="color:var(--text-muted);font-size:0.75rem;max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${file.name}</p>
    <p class="upload-formats">${ext.toUpperCase()} · ${fmtSize(file.size)}</p>`;

  // File info card
  fileInfoCard.classList.add('visible');
  fileInfoIcon.textContent = icon;
  fileInfoName.textContent = file.name;
  fileInfoMeta.textContent = `${fmtSize(file.size)} · ${ext.toUpperCase()} · Modified ${new Date(file.lastModified).toLocaleDateString()}`;
  fileInfoBadge.textContent = 'READY TO SCAN';

  // Activate button
  newScanBtn.disabled = false;
  scanHint.textContent = `${file.name} selected — click to start AI scan`;
  scanHint.style.color = 'var(--neon-cyan)';
}

// Click on zone → trigger input
uploadZone && uploadZone.addEventListener('click', (e) => {
  if (e.target !== realFileInput) realFileInput.click();
});
realFileInput && realFileInput.addEventListener('change', (e) => {
  if (e.target.files[0]) handleFile(e.target.files[0]);
});

// Drag events
uploadZone && uploadZone.addEventListener('dragover', e => { e.preventDefault(); uploadZone.classList.add('drag-over'); });
uploadZone && uploadZone.addEventListener('dragleave',  () => uploadZone.classList.remove('drag-over'));
uploadZone && uploadZone.addEventListener('drop', e => {
  e.preventDefault();
  uploadZone.classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if (file) handleFile(file);
});

/* ── Cyber Grid Canvas (inside scan engine panel) ──────────── */
let cyberAnim = null;
function startCyberCanvas() {
  const canvas = document.getElementById('cyberCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }
  resize();

  const lines = [];
  function mkLine() {
    return { x: Math.random()*canvas.width, y: 0, speed: rand(0.8,2.5),
             color: Math.random()>0.5 ? '#00d4ff' : '#00ffea', alpha: rand(0.03,0.12),
             width: rand(0.5,1.5) };
  }
  for (let i=0;i<20;i++) lines.push(mkLine());

  let frame = 0;
  function draw() {
    cyberAnim = requestAnimationFrame(draw);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    frame++;

    // Grid
    ctx.save();
    ctx.strokeStyle = 'rgba(0,212,255,0.04)';
    ctx.lineWidth = 0.5;
    const gs = 40;
    for (let x=0; x<canvas.width; x+=gs) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,canvas.height); ctx.stroke(); }
    for (let y=0; y<canvas.height; y+=gs) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(canvas.width,y); ctx.stroke(); }
    ctx.restore();

    // Scan lines
    lines.forEach(l => {
      ctx.save();
      ctx.globalAlpha = l.alpha;
      ctx.strokeStyle = l.color;
      ctx.lineWidth = l.width;
      ctx.shadowColor = l.color; ctx.shadowBlur = 3;
      ctx.beginPath(); ctx.moveTo(l.x,l.y); ctx.lineTo(l.x, l.y+rand(30,80)); ctx.stroke();
      ctx.restore();
      l.y += l.speed;
      if (l.y > canvas.height) { Object.assign(l, mkLine()); l.y=0; }
    });

    // Horizontal scan sweep
    const sweepY = (frame * 1.2) % canvas.height;
    const grad = ctx.createLinearGradient(0,sweepY-6,0,sweepY+2);
    grad.addColorStop(0,'transparent');
    grad.addColorStop(0.5,'rgba(0,212,255,0.12)');
    grad.addColorStop(1,'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(0, sweepY-6, canvas.width, 8);
  }
  draw();
}
function stopCyberCanvas() {
  if (cyberAnim) { cancelAnimationFrame(cyberAnim); cyberAnim=null; }
}

/* ── Log helper ─────────────────────────────────────────────── */
function addLog(msg, type='data') {
  if (!hexLogBody) return;
  const ts = new Date().toLocaleTimeString('en',{hour12:false,hour:'2-digit',minute:'2-digit',second:'2-digit'});
  const line = document.createElement('span');
  line.className = `log-line ${type}`;
  line.textContent = `[${ts}] ${msg}`;
  hexLogBody.appendChild(line);
  hexLogBody.scrollTop = hexLogBody.scrollHeight;
}

/* ── Phase definitions ───────────────────────────────────────── */
const PHASES = [
  {
    name:'Scanning File...',
    label:'SCANNING FILE SECTORS',
    logs:[
      ['Mounting file system image...','info'],
      ['Reading file header — magic bytes detected','data'],
      ['Analyzing {ext} file structure...','data'],
      ['Sector map: 0x00000000 → 0x{hex}','data'],
      ['File integrity check in progress...','warn'],
      ['Signature verified: {ext} format recognized','good'],
    ]
  },
  {
    name:'Analyzing Data Blocks...',
    label:'ANALYZING DATA BLOCKS',
    logs:[
      ['Loading ML block classifier v4.2...','info'],
      ['Block entropy analysis: {n} clusters detected','data'],
      ['Applying neural pattern matching...','data'],
      ['Fragmented regions: {n} found','warn'],
      ['Data block reconstruction map generated','good'],
      ['Cluster chain reassembled successfully','good'],
    ]
  },
  {
    name:'Recovering Lost Data...',
    label:'RECOVERING LOST DATA',
    logs:[
      ['Initiating deep recovery engine...','info'],
      ['Fetching orphaned data clusters...','data'],
      ['Running XOR parity correction...','data'],
      ['Applying LDRS-AI patching algorithm...','data'],
      ['Recovering {pct}% of data blocks...','good'],
      ['Lost data streams reconstructed','good'],
    ]
  },
  {
    name:'File Successfully Recovered',
    label:'RECOVERY COMPLETE',
    logs:[
      ['Performing final integrity validation...','info'],
      ['MD5 checksum: {hex}','data'],
      ['File reconstruction complete — 0 errors','good'],
      ['Recovery report generated','good'],
      ['✔ FILE SUCCESSFULLY RECOVERED','good'],
    ]
  }
];

function fillTemplate(str) {
  return str
    .replace('{ext}',  currentFile ? getExt(currentFile.name).toUpperCase() : 'DAT')
    .replace('{hex}',  Math.floor(Math.random()*0xFFFFFF).toString(16).padStart(6,'0').toUpperCase())
    .replace('{n}',    randInt(12,48))
    .replace('{pct}',  randInt(88,99));
}

/* ── Main scan runner ─────────────────────────────────────────── */
let scanRunning = false;

newScanBtn && newScanBtn.addEventListener('click', startScan);

function startScan() {
  if (scanRunning || !currentFile) return;
  scanRunning = true;

  const file = currentFile;
  const mode = document.getElementById('scanModeSelect')?.value || 'deep';
  const device = document.getElementById('deviceSelectNew')?.value || 'hdd';
  const scanStart = Date.now();

  // UI setup
  newScanBtn.disabled = true;
  newScanBtn.classList.add('scanning');
  newScanBtn.querySelector('.btn-scan-text').textContent = 'SCANNING...';
  resultsPanel && resultsPanel.classList.remove('active');
  hexLogBody && (hexLogBody.innerHTML = '');

  scanEnginePanel && scanEnginePanel.classList.add('active');
  startCyberCanvas();

  hexBadge && hexBadge.classList.add('live');
  hexBadge && (hexBadge.textContent = 'LIVE');

  addLog(`AI Scan initiated — Mode: ${mode.toUpperCase()} | Device: ${device.toUpperCase()}`, 'info');
  addLog(`Target: ${file.name} (${fmtSize(file.size)})`, 'info');

  let overallPct = 0;
  let phaseIdx   = 0;
  let phaseLocalPct = 0;

  const phaseRows = [0,1,2,3].map(i => document.getElementById(`phase${i}`));
  const phaseFills = [0,1,2,3].map(i => document.getElementById(`pbar${i}`));
  const phaseStatuses = [0,1,2,3].map(i => document.getElementById(`pstatus${i}`));

  // Each phase takes ~25% of the total progress
  const PHASE_SPEED = { deep:0.55, quick:1.4, forensic:0.3, reconstruct:0.7 };
  const speed = PHASE_SPEED[mode] || 0.55;

  let logQueue = [...PHASES[0].logs];
  let nextLogAt = 8;

  function activatePhase(idx) {
    phaseIdx = idx; phaseLocalPct = 0;
    phaseRows.forEach((r,i) => {
      r.classList.remove('phase-active','phase-done');
      if (i < idx) r.classList.add('phase-done');
    });
    if (phaseRows[idx]) phaseRows[idx].classList.add('phase-active');
    if (phaseStatuses[idx]) phaseStatuses[idx].textContent = 'ACTIVE';
    phaseLabelText && (phaseLabelText.textContent = PHASES[idx].label);
    logQueue = [...PHASES[idx].logs];
    nextLogAt = randInt(6,14);
    addLog(`Phase ${idx+1}: ${PHASES[idx].name}`, 'info');
  }

  activatePhase(0);

  const interval = setInterval(() => {
    const inc = rand(speed*0.5, speed*1.5);
    overallPct = Math.min(overallPct + inc, 100);
    phaseLocalPct = Math.min(phaseLocalPct + inc*4, 100);

    // Update master bar
    masterBarFill && (masterBarFill.style.width = overallPct+'%');
    masterBarGlow && (masterBarGlow.style.width = overallPct+'%');
    phasePctBadge && (phasePctBadge.textContent = Math.floor(overallPct)+'%');

    // Update current phase-local bar
    if (phaseFills[phaseIdx]) phaseFills[phaseIdx].style.width = phaseLocalPct+'%';

    // Emit log lines
    nextLogAt--;
    if (nextLogAt <= 0 && logQueue.length > 0) {
      const [msg, type] = logQueue.shift();
      addLog(fillTemplate(msg), type);
      nextLogAt = randInt(8,18);
    }

    // Advance phase at 25/50/75/100%
    const expectedPhase = Math.min(Math.floor(overallPct/25), 3);
    if (expectedPhase > phaseIdx && overallPct < 100) activatePhase(expectedPhase);

    if (overallPct >= 100) {
      clearInterval(interval);
      finishScan(file, scanStart);
    }
  }, 60);
}

function finishScan(file, scanStart) {
  // Mark all phases done
  [0,1,2,3].forEach(i => {
    const row = document.getElementById(`phase${i}`);
    const fill = document.getElementById(`pbar${i}`);
    const status = document.getElementById(`pstatus${i}`);
    row && row.classList.remove('phase-active'); row && row.classList.add('phase-done');
    fill && (fill.style.width='100%');
    status && (status.textContent = '✔ DONE');
  });

  phaseLabelText && (phaseLabelText.textContent = 'RECOVERY COMPLETE');
  masterBarFill  && (masterBarFill.style.width  = '100%');
  masterBarGlow  && (masterBarGlow.style.width  = '100%');
  phasePctBadge  && (phasePctBadge.textContent  = '100%');
  hexBadge       && hexBadge.classList.remove('live');
  hexBadge       && (hexBadge.textContent = 'DONE');

  addLog('Final verification: PASSED', 'good');
  addLog(`Recovery completed in ${((Date.now()-scanStart)/1000).toFixed(2)}s`, 'good');

  stopCyberCanvas();

  // Build result stats
  const accuracy  = rand(93.8, 99.9).toFixed(1)+'%';
  const recovered = fmtSize(file.size * rand(0.94,1.0));
  const elapsed   = ((Date.now()-scanStart)/1000).toFixed(2)+'s';
  const integrity = Math.random()>0.1 ? 'VERIFIED ✔' : 'REPAIRED ✔';
  const fragments = randInt(3,47);
  const threats   = ['NONE DETECTED','LOW','NONE DETECTED','NONE DETECTED'][randInt(0,3)];

  document.getElementById('statAccuracy')  && (document.getElementById('statAccuracy').textContent  = accuracy);
  document.getElementById('statRecovered') && (document.getElementById('statRecovered').textContent = recovered);
  document.getElementById('statScanTime')  && (document.getElementById('statScanTime').textContent  = elapsed);
  document.getElementById('statIntegrity') && (document.getElementById('statIntegrity').textContent = integrity);
  document.getElementById('statFragments') && (document.getElementById('statFragments').textContent = fragments+' found');
  document.getElementById('statThreat')    && (document.getElementById('statThreat').textContent    = threats);

  const rfcIcon = document.getElementById('rfcIcon');
  const rfcName = document.getElementById('rfcName');
  const rfcMeta = document.getElementById('rfcMeta');
  if (rfcIcon) rfcIcon.textContent = getIcon(file.name);
  if (rfcName) rfcName.textContent = 'recovered_' + file.name;
  if (rfcMeta) rfcMeta.textContent =
    `${fmtSize(file.size)} · ${getExt(file.name).toUpperCase()} · Accuracy: ${accuracy} · Scan: ${elapsed}`;

  const resultTitle    = document.getElementById('resultTitle');
  const resultSubtitle = document.getElementById('resultSubtitle');
  if (resultTitle)    resultTitle.textContent    = `${file.name} — Successfully Recovered`;
  if (resultSubtitle) resultSubtitle.textContent = `AI Accuracy ${accuracy} · ${fragments} data fragments reassembled · Threat: ${threats}`;

  resultsPanel && resultsPanel.classList.add('active');

  // Reset button
  newScanBtn && (newScanBtn.disabled = false);
  newScanBtn && newScanBtn.classList.remove('scanning');
  newScanBtn && (newScanBtn.querySelector('.btn-scan-text').textContent = 'SCAN AGAIN');

  scanRunning = false;
}

/* ── Simulate Download ───────────────────────────────────────── */
function simulateDownload() {
  if (!currentFile) return;
  const name = 'recovered_' + currentFile.name;
  // Create a fake download of the original file content
  const url = URL.createObjectURL(currentFile);
  const a   = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ── Reset Simulation ────────────────────────────────────────── */
function resetSimulation() {
  currentFile  = null; scanRunning = false;
  stopCyberCanvas();

  uploadZone   && uploadZone.classList.remove('has-file','drag-over');
  realFileInput && (realFileInput.value = '');
  uploadZoneInner && (uploadZoneInner.innerHTML = `
    <div class="upload-icon-ring"><span class="upload-icon-emoji">📁</span></div>
    <p class="upload-title">Drag &amp; Drop File Here</p>
    <p class="upload-sub">or click to browse</p>
    <p class="upload-formats">PDF · DOCX · TXT · JPG · PNG · XLSX · ZIP</p>`);

  fileInfoCard && fileInfoCard.classList.remove('visible');
  scanEnginePanel && scanEnginePanel.classList.remove('active');
  resultsPanel    && resultsPanel.classList.remove('active');

  newScanBtn && (newScanBtn.disabled = true);
  newScanBtn && newScanBtn.classList.remove('scanning');
  newScanBtn && (newScanBtn.querySelector('.btn-scan-text').textContent = 'INITIALIZE AI SCAN');

  if (scanHint) { scanHint.textContent = 'Upload a file to activate the scanning engine'; scanHint.style.color=''; }

  masterBarFill && (masterBarFill.style.width='0');
  masterBarGlow && (masterBarGlow.style.width='0');
  phasePctBadge && (phasePctBadge.textContent='0%');
  phaseLabelText && (phaseLabelText.textContent='INITIALIZING...');

  [0,1,2,3].forEach(i => {
    const row=document.getElementById(`phase${i}`); row&&row.classList.remove('phase-active','phase-done');
    const fill=document.getElementById(`pbar${i}`); fill&&(fill.style.width='0');
    const stat=document.getElementById(`pstatus${i}`); stat&&(stat.textContent='—');
  });
  hexLogBody && (hexLogBody.innerHTML='');
  hexBadge   && hexBadge.classList.remove('live');
  hexBadge   && (hexBadge.textContent='IDLE');
}

// Make functions global for inline onclick
window.simulateDownload = simulateDownload;
window.resetSimulation  = resetSimulation;
