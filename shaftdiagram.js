/* Diagrams of the loads along the shaft (T01, T04 p. 10): the shaft outline with its critical sections,
 * then shear force and bending moment in each plane, the resultant bending moment and the torque.
 * Returns an SVG string drawn with the page colours, for the Calculations tab.
 */

// "V_y" → V with a subscript y (SVG text has no <sub>)
const label = str => str.replace(/([^_]+)_(\S+)/, (m, a, b) => `${a}<tspan baseline-shift="sub" font-size="9">${b}</tspan>`);
const n1 = v => Math.round(v * 10) / 10;

// a: shaftAnalysis(g); g: derive(); tr(key): the translated text of a key
export function shaftDiagramsSvg(g, a, tr) {
  const W = 760, left = 74, right = 16, plotW = W - left - right;
  const x0 = g.x0, x1 = g.x1, X = x => left + (x - x0) / (x1 - x0) * plotW;
  const pts = a.diag.points, eps = 1e-6;
  const edges = [x0, ...pts.filter(p => p > x0 && p < x1), x1];   // the loads split the shaft into stretches
  let out = '', y = 22, dimTop = 0, dimBot = 0;   // dimTop/dimBot: the band of length measurements                                       // room above for the section names

  // ---- shaft outline, true to scale along x; diameters drawn to one common scale ----
  {
    const h = 64, mid = y + h / 2, dMax = Math.max(...g.steps.map(s => 2 * s[2]), g.d);
    const R = d => d / dMax * (h / 2 - 6);
    let path = '';
    const xs = [x0, ...new Set(g.steps.flatMap(s => [s[0], s[1]])), x1].sort((p, q) => p - q);
    for (let i = 0; i < xs.length - 1; i++) {
      const d = a.diag.dia((xs[i] + xs[i + 1]) / 2);
      path += `<rect x="${n1(X(xs[i]))}" y="${n1(mid - R(d))}" width="${n1(X(xs[i + 1]) - X(xs[i]))}" height="${n1(2 * R(d))}" class="sd-shaft"/>`;
    }
    out += path + `<line x1="${left - 6}" y1="${mid}" x2="${W - right + 4}" y2="${mid}" class="sd-centre"/>`;
    // where the parts sit
    [['A', 0], ['B', g.xB], ['C', g.xC], ['D', g.xD]].forEach(([n, x]) => {
      out += `<text x="${n1(X(x))}" y="${y + h + 12}" class="sd-part">${n}</text>`;
    });
    out += `<text x="4" y="${mid + 4}" class="sd-title">${tr('sdShaft')}</text>`;
    y += h + 20;
    // length measurements: each stretch of one diameter, then the distances between the parts, then the whole
    const chain = (marks, yy) => {
      for (let i = 0; i < marks.length - 1; i++) {
        const xa = X(marks[i]), xb = X(marks[i + 1]), len = marks[i + 1] - marks[i];
        if (len < 0.05) continue;
        out += `<line x1="${n1(xa)}" y1="${yy}" x2="${n1(xb)}" y2="${yy}" class="sd-dim"/>`
             + `<text x="${n1((xa + xb) / 2)}" y="${yy - 3}" class="sd-dimval">${n1(len)}</text>`;
      }
      // a short extension line and an oblique tick at every end, so each end is clear even where a section line passes
      marks.forEach(x => { const xx = n1(X(x));
        out += `<line x1="${xx}" y1="${yy - 6}" x2="${xx}" y2="${yy + 6}" class="sd-dim"/>`
             + `<line x1="${n1(X(x) - 3)}" y1="${yy + 3}" x2="${n1(X(x) + 3)}" y2="${yy - 3}" class="sd-tick"/>`; });
    };
    dimTop = y + 4; dimBot = y + 64;
    chain(xs, y + 18);
    chain([x0, ...[0, g.xB, g.xC, g.xD].filter(x => x > x0 + 0.05 && x < x1 - 0.05), x1].sort((p, q) => p - q), y + 38);
    chain([x0, x1], y + 58);
    out += `<text x="4" y="${y + 41}" class="sd-unit">mm</text>`;
    y += 68;
  }

  // ---- one panel: a function of x drawn as a filled curve, with its values written at the loads ----
  const panel = (title, unit, fn, scale, steps) => {
    const h = 74, mid = y + h / 2;
    // the curve, sampled finely inside each stretch so the resultant moment (not a straight line) is right
    const samples = [];
    for (let i = 0; i < edges.length - 1; i++) {
      const a0 = edges[i] + eps, a1 = edges[i + 1] - eps, k = steps ? 1 : 24;
      for (let j = 0; j <= k; j++) samples.push([a0 + (a1 - a0) * j / k, fn(a0 + (a1 - a0) * j / k) / scale]);
    }
    const big = Math.max(1e-9, ...samples.map(s => Math.abs(s[1])));
    const Y = v => mid - v / big * (h / 2 - 8);
    const line = samples.map((s, i) => `${i ? 'L' : 'M'}${n1(X(s[0]))},${n1(Y(s[1]))}`).join(' ');
    out += `<path d="M${n1(X(x0))},${n1(mid)} ${line.replace(/^M/, 'L')} L${n1(X(x1))},${n1(mid)} Z" class="sd-fill"/>`
         + `<path d="${line}" class="sd-line"/>`
         + `<line x1="${left}" y1="${mid}" x2="${W - right}" y2="${mid}" class="sd-axis"/>`
         + `<text x="4" y="${mid - 4}" class="sd-title">${label(title)}</text>`
         + `<text x="4" y="${mid + 10}" class="sd-unit">${unit}</text>`;
    // values: for a shear force, one per stretch; for a moment, the largest ones at the loads
    const marks = [];
    if (steps) {
      for (let i = 0; i < edges.length - 1; i++) {
        const v = fn((edges[i] + edges[i + 1]) / 2) / scale;
        if (Math.abs(v) > big * 0.02) marks.push([(edges[i] + edges[i + 1]) / 2, v]);
      }
    } else {
      pts.forEach(p => [p - eps, p + eps].forEach(x => {
        const v = fn(x) / scale;
        if (Math.abs(v) > big * 0.02 && !marks.some(m => Math.abs(m[0] - p) < eps * 10 && Math.abs(m[1] - v) < big * 0.02)) marks.push([p, v]);
      }));
    }
    marks.forEach(([x, v], i) => {
      const twin = marks.some((m, j) => j !== i && Math.abs(m[0] - x) < eps * 10);   // two values at one load (a jump)
      const dx = twin ? (marks.findIndex(m => Math.abs(m[0] - x) < eps * 10) === i ? -4 : 4) : 0;
      out += `<text x="${n1(X(x) + dx)}" y="${n1(Y(v) + (v >= 0 ? -4 : 12))}" class="sd-val" text-anchor="${dx < 0 ? 'end' : dx > 0 ? 'start' : 'middle'}">${n1(v)}</text>`;
    });
    y += h + 6;
  };

  panel(tr('sdVy'), 'N', a.diag.Vy, 1, true);
  panel(tr('sdMz'), 'N m', a.diag.Mz, 1000, false);
  panel(tr('sdVz'), 'N', a.diag.Vz, 1, true);
  panel(tr('sdMy'), 'N m', a.diag.My, 1000, false);
  panel(tr('sdM'), 'N m', a.diag.M, 1000, false);
  panel(tr('sdT'), 'N m', a.diag.T, 1000, true);

  // ---- the critical sections, across every panel ----
  // names above the lines; two lines close together get their names pushed apart, one each way
  const secs = a.sections.slice().sort((p, q) => p.x - q.x);
  secs.forEach((s, i) => {
    const xs = X(s.x), max = s.kind === 'step' ? '' : ' sd-max';
    const near = (j) => secs[j] && Math.abs(X(secs[j].x) - xs) < 24;
    const anchor = near(i - 1) ? 'start' : near(i + 1) ? 'end' : 'middle';
    const tx = anchor === 'start' ? xs + 2 : anchor === 'end' ? xs - 2 : xs;
    // the section lines stop at the length measurements and go on below them
    out += `<line x1="${n1(xs)}" y1="18" x2="${n1(xs)}" y2="${dimTop}" class="sd-sec${max}"/>`
         + `<line x1="${n1(xs)}" y1="${dimBot}" x2="${n1(xs)}" y2="${y - 6}" class="sd-sec${max}"/>`
         + `<text x="${n1(tx)}" y="13" text-anchor="${anchor}" class="sd-secname${max}">${s.id}</text>`;
  });

  return `<figure class="shaft-diagram"><svg viewBox="0 0 ${W} ${y}" role="img" aria-label="${tr('sdCaption')}">${out}</svg>`
       + `<figcaption>${tr('sdCaption')}</figcaption></figure>`;
}
