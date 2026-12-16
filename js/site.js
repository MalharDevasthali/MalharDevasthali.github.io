const CSSV = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const ACC = CSSV('--accent'), MUT = CSSV('--muted-series');
const NS = 'http://www.w3.org/2000/svg';

// Homepage chart on the Momentum 20 card
(function () {
  const s = document.getElementById('hero-chart'); if (!s) return;
  const mk = (tag, at, txt) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (txt) e.textContent = txt; s.appendChild(e); };
  const mom = [1, 1.94, 1.36, 1.47, 2.57, 5.77, 5.31, 8.54, 11.57, 10.46, 13.41];
  const idx = [1, 1.45, 1.19, 1.15, 1.44, 2.17, 2.19, 3.19, 3.97, 4.02, 3.88];
  const W = 1000, H = 300, l = 20, r = 140, t = 16, b = 30;
  const x = i => l + i * (W - l - r) / 10, y = v => H - b - v / 14 * (H - t - b);
  ['2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026'].forEach((yr, k) => mk('text', {x: x(k + 1), y: H - 6, 'text-anchor': 'middle'}, yr));
  const p = a => a.map((v, i) => (i ? 'L' : 'M') + x(i) + ',' + y(v)).join('');
  mk('path', {d: p(idx), fill: 'none', stroke: MUT, 'stroke-width': 3, 'stroke-dasharray': '7 6'});
  mk('path', {d: p(mom), fill: 'none', stroke: ACC, 'stroke-width': 4, 'stroke-linejoin': 'round'});
  mk('circle', {cx: x(10), cy: y(13.41), r: 6, fill: ACC});
  mk('text', {x: x(10) + 14, y: y(13.41) + 5, class: 'note'}, '₹13.4 lakh');
  mk('text', {x: x(10) + 14, y: y(3.88) + 5, class: 'note', style: 'fill:var(--text-2)'}, '₹3.9 lakh');
  mk('text', {x: x(10) + 14, y: y(3.88) + 22}, 'index');
})();

function lineChart(boxId, cfg) {
  const box = document.getElementById(boxId); if (!box) return;
  const W = 960, H = 300, m = {t: 16, r: 120, b: 30, l: 56};
  const xs = cfg.labels, n = xs.length;
  const all = cfg.series.flatMap(s => s.values);
  const yMax = Math.ceil(Math.max(...all) / cfg.yStep) * cfg.yStep;
  const x = i => m.l + i * (W - m.l - m.r) / (n - 1);
  const y = v => H - m.b - v / yMax * (H - m.t - m.b);
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'chart');
  svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', cfg.aria);
  const el = (tag, at, txt) => { const e = document.createElementNS(NS, tag);
    for (const k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; svg.appendChild(e); return e; };

  for (let v = 0; v <= yMax; v += cfg.yStep) {
    el('line', {x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), stroke: CSSV('--grid'), 'stroke-width': 1});
    el('text', {x: m.l - 8, y: y(v) + 4, 'text-anchor': 'end'}, cfg.fmtAxis(v));
  }
  xs.forEach((lab, i) => el('text', {x: x(i), y: H - 8, 'text-anchor': 'middle'}, lab));

  const hair = el('line', {y1: m.t, y2: H - m.b, stroke: CSSV('--text-2'), 'stroke-width': 1, visibility: 'hidden'});
  const dots = [];
  [...cfg.series].reverse().forEach(s => {
    const d = s.values.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join('');
    el('path', {d, fill: 'none', stroke: s.color, 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round'});
    const last = s.values[n - 1];
    el('circle', {cx: x(n - 1), cy: y(last), r: 4, fill: s.color, stroke: CSSV('--surface'), 'stroke-width': 2});
    el('text', {x: x(n - 1) + 10, y: y(last) + 4, class: 'end'}, s.endLabel);
    dots.push(el('circle', {r: 5, fill: s.color, stroke: CSSV('--surface'), 'stroke-width': 2, visibility: 'hidden'}));
  });
  dots.reverse();

  const hit = el('rect', {x: m.l - 20, y: 0, width: W - m.l - m.r + 40, height: H, fill: 'transparent'});
  box.appendChild(svg);
  const tip = document.createElement('div'); tip.className = 'tip'; box.appendChild(tip);

  function show(i) {
    hair.setAttribute('x1', x(i)); hair.setAttribute('x2', x(i)); hair.setAttribute('visibility', 'visible');
    cfg.series.forEach((s, k) => { dots[k].setAttribute('cx', x(i)); dots[k].setAttribute('cy', y(s.values[i])); dots[k].setAttribute('visibility', 'visible'); });
    tip.innerHTML = `<b>${cfg.tipTitle(i)}</b>` + cfg.series.map(s =>
      `<div><span class="sw" style="background:${s.color}"></span>${s.name}: <b style="display:inline">${cfg.fmtTip(s.values[i])}</b>${s.note ? ' ' + s.note(i) : ''}</div>`).join('');
    tip.style.display = 'block';
    const r = svg.getBoundingClientRect(), scale = r.width / W;
    let left = x(i) * scale + 14; if (left + tip.offsetWidth > r.width) left = x(i) * scale - tip.offsetWidth - 14;
    tip.style.left = left + 'px'; tip.style.top = (r.top - box.getBoundingClientRect().top + 8) + 'px';
  }
  function hide() { hair.setAttribute('visibility', 'hidden'); dots.forEach(d => d.setAttribute('visibility', 'hidden')); tip.style.display = 'none'; }
  const idxAt = cx => { const r = svg.getBoundingClientRect();
    return Math.max(0, Math.min(n - 1, Math.round(((cx - r.left) * W / r.width - m.l) / ((W - m.l - m.r) / (n - 1))))); };
  hit.addEventListener('mousemove', e => show(idxAt(e.clientX)));
  hit.addEventListener('mouseleave', hide);
  hit.addEventListener('touchstart', e => show(idxAt(e.touches[0].clientX)), {passive: true});
}

// Momentum 20: growth of ₹1 lakh, compounding yearly returns
const momRet = {live: [null, 93.6, -30.0, 8.4, 75.0, 124.4, -7.9, 60.7, 35.5, -9.6, 28.2], idx: [null, 44.8, -18.0, -2.9, 24.6, 51.3, 0.9, 45.3, 24.7, 1.2, -3.5]};
lineChart('c2', {
  labels: ['Start', '2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026*'],
  series: [
    {name: 'Momentum 20', color: ACC, values: [1, 1.94, 1.36, 1.47, 2.57, 5.77, 5.31, 8.54, 11.57, 10.46, 13.41], endLabel: '₹13.4 L',
     note: i => momRet.live[i] == null ? '' : `(${momRet.live[i] > 0 ? '+' : ''}${momRet.live[i]}%)`},
    {name: 'Index', color: MUT, values: [1, 1.45, 1.19, 1.15, 1.44, 2.17, 2.19, 3.19, 3.97, 4.02, 3.88], endLabel: '₹3.9 L',
     note: i => momRet.idx[i] == null ? '' : `(${momRet.idx[i] > 0 ? '+' : ''}${momRet.idx[i]}%)`},
  ],
  yStep: 2, fmtAxis: v => '₹' + v + ' L', fmtTip: v => '₹' + v.toFixed(2) + ' L',
  tipTitle: i => i === 0 ? 'Start, Feb 2017' : (i === 10 ? '2026 (to Oct)' : 'End of ' + (2016 + i)),
  aria: 'Growth of ₹1 lakh: Momentum 20 reaches ₹13.4 lakh, the index ₹3.9 lakh by Oct 2026.'
});


// 3 x 3 grid of variants, dark green to amber by CAGR
const grid = {rows: ['3-month', '6-month', '12-month'], cols: ['Top 20', 'Top 30', 'Top 40'],
  v: [[15.9, 17.5, 15.5], [24.5, 26.9, 28.2], [28.1, 30.5, 29.9]]};
const ramp = ['#1A4A38', '#245C45', '#346E4E', '#5C8550', '#A99E4C', '#E3B04B'];
const t = document.getElementById('grid');
if (t) t.innerHTML = '<tr><th class="row">Ranking</th>' + grid.cols.map(c => `<th>Exit below ${c.replace('Top ', 'rank ')}</th>`).join('') + '</tr>' +
  grid.rows.map((r, i) => `<tr><th class="row">${r}</th>` + grid.v[i].map((v, j) => {
    const k = Math.min(ramp.length - 1, Math.max(0, Math.floor((v - 14) / 3)));
    const live = i === 2 && j === 1;
    return `<td class="${live ? 'live' : ''}" style="background:${ramp[k]};color:${k >= 4 ? '#0D3326' : '#E6F0E9'}">${v}%</td>`;
  }).join('') + '</tr>').join('');

// Card art: AI pipeline diagram
(function () {
  const s = document.getElementById('pipe-art'); if (!s) return;
  const mk = (tag, at, txt) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (txt) e.textContent = txt; s.appendChild(e); return e; };
  const nodes = [['Edited video', 'raw .mkv', 0], ['Transcribe', 'word timings', 0], ['AI agent', 'plans every graphic', 1], ['Render', 'HTML to video', 0], ['Final video', '1440p60', 0]];
  const x0 = 70, y0 = 34, step = 56;
  nodes.forEach(([a, b, ai], i) => {
    const y = y0 + i * step;
    if (i) mk('line', {x1: 170, y1: y - step + 40, x2: 170, y2: y, stroke: ai || nodes[i - 1][2] ? ACC : CSSV('--line-2'), 'stroke-width': 2, 'stroke-dasharray': '4 4'});
    mk('rect', {x: x0, y, width: 380, height: 40, rx: 10, fill: ai ? 'rgba(242,184,75,.14)' : CSSV('--surface'), stroke: ai ? ACC : CSSV('--line-2'), 'stroke-width': ai ? 2 : 1});
    mk('text', {x: x0 + 18, y: y + 25, class: 'note', style: ai ? 'fill:var(--accent)' : ''}, a);
    mk('text', {x: x0 + 362, y: y + 25, 'text-anchor': 'end', style: 'font:500 12.5px var(--mono);fill:var(--text-2)'}, b);
  });
})();

// Hero terminal: replays of how my systems run, in tabs that rotate on their own
(function () {
  const el = document.getElementById('term'); if (!el) return;
  const T = (t, msg, cls) => `<span class="c">${t}</span>  ${cls ? `<span class="${cls}">${msg}</span>` : msg}`;
  const RUNS = {
    'momentum-20': {cap: 'Momentum 20, month-end rebalance: ranks 400 stocks, waits for my OK, trades before the deadline and checks its books against the broker.', lines: [
      ['<span class="p">$</span> <span class="w">momentum-20 rebalance</span>', 800],
      [T('15:10:02', 'Live prices for the Nifty MidSmallcap 400'), 500],
      [T('15:10:06', 'Ranked by 12-month return, keep the top 20'), 500],
      [T('15:10:07', 'Plan ready: sells first, then buys from the proceeds'), 600],
      [T('15:10:07', 'Waiting for approval on the web page...', 'p'), 1100],
      [T('15:12:41', 'Approved. Placing sell orders', 'w'), 500],
      [T('15:13:05', '<span class="ok">filled</span>  sells done, funding the buys'), 500],
      [T('15:14:30', '<span class="ok">filled</span>  buys done, before the 3:25 PM deadline'), 500],
      [T('15:14:31', 'Ledger matches the contract note, to the rupee', 'ok'), 400],
    ]},
    'video-pipeline': {cap: 'AI video pipeline: a Claude Code agent adds the slides, charts and animations, and I approve the preview.', lines: [
      ['<span class="p">$</span> <span class="w">claude "add the graphics to today\'s short"</span>', 900],
      ['<span class="c">reading editing guides and on-video cues...</span>', 700],
      ['<span class="ok">done</span> s1 transcribe    <span class="c">word timings</span>', 550],
      ['<span class="ok">done</span> s3 match cues    <span class="c">cues to timeline</span>', 550],
      ['<span class="ok">done</span> s4 render        <span class="c">slides, diagrams, charts</span>', 550],
      ['<span class="ok">done</span> s5 assemble      <span class="c">540p preview ready</span>', 550],
      ['', 200],
      ['<span class="w">Preview is ready for your review.</span>', 500],
      ['<span class="c">After your OK: s6 audio, s7 export 1440p60</span>', 400],
    ]},
  };
  const order = Object.keys(RUNS), tabs = [...document.querySelectorAll('.term-tab')], cap = document.getElementById('term-cap');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer, cur = 0, manual = false;
  function play(k) {
    clearTimeout(timer); cur = k;
    const run = RUNS[order[k]];
    tabs.forEach((t, j) => t.setAttribute('aria-selected', j === k));
    cap.textContent = run.cap;
    if (still) { el.innerHTML = run.lines.map(l => l[0]).join('\n'); return; }
    let i = 0;
    (function next() {
      el.innerHTML = run.lines.slice(0, i).map(l => l[0]).join('\n') + (i ? '\n' : '') + '<span class="caret"></span>';
      if (i < run.lines.length) timer = setTimeout(next, run.lines[i++][1]);
      else if (!manual) timer = setTimeout(() => play((cur + 1) % order.length), 4500);
    })();
  }
  tabs.forEach((t, j) => t.addEventListener('click', () => { manual = true; play(j); }));
  play(0);
})();

// Stack, grouped with counts
const STACK = [
  ['AI & media', ['Claude Code (agentic coding)', 'HyperFrames (HTML to video)', 'FFmpeg']],
  ['Backend & data', ['Python', 'FastAPI', 'Flask', 'pandas', 'SQLite / SQL', 'REST APIs', 'WebSocket', 'APScheduler']],
  ['Frontend', ['HTML', 'CSS', 'JavaScript']],
  ['Cloud & DevOps', ['AWS Lightsail', 'Linux', 'systemd', 'Tailscale', 'Git & GitHub']],
  ['Product', ['MVP experiments', 'Roadmaps', 'Agile sprints', 'Team mentoring']],
  ['Games', ['Unity', 'C#', 'Unreal Engine', 'C++']],
];
const sg = document.getElementById('stack-grid');
if (sg) sg.innerHTML = STACK.map(([h, items]) =>
  `<article class="reveal"><div class="h"><h3>${h}</h3><span class="cnt">${String(items.length).padStart(2, '0')}</span></div>` +
  `<div class="tags">${items.map(x => `<span>${x}</span>`).join('')}</div></article>`).join('');

// Scroll reveal, sticky-nav border, active nav link
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {rootMargin: '0px 0px -8% 0px'});
document.querySelectorAll('.reveal').forEach(e => io.observe(e));
const navTop = document.getElementById('top');
addEventListener('scroll', () => navTop.classList.toggle('scrolled', scrollY > 8), {passive: true});
// Highlight the current page in the nav
const here = (location.pathname.split('/').pop() || 'index.html');
const section = {'ai-video.html': 'work.html', 'momentum-20.html': 'work.html'}[here] || here;
document.querySelectorAll('.top nav a').forEach(a => { if (a.getAttribute('href') === section) { a.classList.add('on'); a.setAttribute('aria-current', 'page'); } });
