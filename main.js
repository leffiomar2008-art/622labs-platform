/* ============================================================
   622 LABS — MAIN ENGINE
   Scroll · Scanner · ROI · Badge · Particles
   ============================================================ */
'use strict';

/* ── FRAME PRELOADER ──────────────────────────────────────── */
const TOTAL_FRAMES = 10;
const frames = [];
let   loaded  = 0;

function preloadFrames(done) {
  for (let i = 1; i <= TOTAL_FRAMES; i++) {
    const img = new Image();
    img.src = `assets/brain/frame_${String(i).padStart(2,'0')}.png`;
    img.onload = img.onerror = () => { if (++loaded === TOTAL_FRAMES) done(); };
    frames.push(img);
  }
}

/* ── SCROLL ANIMATION ─────────────────────────────────────── */
function initScroll() {
  const scene     = document.getElementById('scroll-scene');
  const imgEls    = document.querySelectorAll('.frame-img');
  const phaseWhy  = document.getElementById('phase-why');
  const phaseHow  = document.getElementById('phase-how');
  const phaseWhat = document.getElementById('phase-what');
  const gearOvl   = document.getElementById('gear-overlay');
  const pCanvas   = document.getElementById('particle-canvas');
  const progBar   = document.getElementById('scroll-progress-bar');
  const dots      = document.querySelectorAll('.phase-dot');

  let curFrame = -1;
  let particlesReady = false;

  function setFrame(i) {
    const idx = Math.max(0, Math.min(TOTAL_FRAMES - 1, i));
    if (idx === curFrame) return;
    imgEls.forEach((el, j) => el.classList.toggle('active', j === idx));
    curFrame = idx;
  }

  function applyPhase(p) {
    const why  = p < 0.30;
    const how  = p >= 0.28 && p < 0.70;
    const what = p >= 0.68;
    phaseWhy.classList.toggle('visible', why);
    phaseHow.classList.toggle('visible', how);
    phaseWhat.classList.toggle('visible', what);
    gearOvl.classList.toggle('visible', how);
    pCanvas.classList.toggle('visible', what);
    dots[0].className = 'phase-dot' + (why  ? ' why'  : '');
    dots[1].className = 'phase-dot' + (how  ? ' how'  : '');
    dots[2].className = 'phase-dot' + (what ? ' what' : '');
    if (what && !particlesReady) { particlesReady = true; initParticles(pCanvas); }
  }

  function onScroll() {
    const r   = scene.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, -r.top / (r.height - window.innerHeight)));
    setFrame(Math.min(TOTAL_FRAMES - 1, Math.floor(pct * TOTAL_FRAMES)));
    applyPhase(pct);
    if (progBar) progBar.style.width = (pct * 100) + '%';
  }

  window.addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true });
  onScroll();
}

/* ── PARTICLE NETWORK (WHAT phase) ────────────────────────── */
function initParticles(canvas) {
  const ctx = canvas.getContext('2d');
  let W = canvas.width  = window.innerWidth;
  let H = canvas.height = window.innerHeight;
  const COLS = ['#B8860B','#C0392B','#8A9BA8'];
  const N = 55;

  const pts = Array.from({length: N}, () => ({
    x:  Math.random() * W,  y:  Math.random() * H,
    vx: (Math.random() - .5) * .38, vy: (Math.random() - .5) * .38,
    r:  Math.random() * 2.8 + 1.2,
    c:  COLS[Math.floor(Math.random() * COLS.length)]
  }));

  function tick() {
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < N; i++) {
      const a = pts[i];
      for (let j = i + 1; j < N; j++) {
        const b = pts[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d  = Math.sqrt(dx*dx + dy*dy);
        if (d < 140) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(184,134,11,${.55 - d/280})`;
          ctx.lineWidth = .55; ctx.stroke();
        }
      }
    }
    pts.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.c; ctx.fill();
    });
    requestAnimationFrame(tick);
  }
  tick();
  window.addEventListener('resize', () => {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  });
}

/* ── STRATEGIC SCANNER ────────────────────────────────────── */
function initScanner() {
  const slider   = document.getElementById('layers');
  const sliderLbl = document.getElementById('layer-value');
  slider.addEventListener('input', () => sliderLbl.textContent = slider.value);

  document.getElementById('scanner-form').addEventListener('submit', e => {
    e.preventDefault();
    const employees = +document.getElementById('employees').value    || 0;
    const layers    = +slider.value;
    const days      = +document.getElementById('decision-days').value || 0;
    const extSys    = +document.getElementById('ext-systems').value   || 0;

    const bWaste  = employees * layers * 0.4 * 1000;
    const dLoss   = extSys * 15000;
    const eLoss   = days   * 2200;
    const total   = bWaste + dLoss + eLoss;
    const annRev  = employees * 60000;
    const energyP = Math.min(95, Math.round(total / (annRev || 1) * 100));

    document.getElementById('r-bureaucracy').textContent = '$' + fmt(Math.round(bWaste));
    document.getElementById('r-dependency').textContent  = '$' + fmt(dLoss);
    document.getElementById('r-execution').textContent   = '$' + fmt(eLoss);
    document.getElementById('r-total').textContent       = '$' + fmt(Math.round(total)) + ' / YEAR';
    document.getElementById('r-energy').textContent      = `YOU LOSE ${energyP}% of your productive energy daily.`;
    document.getElementById('r-dep-stmt').textContent    = `Your dependency on ${extSys} external systems costs you sovereignty.`;

    const rep = document.getElementById('scan-report');
    rep.style.display = 'block';
    document.body.classList.add('shaking');
    setTimeout(() => document.body.classList.remove('shaking'), 320);
    setTimeout(() => rep.scrollIntoView({ behavior:'smooth', block:'nearest' }), 160);
  });
}

/* ── ROI CALCULATOR ───────────────────────────────────────── */
function initROI() {
  const form = document.getElementById('roi-form');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const size   = +document.getElementById('dept-size').value    || 1;
    const salary = +document.getElementById('avg-salary').value   || 0;
    const cplx   = +document.getElementById('task-complexity').value || 1;

    const agents      = Math.max(1, Math.ceil(size * (cplx / 10)));
    const agentCost   = agents * 18000;
    const humanCost   = size * salary;
    const savings     = Math.max(0, humanCost - agentCost);
    const sovPct      = Math.min(100, Math.round(savings / (humanCost || 1) * 100));

    document.getElementById('roi-agents').textContent      = agents;
    document.getElementById('roi-savings').textContent     = '$' + fmt(Math.round(savings));
    document.getElementById('roi-sovereignty').textContent = sovPct + '%';

    buildOrgChart(size, agents);
    const out = document.getElementById('roi-output');
    out.style.display = 'block';
    out.scrollIntoView({ behavior:'smooth', block:'nearest' });
  });
}

function buildOrgChart(humans, agents) {
  const chart = document.getElementById('org-chart');
  chart.innerHTML = '';
  const max      = Math.min(humans, 24);
  const replaced = Math.min(agents, max);
  const row      = document.createElement('div');
  row.className  = 'org-row';
  for (let i = 0; i < max; i++) {
    const node = document.createElement('div');
    node.className = 'org-node';
    node.textContent = '◆';
    if (i < replaced) {
      setTimeout(() => { node.className = 'org-node agent'; node.textContent = '⚡'; node.title = 'AI Agent'; }, i * 70);
    }
    row.appendChild(node);
  }
  chart.appendChild(row);
}

/* ── 622 STANDARD BADGE ───────────────────────────────────── */
function initBadge() {
  const Qs = [
    { q:'How quickly can your team execute a strategic decision?',
      opts:[ {l:'Same day — zero obstacles',score:4}, {l:'Within a week',score:3}, {l:'Multiple approval rounds required',score:1}, {l:'Weeks of committee debate',score:0} ]},
    { q:'How many management layers does one decision pass through?',
      opts:[ {l:'1–2 layers (lean)',score:4}, {l:'3–4 layers',score:2}, {l:'5–7 layers',score:1}, {l:'8+ layers (full bureaucracy)',score:0} ]},
    { q:'How independent are you from external technology vendors?',
      opts:[ {l:'Fully sovereign — we build our stack',score:4}, {l:'Some external tools, core is ours',score:3}, {l:'Heavily SaaS-dependent',score:1}, {l:'Entirely third-party controlled',score:0} ]},
    { q:'What percentage of your team output is real value creation?',
      opts:[ {l:'80–100% — near-zero waste',score:4}, {l:'60–80% — manageable',score:3}, {l:'40–60% — significant overhead',score:1}, {l:'Below 40% — mostly meetings',score:0} ]},
    { q:'How does your organization use AI and automation today?',
      opts:[ {l:'Autonomous AI agents run core ops',score:4}, {l:'AI assists specific tasks',score:3}, {l:'Experimenting with AI tools',score:1}, {l:'No meaningful adoption',score:0} ]}
  ];

  const container = document.getElementById('assessment-questions');
  const answers   = new Array(Qs.length).fill(null);

  Qs.forEach((q, qi) => {
    const div = document.createElement('div');
    div.className = 'assessment-question';
    div.innerHTML = `
      <div class="q-number">QUESTION ${String(qi+1).padStart(2,'0')} / ${Qs.length}</div>
      <div class="q-text">${q.q}</div>
      <div class="q-options">
        ${q.opts.map((o,oi) => `
          <div class="q-option" id="q-${qi}-${oi}" role="radio" tabindex="0"
               onclick="pickOpt(${qi},${oi},${o.score})"
               onkeydown="if(event.key==='Enter')pickOpt(${qi},${oi},${o.score})">
            <span class="q-radio"></span>${o.l}
          </div>`).join('')}
      </div>`;
    container.appendChild(div);
    setTimeout(() => div.classList.add('show'), qi * 160);
  });

  window.pickOpt = (qi, oi, score) => {
    answers[qi] = score;
    document.querySelectorAll(`#q-${qi}-0,#q-${qi}-1,#q-${qi}-2,#q-${qi}-3`)
      .forEach(el => el.classList.remove('sel'));
    document.getElementById(`q-${qi}-${oi}`).classList.add('sel');
    const filled = answers.filter(a => a !== null).length;
    document.getElementById('quiz-progress-fill').style.width = (filled / Qs.length * 100) + '%';
  };

  document.getElementById('btn-assess').addEventListener('click', () => {
    const first = answers.findIndex(a => a === null);
    if (first !== -1) {
      document.querySelectorAll('.assessment-question')[first]
        .scrollIntoView({ behavior:'smooth', block:'center' });
      return;
    }
    const total = answers.reduce((s,a) => s+a, 0);
    const pct   = Math.round(total / (Qs.length * 4) * 100);
    document.getElementById('badge-result').style.display = 'none';
    document.getElementById('fail-result').style.display  = 'none';

    if (pct >= 60) {
      document.getElementById('badge-score').textContent = pct + '%';
      document.getElementById('badge-result').style.display = 'block';
      document.getElementById('badge-result').scrollIntoView({ behavior:'smooth', block:'center' });
    } else {
      document.getElementById('fail-score').textContent = pct + '%';
      document.getElementById('fail-result').style.display  = 'block';
      document.getElementById('fail-result').scrollIntoView({ behavior:'smooth', block:'center' });
    }
  });

  document.getElementById('btn-linkedin').addEventListener('click', () => {
    const txt = encodeURIComponent('🏆 I just earned the 622 SOVEREIGN STANDARD certification — my organization operates at sovereign-level intelligence. #622Labs #SovereignIntelligence #AgenticSystems');
    window.open(`https://www.linkedin.com/sharing/share-offsite/?summary=${txt}`, '_blank');
  });

  document.getElementById('btn-dl').addEventListener('click', () => {
    const svg  = document.getElementById('badge-svg');
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type:'image/svg+xml' });
    const url  = URL.createObjectURL(blob);
    const c    = document.createElement('canvas'); c.width = c.height = 600;
    const ctx  = c.getContext('2d');
    const img  = new Image();
    img.onload = () => {
      ctx.fillStyle = '#0A0A0A'; ctx.fillRect(0,0,600,600);
      ctx.drawImage(img, 0, 0, 600, 600);
      URL.revokeObjectURL(url);
      const a = document.createElement('a');
      a.download = '622-sovereign-standard.png';
      a.href = c.toDataURL('image/png'); a.click();
    };
    img.src = url;
  });
}

/* ── WHAT-PHASE WORD STAGGER ──────────────────────────────── */
function initWordStagger() {
  const el = document.querySelector('.phase-what .phase-headline');
  if (!el) return;
  el.innerHTML = el.textContent.split(' ')
    .map((w,i) => `<span class="word" style="animation-delay:${i*.12}s">${w}</span>`)
    .join('');
}

/* ── UTILITY ──────────────────────────────────────────────── */
function fmt(n) { return n.toLocaleString('en-US'); }

/* ── BOOT ─────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initWordStagger();
  initScanner();
  initROI();
  initBadge();

  preloadFrames(() => {
    document.getElementById('loading-overlay').style.display = 'none';
    initScroll();
  });

  document.querySelectorAll('a[href^="#"]').forEach(a =>
    a.addEventListener('click', e => {
      e.preventDefault();
      document.querySelector(a.getAttribute('href'))
        ?.scrollIntoView({ behavior:'smooth' });
    })
  );
});
