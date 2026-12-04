// Shared helpers for the tutorial pages: the top bar and pager, the highlighted RNN source, and a small SVG plotter
// for 2D vector diagrams in the dark 3Blue1Brown style used across the project.
(() => {
  // Pages in reading order. `id` matches each page's <body data-tutorial>; `group` sets the label in the tab bar.
  const TUTORIALS = [
    { id: '1', group: 'RNN', n: 1, file: 'tutorial-1.html', title: 'Matrices as filters' },
    { id: '2', group: 'RNN', n: 2, file: 'tutorial-2.html', title: 'Memory and recurrence' },
    { id: '3', group: 'RNN', n: 3, file: 'tutorial-3.html', title: 'The nonlinearity' },
    { id: '4', group: 'RNN', n: 4, file: 'tutorial-4.html', title: 'The output' },
    { id: 'bptt-1', group: 'BPTT', n: 1, file: 'bptt-1.html', title: 'The unrolled graph' },
    { id: 'bptt-2', group: 'BPTT', n: 2, file: 'bptt-2.html', title: 'How far back?' },
    { id: 'lstm-1', group: 'LSTM', n: 1, file: 'lstm-1.html', title: 'Forget gate' },
    { id: 'lstm-2', group: 'LSTM', n: 2, file: 'lstm-2.html', title: 'Proposed update' },
    { id: 'lstm-3', group: 'LSTM', n: 3, file: 'lstm-3.html', title: 'Input gate and new LTM' },
    { id: 'lstm-4', group: 'LSTM', n: 4, file: 'lstm-4.html', title: 'Output gate and new STM' },
    { id: 'lstm-5', group: 'LSTM', n: 5, file: 'lstm-5.html', title: 'Worked examples' },
  ];
  const label = t => `${t.group} ${t.n}: ${t.title}`;

  const SOURCE = `import numpy as np

class RNN:
    def __init__(self):
        self.h = np.zeros(2)

        self.W_xh = np.array([[1.0, 0.5],
                              [1.0, 1.5]])

        self.W_hh = np.array([[0.5, 0.0],
                              [1.0, 0.0]])

        self.W_hy = np.array([1.0, -1.0])

    def step(self, x):
        memory_part = self.W_hh @ self.h

        input_part = self.W_xh @ x

        self.h = np.maximum(0, memory_part + input_part)

        y = self.W_hy @ self.h

        return y


input = [np.array([1.5, 1]), np.array([0, 1]), np.array([1.2, 0.8])]

rnn = RNN()
for x in input:
    y = rnn.step(x)
    print("x =", x, " h =", rnn.h, " y =", y)`;

  // The LSTM step written the same way. Sizes follow the boards: x has 10 features, the STM and LTM have 20.
  const SOURCE_LSTM = `import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

class LSTM:
    def step(self, x, h_stm, c_ltm):
        # 1. forget gate: how much of each LTM feature to keep, in (0, 1)
        f = sigmoid(self.W_in_f @ x + self.W_stm_f @ h_stm + self.b_f)

        # 2. proposed LTM update: a signed candidate value per feature, in (-1, 1)
        c_prop = np.tanh(self.W_in_p @ x + self.W_stm_p @ h_stm + self.b_p)

        # 3. input gate: how much of each proposed feature to let in, in (0, 1)
        i = sigmoid(self.W_in_i @ x + self.W_stm_i @ h_stm + self.b_i)

        # 4-5. new LTM: the gated old LTM plus the gated proposal
        c_ltm = f * c_ltm + i * c_prop

        # 6. output gate: how much of each squashed LTM feature goes into the STM
        o = sigmoid(self.W_in_o @ x + self.W_stm_o @ h_stm + self.b_o)

        # 7. new STM: the gated, squashed new LTM
        h_stm = o * np.tanh(c_ltm)

        return h_stm, c_ltm`;
  const SOURCES = { rnn: ['RNN', SOURCE], lstm: ['LSTM', SOURCE_LSTM] };

  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function highlight(line) {
    // Tokenise once so later rules never match inside markup an earlier rule produced.
    const re = /(#.*)|("[^"]*")|\b(import|as|class|def|return|for|in|if|None|True|False)\b|\b(self)\b|(\d+\.?\d*)|(@)|([^"#\w@]+|\w+)/g;
    let out = '', m;
    while ((m = re.exec(line))) {
      const [t, com, str, kw, self, num, at] = m;
      if (com) out += `<span class="cm">${esc(com)}</span>`;
      else if (str) out += `<span class="s">${esc(str)}</span>`;
      else if (kw) out += `<span class="k">${kw}</span>`;
      else if (self) out += `<span class="sf">self</span>`;
      else if (num) out += `<span class="n">${num}</span>`;
      else if (at) out += `<span class="at">@</span>`;
      else out += esc(t);
    }
    return out;
  }

  function chrome() {
    const k = TUTORIALS.findIndex(t => t.id === document.body.dataset.tutorial);
    const cur = TUTORIALS[k];
    const top = document.createElement('header');
    top.className = 'top';
    const groups = [...new Set(TUTORIALS.map(t => t.group))];
    top.innerHTML = `<a class="brand" href="../index.html">Stepwise <i>tutorials</i></a>
      <nav class="tabs" aria-label="Tutorials">${groups.map(g => `<span class="grp">${g}</span>` +
        TUTORIALS.filter(t => t.group === g).map(t =>
          `<a href="${t.file}"${t === cur ? ' aria-current="page"' : ''} title="${label(t)}">${t.n}. ${t.title}</a>`).join('')).join('')}</nav>`;
    document.body.prepend(top);

    const prev = TUTORIALS[k - 1], next = TUTORIALS[k + 1];
    const pager = document.createElement('nav');
    pager.className = 'pager';
    pager.setAttribute('aria-label', 'Previous and next tutorial');
    pager.innerHTML = (prev ? `<a href="${prev.file}">← ${label(prev)}</a>` : '') +
      (next ? `<a class="next" href="${next.file}">${label(next)} →</a>` : '');
    document.querySelector('.page').append(pager);

    document.querySelectorAll('details.src').forEach(d => {
      const [name, src] = SOURCES[d.dataset.source || 'rnn'];
      const on = (d.dataset.lines || '').split(',').map(Number);
      const lines = src.split('\n').map((l, i) =>
        `<span class="ln${on.includes(i + 1) ? ' on' : ''}"><span class="no">${i + 1}</span>${highlight(l) || ' '}</span>`);
      d.innerHTML = `<summary>The full ${name} code. This tutorial is about the highlighted lines.</summary><pre><code>${lines.join('')}</code></pre>`;
    });

    // Standalone code listings: <pre class="code" data-lines="3,4">plain source</pre>
    document.querySelectorAll('pre.code').forEach(pre => {
      const on = (pre.dataset.lines || '').split(',').map(Number);
      const src = pre.textContent.replace(/^\n/, '').replace(/\s+$/, '');
      pre.innerHTML = `<code>${src.split('\n').map((l, i) =>
        `<span class="ln${on.includes(i + 1) ? ' on' : ''}">${highlight(l) || ' '}</span>`).join('')}</code>`;
    });
  }

  // ---------- SVG plotter ----------
  const NS = 'http://www.w3.org/2000/svg';
  let uid = 0;
  function el(name, attrs, parent) {
    const e = document.createElementNS(NS, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  /*
    spec = {
      x: [x0, x1], y: [y0, y1], width: px,
      warp: [[a, b], [c, d]]   optional: draw the grid after this linear map, with the original grid faint
      axes: ['h[0]', 'h[1]']   optional axis names
      vecs: [{ to, from, c, label, lp: [dx, dy], anchor, w, dash, op }]
      dots: [{ at, c, r, op }], segs: [{ a, b, c, dash, w }], texts: [{ at, t, c, size, anchor }]
    }
  */
  function plot(target, spec) {
    const [x0, x1] = spec.x, [y0, y1] = spec.y;
    const W = spec.width || 320, u = W / (x1 - x0), H = u * (y1 - y0);
    const X = x => (x - x0) * u, Y = y => (y1 - y) * u;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'plot', role: 'img' });
    if (spec.alt) el('title', {}, svg).textContent = spec.alt;
    const id = 'clip' + (++uid);
    el('rect', { id, x: 0, y: 0, width: W, height: H }, el('clipPath', { id }, el('defs', {}, svg)));
    const g = el('g', { 'clip-path': `url(#${id})` }, svg);

    const line = (a, b, attrs) => el('line', { x1: X(a[0]), y1: Y(a[1]), x2: X(b[0]), y2: Y(b[1]), ...attrs }, g);
    const span = Math.ceil(Math.max(Math.abs(x0), Math.abs(x1), Math.abs(y0), Math.abs(y1))) * 4;
    const grid = (M, stroke, sw) => {
      const ap = ([a, b]) => [M[0][0] * a + M[0][1] * b, M[1][0] * a + M[1][1] * b];
      for (let k = -span; k <= span; k++) {
        if (k === 0) continue;
        line(ap([k, -span]), ap([k, span]), { stroke, 'stroke-width': sw });
        line(ap([-span, k]), ap([span, k]), { stroke, 'stroke-width': sw });
      }
    };
    const I = [[1, 0], [0, 1]];
    if (spec.warp) {
      grid(I, 'rgba(230,235,242,0.08)', 1);
      grid(spec.warp, 'rgba(88,196,221,0.45)', 1);
    } else {
      grid(I, 'rgba(88,196,221,0.28)', 1);
    }
    line([x0, 0], [x1, 0], { stroke: 'rgba(230,235,242,0.7)', 'stroke-width': 1.2 });
    line([0, y0], [0, y1], { stroke: 'rgba(230,235,242,0.7)', 'stroke-width': 1.2 });

    const tick = { fill: 'rgba(230,235,242,0.45)', 'font-size': 10, 'font-family': 'var(--font-code)' };
    if (spec.ticks !== false) {
      for (let k = Math.ceil(x0); k <= x1; k++) if (k) el('text', { ...tick, x: X(k), y: Y(0) + 12, 'text-anchor': 'middle' }, g).textContent = k;
      for (let k = Math.ceil(y0); k <= y1; k++) if (k) el('text', { ...tick, x: X(0) - 5, y: Y(k) + 3.5, 'text-anchor': 'end' }, g).textContent = k;
    }
    if (spec.axes) {
      const s = { fill: 'rgba(230,235,242,0.7)', 'font-size': 12, 'font-family': 'var(--font-math)', 'font-style': 'italic' };
      el('text', { ...s, x: W - 6, y: Y(0) - 6, 'text-anchor': 'end' }, g).textContent = spec.axes[0];
      el('text', { ...s, x: X(0) + 6, y: 13 }, g).textContent = spec.axes[1];
    }

    const labels = [];
    (spec.polys || []).forEach(p => el('polygon', {
      points: p.pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(' '),
      fill: p.fill || 'none', stroke: p.stroke || 'none', 'stroke-width': p.w || 1, opacity: p.op ?? 1,
    }, g));
    (spec.segs || []).forEach(s => line(s.a, s.b, {
      stroke: s.c || '#e6ebf2', 'stroke-width': s.w || 1.4, 'stroke-dasharray': s.dash === false ? '' : (s.dash || '5 4'), opacity: s.op ?? 0.8,
    }));
    (spec.dots || []).forEach(d => {
      el('circle', d.hollow
        ? { cx: X(d.at[0]), cy: Y(d.at[1]), r: d.r || 6, fill: 'none', stroke: d.c, 'stroke-width': 1.5, 'stroke-dasharray': d.dash || '', opacity: d.op ?? 0.9 }
        : { cx: X(d.at[0]), cy: Y(d.at[1]), r: d.r ?? 2.6, fill: d.c, opacity: d.op ?? 0.85 }, g);
      if (d.label) labels.push({ x: X(d.at[0]) + (d.lp ? d.lp[0] : 8), y: Y(d.at[1]) + (d.lp ? d.lp[1] : -8), t: d.label, c: d.lc || d.c,
        anchor: d.anchor || (d.lp && d.lp[0] < 0 ? 'end' : 'start'), size: d.size });
    });

    (spec.vecs || []).forEach(v => {
      const from = v.from || [0, 0];
      const ax = X(from[0]), ay = Y(from[1]), bx = X(v.to[0]), by = Y(v.to[1]);
      const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
      if (len < 1) {
        // A zero vector has no direction, so mark the point instead of drawing an arrow.
        el('circle', { cx: bx, cy: by, r: 5, fill: v.c, stroke: '#0d1117', 'stroke-width': 1.5 }, g);
        if (v.label) labels.push({ x: bx + 8, y: by - 8, t: v.label, c: v.c, anchor: 'start', size: v.size });
        return;
      }
      const w = v.w || 3, head = Math.min(11 + w, len * 0.45), ux = dx / len, uy = dy / len;
      const ex = bx - ux * head * 0.8, ey = by - uy * head * 0.8;
      el('line', { x1: ax, y1: ay, x2: ex, y2: ey, stroke: v.c, 'stroke-width': w, 'stroke-linecap': 'round',
        'stroke-dasharray': v.dash || '', opacity: v.op ?? 1 }, g);
      const hw = head * 0.45;
      el('polygon', { points: `${bx},${by} ${bx - ux * head - uy * hw},${by - uy * head + ux * hw} ${bx - ux * head + uy * hw},${by - uy * head - ux * hw}`,
        fill: v.c, opacity: v.op ?? 1 }, g);
      if (v.label) {
        const [ox, oy] = v.lp || [8, -6];
        labels.push({ x: bx + ox, y: by + oy, t: v.label, c: v.c, anchor: v.anchor || (ox < 0 ? 'end' : 'start'), size: v.size });
      }
    });
    (spec.texts || []).forEach(t => labels.push({ x: X(t.at[0]), y: Y(t.at[1]), t: t.t, c: t.c, anchor: t.anchor || 'middle', size: t.size }));
    labels.forEach(l => {
      // Keep labels inside the plot: estimate the text width and nudge it back from the edges.
      const size = l.size || 13, tw = l.t.length * size * 0.5, pad = 4;
      const lo = { start: pad, middle: pad + tw / 2, end: pad + tw }[l.anchor];
      const hi = { start: W - pad - tw, middle: W - pad - tw / 2, end: W - pad }[l.anchor];
      l.x = Math.min(Math.max(l.x, lo), hi);
      l.y = Math.min(Math.max(l.y, size + 2), H - pad);
      const t = el('text', { x: l.x, y: l.y, fill: l.c || '#e6ebf2', 'text-anchor': l.anchor, 'font-size': l.size || 13,
        'font-family': 'var(--font-math)', 'font-style': 'italic', 'paint-order': 'stroke', stroke: '#0d1117', 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
      t.textContent = l.t;
    });

    const host = typeof target === 'string' ? document.getElementById(target) : target;
    host.appendChild(svg);
    return svg;
  }

  // A deterministic scatter, so the "training example" clouds look the same on every load.
  function cloud(seed, centre, n, spread) {
    let s = seed;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd());
    return Array.from({ length: n }, () => [centre[0] + gauss() * spread, centre[1] + gauss() * spread]);
  }

  window.Tut = { plot, cloud };
  document.addEventListener('DOMContentLoaded', chrome);
})();
