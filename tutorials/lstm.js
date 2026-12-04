// Helpers for the LSTM tutorial pages: the board-style equations (symbolic filter matrices, tinted column vectors,
// activation curves), the worked numbers for one LSTM step, and the token-by-token traces.
(() => {
  const sigmoid = z => 1 / (1 + Math.exp(-z));
  const ACT = { sigmoid, tanh: Math.tanh };
  const fmt = (v, d = 4) => (Math.abs(v) < 5e-5 ? 0 : v).toFixed(d).replace('-', '−');
  const ROW = ['t-r1', 't-r2', 't-pk'];           // filter 1, filter 2, filter 20
  const ROW_C = ['#58c4dd', '#c59bff', '#ff8fd0']; // the same three, on the dark curve plot

  // The pre-activations from the boards (features 1, 2 and 20 of 20). Everything after them is computed here,
  // so each step's output is exactly the next step's input.
  const PRE = {
    f: { in: [0.31, -0.48, 0.33], stm: [-0.24, 0.57, -0.19] },
    p: { in: [0.42, -0.17, 0.68], stm: [-0.24, 0.57, -0.19] },
    i: { in: [-0.53, 0.29, -0.11], stm: [0.15, 0.64, -0.38] },
    o: { in: [-0.73, 1.24, -0.19], stm: [0.86, -0.45, 2.17] },
  };
  const C_OLD = [0.42, -1.15, 3.08];
  const sum = k => PRE[k].in.map((v, j) => v + PRE[k].stm[j]);
  const f = sum('f').map(sigmoid), p = sum('p').map(Math.tanh), i = sum('i').map(sigmoid), o = sum('o').map(sigmoid);
  const kept = C_OLD.map((c, j) => c * f[j]);
  const gated = p.map((v, j) => v * i[j]);
  const cNew = kept.map((v, j) => v + gated[j]);
  const squashed = cNew.map(Math.tanh);
  const h = squashed.map((v, j) => v * o[j]);
  const V = { PRE, C_OLD, sum, f, p, i, o, kept, gated, cNew, squashed, h };

  // ---------- equation pieces ----------
  const sym = (base, sup, sub) => `<span class="sym">${base}<span class="ss"><span>${sup ? `(${sup})` : '&nbsp;'}</span><span>${sub}</span></span></span>`;
  const bv = (name, sub) => `<span class="bv">${name}<sub>${sub}</sub></span>`;
  const op = s => `<span class="op">${s}</span>`;

  // A column of three values (features 1, 2, 20) with ⋮ between. `tints` colours each entry; `cls` tints the whole vector.
  function col(vals, { tints = [], cls = '', d = 4, raw = false } = {}) {
    const cell = (v, k) => `<span class="${tints[k] || ''}">${raw ? v : fmt(v, d)}</span>`;
    return `<span class="mx c1 ${cls ? 'fill ' + cls : ''}">${cell(vals[0], 0)}${cell(vals[1], 1)}<span class="dots">⋮</span>${cell(vals[2], 2)}</span>`;
  }

  // W x + b = out, with W drawn as 20 filters (rows) over n inputs.
  function linear(el, { src, gate, out }) {
    const isIn = src === 'in', n = isIn ? 10 : 20, w = isIn ? 'w' : 'u', v = isIn ? 'x' : 's';
    const rows = [[1, ROW[0]], [2, ROW[1]], null, [20, ROW[2]]].map(r => r
      ? [1, 2, null, n].map(c => `<span class="${r[1]}">${c ? sym(w, gate, `${r[0]},${c}`) : '⋯'}</span>`).join('')
      : '<span class="dots">⋮</span><span class="dots">⋮</span><span class="dots">⋱</span><span class="dots">⋮</span>').join('');
    const vec = `<span class="mx c1 fill l-in"><span>${sym(v, '', 1)}</span><span>${sym(v, '', 2)}</span><span class="dots">⋮</span><span>${sym(v, '', n)}</span></span>`;
    const k = `${isIn ? 'in' : 'stm'},${gate}`;
    el.innerHTML = `<div class="eqscroll"><span class="eqn">
      ${lab(`<span class="mx c4">${rows}</span>`, `${bv('W', k)}: 20 filters × ${n}`)} ${op('·')}
      ${lab(vec, bv(isIn ? 'x' : 'h', isIn ? 'in' : 'stm'))} ${op('+')}
      ${lab(bv('b', k), 'bias')} ${op('=')}
      ${lab(col(out, { tints: ROW, d: 2 }), '20 scores')}</span></div>`;
  }
  const lab = (html, caption) => `<span class="lab">${html}<span class="cap">${caption}</span></span>`;

  // An activation curve with the three features marked where they land.
  function curve(fn, xs) {
    const W = 210, H = 130, pad = 14;
    const [x0, x1, y0, y1] = fn === 'sigmoid' ? [-6, 6, 0, 1] : [-3, 3, -1, 1];
    const X = x => pad + (x - x0) / (x1 - x0) * (W - 2 * pad), Y = y => H - pad - (y - y0) / (y1 - y0) * (H - 2 * pad);
    const pts = Array.from({ length: 61 }, (_, k) => x0 + (x1 - x0) * k / 60).map(x => `${X(x)},${Y(ACT[fn](x))}`).join(' ');
    const ax = `<line x1="${X(x0)}" y1="${Y(0)}" x2="${X(x1)}" y2="${Y(0)}" stroke="rgba(230,235,242,0.5)"/><line x1="${X(0)}" y1="${Y(y0)}" x2="${X(0)}" y2="${Y(y1)}" stroke="rgba(230,235,242,0.5)"/>`;
    const guide = fn === 'sigmoid' ? `<line x1="${X(x0)}" y1="${Y(1)}" x2="${X(x1)}" y2="${Y(1)}" stroke="rgba(230,235,242,0.18)" stroke-dasharray="3 3"/>` : '';
    const marks = xs.map((x, k) => `<line x1="${X(x)}" y1="${Y(0)}" x2="${X(x)}" y2="${Y(ACT[fn](x))}" stroke="${ROW_C[k]}" stroke-dasharray="2 2" opacity="0.8"/><circle cx="${X(x)}" cy="${Y(ACT[fn](x))}" r="3.5" fill="${ROW_C[k]}"/>`).join('');
    const lab = `<text x="${W - 6}" y="14" text-anchor="end" fill="#aab6c8" font-family="var(--font-math)" font-style="italic" font-size="12">${fn === 'sigmoid' ? 'σ(z): output in (0, 1)' : 'tanh(z): output in (−1, 1)'}</text>`;
    return `<svg class="curve" viewBox="0 0 ${W} ${H}" role="img" aria-label="${fn} curve with the three features marked">${ax}${guide}<polyline points="${pts}" fill="none" stroke="#58c4dd" stroke-width="2"/>${marks}${lab}</svg>`;
  }

  // filtered input + filtered STM = sum → activation curve → result
  function activate(el, { gate, fn, cls, cap }) {
    const s = sum(gate), out = s.map(ACT[fn]);
    el.innerHTML = `<div class="eqscroll"><span class="eqn">
      ${lab(col(PRE[gate].in, { tints: ROW, d: 2 }), 'filtered input')} ${op('+')}
      ${lab(col(PRE[gate].stm, { tints: ROW, d: 2 }), 'filtered STM')} ${op('=')}
      ${lab(col(s, { d: 2 }), 'sum')} ${op('→')} ${lab(curve(fn, s), fn)} ${op('=')}
      ${lab(col(out, { cls }), cap)}</span></div>`;
  }

  // a op b = c, element by element; each term is { vals, cls, cap }
  function product(el, [a, b, c], opSym = '×') {
    const t = x => lab(col(x.vals, { cls: x.cls, d: x.d ?? 4 }), x.cap || '');
    el.innerHTML = `<div class="eqscroll"><span class="eqn">${t(a)} ${op(opSym)} ${t(b)} ${op('=')} ${t(c)}</span></div>`;
  }

  // ---------- token traces for the worked examples ----------
  // Each token: { t, cand, i, f }. LTM slot 1 follows c = f·c + i·cand from zero. `what` (optional) is a counterfactual series.
  function trace(el, tokens, { what, whatLabel } = {}) {
    let c = 0;
    const rows = tokens.map(k => { const before = c; c = k.f * c + k.i * k.cand; return { ...k, before, c }; });
    let cw = 0;
    const alt = what ? tokens.map((k, j) => { const w = { ...k, ...(what[j] || {}) }; cw = w.f * cw + w.i * w.cand; return cw; }) : null;

    const colW = 132, left = 150, W = left + colW * tokens.length + 16;
    const laneH = 46, top = 34, lanes = ['Candidate (slot 1)', 'Input gate', 'Forget gate'];
    const chartTop = top + laneH * 3 + 26, chartH = 150, H = chartTop + chartH + 34;
    const cx = j => left + colW * j + colW / 2;
    const vmax = Math.max(1, ...rows.map(r => Math.abs(r.c)), ...(alt || []).map(Math.abs));
    const cy = v => chartTop + chartH / 2 - v / vmax * (chartH / 2 - 12);
    const txt = (x, y, s, a = {}) => `<text x="${x}" y="${y}" fill="${a.c || '#e6ebf2'}" font-size="${a.size || 12}" text-anchor="${a.anchor || 'middle'}" font-family="${a.font || 'var(--font-code)'}"${a.italic ? ' font-style="italic"' : ''}>${s}</text>`;
    let s = '';

    tokens.forEach((k, j) => {
      s += txt(cx(j), 20, `"${k.t}"`, { font: 'var(--font-math)', italic: true, size: 14, c: '#ffd84d' });
      s += `<line x1="${left + colW * j}" y1="28" x2="${left + colW * j}" y2="${H - 8}" stroke="rgba(230,235,242,0.07)"/>`;
    });
    lanes.forEach((name, li) => {
      const y = top + laneH * li + laneH / 2;
      s += txt(12, y + 4, name, { anchor: 'start', font: 'var(--font-ui)', c: '#aab6c8' });
      rows.forEach((r, j) => {
        // Bar on the left of the column, value on the right, so the two never overlap.
        const v = [r.cand, r.i, r.f][li], color = ['#f4a261', '#ffd84d', '#fc8a75'][li], bw = colW - 58;
        const x0 = left + colW * j + 8;
        if (li === 0) {
          const mid = x0 + bw / 2, w = Math.abs(v) * bw / 2;
          s += `<line x1="${mid}" y1="${y - 10}" x2="${mid}" y2="${y + 10}" stroke="rgba(230,235,242,0.4)"/>`;
          s += `<rect x="${v < 0 ? mid - w : mid}" y="${y - 7}" width="${w}" height="14" rx="2" fill="${color}"/>`;
        } else {
          s += `<rect x="${x0}" y="${y - 7}" width="${bw}" height="14" rx="2" fill="rgba(230,235,242,0.08)"/>`;
          s += `<rect x="${x0}" y="${y - 7}" width="${v * bw}" height="14" rx="2" fill="${color}"/>`;
        }
        s += txt(left + colW * (j + 1) - 6, y + 4, (v > 0 && li === 0 ? '+' : '') + fmt(v, 2), { anchor: 'end', size: 11, c: '#c9d2de' });
      });
    });

    // LTM slot 1 over time
    s += txt(12, chartTop + 4, 'LTM slot 1', { anchor: 'start', font: 'var(--font-ui)', c: '#aab6c8' });
    s += txt(12, chartTop + 20, 'c = f·c + i·cand', { anchor: 'start', size: 10.5, c: '#66758c' });
    s += `<line x1="${left}" y1="${cy(0)}" x2="${W - 10}" y2="${cy(0)}" stroke="rgba(230,235,242,0.35)"/>`;
    s += txt(left - 6, cy(0) + 4, '0', { anchor: 'end', size: 10, c: '#66758c' });
    if (alt) {
      s += `<polyline points="${[`${left},${cy(0)}`, ...alt.map((v, j) => `${cx(j)},${cy(v)}`)].join(' ')}" fill="none" stroke="#8593a8" stroke-width="1.6" stroke-dasharray="5 4"/>`;
      alt.forEach((v, j) => { s += `<circle cx="${cx(j)}" cy="${cy(v)}" r="3" fill="#8593a8"/>`; });
      s += txt(cx(alt.length - 1) + 8, cy(alt[alt.length - 1]) + (alt[alt.length - 1] > rows[rows.length - 1].c ? -10 : 18), fmt(alt[alt.length - 1], 2), { anchor: 'middle', size: 11, c: '#8593a8' });
    }
    s += `<polyline points="${[`${left},${cy(0)}`, ...rows.map((r, j) => `${cx(j)},${cy(r.c)}`)].join(' ')}" fill="none" stroke="#83c167" stroke-width="2.5"/>`;
    rows.forEach((r, j) => {
      s += `<circle cx="${cx(j)}" cy="${cy(r.c)}" r="5" fill="#83c167"/>`;
      s += txt(cx(j), cy(r.c) + (r.c >= 0 ? -10 : 20), fmt(r.c, 2), { size: 12 });
    });
    if (alt) s += txt(W - 12, H - 12, `- - - ${whatLabel}`, { anchor: 'end', font: 'var(--font-ui)', size: 11.5, c: '#8593a8' });
    s += txt(left, H - 12, '— LTM slot 1 with the gates as in the table', { anchor: 'start', font: 'var(--font-ui)', size: 11.5, c: '#83c167' });

    el.innerHTML = `<div class="tablewrap"><svg class="trace" viewBox="0 0 ${W} ${H}" role="img" aria-label="${el.dataset.alt || 'Token-by-token trace of LTM slot 1'}">${s}</svg></div>`;
  }

  window.Lstm = { V, fmt, col, linear, activate, product, curve, trace, ROW };
})();
