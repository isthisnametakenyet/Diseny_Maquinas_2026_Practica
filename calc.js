/* The Calculations tab: every worked step with the current numbers (calcSteps), the tab itself
 * (updateCalc) and, under each step, the variables it depends on with their valid ranges (annotateCalc).
 */

import { T, t } from './i18n.js';
import { $, anyLocked, inputs, locked, P, unknown } from './state.js';
import { bearingDesign, derive, gearStandards, POWER_W, shaftAnalysis, SPEED_RPM } from './model.js';
import { copyButton, latexOf, linkSymbols, readSymDefs, resetLatex, stackFractions, toLatex } from './mathtext.js';
import { bandOf, checkNow, checksHtml } from './checks.js';
import { shaftDiagramsSvg } from './shaftdiagram.js';
import { foundHtml } from './solve.js';

// A result (or its working) that covers several parts goes one part per line: bearing A then C, pinion then
// gear, one shaft section per line, and anything about all of them on a line of its own after them.
const ROW = '<br class="row">';
const rows = (...lines) => lines.filter(Boolean).join(ROW);
const rowsHtml = (html, fn) => {
  const parts = html.split(ROW);
  return parts.length < 2 ? fn(html) : `<span class="r-rows">${parts.map(p => `<span>${fn(p)}</span>`).join('')}</span>`;
};
const flat = html => (html || '').split(ROW).join(' ;  ');   // for the copied LaTeX

let noFigs = false;   // true while the steps are recomputed only to compare their numbers
// The marks on Fig. 7-24 for a bearing: its type (row), the column group of its rows and case, and the cells read.
// A bearing with no axial load (the floating one) reads only V, and with two rows the X and Y of F_a / V F_r ≤ e;
// with one row X = 1 and Y = 0 are not in the table, and e is not needed.
function bearingPicks(x) {
  const none = !(x.Fa > 0);
  const dbl = x.rows === 2, gt = x.eq.thrust;
  const groups = dbl ? [{ group: 'double' }, { group: gt ? 'doubleGt' : 'doubleLe' }] : [{ group: 'single' }, ...(gt ? [{ group: 'singleGt' }] : [])];
  const cols = dbl ? (gt ? ['X2gt', 'Y2gt'] : ['X2le', 'Y2le']) : (gt ? ['X', 'Y'] : []);
  if (x.type === 'deepGroove') {
    // the rows of F_a / C0: the one it falls on, or the two it is interpolated between. V, X and the 0 of Y are
    // one value for the whole block (between the arrows): that value is marked, on its own row
    const T = EQ.BEARING_XY, r = x.eq.ratio;
    if (none) return [{ group: 'deepGroove' }, { row: 'block', col: 'V', colOnly: true }, ...(dbl ? [...groups, ...cols.map(c => ({ row: 'block', col: c, colOnly: true }))] : [])];
    const rows = (r <= T[0][0] ? [T[0]] : r >= T[T.length - 1][0] ? [T[T.length - 1]]
      : T.filter((q, i) => q[0] >= r && (i === 0 || T[i - 1][0] < r) || (T[i + 1] && T[i + 1][0] >= r && q[0] < r))).map(q => String(q[0]));
    const block = col => ({ row: 'block', col, colOnly: true });
    const perRow = c => (c === 'Y' || c === 'Y2gt');
    return [{ group: 'deepGroove' }, block('V'), ...rows.map(q => ({ row: q, col: 'e' })), ...groups,
      ...cols.flatMap(c => (perRow(c) ? rows.map(q => ({ row: q, col: c })) : [block(c)]))];
  }
  const ang = /^angular(\d+)$/.exec(x.type);
  if (ang) {
    // one row per angle; V and the X = 1 of two rows at or below e are printed once for the block (on the 30° row)
    const mid = col => ({ row: '30', col, colOnly: true }), row = ang[1];
    if (none) return [mid('V'), ...(dbl ? [...groups, ...cols.map(c => (c === 'X2le' ? mid(c) : { row, col: c }))] : [])];
    return [mid('V'), { row, col: 'e' }, ...groups, ...cols.map(c => (c === 'X2le' ? mid(c) : { row, col: c }))];
  }
  const row = x.type === 'selfAligning' ? 'selfAlign' : 'taper';
  if (none) return [{ row, col: 'V' }, ...(dbl ? [...groups, ...cols.map(c => ({ row, col: c }))] : [])];
  return [{ row, col: 'V' }, { row, col: 'e' }, ...groups, ...cols.map(c => ({ row, col: c }))];
}

function calcSteps(g) {
  const L = g.loads, gr = g.gear, pn = g.pinion, s = P.shaft;
  const f = (v, n) => Number(v).toFixed(n == null ? 1 : n);
  const omega = SPEED_RPM * 2 * Math.PI / 60;
  const betaDeg = P.gear.beta;
  const i = gr.z / pn.z;
  const steps = [
    { f: 'ω = 2π × n / 60',
      s: `2π × ${SPEED_RPM} / 60`,
      r: `ω = ${f(omega, 2)} rad/s` },
    { f: 'T = P / ω',
      s: `${POWER_W} W / ${f(omega, 2)} rad/s`,
      r: `T = ${f(L.torque, 2)} N m` },
    { f: 'm<sub>t</sub> = d<sub>B</sub> / z<sub>B</sub>',
      s: `${f(P.gear.d, 0)} mm / ${gr.z}`,
      r: `m<sub>t</sub> = ${f(gr.m, 2)} mm` },
    { f: 'F<sub>t</sub> = 2 × T / d<sub>B</sub>',
      s: `2 × ${f(L.torque * 1000, 0)} N mm / ${f(P.gear.d, 0)} mm`,
      r: `F<sub>t</sub> = ${f(L.Ft, 1)} N` },
    { f: 'F<sub>r</sub> = F<sub>t</sub> × tan φ<sub>t</sub>',
      s: `${f(L.Ft, 1)} × tan ${P.gear.phi}°`,
      r: `F<sub>r</sub> = ${f(L.Fr, 1)} N` },
    { f: 'F<sub>a</sub> = F<sub>t</sub> × tan ψ',
      s: `${f(L.Ft, 1)} × tan ${betaDeg}°`,
      r: `F<sub>a</sub> = ${f(L.Fa, 1)} N` },
    { f: 'F<sub>1</sub> − F<sub>2</sub> = 2 × T / D ,  F<sub>1</sub> / F<sub>2</sub> = k', sym: { D: 'pulley.D' },
      s: `2 × ${f(L.torque * 1000, 0)} N mm / ${f(P.pulley.D, 0)} mm = ${f(L.belt, 1)} N ,  k = ${P.vbelt.ratio}`,
      r: `F<sub>1</sub> = ${f(L.F1, 1)} N ,  F<sub>2</sub> = ${f(L.F2, 1)} N` },
    { f: 'd<sub>p</sub> = m<sub>t</sub> × z<sub>p</sub>',
      s: `${f(gr.m, 2)} mm × ${pn.z}`,
      r: `d<sub>p</sub> = ${f(2 * pn.r, 1)} mm` },
    { f: 'i = z<sub>B</sub> / z<sub>p</sub> ,  n<sub>p</sub> = n × i',
      s: `${gr.z} / ${pn.z} = ${f(i, 3)} ,  ${SPEED_RPM} × ${f(i, 3)}`,
      r: `n<sub>p</sub> = ${f(SPEED_RPM * i, 0)} rpm` },
    { f: 'L = e<sub>L</sub> + w<sub>A</sub>/2 + AB + BC + CD + w<sub>D</sub>/2 + e<sub>R</sub>',
      s: `${s.overL} + ${f(P.bearingA.w / 2, 1)} + ${P.layout.ab} + ${P.layout.bc} + ${P.layout.cd} + ${f(P.pulley.w / 2, 1)} + ${s.overR}`,
      r: `L = ${f(g.len, 1)} mm` },
  ];

  // ---- gear check: values read from the course tables, each shown on the table it comes from ----
  const fig = (id, picks, label) => (!noFigs && typeof TableFigure !== 'undefined' ? TableFigure.render(id, picks, label) : '');
  if (typeof EQ !== 'undefined') {
    const fill = (key, map) => Object.keys(map).reduce((str, k) => str.replace('{' + k + '}', map[k]), t(key));
    const phiDeg = P.gear.phi, psi = gr.beta, F = P.gear.w;

    // the table only has 14.5, 20 and 25 degrees; other angles use the formula rounded up
    const nMin = EQ.minTeethNoInterference(EQ.rad(phiDeg));
    const nTab = EQ.MIN_TEETH_VS_RACK[phiDeg] || Math.ceil(nMin);
    steps.push({
      f: 'N<sub>min</sub> = 2 / sin² φ',
      s: `2 / sin² ${phiDeg}° = ${f(nMin, 1)}`,
      r: `N<sub>min</sub> = ${nTab}`,
      fig: fig('minTeeth', EQ.MIN_TEETH_VS_RACK[phiDeg] ? [{ row: phiDeg, col: 'N' }] : [], 'Nmin = ' + nTab),
    });

    // m_n and its US equivalent p_d = 25.4 / m_n, each rounded to a standard size (T08 p. 23) or as chosen
    // in the gear card
    const gs = gearStandards(g), mn = gs.mn, mStd = gs.mStd;
    const pdS = gs.pdStd != null ? Object.assign({ pd: gs.pd, std: gs.pdStd }, EQ.pitchCell(gs.pdStd)) : { pd: gs.pd, std: null };
    const chosenTag = on => (on ? ` (${t('chosenWord')})` : '');
    steps.push({
      f: 'm<sub>n</sub> = m<sub>t</sub> × cos ψ ,  p<sub>d</sub> = 25.4 / m<sub>n</sub>',
      s: `${f(gr.m, 2)} mm × cos ${betaDeg}° = ${f(mn, 2)} mm ,  25.4 / ${f(mn, 2)} = ${f(pdS.pd, 2)} in<sup>−1</sup>`,
      r: (mStd ? `m<sub>n</sub> = ${f(mn, 2)} mm → ${mStd} mm${chosenTag(gs.mChosen)}` : `m<sub>n</sub> = ${f(mn, 2)} mm (${t('stdNone')})`)
        + (pdS.std != null ? ` ,  p<sub>d</sub> = ${f(pdS.pd, 2)} → ${pdS.std} in<sup>−1</sup>${chosenTag(gs.pdChosen)} (m = ${f(25.4 / pdS.std, 2)} mm)` : ''),
      fig: fig('modules', mStd ? [{ row: mStd, col: 'm' }] : [], 'm = ' + mStd + ' mm')
        + fig('diametralPitches', pdS.std != null ? [{ row: pdS.row, col: pdS.column }] : [], pdS.std != null ? 'pd = ' + pdS.std : ''),
    });

    const kaRow = ['uniform', 'lightShock', 'mediumShock'][P.design.kaDriver];
    const kaCol = ['uniform', 'moderateShock', 'heavyShock'][P.design.kaDriven];
    const Ka = EQ.applicationFactor(kaRow, kaCol);
    steps.push({
      f: fill('kaSel', { drv: t('opt.' + ['kaDrvUniform', 'kaDrvLight', 'kaDrvMedium'][P.design.kaDriver]),
                         dn: t('opt.' + ['kaDnUniform', 'kaDnModerate', 'kaDnHeavy'][P.design.kaDriven]) }),
      r: `K<sub>a</sub> = ${f(Ka, 2)}`,
      fig: fig('Ka', [{ row: kaRow, col: kaCol }], 'Ka = ' + f(Ka, 2)),
    });

    const kmAutoRow = F <= 50 ? 50 : F <= 150 ? 150 : F <= 250 ? 250 : 500;
    const kmOn = P.design.Km >= 1;   // a Km chosen in the Gear check card
    const kmRow = kmOn ? [50, 150, 250, 500][P.design.Km - 1] : kmAutoRow;
    const Km = kmOn ? EQ.KM_VALUES[P.design.Km - 1] : EQ.loadDistributionFactorSI(F);
    steps.push({
      f: 'K<sub>m</sub> = f(F) ,  F = w<sub>B</sub>',
      s: fill('kmSel', { F: f(F, 0), row: kmAutoRow === 50 ? '< 50' : kmAutoRow,
                         range: kmAutoRow === 50 ? `F ≤ 50 mm` : `${{ 150: 50, 250: 150, 500: 250 }[kmAutoRow]} mm < F ≤ ${kmAutoRow} mm` }),
      r: `K<sub>m</sub> = ${f(Km, 1)}` + (kmOn ? ` (${t('chosenWord')})` : ''),
      sym: { F: 'gear.w', w_B: 'gear.w' },
      fig: fig('Km', [{ row: kmRow, col: 'Km' }], 'Km = ' + f(Km, 1)),
    });

    const Qv = P.design.Qv;
    const Vt = EQ.pitchLineVelocityFromDiameter(omega, P.gear.d / 1000);   // m/s
    const Kv = EQ.dynamicFactorSI(Vt, Qv);
    steps.push({
      f: 'V<sub>t</sub> = ω × d<sub>B</sub> / 2',
      s: `${f(omega, 2)} rad/s × ${f(P.gear.d / 1000, 3)} m / 2 = ${f(Vt, 2)} m/s`,
      r: `K<sub>v</sub> = ${f(Kv, 3)}  (Q<sub>v</sub> = ${Qv})`,
      fig: fig('Kv', [{ x: Vt * 196.85, y: Kv }], `Vt = ${f(Vt, 2)} m/s → Kv = ${f(Kv, 2)}`),
    });

    // the J table that matches the pressure angle φ and helix angle ψ of gear B (the closest one when no
    // table has exactly those angles)
    const jt = EQ.jTableChosen(P.gear.jTab, P.gear.phi, P.gear.beta);
    const J = EQ.geometryFactorJ(jt.key, pn.z, gr.z);
    steps.push({
      f: fill('jTable', { t: jt.name, phi: jt.phi, psi: jt.psi, near: jt.chosen ? ', ' + t('chosenWord') : jt.exact ? '' : t('jNear') }) + ' ;  '
        + fill(J ? 'jSel' : 'jNone', { np: pn.z, ng: gr.z, npu: J && J.NpUsed, ngu: J && J.NgUsed }),
      sym: { φ: 'gear.phi', ψ: 'gear.beta' },
      r: J ? rows(`J<sub>p</sub> = ${f(J.pinion, 2)} (${t('pinionWord')})`, `J<sub>g</sub> = ${f(J.gear, 2)} (${t('gearWord')})`) : t('jNoneR'),
      fig: fig(jt.key,
        J ? [{ row: J.NgUsed, col: J.NpUsed + 'P' }, { row: J.NgUsed, col: J.NpUsed + 'G' }] : [],
        J ? `Jp = ${f(J.pinion, 2)}   Jg = ${f(J.gear, 2)}` : ''),
    });

    const matP = EQ.CP_MATERIALS[P.pinion.mat] || 'steel', matG = EQ.CP_MATERIALS[P.gear.mat] || 'steel';
    const Cp = EQ.elasticCoefficientSI(matP, matG);
    steps.push({
      f: fill('cpSel', { p: t('opt.' + matP).toLowerCase(), g: t('opt.' + matG).toLowerCase() }),
      r: `C<sub>p</sub> = ${Cp} MPa<sup>0.5</sup>`,
      fig: fig('Cp', [{ row: matP, col: matG }], 'Cp = ' + Cp + ' MPa^0.5'),
    });

    const sb = Jx => EQ.bendingStressSI(L.Ft, gr.m, F, Jx, Ka, Km, Kv);
    steps.push({
      f: 'σ<sub>b</sub> = F<sub>t</sub> / (F × m × J) × K<sub>a</sub> K<sub>m</sub> / K<sub>v</sub>',
      sym: { F: 'gear.w' },   // F: the face width of gear B
      s: J ? `${f(L.Ft, 1)} / (${f(F, 0)} × ${f(gr.m, 2)} × J) × ${f(Ka, 2)} × ${f(Km, 1)} / ${f(Kv, 3)}` : '',
      r: J ? rows(`σ<sub>b</sub> = ${f(sb(J.pinion), 1)} MPa (${t('pinionWord')})`, `σ<sub>b</sub> = ${f(sb(J.gear), 1)} MPa (${t('gearWord')})`)
           : `σ<sub>b</sub>: ${t('noJ')}`,
    });

    // ---- V-belt drive on pulley D (T12). The course tables are in US units, so the work is done in in / lbf / hp. ----
    {
      const IN = 25.4, LBF = 4.4482, HP = 745.7;
      const dD = P.pulley.D / IN, d2 = P.vbelt.D2 / IN;            // pitch diameters [in]
      let big = Math.max(dD, d2), small = Math.min(dD, d2);
      const Ks = P.vbelt.Ks, Pnom = POWER_W / HP, Nd = P.vbelt.Nd, Pd = EQ.designPower(Pnom, Ks, Nd);

      const ksCol = P.vbelt.source === 1 ? 'highTorque' : 'normalTorque';
      const ksRow = ['lightShock', 'mediumShock', 'heavyShock', 'uniform']
        .find(r => Ks >= EQ.V_BELT_KS[r][ksCol][0] - 1e-9 && Ks <= EQ.V_BELT_KS[r][ksCol][1] + 1e-9);
      steps.push({
        f: 'P<sub>d</sub> = P<sub>nom</sub> × K<sub>s</sub> × N<sub>d</sub>',
        s: `${f(POWER_W / 1000, 2)} kW × ${f(Ks, 2)} × ${f(Nd, 2)} = ${f(Pd * HP / 1000, 2)} kW`,
        sym: { P_nom: 'drive.kW', N_d: 'vbelt.Nd' },
        r: `P<sub>d</sub> = ${f(Pd, 2)} hp`,
        fig: fig('vbeltKs', ksRow ? [{ row: ksRow, col: ksCol }] : [], 'Ks = ' + f(Ks, 2)),
      });

      // the section chosen in the V-belt card, or the smallest one whose power range covers Pd (Automatic)
      const names = ['A', 'B', 'C', 'D', 'E'];
      const auto = names.find(k => Pd <= EQ.V_BELT_SECTIONS[k].hp[1]) || 'E';
      const sec = P.vbelt.section >= 1 ? names[P.vbelt.section - 1] : auto;
      const S = EQ.V_BELT_SECTIONS[sec];
      // d and D, the smaller and the larger pulley of the belt formulas. With a diameter chosen from the
      // rated-power table, d is that diameter and D keeps the ratio of the two pulleys (D = d × larger / smaller);
      // otherwise they are the two pulleys themselves. Defined here, so later steps link d and D to this one.
      const rowsS = EQ.V_BELT_POWER[sec], dTabOn = P.vbelt.dTab >= 1 && P.vbelt.dTab <= rowsS.length;
      const bigKey = dD >= d2 ? 'D_D' : 'D_2', smallKey = dD >= d2 ? 'D_2' : 'D_D';
      const sub2 = k => k.replace(/_(\w+)/, '<sub>$1</sub>');
      let dDef;
      if (dTabOn) {
        const ratio = big / small;
        small = rowsS[P.vbelt.dTab - 1][0];
        big = small * ratio;
        dDef = { f: `d = d<sub>tab</sub> ,  D = d × ${sub2(bigKey)} / ${sub2(smallKey)}`,
                 s: `d = ${f(small, 2)} in ,  D = ${f(small, 2)} × ${f(Math.max(dD, d2), 2)} / ${f(Math.min(dD, d2), 2)}` };
      } else {
        dDef = { f: `d = ${sub2(smallKey)} ,  D = ${sub2(bigKey)}`,
                 s: `d = ${f(small, 2)} in ,  D = ${f(big, 2)} in` };
      }
      steps.push({
        f: fill(sec === auto ? 'secSel' : 'secChosen', { P: f(Pd, 2), d: f(small, 2), s: sec, a: auto }) + ' ;  ' + dDef.f,
        // d_min and a are read from the section table (T12 p. 5, in inches, a as printed there) and turned into mm
        s: dDef.s + ` ;  ${t('tableWord')} T12-5, ${sec}: d<sub>min</sub> = ${f(S.dMin, 1)} in × 25.4 = ${f(S.dMin * IN, 0)} mm ,  a<sub>${sec}</sub> = ${{ A: '1/2', B: '21/32', C: '7/8', D: '1 1/4', E: '1 1/2' }[sec]} in = ${f(S.a, 3)} in × 25.4 = ${f(S.a * IN, 1)} mm`,
        sym: { d_tab: 'vbelt.dTab', D_D: 'pulley.D', D_2: 'vbelt.D2' },
        r: `${sec}  (d<sub>min</sub> = ${f(S.dMin, 1)} in = ${f(S.dMin * IN, 0)} mm ,  a<sub>${sec}</sub> = ${f(S.a, 3)} in = ${f(S.a * IN, 1)} mm) ;  d = ${f(small, 2)} in ,  D = ${f(big, 2)} in`,
        fig: fig('vbeltSections', [{ row: sec, col: 'hp' }, { row: sec, col: 'dMin' }, { row: sec, col: 'a' }], t('c.vbeltSection') + ' ' + sec),
      });

      const V = EQ.beltSpeedFtPerMin(dD, SPEED_RPM);
      steps.push({
        f: 'V = π × D<sub>D</sub> × n / 12',
        sym: { D_D: 'pulley.D' },
        s: `π × ${f(dD, 2)} in × ${SPEED_RPM} rpm / 12`,
        r: `V = ${f(V, 0)} ft/min  (${f(V * 0.00508, 2)} m/s)`,
      });

      const Cwant = P.vbelt.C / IN;
      const LpWant = EQ.vBeltPitchLengthFromCenterDistance(Cwant, big, small);
      const add = EQ.V_BELT_LENGTH_ADD[sec], sizes = EQ.V_BELT_CIRCUMFERENCES[sec];
      const lenOn = P.vbelt.len >= 1 && P.vbelt.len <= sizes.length;
      const Lin = lenOn ? sizes[P.vbelt.len - 1] : (sizes.find(x => x >= LpWant - add) || sizes[sizes.length - 1]);
      const Lp = EQ.vBeltPitchLength(sec, Lin);
      steps.push({
        f: 'L<sub>p</sub> = 2C + π (D + d) / 2 + (D − d)² / (4C)',
        sym: { C: 'vbelt.C', L_p: false },   // L_p: the length worked out here (the standard belt is picked from it)
        s: `2 × ${f(Cwant, 2)} + π (${f(big, 2)} + ${f(small, 2)}) / 2 + (${f(big, 2)} − ${f(small, 2)})² / (4 × ${f(Cwant, 2)}) = ${f(LpWant, 1)} in`,
        r: `${f(LpWant, 1)} − ${add} = ${f(LpWant - add, 1)} in → ${sec}${Lin}${lenOn ? ` (${t('chosenWord')})` : ''}  (L<sub>p</sub> = ${f(Lp, 1)} in)`,
        fig: fig('vbeltLengths', [{ row: sec }], sec + Lin),
      });

      const C = EQ.vBeltCenterDistance(Lp, big, small);
      steps.push({
        f: 'C<sub>r</sub> = 0.25 { [L<sub>p</sub> − π/2 (D + d)] + √( [L<sub>p</sub> − π/2 (D + d)]² − 2 (D − d)² ) }',
        s: `L<sub>p</sub> = ${f(Lp, 1)} in ,  D = ${f(big, 2)} in ,  d = ${f(small, 2)} in`,
        r: `C<sub>r</sub> = ${f(C, 2)} in = ${f(C * IN, 0)} mm  (${t('cWanted')} ${P.vbelt.C} mm)`,
      });

      // rated power: mark the cells the interpolation uses
      const rowsP = EQ.V_BELT_POWER[sec].map(r => r[0]);
      // the table row chosen with the pulley, or the smaller pulley's own diameter
      const dT = small;   // d of the section step: the table diameter when one is chosen
      const Ptab = EQ.vBeltTabulatedPower(sec, dT, V);
      const lo = rowsP.filter(x => x <= dT).pop(), hi = rowsP.find(x => x > dT);
      const vc = Math.min(5000, Math.max(1000, V)), s0 = Math.floor(vc / 1000) * 1000, s1 = Math.min(5000, s0 + 1000);
      const pPicks = [];
      if (lo != null) {
        [lo, hi].filter(x => x != null).forEach(dia => {
          [s0, s1].filter((x, i, a) => a.indexOf(x) === i).forEach(sp => {
            const row = EQ.V_BELT_POWER[sec].find(r => r[0] === dia);
            if (row[EQ.V_BELT_POWER_SPEEDS.indexOf(sp) + 1] != null && (sp === s0 || vc > s0)) {
              pPicks.push({ row: sec + ':' + dia.toFixed(1), col: sp });
            }
          });
        });
      }
      // the linear interpolation, written out: first along the speed in each diameter row used, then
      // between the two rows (none where V or d falls right on a table value or past its last one)
      const work = [];
      if (Ptab != null) {
        const cellAt = (dia, sp) => EQ.V_BELT_POWER[sec].find(r => r[0] === dia)[EQ.V_BELT_POWER_SPEEDS.indexOf(sp) + 1];
        const lin = (y, x0, x1, p0, p1, x, v, n) =>
          `${y} = ${f(p0, 3)} + (${f(x, n)} − ${f(x0, n)}) / (${f(x1, n)} − ${f(x0, n)}) × (${f(p1, 3)} − ${f(p0, 3)}) = ${f(v, 3)}`;
        const atRow = dia => {
          const v = EQ.vBeltTabulatedPower(sec, dia, V), p0 = cellAt(dia, s0), p1 = cellAt(dia, s1);
          if (s1 > s0 && vc > s0 && p0 != null && p1 != null) {
            work.push(lin(`P(${f(dia, 1)} in)`, s0, s1, p0, p1, vc, v, 0));
          }
          return v;
        };
        const vLo = atRow(lo);
        if (hi != null && dT > lo) {
          const vHi = atRow(hi);
          work.push(lin('P<sub>tab</sub>', lo, hi, vLo, vHi, dT, Ptab, 2));
        }
      }
      steps.push({
        f: fill('ptSel', { s: sec, d: f(dT, 2), V: f(V, 0) })
          + (work.length ? ' :  P<sub>tab</sub> = P<sub>1</sub> + (x − x<sub>1</sub>) / (x<sub>2</sub> − x<sub>1</sub>) × (P<sub>2</sub> − P<sub>1</sub>)' : ''),
        s: work.length ? work.join(' ;  ') : '',
        r: Ptab != null ? `P<sub>tab</sub> = ${f(Ptab, 2)} hp` : `P<sub>tab</sub>: ${t('ptNone')}`,
        fig: fig('vbeltPower', Ptab != null ? pPicks : [], Ptab != null ? 'Ptab = ' + f(Ptab, 2) + ' hp' : ''),
      });

      const ratio = (big - small) / C, K1 = EQ.vBeltAngleFactor(big, small, C);
      const r0 = Math.min(1.5, Math.floor(ratio * 10 + 1e-9) / 10), r1 = Math.min(1.5, r0 + 0.1);
      steps.push({
        f: '(D − d) / C<sub>r</sub>',
        s: `(${f(big, 2)} − ${f(small, 2)}) / ${f(C, 2)} = ${f(ratio, 3)}`,
        r: `K<sub>1</sub> = ${f(K1, 3)}`,
        fig: fig('vbeltK1', [{ row: r0.toFixed(1), col: 'VV' }].concat(ratio > r0 + 1e-6 && r1 > r0 ? [{ row: r1.toFixed(1), col: 'VV' }] : []), 'K1 = ' + f(K1, 3)),
      });

      const K2 = EQ.vBeltLengthFactor(sec, Lin);
      steps.push({
        f: fill('k2Sel', { b: sec + Lin, s: sec, L: Lin }),
        r: `K<sub>2</sub> = ${f(K2, 2)}`,
        fig: fig('vbeltK2', [{ row: K2.toFixed(2), col: sec }], 'K2 = ' + f(K2, 2)),
      });

      if (Ptab != null) {
        const Pa = EQ.vBeltAllowablePower(K1, K2, Ptab), Nb = EQ.vBeltCount(Pd, Pa), grooves = P.pulley.n;
        steps.push({
          f: 'P<sub>a</sub> = K<sub>1</sub> × K<sub>2</sub> × P<sub>tab</sub> ,  N<sub>b</sub> ≥ P<sub>d</sub> / P<sub>a</sub>',
          s: `${f(K1, 3)} × ${f(K2, 2)} × ${f(Ptab, 2)} = ${f(Pa, 2)} hp ,  ${f(Pd, 2)} / ${f(Pa, 2)} = ${f(Pd / Pa, 2)}`,
          r: `N<sub>b</sub> = ${Nb}`,
        });

        const theta = EQ.vBeltContactAngle(big, small, C), Fc = EQ.vBeltCentrifugalForce(sec, V);
        const T = EQ.torqueFromPowerHp(Pd, SPEED_RPM), dF = EQ.vBeltNetForcePerBelt(T, dD, Nb);
        const F1 = EQ.vBeltTightSide(dF, Fc, theta), F2 = EQ.vBeltSlackSide(F1, dF), Fi = EQ.vBeltInitialTension(F1, F2, Fc);
        steps.push({
          f: 'F<sub>c</sub> = K<sub>c</sub> (V/1000)² ,  ΔF = 2T / (d × N<sub>b</sub>) ,  F<sub>1</sub> = F<sub>c</sub> + ΔF × e<sup>0.5123θ</sup> / (e<sup>0.5123θ</sup> − 1) ,  F<sub>2</sub> = F<sub>1</sub> − ΔF',
          s: `F<sub>c</sub> = ${EQ.V_BELT_KB_KC[sec].Kc} × ${f(V / 1000, 3)}² = ${f(Fc, 2)} lbf ,  T = ${f(T, 1)} lbf in ,  ΔF = ${f(dF, 1)} lbf ,  θ = ${f(theta, 3)} rad`,
          r: `F<sub>1</sub> = ${f(F1 * LBF, 0)} N ,  F<sub>2</sub> = ${f(F2 * LBF, 0)} N ,  F<sub>i</sub> = ${f(Fi * LBF, 0)} N`,
          fig: fig('vbeltKc', [{ row: sec, col: 'Kc' }], 'Kc = ' + EQ.V_BELT_KB_KC[sec].Kc),
        });
      } else {
        steps.push({ f: 'P<sub>a</sub> = K<sub>1</sub> × K<sub>2</sub> × P<sub>tab</sub>', r: `P<sub>a</sub>: ${t('ptNone')}` });
        steps.push({ f: 'F<sub>1</sub> , F<sub>2</sub>', r: t('ptNone') });
      }
    }

    // ---- gear life (statement: 20 000 h): load cycles and the two life factors, read on their charts ----
    {
      const hours = P.design.life, nPinion = SPEED_RPM * gr.z / pn.z;
      const Np = EQ.loadCycles(nPinion, hours), Ng = EQ.loadCycles(SPEED_RPM, hours);
      const sci = x => { const e = Math.floor(Math.log10(x)); return `${f(x / Math.pow(10, e), 2)} × 10<sup>${e}</sup>`; };
      steps.push({
        f: 'N = 60 × n × h',
        sym: { n: false, h: 'design.life' },   // n: the speed of each wheel (pinion or gear), not only the shaft's
        s: rows(`${t('pinionWord')}: 60 × ${f(nPinion, 0)} rpm × ${hours} h`, `${t('gearWord')}: 60 × ${SPEED_RPM} rpm × ${hours} h`),
        r: rows(`N<sub>p</sub> = ${sci(Np)} (${t('pinionWord')})`, `N<sub>g</sub> = ${sci(Ng)} (${t('gearWord')})`),
      });
      const KLp = EQ.lifeFactorBendingCommercial(Np), KLg = EQ.lifeFactorBendingCommercial(Ng);
      steps.push({
        f: 'K<sub>L</sub> = 1.3558 × N<sup>−0.0178</sup>',
        s: rows(`1.3558 × (${sci(Np)})<sup>−0.0178</sup>`, `1.3558 × (${sci(Ng)})<sup>−0.0178</sup>`),
        r: rows(`K<sub>L</sub> = ${f(KLp, 3)} (${t('pinionWord')})`, `K<sub>L</sub> = ${f(KLg, 3)} (${t('gearWord')})`),
        fig: fig('KL', [{ x: Np, y: KLp }, { x: Ng, y: KLg }]),
      });
      const CLp = EQ.lifeFactorSurfaceCommercial(Np), CLg = EQ.lifeFactorSurfaceCommercial(Ng);
      steps.push({
        f: 'C<sub>L</sub> = 1.4488 × N<sup>−0.023</sup>  (N > 10<sup>7</sup>) ,  C<sub>L</sub> = 2.466 × N<sup>−0.056</sup>  (N ≤ 10<sup>7</sup>)',
        r: rows(`C<sub>L</sub> = ${f(CLp, 3)} (${t('pinionWord')})`, `C<sub>L</sub> = ${f(CLg, 3)} (${t('gearWord')})`),
        fig: fig('CL', [{ x: Np, y: CLp }, { x: Ng, y: CLg }]),
      });
    }

    // temperature factor of the gear strengths, and the life the bearings have to reach
    {
      const Tc = P.given.temp, KT = EQ.temperatureFactorFromCelsius(Tc);
      steps.push({
        f: 'K<sub>T</sub> = 1  (T < 120 °C) ,  K<sub>T</sub> = (460 + T<sub>F</sub>) / 620  (T > 120 °C)',
        sym: { T: 'given.temp', T_F: false },   // T: the working temperature, not the torque
        s: `T = ${Tc} °C = ${f(EQ.celsiusToFahrenheit(Tc), 0)} °F`,
        r: `K<sub>T</sub> = ${f(KT, 3)}`,
      });
      const Lrev = 60 * SPEED_RPM * P.given.bearLife / 1e6;
      steps.push({
        f: 'L = 60 × n × h / 10<sup>6</sup>',
        sym: { h: 'given.bearLife' },
        s: `60 × ${SPEED_RPM} rpm × ${P.given.bearLife} h / 10<sup>6</sup>`,
        r: `L = ${f(Lrev, 0)} × 10<sup>6</sup> rev`,
      });
    }

    // ---- shaft strength (T04): reactions, moments, endurance limit, stresses and the two safety factors ----
    {
      const a = shaftAnalysis(g), sh = P.shaft, ab = P.layout.ab, bc = P.layout.bc, cd = P.layout.cd;
      const sB = a.sections[0], each = fn => rows(...a.sections.map(fn));
      // one entry per different diameter (Se only depends on the diameter)
      const eachD = fn => rows(...[...new Map(a.sections.map(x => [f(x.d, 3), x])).values()].map(fn));
      steps.push({
        f: 'R<sub>Cy</sub> = (F<sub>r</sub> × AB + F<sub>a</sub> × d<sub>B</sub> / 2) / (AB + BC) ,  R<sub>Ay</sub> = F<sub>r</sub> − R<sub>Cy</sub>',
        sym: { F_a: 'step:ct5' },   // the axial force on gear B
        s: `(${f(L.Fr, 1)} × ${ab} + ${f(L.Fa, 1)} × ${f(P.gear.d / 2, 1)}) / ${ab + bc} ,  ${f(L.Fr, 1)} − ${f(a.RCy, 1)}`,
        r: rows(`R<sub>Ay</sub> = ${f(a.RAy, 1)} N`, `R<sub>Cy</sub> = ${f(a.RCy, 1)} N`) + ROW + `R<sub>${P.shaft.fixed === 1 ? 'Cx' : 'Ax'}</sub> = F<sub>a</sub> = ${f(L.Fa, 1)} N  (${t(P.shaft.fixed === 1 ? 'opt.fixedC' : 'opt.fixedA')})`,
      });
      steps.push({
        f: 'R<sub>Cz</sub> = (F<sub>t</sub> × AB + (F<sub>1</sub> + F<sub>2</sub>) × AD) / (AB + BC) ,  R<sub>Az</sub> = F<sub>t</sub> + F<sub>1</sub> + F<sub>2</sub> − R<sub>Cz</sub>',
        sym: { F_1: 'step:ct6', F_2: 'step:ct6' },   // the belt forces on pulley D, the ones the shaft carries
        s: `(${f(L.Ft, 1)} × ${ab} + ${f(a.Fb, 1)} × ${ab + bc + cd}) / ${ab + bc} ,  ${f(L.Ft, 1)} + ${f(a.Fb, 1)} − ${f(a.RCz, 1)}`,
        r: rows(`R<sub>Az</sub> = ${f(a.RAz, 1)} N ,  R<sub>A</sub> = ${f(a.RA, 1)} N`, `R<sub>Cz</sub> = ${f(a.RCz, 1)} N ,  R<sub>C</sub> = ${f(a.RC, 1)} N`),
      });
      // ---- shear force, bending moment and torque all along the shaft (T01, T04 p. 10) ----
      const Mmax = a.sections.reduce((p, x) => (x.M > p.M ? x : p));
      steps.push({
        key: 'shDiag',
        f: 'V(x) = Σ F<sub>i</sub> ,  M(x) = Σ F<sub>i</sub> × (x − x<sub>i</sub>) + Σ C<sub>i</sub> ,  M = √(M<sub>y</sub>² + M<sub>z</sub>²)',
        sym: { V: false, F_i: false },   // V: the shear force, not the belt speed; F_i: each load, not the belt's initial tension
        s: `C<sub>B</sub> = F<sub>a</sub> × d<sub>B</sub> / 2 = ${f(L.Fa, 1)} × ${f(P.gear.d / 2, 1)} = ${f(L.Fa * P.gear.d / 2000, 2)} N m`,
        r: `M<sub>max</sub> = ${f(Mmax.M / 1000, 2)} N m  (${Mmax.id}, x = ${f(Mmax.x, 1)} mm) ,  T = ${f(L.torque, 2)} N m`,
        fig: noFigs ? '' : shaftDiagramsSvg(g, a, t),
      });
      // ---- the critical sections: where the moment is largest, and every change of diameter ----
      const steps4 = a.sections.filter(x => x.kind === 'step');
      steps.push({
        key: 'shSec',
        f: 'M = √(M<sub>y</sub>² + M<sub>z</sub>²)',
        s: each(x => `${x.id}: √(${f(x.My / 1000, 2)}² + ${f(x.Mz / 1000, 2)}²)`),
        r: each(x => `${x.id}: x = ${f(x.x, 1)} mm, d = ${f(x.d, 0)}${x.D > x.d ? ' → ' + f(x.D, 0) : ''} mm, M = ${f(x.M / 1000, 2)} N m, T = ${f(x.T / 1000, 2)} N m`),
      });
      // ---- notch sensitivity of the fillets (T03 p. 18) ----
      if (steps4.length) {
        const rIn = a.rf / 25.4, rChart = Math.min(4, a.rf);
        steps.push({
          key: 'shQ',
          f: 'q = 1 / (1 + √a / √r) ,  HB ≈ S<sub>ut</sub> / 3.4',
          s: `√a = ${f(a.sqrtA, 4)} in<sup>0.5</sup> (S<sub>ut</sub> = ${f(sh.Sut / EQ.MPA_PER_KPSI, 1)} kpsi) ,  r = ${f(a.rf, 1)} mm = ${f(rIn, 4)} in ,  HB ≈ ${f(a.HB, 0)}`,
          r: `q = ${f(a.q, 3)} ,  q<sub>cortante</sub> = ${f(a.qs, 3)}  (${t(a.hard ? 'qHard' : 'qAnnealed')})`,
          sym: { r: 'shaft.r', S_ut: 'shaft.Sut' },
          fig: fig('qBending', [{ x: rChart, y: a.q }], 'q = ' + f(a.q, 2)) + fig('qShear', [{ x: rChart, y: a.qs }], 'q = ' + f(a.qs, 2)),
        });
        // ---- theoretical stress concentration at each shoulder (T02 p. 18 and 20) ----
        const seen = new Set(), picks = key => steps4.filter(x => {
          const k = key + f(x.D / x.d, 3) + '|' + f(a.rf / x.d, 4);
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        }).map(x => ({ x: Math.min(0.3, a.rf / x.d), y: Math.min(3, x[key]) }));
        steps.push({
          key: 'shKt',
          f: `K<sub>t</sub> = A × (r / d)<sup>b</sup>  (${t('ktFitOf')} D/d)`,
          s: steps4.map(x => `${x.id}: D / d = ${f(x.D, 0)} / ${f(x.d, 0)} = ${f(x.D / x.d, 3)}, r / d = ${f(a.rf, 1)} / ${f(x.d, 0)} = ${f(a.rf / x.d, 4)}`).join(ROW),
          r: steps4.map(x => `${x.id}: K<sub>t</sub> = ${f(x.Kt, 2)}, K<sub>ts</sub> = ${f(x.Kts, 2)}`).join(ROW),
          sym: { r: 'shaft.r', D: false, d: false },   // D and d: the two diameters of each shoulder
          fig: fig('KtShoulderBending', picks('Kt'), 'Kt') + fig('KtsShoulderTorsion', picks('Kts'), 'Kts'),
        });
        // ---- fatigue stress concentration (T03 p. 18, T04 p. 16) ----
        steps.push({
          key: 'shKf',
          f: 'K<sub>f</sub> = 1 + q × (K<sub>t</sub> − 1) ,  K<sub>fs</sub> = 1 + q<sub>cortante</sub> × (K<sub>ts</sub> − 1)',
          s: steps4.map(x => `${x.id}: 1 + ${f(a.q, 3)} × (${f(x.Kt, 2)} − 1) ,  1 + ${f(a.qs, 3)} × (${f(x.Kts, 2)} − 1)`).join(ROW),
          r: each(x => (x.kind === 'step' ? `${x.id}: K<sub>f</sub> = ${f(x.Kf, 2)}, K<sub>fs</sub> = ${f(x.Kfs, 2)}`
                                          : `${x.id}: K<sub>f</sub> = K<sub>fs</sub> = 1`)),
        });
      }
      // the columns of the kb table (T03 p. 14) a diameter is read from: its own, or the two either side
      const kbCols = d => {
        if (d > 50) return ['gt50'];
        if (d <= 10) return ['10'];
        const t = EQ.MARIN_SIZE.map(r => r[0]), hit = t.find(x => Math.abs(x - d) < 1e-9);
        if (hit != null) return [String(hit)];
        const i = t.findIndex(x => x > d);
        return [String(t[i - 1]), String(t[i])];
      };
      const kdRows = T => {
        if (T < 300) return ['lt300'];
        const t = EQ.MARIN_TEMP.map(r => r[0]), hit = t.find(x => x === T);
        if (hit != null || T >= 600) return [String(hit != null ? hit : 600)];
        const i = t.findIndex(x => x > T);
        return [String(t[i - 1]), String(t[i])];
      };
      const dsSe = [...new Set(a.sections.map(x => f(x.d, 3)))].map(Number).sort((p, q) => p - q);
      steps.push({
        key: 'shSe',
        sym: { T: 'given.temp' },
        f: 'S<sub>e</sub> = k<sub>a</sub> × k<sub>b</sub> × k<sub>c</sub> × k<sub>d</sub> × k<sub>e</sub> × S′<sub>e</sub> ,  S′<sub>e</sub> = 0.5 × S<sub>ut</sub> ,  k<sub>a</sub> = a × S<sub>ut</sub><sup>b</sup>  (T03 p. 8 , 12 to 16)',
        s: `S′<sub>e</sub> = ${f(EQ.enduranceLimitSteel(sh.Sut), 1)} MPa ,  k<sub>a</sub> = 4.51 × ${sh.Sut}<sup>−0.265</sup> = ${f(sB.ka, 3)} ,  k<sub>c</sub> = ${f(sB.kc, 3)} (${t('kcBending')}) ,  `
          + `k<sub>d</sub> = ${f(sB.kd, 3)} (T = ${P.given.temp} °C) ,  k<sub>e</sub> = ${f(sB.ke, 3)} ,  k<sub>b</sub> = ` + eachD(x => `${f(x.kb, 3)} (d = ${f(x.d, 0)} mm)`),
        r: eachD(x => `S<sub>e</sub> = ${f(x.Se, 1)} MPa (d = ${f(x.d, 0)} mm)`),
        // k_a from its table (machined), k_b by diameter, k_c in bending, k_d at the working temperature, k_e at the
        // shaft reliability (between the rows of its table, interpolated)
        fig: fig('surfaceFactor', [{ row: 'machined', col: 'A' }, { row: 'machined', col: 'b' }], 'k_a = ' + f(sB.ka, 3))
          + fig('sizeFactor', [...new Set(dsSe.flatMap(kbCols))].map(col => ({ row: 'kb', col })), 'k_b')
          + fig('loadFactor', [{ row: 'bending', col: 'kc' }], 'k_c = ' + f(sB.kc, 3))
          + fig('tempFactor', kdRows(P.given.temp).map(row => ({ row, col: 'kd' })), 'k_d = ' + f(sB.kd, 3))
          + fig('reliabilityFactor', (() => {
            const R = P.given.relShaft, rows = [50, 90, 95, 99, 99.9, 99.99];
            if (rows.includes(R)) return [{ row: R, col: 'C' }];
            const hi = rows.find(x => x > R), lo = [...rows].reverse().find(x => x < R);
            return [lo, hi].filter(x => x != null).map(x => ({ row: x, col: 'C' }));
          })(), 'k_e = ' + f(sB.ke, 3)),
      });
      steps.push({
        key: 'shStress',
        sym: { d: false, F_a: 'step:ct5' },   // d: the shaft diameter at each section; F_a: the axial force on gear B
        f: 'σ<sub>a</sub> = K<sub>f</sub> × 32 M / (π d³) ,  τ<sub>m</sub> = K<sub>fs</sub> × 16 T / (π d³) ,  σ<sub>m, axial</sub> = K<sub>f</sub> × 4 F<sub>a</sub> / (π d²)',
        s: each(x => `${x.id}: K<sub>f</sub> = ${f(x.Kf, 2)}, K<sub>fs</sub> = ${f(x.Kfs, 2)}, d = ${f(x.d, 0)} mm, M = ${f(x.M / 1000, 2)} N m, T = ${f(x.T / 1000, 2)} N m, F = ${f(x.N, 0)} N`),
        r: each(x => `${x.id}: σ<sub>a</sub> = ${f(x.sa, 1)} MPa, τ<sub>m</sub> = ${f(x.tm, 1)} MPa, σ<sub>m, axial</sub> = ${f(x.sax, 2)} MPa`),
      });
      steps.push({
        key: 'shNf',
        f: '1 / N<sub>f</sub> = σ′<sub>a</sub> / S<sub>e</sub> + σ′<sub>m</sub> / S<sub>ut</sub> ,  σ′<sub>a</sub> = √(σ<sub>a</sub>² + 3 τ<sub>a</sub>²) ,  σ′<sub>m</sub> = √((σ<sub>m</sub> + σ<sub>m, axial</sub>)² + 3 τ<sub>m</sub>²)',
        s: each(x => `${x.id}: ${f(x.saEq, 1)} / ${f(x.Se, 1)} + ${f(x.smEq, 1)} / ${sh.Sut}`),
        r: each(x => `N<sub>f, ${x.id}</sub> = ${f(x.Nf, 2)}`) + ROW + `N<sub>f</sub> = ${f(a.Nf, 2)} (${a.worstF.id})`,
      });
      // ---- the diameter Goodman asks for at each section (T04 p. 21) ----
      steps.push({
        key: 'shDmin',
        sym: { d: false },   // d: the diameter worked out here
        f: 'd = ( 32 N<sub>f</sub> / π × ( √((K<sub>f</sub> M<sub>a</sub>)² + 3/4 (K<sub>fs</sub> T<sub>a</sub>)²) / S<sub>e</sub> + √((K<sub>f</sub> M<sub>m</sub>)² + 3/4 (K<sub>fs</sub> T<sub>m</sub>)²) / S<sub>ut</sub> ) )<sup>1/3</sup>',
        s: `M<sub>a</sub> = M ,  T<sub>m</sub> = T ,  M<sub>m</sub> = T<sub>a</sub> = 0 ,  N<sub>f</sub> = ${P.given.nf} ;  `
          + each(x => `${x.id}: ( 32 × ${P.given.nf} / π × ( ${f(x.Kf, 2)} × ${f(x.M, 0)} / ${f(x.Se, 1)} + √(3/4) × ${f(x.Kfs, 2)} × ${f(x.T, 0)} / ${sh.Sut} ) )<sup>1/3</sup>`),
        r: each(x => `${x.id}: d<sub>min</sub> = ${f(x.dReq, 1)} mm  (${t(x.dReq <= x.d ? 'dHas' : 'dShort').replace('{d}', f(x.d, 0))})`),
      });
      steps.push({
        key: 'shPeak',
        f: 'N<sub>pic</sub> = S<sub>y</sub> / σ′<sub>max</sub> ,  σ′<sub>max</sub> = k<sub>pic</sub> × √((σ<sub>a</sub> + σ<sub>m, axial</sub>)² + 3 τ<sub>m</sub>²)',
        s: each(x => `${x.id}: ${sh.Sy} / (${P.drive.peak} × ${f(x.smax / P.drive.peak, 1)}) = ${sh.Sy} / ${f(x.smax, 1)}`),
        r: each(x => `N<sub>pic, ${x.id}</sub> = ${f(x.Ny, 2)}`) + ROW + `N<sub>pic</sub> = ${f(a.Ny, 2)} (${a.worstY.id})`,
      });
      // ---- deformation (T04 3.3): deflection of the beam on bearings A and C, and twist from gear B to pulley D ----
      const df = a.deform, ds = [...new Set(g.zones.map(z => 2 * z[2]))].sort((p, q) => p - q);
      const deflSvg = () => {
        const W = 520, H = 150, m = 28, xD = ab + bc + cd, sx = x => m + x / xD * (W - 2 * m);
        const showLim = sh.yMax <= df.yMax * 2, top = Math.max(df.yMax, showLim ? sh.yMax : 0) * 1.15 || 1, sy = v => 24 + v / top * (H - 50);
        const pts = df.xs.map((x, i) => `${sx(x).toFixed(1)},${sy(df.defl[i]).toFixed(1)}`).join(' ');
        const mark = (x, lab) => `<line x1="${sx(x)}" y1="18" x2="${sx(x)}" y2="${H - 22}" stroke="currentColor" stroke-opacity=".25" stroke-dasharray="3 3"/><text x="${sx(x)}" y="12" text-anchor="middle" font-size="11" fill="currentColor">${lab}</text>`;
        return `<figure class="table-fig"><svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px" role="img" aria-label="δ(x)">`
          + mark(0, 'A') + mark(ab, 'B') + mark(ab + bc, 'C') + mark(xD, 'D')
          + `<line x1="${m}" y1="${sy(0)}" x2="${W - m}" y2="${sy(0)}" stroke="currentColor" stroke-opacity=".5"/>`
          // the limit: a line when it is near the curve, otherwise only its value (it would flatten the curve)
          + (showLim ? `<line x1="${m}" y1="${sy(sh.yMax)}" x2="${W - m}" y2="${sy(sh.yMax)}" stroke="#c0392b" stroke-dasharray="5 4"/>` : '')
          + `<text x="${W - m}" y="${showLim ? sy(sh.yMax) - 4 : H - 6}" text-anchor="end" font-size="10" fill="#c0392b">δ<tspan baseline-shift="sub" font-size="8">lim</tspan> = ${sh.yMax} mm${showLim ? '' : ' (' + f(sh.yMax / df.yMax, 1) + ' × δ<tspan baseline-shift="sub" font-size="8">max</tspan>)'}</text>`
          + `<polyline points="${pts}" fill="none" stroke="var(--accent, #4a90d9)" stroke-width="2"/>`
          + `<circle cx="${sx(df.xMax)}" cy="${sy(df.yMax)}" r="3" fill="var(--accent, #4a90d9)"/>`
          + `<text x="${sx(df.xMax)}" y="${sy(df.yMax) + 14}" text-anchor="middle" font-size="10" fill="currentColor">${f(df.yMax * 1000, 1)} µm</text>`
          + `<text x="${m}" y="${H - 6}" font-size="10" fill="currentColor" fill-opacity=".7">δ(x) = √(δ<tspan baseline-shift="sub" font-size="8">y</tspan>² + δ<tspan baseline-shift="sub" font-size="8">z</tspan>²) ,  x = 0 … ${xD} mm</text>`
          + `</svg></figure>`;
      };
      steps.push({
        key: 'shDefl',
        sym: { E: 'shaft.E', d: false, M: false, I: false, C_1: false, C_2: false, x: false, θ: false, δ: false },
        f: 'θ(x) = ∫ (M / (E I)) dx + C<sub>1</sub> ,  δ(x) = ∫∫ (M / (E I)) dx dx + C<sub>1</sub> x + C<sub>2</sub> ,  I = π d⁴ / 64 ,  δ<sub>A</sub> = δ<sub>C</sub> = 0  (T04 p. 27)',
        s: `E = ${sh.E} GPa ;  ` + ds.map(d => `d = ${f(d, 0)} mm: I = ${f(Math.PI * d ** 4 / 64, 0)} mm⁴`).join(' ,  ')
          + ` ;  ${t('deflBothPlanes')}`,
        r: `δ<sub>max</sub> = ${f(df.yMax, 4)} mm (x = ${f(df.xMax, 0)} mm)` + ROW + `δ<sub>B</sub> = ${f(df.yB, 4)} mm ,  δ<sub>D</sub> = ${f(df.yD, 4)} mm` + ROW + `θ<sub>A</sub> = ${f(df.slopeA * 1000, 3)} mrad ,  θ<sub>C</sub> = ${f(df.slopeC * 1000, 3)} mrad`,
        fig: noFigs ? '' : deflSvg(),
      });
      steps.push({
        key: 'shTwist',
        sym: { G: 'shaft.G', d: false, T: 'step:ct.shDiag', l_i: false, J_i: false, J: false, φ: false },
        f: 'φ = Σ T l<sub>i</sub> / (G J<sub>i</sub>) ,  J = π d⁴ / 32  (T04 p. 28)',
        s: `T = ${f(L.torque, 2)} N m ,  G = ${sh.G} GPa ;  ` + df.pieces.map(p => `${f(L.torque * 1000, 0)} × ${f(p.l, 1)} / (${f(sh.G * 1000, 0)} × ${f(p.J, 0)})`).join(' + '),
        r: `φ<sub>BD</sub> = ${f(df.phi * 1000, 3)} mrad = ${f(df.phiDeg, 4)}°`,
      });
    }

    // ---- rolling bearings (Norton 7.10): loads, reliability, equivalent load, rating needed, catalogue bearing ----
    {
      const bd = bearingDesign(g), a = shaftAnalysis(g), A = bd.A, C = bd.C;
      const both = fn => rows(...[A, C].map(x => fn(x, x.id === 'bearingA' ? 'A' : 'C')));
      steps.push({
        key: 'brgLoads',
        sym: { F_a: 'step:ct5' },   // the axial force on gear B, taken by A
        // the located bearing takes the axial force, the floating one slides and takes none
        f: bd.fixed === 'C'
          ? 'F<sub>r,A</sub> = √(R<sub>Ay</sub>² + R<sub>Az</sub>²) ,  F<sub>a,A</sub> = 0 ;  F<sub>r,C</sub> = √(R<sub>Cy</sub>² + R<sub>Cz</sub>²) ,  F<sub>a,C</sub> = F<sub>a</sub>'
          : 'F<sub>r,A</sub> = √(R<sub>Ay</sub>² + R<sub>Az</sub>²) ,  F<sub>a,A</sub> = F<sub>a</sub> ;  F<sub>r,C</sub> = √(R<sub>Cy</sub>² + R<sub>Cz</sub>²) ,  F<sub>a,C</sub> = 0',
        s: `${t(bd.fixed === 'C' ? 'opt.fixedC' : 'opt.fixedA')} ;  √(${f(a.RAy, 1)}² + ${f(a.RAz, 1)}²)${bd.fixed === 'A' ? ' ,  ' + f(A.Fa, 1) : ''} ;  √(${f(a.RCy, 1)}² + ${f(a.RCz, 1)}²)${bd.fixed === 'C' ? ' ,  ' + f(C.Fa, 1) : ''}`,
        r: rows(`F<sub>r,A</sub> = ${f(A.Fr, 1)} N ,  F<sub>a,A</sub> = ${f(A.Fa, 1)} N`, `F<sub>r,C</sub> = ${f(C.Fr, 1)} N ,  F<sub>a,C</sub> = ${f(C.Fa, 1)} N`),
      });
      steps.push({
        key: 'brgKR',
        // L_P: the life asked, at the reliability asked; L_10: the life at 90 %, the one the catalogue's C is for
        f: 'L<sub>P</sub> = K<sub>R</sub> × L<sub>10</sub>  (Norton 7.19, ' + t('tableWord') + ' 7-5)  ⇒  L<sub>10</sub> = L<sub>P</sub> / K<sub>R</sub>',
        sym: { L_P: 'step:ct32', L_10: false },
        s: `R = ${P.given.relBear} % → K<sub>R</sub> = ${f(bd.KR, 3)} ;  L<sub>P</sub> = ${f(bd.L, 0)} × 10<sup>6</sup> rev ;  ${f(bd.L, 0)} / ${f(bd.KR, 3)}`,
        r: `K<sub>R</sub> = ${f(bd.KR, 3)} ,  L<sub>10</sub> = ${f(bd.L / bd.KR, 0)} × 10<sup>6</sup> rev`,
        fig: fig('bearingKR', EQ.BEARING_KR_TABLE[P.given.relBear] != null ? [{ row: P.given.relBear, col: 'KR' }] : [], 'K_R = ' + f(bd.KR, 3)),
      });
      // what each bearing is: its type (row of Fig. 7-24) and rows
      const kind = x => `${t('opt.' + x.type)}, ${t(x.rows === 2 ? 'opt.doubleRow' : 'opt.singleRow').toLowerCase()}`;
      const hasAlpha = x => x.type === 'selfAligning' || x.type === 'taperedRoller';
      const cotOf = (x, y) => (hasAlpha(x) && y ? ` (${f(y * Math.tan(EQ.rad(x.alpha)), 2)} cot α)` : '');
      // how e, X and Y were found, then which case applies
      const factors = x => {
        const q = x.eq, fr = x.Fr ? x.Fa / x.Fr : 0;
        const head = x.type === 'deepGroove' ? `F<sub>a</sub> / C<sub>0</sub> = ${f(x.Fa, 1)} / ${f(x.C0, 0)} = ${f(q.ratio, 3)} → e = ${f(q.e, 2)}`
          : hasAlpha(x) ? `α = ${x.alpha}° → e = 1.5 tan α = ${f(q.e, 2)}` : `e = ${f(q.e, 2)}`;
        return `${head} ,  F<sub>a</sub> / F<sub>r</sub> = ${f(fr, 3)} ${q.thrust ? '>' : '≤'} e → X = ${f(q.X, 2)} ,  Y = ${f(q.Y, 2)}${cotOf(x, q.Y)}`;
      };
      steps.push({
        key: 'brgP',
        sym: { F_e: false, V: false, F_r: 'step:ct.brgLoads', F_a: 'step:ct.brgLoads', C_0: false },   // the bearing's own loads; F_e (T07; Norton's P) is worked out here; V: the rotation factor (1), not the belt speed
        f: 'F<sub>e</sub> = X V F<sub>r</sub> + Y F<sub>a</sub>  (V = 1 ,  Norton 7.22 ,  T07 p. 40 ,  Fig. 7-24) ;  F<sub>a</sub> / (V F<sub>r</sub>) ≤ e ' + t('brgOneRowLe'),
        s: both((x, k) => `${k} (${kind(x)}): ${factors(x)}`),
        r: both((x, k) => `F<sub>e,${k}</sub> = ${f(x.eq.P, 1)} N`),
        // one figure per bearing, each with what that bearing reads
        fig: noFigs ? '' : [[A, 'A'], [C, 'C']].map(([x, k]) => `<p class="fig-for">${t('c.bearing' + k)}${x.Fa > 0 ? '' : `<span class="fig-note">F<sub>a</sub> = 0 → F<sub>a</sub> / (V F<sub>r</sub>) = 0 ≤ e → X = ${f(x.eq.X, 2)} ,  Y = ${f(x.eq.Y, 2)}  (${t(x.rows === 2 ? 'brgNoAxial2' : 'brgNoAxial1')})</span>`}</p>`
          + fig('bearingXY', bearingPicks(x), k + ': e = ' + f(x.eq.e, 2) + ' ,  X = ' + f(x.eq.X, 2) + ' ,  Y = ' + f(x.eq.Y, 2))).join(''),
      });
      steps.push({
        key: 'brgC',
        sym: { F_e: 'step:ct.brgP', a: false, d_bore: false, d: 'shaft.d' },   // F_e: the equivalent load; d_bore = d: the bore is the journal diameter, an input; a: the life exponent (T07 calls it a, Norton p)
        f: 'C<sub>min</sub> = F<sub>e</sub> × (L / K<sub>R</sub>)<sup>1/a</sup> ,  a = 3 (' + t('ballWord') + ') ,  10/3 (' + t('rollerWord') + ')  (Norton 7.20 ,  T07 pp. 28 ' + t('andWord') + ' 31) ;  d<sub>bore</sub> = d',
        s: both((x, k) => `${k}: ${f(x.eq.P, 1)} × (${f(bd.L, 0)} / ${f(bd.KR, 3)})<sup>${x.roller ? '3/10' : '1/3'}</sup>`),
        r: both((x, k) => `${k}: d<sub>bore</sub> = ${bd.d} mm ,  C<sub>min</sub> = ${f(x.Creq / 1000, 2)} kN ,  ${t('lubeWord')} ${t('opt.' + ['grease', 'oil', 'solidLube', 'paste'][P['bearing' + k].lube]).toLowerCase()}`)
          + [A, C].map((x, i) => (x.Fa > 0 && x.type === 'deepGroove' ? ROW + `${t('brgWorst')}: C<sub>min,${'AC'[i]}</sub> = ${f(x.CreqWorst / 1000, 2)} kN` : '')).join(''),
      });
      // static load (T07 p. 42): X0 and Y0 from the table, by bearing type and rows
      const x0row = x => (x.type === 'deepGroove' ? 'radial' : /^angular/.test(x.type) ? x.type.slice(7) : x.type === 'selfAligning' ? 'self' : null);
      const x0picks = x => {
        const row = x0row(x);
        if (!row) return [];   // tapered roller bearings are not in the table
        const two = x.rows === 2;
        return [{ group: two ? 'double' : 'single' }, { row, col: two ? 'X0d' : 'X0s' }, { row, col: two ? 'Y0d' : 'Y0s' }];
      };
      steps.push({
        key: 'brgF0',
        sym: { F_r: 'step:ct.brgLoads', F_a: 'step:ct.brgLoads', F_0: false },
        f: 'F<sub>0</sub> = X<sub>0</sub> F<sub>r</sub> + Y<sub>0</sub> F<sub>a</sub>  (T07 p. 42)',
        s: both((x, k) => `${k} (${kind(x)}): X<sub>0</sub> = ${f(x.X0, 2)} ,  Y<sub>0</sub> = ${f(x.Y0, 2)}${x.type === 'taperedRoller' ? ' (' + t('brgTaperX0') + ')' : ''} ;  ${f(x.X0, 2)} × ${f(x.Fr, 1)} + ${f(x.Y0, 2)} × ${f(x.Fa, 1)}`),
        r: both((x, k) => `F<sub>0,${k}</sub> = ${f(x.F0, 1)} N`),
        fig: fig('staticX0Y0', x0picks(A), 'A: X0 = ' + f(A.X0, 2) + ' ,  Y0 = ' + f(A.Y0, 2)),
      });
      // static safety factor (T07 p. 35): s0 from the table, N_s = C0 / F0 must reach it
      const s0col = x => ['none', 'normal', 'high'][P.given.s0Req] + (x.roller ? 'Roller' : 'Ball');
      const s0row = ['smooth', 'normal', 'shock'][P.given.s0Duty];
      steps.push({
        key: 'brgStatic',
        sym: { C_0: false, 'C_0,A': 'bearingA.C0', 'C_0,C': 'bearingC.C0', F_0: 'step:ct.brgF0', N_s: false, s_0: false },   // C_0,A, C_0,C: the catalogue ratings typed on each bearing card
        f: 'N<sub>s</sub> = C<sub>0</sub> / F<sub>0</sub> ≥ s<sub>0</sub>  ⇒  C<sub>0,min</sub> = s<sub>0</sub> × F<sub>0</sub>  (T07 p. 35) ;  C<sub>0</sub> = C<sub>0,A</sub> , C<sub>0,C</sub>',
        s: `${t('opt.' + ['s0Smooth', 's0Normal', 's0Shock'][P.given.s0Duty])} ,  ${t('opt.' + ['s0ReqNone', 's0ReqNormal', 's0ReqHigh'][P.given.s0Req]).toLowerCase()} → `
          + both((x, k) => `s<sub>0,${k}</sub> = ${f(x.s0, 1)} (${x.roller ? t('rollerWord') : t('ballWord')}) ,  N<sub>s,${k}</sub> = ${f(x.C0, 0)} / ${f(x.F0, 1)} = ${isFinite(x.Ns) ? f(x.Ns, 1) : '∞'}`),
        r: both((x, k) => `${k}: C<sub>0,min</sub> = ${f(x.s0, 1)} × ${f(x.F0, 1)} N = ${f(x.C0min / 1000, 2)} kN`),
        fig: fig('staticS0', [{ group: 'rotating' }, { group: ['none', 'normal', 'high'][P.given.s0Req] },
          ...[...new Set([A, C].map(s0col))].map(col => ({ row: s0row, col }))], 's0 = ' + [...new Set([A, C].map(x => f(x.s0, 1)))].join(' , ')),
      });
      steps.push({
        key: 'brgLife',
        // C: the rating of the bearing picked, typed in on each bearing card (C_A, C_C link to those inputs)
        f: 'L<sub>P</sub> = K<sub>R</sub> (C / F<sub>e</sub>)<sup>a</sup>  (Norton 7.20 ,  T07 pp. 28 ' + t('andWord') + ' 31) ;  C = C<sub>A</sub> , C<sub>C</sub>',
        sym: { C: false, C_A: 'bearingA.C', C_C: 'bearingC.C', F_e: 'step:ct.brgP' },   // F_e: the equivalent load
        s: both((x, k) => `${k}: ${f(bd.KR, 3)} × (${f(x.C / 1000, 1)} / ${f(x.eq.P / 1000, 3)})<sup>${x.roller ? '10/3' : '3'}</sup>`),
        r: both((x, k) => `L<sub>${k}</sub> = ${f(x.life, 0)} × 10<sup>6</sup> rev = ${f(x.lifeH, 0)} h`),
      });
    }
  }

  return steps;
}

// Keep the reader where they are: before the list is rebuilt, note the first step (or check) at the top of the
// view and how far down it sits; after, scroll so that same step is back in the same place, whatever changed
// above it (values, fixed variables, theme, language).
export function anchorOf() {
  const list = $('#calcList');
  if (!list || !list.offsetParent) return null;                 // the tab is hidden
  const box = $('#tabCalc');
  const scroller = box.scrollHeight > box.clientHeight + 1 ? box : null;   // the panel, or the page on narrow screens
  const top = scroller ? scroller.getBoundingClientRect().top : 0;
  const el = [...list.querySelectorAll('[data-anchor], .calc-step[id], .calc-heading')]
    .find(e => e.getBoundingClientRect().bottom > top + 1);
  if (!el) return null;
  return { key: el.dataset.anchor || el.id || el.textContent, top: el.getBoundingClientRect().top };
}
export function restoreAnchor(a) {
  if (!a) return;
  const list = $('#calcList');
  const el = [...list.querySelectorAll('[data-anchor], .calc-step[id], .calc-heading')]
    .find(e => (e.dataset.anchor || e.id || e.textContent) === a.key);
  if (!el) return;
  const dy = el.getBoundingClientRect().top - a.top;
  if (Math.abs(dy) < 0.5) return;
  const box = $('#tabCalc'), before = box.scrollTop;
  box.scrollTop += dy;
  if (box.scrollTop === before) window.scrollBy(0, dy);       // the page scrolls, not the panel
}

export function updateCalc(g) {
  const anchor = anchorOf();
  renderCalc(g);
  restoreAnchor(anchor);
}

function renderCalc(g) {
  resetLatex();
  const steps = calcSteps(g);
  readSymDefs(anyLocked() ? steps : []);
  // The steps are worked with the fixed values as their starting point, so they are only shown once
  // something is fixed. The design checks are always shown.
  if (!anyLocked()) {
    $('#calcList').innerHTML = foundHtml() + `<p class="calc-empty">${t('calcLocked')}</p>` + checksHtml(g);
    return;
  }
  // the unknown variables come first: every step is worked with the values found for them
  $('#calcList').innerHTML = foundHtml() + steps.map((st, k) => {
    const tk = st.key ? 'ct.' + st.key : 'ct' + k, vk = st.key ? 'cv.' + st.key : 'cv' + k;
    const why = T[vk] ? t(vk) : '';
    latexOf['step-' + k] = toLatex(st.f) + (st.s ? ' = ' + toLatex(flat(st.s)) : '') + ' \\;\\Rightarrow\\; ' + toLatex(flat(st.r));
    return `
    <div class="calc-step" id="step-${k}" data-anchor="${tk}">
      <div class="num">${k + 1}</div>
      <h3>${t(tk)}</h3>
      ${copyButton('step-' + k)}
      <div class="work">
        <div class="formula">${stackFractions(linkSymbols(st.f, st.sym, k))}</div>
        ${st.s ? `<div class="subst"><span class="eq">=</span> ${rowsHtml(st.s, stackFractions)}</div>` : ''}
        <div class="result">${rowsHtml(st.r, x => x)}</div>
      </div>
      ${st.fig || ''}
      ${why ? `<div class="why">${why}</div>` : ''}
    </div>`;
  }).join('') + checksHtml(g);
  // the figures as pictures with their marks drawn in (so a saved image keeps them)
  if (typeof TableFigure !== 'undefined' && TableFigure.bake) TableFigure.bake($('#calcList'));
}

// Under every worked step, list the variables its numbers depend on: the fixed ones with their value,
// and the free ones with their current value and the range in which every check still passes.
// Which step depends on which variable is found by moving each variable and seeing which steps change.
export function annotateCalc() {
  const els = [...document.querySelectorAll('#calcList .calc-step:not(.calc-check):not(.calc-found)')];
  if (!els.length) return;                                    // nothing is fixed: the steps are not shown
  const key = st => (st.s || '') + '|' + st.r;
  const dep = els.map(() => []);
  noFigs = true;
  try {
    const base = calcSteps(derive()).map(key);
    inputs.forEach(inp => {
      const p = inp.p, cur = P[inp.comp][inp.key];
      const d = Math.max(p.step, Math.round((p.max - p.min) * 0.1 / p.step) * p.step);
      const changed = new Set();
      [cur + d, cur - d].filter(v => v >= p.min && v <= p.max).forEach(v => {
        P[inp.comp][inp.key] = v;
        try { calcSteps(derive()).forEach((st, k) => { if (key(st) !== base[k]) changed.add(k); }); } catch (e) { /* skip this trial */ }
      });
      P[inp.comp][inp.key] = cur;
      changed.forEach(k => { if (dep[k]) dep[k].push(inp); });
    });
  } catch (e) { /* leave the steps without the list */ }
  noFigs = false;
  derive();

  const explained = new Set();
  const span = r => (r[0] === r[1] ? String(r[0]) : t('rngSpan').replace('{a}', r[0]).replace('{b}', r[1]));
  els.forEach((el, k) => {
    const old = el.querySelector('.vars');
    if (old) old.remove();
    if (!dep[k].length) return;
    const chip = inp => {
      const id = inp.comp + '.' + inp.key, v = P[inp.comp][inp.key];
      // two parts can have a variable of the same name (a width, a number of teeth): then say whose it is
      const twin = dep[k].some(o => o !== inp && t('p.' + o.comp + '.' + o.key) === t('p.' + id));
      const name = (twin ? t('c.' + inp.comp) + ', ' : '') + t('p.' + id);
      if (locked[inp.comp][inp.key]) return `<span class="var fixed">${name}: <b>${v}</b></span>`;
      if (unknown[inp.comp][inp.key]) return `<span class="var found">${name}: <b>${v}</b> <i>${t('rngFound')}</i></span>`;
      const b = bandOf[id];
      if (!b || b.any) return `<span class="var">${name}: <b>${v}</b> <i>${t('rngAny')}</i></span>`;
      if (!b.runs.length) return `<span class="var bad">${name}: <b>${v}</b> <i>${t('rngNone')}</i></span>`;
      return `<span class="var${b.ok ? '' : ' bad'}">${name}: <b>${v}</b> <i>${t('rngValid').replace('{r}', b.runs.map(span).join(' ; '))}</i></span>`;
    };
    const fixedVars = dep[k].filter(i => locked[i.comp][i.key]), foundVars = dep[k].filter(i => unknown[i.comp][i.key]);
    const freeVars = dep[k].filter(i => !locked[i.comp][i.key] && !unknown[i.comp][i.key]);
    // a free variable that is out of range gets its reasons: every check that limits it, the values that
    // check accepts, and the check with today's numbers. Open the first time it appears, folded after that.
    const why = freeVars.map(inp => {
      const id = inp.comp + '.' + inp.key, b = bandOf[id];
      if (!b || b.any || b.ok) return '';
      const open = explained.has(id) ? '' : ' open';
      explained.add(id);
      const lines = b.limits.map(c => `
        <li class="${c.ok ? 'ok' : 'bad'}"><b>${c.ok ? '✓' : '✗'}</b>
          <span><button type="button" class="why-link" data-check="${c.id}">${t('k.' + c.id)}</button>:
          ${t('whyNeeds').replace('{r}', c.runs.map(span).join(' ; '))}
          ${checkNow[c.id] ? `<small>${t('whyNow')} ${checkNow[c.id]}</small>` : ''}</span></li>`).join('');
      return `<details class="var-why"${open}><summary>${t('p.' + id)}: <b>${P[inp.comp][inp.key]}</b>, `
        + `${t(b.runs.length ? 'whyOut' : 'whyNone')}</summary><ul>${lines}</ul></details>`;
    }).join('');
    const row = (title, list) => (list.length ? `<div><span class="vars-h">${title}</span>${list.map(chip).join('')}</div>` : '');
    el.insertAdjacentHTML('beforeend', `<div class="vars">${row(t('varsFixed'), fixedVars)}${row(t('varsFound'), foundVars)}${row(t('varsFree'), freeVars)}${why}</div>`);
  });
}
