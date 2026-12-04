// "Applying 20 filters": an animated walk through one weight matrix applied to one input.
// Ported from the standalone applying-20-filters.html at the repo root, using the RNN tutorials' notation
// (x, W_xh, b). Mount it with <div class="fa" data-filters20></div>. Styles are scoped under .fa so they
// can't clash with tutorial.css.
(() => {
  const CSS = `
.fa {
  --x: #a6e3c0; --f1: #a9ccff; --f2: #cabdff; --f20: #ffb8dc;
  --fa-surface: #ffffff; --fa-sunken: #f4f6f9; --fa-ink: #131722; --fa-muted: #5d6677; --fa-line: #e3e7ee; --fa-accent: #3554d1;
  --on-color: #111827; --fa-text: var(--font-ui); --fa-math: var(--font-math);
  position: relative; background: var(--fa-surface); border: 1px solid var(--fa-line); border-radius: 16px;
  box-shadow: 0 1px 2px rgb(19 23 34 / .04), 0 8px 28px rgb(19 23 34 / .06); overflow: hidden; transition: border-color .2s;
  color: var(--fa-ink); font-family: var(--fa-text); line-height: 1.65;
  width: 100%; min-width: 0; /* stay as wide as the figure; the equation scrolls inside on narrow screens */
}
.fa.playing { border-color: color-mix(in srgb, var(--fa-accent) 45%, var(--fa-line)); }
.fa .fig-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 14px 20px; border-bottom: 1px solid var(--fa-line); }
.fa .fig-title { font-size: 14px; font-weight: 600; min-width: 0; }
.fa .status { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 500; color: var(--fa-muted); padding: 4px 12px 4px 10px; border: 1px solid var(--fa-line); border-radius: 999px; white-space: nowrap; }
.fa .status::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: var(--fa-muted); opacity: .6; }
.fa.playing .status { color: var(--fa-accent); border-color: color-mix(in srgb, var(--fa-accent) 40%, var(--fa-line)); }
.fa.playing .status::before { background: var(--fa-accent); opacity: 1; }
.fa .scroller { overflow-x: auto; padding: clamp(24px, 4vw, 44px) 20px clamp(20px, 3vw, 32px); }
.fa .eq { --bh: 11.6em; display: flex; align-items: flex-start; gap: .8em; width: max-content; margin: 0 auto; font-size: clamp(12px, 1.75vw, 19px); font-family: var(--fa-math); }
.fa .side { height: var(--bh); display: grid; place-items: center; white-space: nowrap; }
.fa .side .label { font-size: 1.2em; }
.fa .side .op { font-family: var(--fa-text); font-weight: 500; font-size: 1.25em; color: var(--fa-muted); }
.fa .term { display: flex; flex-direction: column; align-items: center; gap: .75em; }
.fa .cap { font-family: var(--fa-text); font-size: max(11px, .62em); line-height: 1.3; color: var(--fa-muted); text-align: center; white-space: nowrap; }
.fa .cap b { display: block; color: var(--fa-ink); font-weight: 600; }
.fa .br { position: relative; display: grid; gap: .3em; padding: .35em .55em; }
.fa .br::before, .fa .br::after { content: ""; position: absolute; top: 0; bottom: 0; width: .4em; border: .09em solid var(--fa-ink); opacity: .8; }
.fa .br::before { left: 0; border-right: 0; border-radius: .2em 0 0 .2em; }
.fa .br::after { right: 0; border-left: 0; border-radius: 0 .2em .2em 0; }
.fa .cell, .fa .band { height: 2.5em; border-radius: .4em; }
.fa .cell { display: grid; place-items: center; min-width: 2.8em; transition: opacity .3s, background-color .3s, box-shadow .2s; }
.fa .cell > span, .fa .band .w > span { font-size: 1.2em; }
.fa .xvec .cell.v { background: var(--fa-sunken); }
.fa.playing .xvec .cell.v { background: var(--x); color: var(--on-color); }
.fa .band { display: grid; grid-template-columns: repeat(4, 3.2em); overflow: hidden; background: var(--fa-sunken); transition: background-color .3s, color .3s; }
.fa .band.dotsrow { background: none; }
.fa .band .w { display: grid; place-items: center; }
.fa .band.f1 { --c: var(--f1); } .fa .band.f2 { --c: var(--f2); } .fa .band.f20 { --c: var(--f20); }
.fa .band.lit { background: var(--c); color: var(--on-color); }
.fa .dotsrow { color: var(--fa-muted); }
.fa .out .cell { min-width: 4em; font-variant-numeric: tabular-nums; }
.fa .out .cell.v { background: var(--fa-sunken); cursor: pointer; outline: none; }
.fa .out .cell.v.lit { color: var(--on-color); background: linear-gradient(var(--x) 50%, var(--c) 50%); }
.fa .out .cell.v > span { font-size: 1.3em; }
.fa .out .cell.v:hover, .fa .out .cell.v:focus-visible, .fa .out .cell.v.current { box-shadow: 0 0 0 2px var(--fa-surface), 0 0 0 4px var(--fa-ink); }
.fa .out .cell.v.pending { background: none; outline: 1px dashed var(--fa-muted); outline-offset: -1px; }
.fa .out .cell.v.pending > span { visibility: hidden; }
.fa .out .cell.land { animation: fa-land .5s cubic-bezier(.2, 1.4, .4, 1); }
@keyframes fa-land { 0% { transform: scale(1.3); } 100% { transform: scale(1); } }
.fa .xvec.active .cell.v, .fa .xvec.active .cell.dotsrow { box-shadow: 0 0 0 1.5px var(--fa-ink); }
.fa .bias .cell.active { background: var(--fa-sunken); box-shadow: inset 0 0 0 1.5px var(--fa-ink); }
.fa .fsym { white-space: nowrap; }
.fa .scr { display: inline-flex; flex-direction: column; font-size: .58em; line-height: 1.05; font-style: italic; margin-left: .06em; vertical-align: -.35em; }
.fa .scr.plain { font-style: normal; }
.fa b.v { font-weight: 700; font-style: normal; }
.fa .work { min-height: 3.6em; padding: 16px 20px; background: var(--fa-sunken); border-top: 1px solid var(--fa-line); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1.3em; font-size: clamp(11px, 1.4vw, 15px); transition: min-height .35s ease; }
.fa.open .work { min-height: 31em; }
.fa .work .hint { color: var(--fa-muted); font-size: 14px; text-align: center; }
.fa .work .t { opacity: 0; transform: translateY(.3em); transition: opacity .3s, transform .3s; }
.fa .work .t.on { opacity: 1; transform: none; }
.fa .stepline { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 8px 12px; font-size: 14px; font-weight: 500; text-align: center; min-height: 1.8em; }
.fa .stepline .tag { font-family: var(--fa-text); font-size: 12px; font-weight: 600; letter-spacing: .05em; text-transform: uppercase; padding: 3px 10px; border-radius: 999px; color: var(--on-color); background: var(--c); white-space: nowrap; }
.fa .calc { display: flex; flex-direction: column; align-items: center; gap: 1.6em; max-width: 100%; }
.fa .sumrow { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: .5em .35em; max-width: 100%; }
.fa .sumrow .resbox { font-size: 1.15em; min-width: 3.6em; height: 1.85em; }
.fa .pv.pvb.full, .fa .chipf.b { background: var(--fa-surface); box-shadow: inset 0 0 0 1.5px var(--fa-ink); color: var(--fa-ink); }
.fa .sumrow .op2 { color: var(--fa-muted); font-size: 1.15em; font-weight: 500; }
.fa .pv { width: 3.3em; height: 2em; border-radius: .35em; display: grid; place-items: center; outline: 1px dashed color-mix(in srgb, var(--fa-muted) 55%, transparent); outline-offset: -1px; font-family: var(--fa-math); font-size: 1.05em; font-variant-numeric: tabular-nums; color: var(--on-color); }
.fa .pv > span { opacity: 0; }
.fa .pv.full { outline: none; background: linear-gradient(var(--x) 50%, var(--c) 50%); }
.fa .pv.full > span { opacity: 1; }
.fa .chipf.p { background: linear-gradient(var(--x) 50%, var(--c) 50%); }
.fa .col { gap: .25em; padding: .4em .7em; }
.fa .r { display: grid; grid-template-columns: 3.4em 1em 3.4em; align-items: center; gap: .3em; height: 1.9em; border-radius: .4em; transition: box-shadow .2s; }
.fa .r.hot { box-shadow: 0 0 0 .2em var(--fa-sunken), 0 0 0 calc(.2em + 1.5px) var(--fa-ink); }
.fa .slot { height: 100%; border-radius: .35em; display: grid; place-items: center; outline: 1px dashed color-mix(in srgb, var(--fa-muted) 55%, transparent); outline-offset: -1px; font-family: var(--fa-math); font-size: 1.05em; font-variant-numeric: tabular-nums; color: var(--on-color); }
.fa .slot > span { opacity: 0; }
.fa .slot.full { outline: none; }
.fa .slot.full > span { opacity: 1; }
.fa .slot.x.full { background: var(--x); }
.fa .slot.w.full { background: var(--c); }
.fa .r .sign { text-align: center; color: var(--fa-muted); line-height: 1; }
.fa .resbox { display: inline-grid; place-items: center; min-width: 4em; height: 2.3em; padding: 0 .7em; border-radius: .45em; background: linear-gradient(var(--x) 50%, var(--c) 50%); color: var(--on-color); font-family: var(--fa-math); font-size: 1.3em; font-variant-numeric: tabular-nums; }
.fa .flyer { position: absolute; left: 0; top: 0; z-index: 3; pointer-events: none; box-shadow: 0 .25em .9em rgb(0 0 0 / .2); }
.fa .chipf { display: grid; place-items: center; border-radius: .35em; font-family: var(--fa-math); font-variant-numeric: tabular-nums; color: var(--on-color); }
.fa .chipf.x { background: var(--x); }
.fa .chipf.w { background: var(--c); }
.fa .flyer.resbox { min-width: 0; padding: 0; }
.fa .calc-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 1.6em 2.4em; }
.fa .proj { display: grid; justify-items: center; gap: .5em; width: min(250px, 100%); font-family: var(--fa-text); }
.fa .proj svg { display: block; width: 100%; height: auto; border-radius: 8px; background: #0d1117; }
.fa .proj .el { transition: opacity .35s; }
.fa .proj .el.off { opacity: 0; }
.fa .proj-read { font-size: 13px; color: var(--fa-muted); text-align: center; line-height: 1.4; min-height: 2.8em; }
.fa .proj-read b { font-family: var(--fa-math); font-size: 1.35em; color: var(--fa-ink); font-variant-numeric: tabular-nums; }
.fa .proj-note { font-size: 11.5px; color: var(--fa-muted); text-align: center; line-height: 1.4; max-width: 24em; }
@media (prefers-reduced-motion: reduce) {
  .fa .cell, .fa .band, .fa .work, .fa .work .t, .fa { transition: none; }
  .fa .out .cell.land { animation: none; }
}`;

  function mount(fig) {
    // Example numbers. The bias for each filter is derived so the total equals the score shown in the output vector.
    const X = [0.5, -1.0, 0.8, 0.2, -0.3, 1.0, 0.0, -0.6, 0.4, 0.9];
    const FILTERS = [
      { k: '1',  cls: 'f1',  color: 'var(--f1)',  out: 31,  w: [0.2, -0.1, 0.3, 0.5, -0.4, 0.1, 0.7, 0.2, -0.3, 0.1] },
      { k: '2',  cls: 'f2',  color: 'var(--f2)',  out: -48, w: [0.2, 0.3, -0.4, 0.1, 0.5, -0.2, 0.6, 0.1, 0.3, -0.1] },
      null, // rows 3 to 19, drawn as dots
      { k: '20', cls: 'f20', color: 'var(--f20)', out: 33,  w: [-0.1, -0.2, 0.1, 0.4, 0.3, 0.2, -0.5, -0.1, 0.5, -0.2] },
    ];
    const COLS = ['1', '2', null, '10'];
    const N = X.length;
    const IDLE = 'Hover over a score';
    const HINT = '<span class="hint">Hover over a score in the output vector, or tap it, to see how it was calculated.</span>';

    const minus = s => s.replace('-', '−');
    const d1 = v => minus(v.toFixed(1));            // inputs and weights
    const d2 = n => minus((n / 100).toFixed(2));    // hundredths, kept as integers so the sums are exact
    FILTERS.forEach(f => {
      if (!f) return;
      f.p = f.w.map((w, j) => Math.round(w * 10) * Math.round(X[j] * 10));
      f.sum = f.p.reduce((a, b) => a + b, 0);
      f.bias = f.out - f.sum;
    });

    const sym = (base, sub) => `<span class="fsym"><i>${base}</i><span class="scr"><span>${sub}</span></span></span>`;
    const cell = (html, extra = '') => `<div class="cell ${extra}"><span>${html}</span></div>`;
    const side = html => `<div class="side">${html}</div>`;
    const term = (bracket, name, shape) => `<div class="term">${bracket}<div class="cap"><b>${name}</b>${shape}</div></div>`;

    fig.innerHTML = `
      <div class="fig-head"><span class="fig-title">One dot product per filter</span><span class="status">${IDLE}</span></div>
      <div class="scroller"><div class="eq" role="group" aria-label="The input vector x, with 10 entries, is dotted with each of the 20 rows of the weight matrix W_xh. Adding the bias vector gives 20 output scores."></div></div>
      <div class="work" aria-live="off"></div>`;
    const eq = fig.querySelector('.eq'), work = fig.querySelector('.work'), status = fig.querySelector('.status');

    eq.innerHTML =
      side('<span class="label"><b class="v">x</b> =</span>') +
      term(`<div class="br xvec">${COLS.map(c => c ? cell(sym('x', c), 'v') : cell('⋮', 'dotsrow')).join('')}</div>`, 'Input', '10 values') +
      side('<span class="op">·</span>') +
      side('<span class="label"><b class="v">W</b><span class="scr plain"><span>xh</span></span> =</span>') +
      term(`<div class="br wmat">${FILTERS.map(f => f
        ? `<div class="band ${f.cls}">${COLS.map(c => `<div class="w"><span>${c ? sym('w', f.k + ',' + c) : '⋯'}</span></div>`).join('')}</div>`
        : `<div class="band dotsrow">${['⋮', '⋮', '⋱', '⋮'].map(d => `<div class="w"><span>${d}</span></div>`).join('')}</div>`
      ).join('')}</div>`, 'Filters', '20 rows × 10 weights') +
      side('<span class="op">+</span>') +
      term(`<div class="br bias">${FILTERS.map(f => f ? cell(sym('b', f.k)) : cell('⋮', 'dotsrow')).join('')}</div>`, 'Bias', '20 values') +
      side('<span class="op">=</span>') +
      term(`<div class="br out">${FILTERS.map((f, r) => f
        ? `<div class="cell v" data-r="${r}" tabindex="0" role="button" aria-label="Show how the score ${d2(f.out)} from filter ${f.k} is calculated" style="--c:${f.color}"><span>${d2(f.out)}</span></div>`
        : cell('⋮', 'dotsrow')).join('')}</div>`, 'Output', '20 scores · hover one');
    work.innerHTML = HINT;

    const xVec = eq.querySelector('.xvec');
    const xCells = [...xVec.children];
    const bands = [...eq.querySelectorAll('.wmat .band')];
    const bCells = [...eq.querySelectorAll('.bias .cell')];
    const oCells = [...eq.querySelectorAll('.out .cell')];
    // Entries 3 to 9 are hidden behind the dots in the equation, so they come out of the dots cell.
    const srcIndex = j => j < 2 ? j : j === N - 1 ? 3 : 2;

    // The worked calculation: an empty 10-row column to load, then sum + bias = score.
    const stage = f => `
      <div class="stepline"><span class="tag">Filter ${f.k}</span></div>
      <div class="calc">
        <div class="calc-top">
        <div class="term">
          <div class="br col">${X.map((x, j) => `
            <div class="r">
              <span class="slot x" data-j="${j}"><span>${d1(x)}</span></span>
              <span class="sign t" data-mul="${j}">×</span>
              <span class="slot w" data-j="${j}"><span>${d1(f.w[j])}</span></span>
            </div>`).join('')}
          </div>
          <div class="cap"><b>Input × filter ${f.k}</b>one pair per row</div>
        </div>
        <div class="proj">
          <svg viewBox="0 0 250 230" role="img" aria-label="The input and filter ${f.k} drawn as arrows in the plane they span, with the input's shadow on the filter"></svg>
          <div class="proj-read" aria-live="off"></div>
          <div class="proj-note">Both vectors have 10 dimensions, so they're drawn in the 2D plane they span. That keeps their lengths and the angle between them, so the dot product shown here is exact.</div>
        </div>
        </div>
        <div class="sumrow">
          ${f.p.map((p, j) => `${j ? `<span class="op2 t" data-plus="${j}">+</span>` : ''}<span class="pv"><span>${d2(p)}</span></span>`).join('')}
          <span class="op2 t" data-s="plus">+</span>
          <span class="pv pvb"><span>${d2(f.bias)}</span></span>
          <span class="op2 t" data-s="res">=</span>
          <span class="resbox t" data-s="res">${d2(f.out)}</span>
        </div>
      </div>`;

    // The dot product as geometry. x and the filter w are 10-D, so we draw them in the plane they span:
    // e1 along w, e2 along the part of x perpendicular to w. Lengths and the angle between x and w are exact there.
    // While the sum is built, the input arrow is x with only its first k entries filled in, shown by its projection
    // onto that plane. Because w lies in the plane, that projection's dot product with w is exactly the running sum.
    function projector(f, host) {
      const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
      const w = f.w, nw = Math.sqrt(dot(w, w)), e1 = w.map(v => v / nw);
      const a = dot(X, e1), perp = X.map((v, i) => v - a * e1[i]), np = Math.sqrt(dot(perp, perp)) || 1, e2 = perp.map(v => v / np);
      const part = k => { const xk = X.map((v, i) => i < k ? v : 0); return [dot(xk, e1), dot(xk, e2)]; };
      // turn the plane so the filter points up and to the right rather than along an axis
      const rot = 28 * Math.PI / 180, R = ([u, v]) => [u * Math.cos(rot) - v * Math.sin(rot), u * Math.sin(rot) + v * Math.cos(rot)];
      const all = [[0, 0], [nw, 0], ...Array.from({ length: N + 1 }, (_, k) => part(k))].map(R);
      const W = 250, H = 230, pad = 30;
      const xs = all.map(p => p[0]), ys = all.map(p => p[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const s = Math.min((W - 2 * pad) / (x1 - x0 || 1), (H - 2 * pad - 10) / (y1 - y0 || 1));
      const ox = (W - (x1 - x0) * s) / 2 - x0 * s, oy = (H - 10 + (y1 - y0) * s) / 2 + y0 * s;
      const P = p => { const [u, v] = R(p); return [ox + u * s, oy - v * s]; };
      const svg = host.querySelector('svg'), read = host.querySelector('.proj-read');
      const xc = '#a6e3c0', wc = getComputedStyle(fig).getPropertyValue(`--${f.cls}`).trim() || '#a9ccff';
      const head = (b, a, c) => {
        const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, h = Math.min(10, L * 0.5);
        return `${b[0]},${b[1]} ${b[0] - ux * h - uy * h * 0.45},${b[1] - uy * h + ux * h * 0.45} ${b[0] - ux * h + uy * h * 0.45},${b[1] - uy * h - ux * h * 0.45}`;
      };
      const O = P([0, 0]), Wt = P([nw, 0]), Xt = P(part(N));
      // the filter's line, extended both ways, is where every shadow falls
      const far = t => P([t, 0]);
      svg.innerHTML = `
        <line class="el wl off" x1="${far(-9)[0]}" y1="${far(-9)[1]}" x2="${far(9)[0]}" y2="${far(9)[1]}" stroke="${wc}" stroke-opacity=".25" stroke-dasharray="3 4"/>
        <g class="el xg off"><line x1="${O[0]}" y1="${O[1]}" x2="${Xt[0]}" y2="${Xt[1]}" stroke="${xc}" stroke-opacity=".35" stroke-width="2" stroke-dasharray="4 4"/>
          <text x="${Xt[0] + 6}" y="${Xt[1] - 6}" fill="${xc}" fill-opacity=".6" font-size="12" font-style="italic" font-family="var(--font-math)">x</text></g>
        <g class="el wg off"><line x1="${O[0]}" y1="${O[1]}" x2="${Wt[0]}" y2="${Wt[1]}" stroke="${wc}" stroke-width="3"/>
          <polygon points="${head(Wt, O)}" fill="${wc}"/>
          <text x="${Wt[0] + 6}" y="${Wt[1] + 14}" fill="${wc}" font-size="12" font-style="italic" font-family="var(--font-math)">filter ${f.k}</text></g>
        <line class="el sh off" stroke="${xc}" stroke-width="7" stroke-opacity=".55" stroke-linecap="round"/>
        <line class="el dr off" stroke="#e6ebf2" stroke-opacity=".7" stroke-dasharray="3 3"/>
        <g class="el xp off"><line stroke="${xc}" stroke-width="3"/><polygon fill="${xc}"/></g>
        <circle cx="${O[0]}" cy="${O[1]}" r="3" fill="#e6ebf2"/>`;
      const $ = sel => svg.querySelector(sel);
      const on = (sel, v = true) => $(sel).classList.toggle('off', !v);
      let cur = [0, 0];
      // draw the input arrow at plane point q, its shadow on the filter's line, and the dashed drop between them
      const draw = q => {
        cur = q;
        const T = P(q), S = P([q[0], 0]);
        const xl = $('.xp line'); xl.setAttribute('x1', O[0]); xl.setAttribute('y1', O[1]); xl.setAttribute('x2', T[0]); xl.setAttribute('y2', T[1]);
        $('.xp polygon').setAttribute('points', head(T, O));
        const sh = $('.sh'); sh.setAttribute('x1', O[0]); sh.setAttribute('y1', O[1]); sh.setAttribute('x2', S[0]); sh.setAttribute('y2', S[1]);
        const dr = $('.dr'); dr.setAttribute('x1', T[0]); dr.setAttribute('y1', T[1]); dr.setAttribute('x2', S[0]); dr.setAttribute('y2', S[1]);
        const tiny = Math.hypot(T[0] - O[0], T[1] - O[1]) < 3;
        on('.xp', !tiny); on('.sh', !tiny); on('.dr', !tiny);
      };
      const sumTo = k => f.p.slice(0, k).reduce((a, b) => a + b, 0);
      return {
        showX() { on('.xg'); read.innerHTML = `Input <i>x</i>: length ${(Math.sqrt(dot(X, X))).toFixed(2)}`; },
        showW() {
          on('.wl'); on('.wg');
          const cos = a / Math.sqrt(dot(X, X));
          read.innerHTML = `Filter ${f.k}: length ${nw.toFixed(2)}, at ${Math.round(Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI)}° to <i>x</i>`;
        },
        // grow the input to its first k entries; the shadow on the filter, times the filter's length, is the running sum
        step(k, ms) {
          const from = cur, to = part(k), t0 = performance.now(), D = still.matches ? 1 : ms;
          read.innerHTML = `<i>x</i> · filter so far, after ${k} of ${N} entries: <b>${d2(sumTo(k))}</b>`;
          return new Promise(res => {
            const tick = now => {
              const p = Math.min(1, (now - t0) / D), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
              draw([from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e]);
              if (p < 1) requestAnimationFrame(tick); else res();
            };
            requestAnimationFrame(tick);
          });
        },
        done() { read.innerHTML = `<i>x</i> · filter ${f.k} = <b>${d2(f.sum)}</b><br>shadow of <i>x</i> on the filter × the filter's length`; },
        score() { read.innerHTML = `score = <i>x</i> · filter + bias = ${d2(f.sum)} + (${d2(f.bias)}) = <b>${d2(f.out)}</b>`; },
      };
    }

    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let run = 0, current = -1, finished = false;

    function clear() {
      fig.querySelectorAll('.flyer').forEach(n => n.remove());
      eq.querySelectorAll('.active, .pending, .land, .current, .lit').forEach(n => n.classList.remove('active', 'pending', 'land', 'current', 'lit'));
    }

    function stop() {
      if (current < 0) return;
      run++; current = -1; finished = false;
      clear();
      fig.classList.remove('open', 'playing');
      status.textContent = IDLE;
      work.innerHTML = HINT;
    }

    async function play(r) {
      const f = FILTERS[r];
      const id = ++run;
      current = r; finished = false;
      const alive = () => run === id;
      const wait = ms => new Promise((res, rej) => setTimeout(() => alive() ? res() : rej(), ms));
      const show = sel => work.querySelectorAll(sel).forEach(el => el.classList.add('on'));

      // Move `node` from the centre of `from` onto `to`, then hand over to `landed`.
      const fly = (node, from, to, { ms = 700, delay = 0, font = to, landed } = {}) => {
        const o = fig.getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
        const start = `translate(${a.left + a.width / 2 - b.width / 2 - o.left}px, ${a.top + a.height / 2 - b.height / 2 - o.top}px)`;
        const end = `translate(${b.left - o.left}px, ${b.top - o.top}px)`;
        node.classList.add('flyer');
        node.style.setProperty('--c', f.color);
        node.style.width = b.width + 'px';
        node.style.height = b.height + 'px';
        node.style.fontSize = getComputedStyle(font).fontSize;
        fig.appendChild(node);
        node.animate(
          [{ transform: start, opacity: 0 }, { opacity: 1, offset: .15 }, { transform: end, opacity: 1 }],
          { duration: still.matches ? 1 : ms, delay: still.matches ? 0 : delay, easing: 'cubic-bezier(.45,.05,.25,1)', fill: 'both' }
        ).finished.then(() => { node.remove(); if (alive() && landed) landed(); }, () => {});
      };
      const chip = (kind, text) => {
        const el = document.createElement('div');
        el.className = 'chipf ' + kind;
        el.textContent = text;
        return el;
      };
      const GAP = 110, FLIGHT = 700, LOADED = (N - 1) * GAP + FLIGHT;

      clear();
      const band = bands[r], bCell = bCells[r], oCell = oCells[r];
      fig.classList.add('open', 'playing');
      status.textContent = `Calculating the score for filter ${f.k}`;
      oCell.classList.add('pending', 'current', 'lit');
      band.classList.add('lit');
      work.style.setProperty('--c', f.color);
      work.innerHTML = stage(f);
      const xSlots = [...work.querySelectorAll('.slot.x')], wSlots = [...work.querySelectorAll('.slot.w')];
      const pj = projector(f, work.querySelector('.proj'));

      try {
        await wait(500);

        // 1. The 10 input values move out of the input vector into the empty column.
        xVec.classList.add('active');
        X.forEach((x, j) => fly(chip('x', d1(x)), xCells[srcIndex(j)], xSlots[j], {
          ms: FLIGHT, delay: j * GAP, landed: () => xSlots[j].classList.add('full'),
        }));
        await wait(LOADED + 600);
        xVec.classList.remove('active');
        pj.showX();

        // 2. The filter's 10 weights follow, so every row holds one input-times-weight pair.
        band.classList.add('active');
        await wait(350);
        f.w.forEach((w, j) => fly(chip('w', d1(w)), band.children[srcIndex(j)], wSlots[j], {
          ms: FLIGHT, delay: j * GAP, landed: () => { wSlots[j].classList.add('full'); show(`[data-mul="${j}"]`); },
        }));
        await wait(LOADED + 600);
        pj.showW();
        await wait(900);

        // 3. One by one, each row is multiplied and its product joins a single long sum,
        // and the input arrow on the right gains that entry, so its shadow on the filter tracks the running sum.
        const rows = [...work.querySelectorAll('.r')], pvs = [...work.querySelectorAll('.pv:not(.pvb)')];
        for (let j = 0; j < N; j++) {
          if (j) rows[j - 1].classList.remove('hot');
          rows[j].classList.add('hot');
          show(`[data-plus="${j}"]`);
          fly(chip('p', d2(f.p[j])), rows[j], pvs[j], { ms: 600, landed: () => pvs[j].classList.add('full') });
          pj.step(j + 1, 420);
          await wait(620);
        }
        await wait(300);
        rows[N - 1].classList.remove('hot');
        pj.done();
        await wait(400);

        // 4. The bias comes down from the bias vector and joins the end of the sum.
        bCell.classList.add('active');
        show('[data-s="plus"]');
        const bv = work.querySelector('.pvb');
        fly(chip('b', d2(f.bias)), bCell, bv, { ms: 800, landed: () => bv.classList.add('full') });
        await wait(1300);
        show('[data-s="res"]');
        pj.score();
        await wait(1100);

        // 5. The finished score goes up into its slot in the output vector.
        const res = work.querySelector('.resbox');
        const resFly = res.cloneNode(true);
        resFly.classList.remove('t');
        fly(resFly, res, oCell, { ms: 850, font: oCell.firstElementChild, landed: () => {
          oCell.classList.remove('pending');
          oCell.classList.add('land');
          band.classList.remove('active'); bCell.classList.remove('active');
        } });
        await wait(1000);
        finished = true;
        status.textContent = `Score for filter ${f.k}`;
      } catch (e) { /* superseded by another score, or stopped */ }
    }

    oCells.forEach((cellEl, r) => {
      if (!FILTERS[r]) return;
      const start = () => { if (current !== r || finished) play(r); };
      cellEl.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') start(); });
      cellEl.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') play(r); });
      cellEl.addEventListener('focus', () => { if (cellEl.matches(':focus-visible')) start(); });
      cellEl.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(r); }
        if (e.key === 'Escape') stop();
      });
    });
    // The calculation stays up while the pointer is anywhere on the figure, so it can be read.
    fig.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') stop(); });
    document.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && !fig.contains(e.target)) stop(); });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);
    document.querySelectorAll('[data-filters20]').forEach(mount);
  });
})();
