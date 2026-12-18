/* The machine as numbers: the geometry and loads both views draw (derive), the V-belt selection and
 * the strength of the shaft. No drawing and no page here.
 */

import { P, visible } from './state.js';

export let POWER_W = 4000;      // W,   set from the "Power and speed" card in derive()
export let SPEED_RPM = 800;     // rpm, set from the "Power and speed" card in derive()

// ------------------------------------------------------------------
// Derived geometry shared by the 2D and 3D views
// ------------------------------------------------------------------
export function derive() {
  POWER_W = P.drive.kW * 1000;
  SPEED_RPM = P.drive.n;
  const s = P.shaft, a = P.bearingA, g = P.gear, c = P.bearingC, p = P.pulley, l = P.layout;
  const d = s.d;                                      // journals of bearings A and C
  const ds = s.ds;
  const xA = 0, xB = l.ab, xC = l.ab + l.bc, xD = l.ab + l.bc + l.cd;

  const m = g.d / g.z;                               // transverse module
  const gear = {
    x: xB, w: g.w, r: g.d / 2, z: g.z, m,
    ra: g.d / 2 + m,
    rf: Math.max(g.d / 2 - 1.25 * m, g.d * 0.25),
    beta: g.beta * Math.PI / 180,
    phi: g.phi * Math.PI / 180,                       // transverse pressure angle: slope of the tooth flanks
  };

  // Pinion: meshes with B from above, same module, opposite helix hand
  const pz = P.pinion.z, pr = m * pz / 2;
  const pinion = {
    x: xB, w: P.pinion.w, z: pz, m, r: pr,
    ra: pr + m,
    rf: Math.max(pr - 1.25 * m, pr * 0.4),
    beta: -gear.beta,
    phi: gear.phi,
    yc: gear.r + pr,
  };

  const bearing = (x, b) => {
    const rIn = d / 2;
    const rOut = Math.max(b.D / 2, rIn + 4);
    const t = (rOut - rIn) * 0.28;                   // ring thickness
    return { x, w: b.w, rIn, rOut, t, rBall: (rOut - rIn - 2 * t) * 0.5 * 0.92, rMid: (rIn + rOut) / 2 };
  };
  const bA = bearing(xA, a), bC = bearing(xC, c);

  const R = p.D / 2;
  const depth = Math.min(p.depth, R - d / 2 - 3);
  const hubLen = Math.min(s.overR * 0.6, 14);
  const pulley = { x: xD, w: p.w, R, n: p.n, depth: Math.max(depth, 1), rBore: s.dD / 2, rHub: Math.min(s.dD * 0.85, R * 0.8), hubLen };

  const x0 = xA - bA.w / 2 - s.overL;
  const x1 = xD + p.w / 2 + s.overR;

  // Stepped shaft, as in the statement's drawing, left to right: journal of A, seat of gear B (from A up to
  // the right face of the gear), shoulder against the gear, journal of C, the zone of pulley D.
  // zones: [from, to, radius] covering the whole length
  const xs = [x0, xA + bA.w / 2, xB + g.w / 2, xC - bC.w / 2, xC + bC.w / 2, x1];
  const rs = [d / 2, s.dB / 2, ds / 2, d / 2, s.dD / 2];
  const zones = rs.map((r, i) => [xs[i], Math.max(xs[i], xs[i + 1]), r]).filter(z => z[1] - z[0] > 0.01);
  // drawn as a core of the smallest diameter with every thicker zone on top of it
  const core = Math.min(...rs) * 2;
  const steps = zones.filter(z => z[2] > core / 2 + 1e-9);

  const torque = POWER_W / (SPEED_RPM * 2 * Math.PI / 60);   // N m
  const Ft = 2 * torque * 1000 / g.d;                         // N
  const beltNet = 2 * torque * 1000 / p.D, kT = P.vbelt.ratio;   // F1 - F2 and F1 / F2
  const loads = {
    torque, Ft,
    Fr: Ft * Math.tan(P.gear.phi * Math.PI / 180),              // phi is the transverse pressure angle
    Fa: Ft * Math.tan(gear.beta),
    belt: beltNet,
    F1: beltNet * kT / (kT - 1),
    F2: beltNet / (kT - 1),
    peakTorque: torque * P.drive.peak,
  };

  const Rmax = Math.max(gear.ra, R, bA.rOut, bC.rOut, ...rs);
  return {
    d: core, dJ: d, ds, zones, xA, xB, xC, xD, x0, x1, len: x1 - x0,
    gear, pinion, bA, bC, pulley, steps, loads,
    vbelt: { C: P.vbelt.C, R2: P.vbelt.D2 / 2 },
    Rmax,
    top: visible.pinion ? Math.max(Rmax, pinion.yc + pinion.ra) : Rmax,   // highest point above the axis
  };
}

// Half cross-section of the pulley as [radius, axial offset] pairs (bore → rim with V grooves → hub)
export function pulleyProfile(pl) {
  const { w, R, n, depth, rBore, rHub, hubLen } = pl;
  const pts = [[rBore, -w / 2], [R, -w / 2]];
  const e = w / n;
  for (let i = 0; i < n; i++) {
    const c = -w / 2 + e * (i + 0.5);
    pts.push([R, c - 0.36 * e], [R - depth, c - 0.1 * e], [R - depth, c + 0.1 * e], [R, c + 0.36 * e]);
  }
  pts.push([R, w / 2]);
  if (hubLen > 1 && rHub > rBore) pts.push([rHub, w / 2], [rHub, w / 2 + hubLen], [rBore, w / 2 + hubLen]);
  else pts.push([rBore, w / 2]);
  return pts;
}

// V-belt selection for the current inputs (same method as the Calculations tab, T12), in in / hp.
export function vbeltDesign() {
  const IN = 25.4, HP = 745.7;
  const dD = P.pulley.D / IN, d2 = P.vbelt.D2 / IN;
  let big = Math.max(dD, d2), small = Math.min(dD, d2);
  const Pd = P.drive.kW * 1000 / HP * P.vbelt.Ks * P.vbelt.Nd;
  // the section chosen in the V-belt card, or (Automatic) the smallest one whose power range covers Pd
  const auto = ['A', 'B', 'C', 'D', 'E'].find(k => Pd <= EQ.V_BELT_SECTIONS[k].hp[1]) || 'E';
  const sec = P.vbelt.section >= 1 ? ['A', 'B', 'C', 'D', 'E'][P.vbelt.section - 1] : auto;
  const S = EQ.V_BELT_SECTIONS[sec];
  // a diameter chosen from the rated-power table becomes d; D keeps the ratio of the two pulleys
  const rowsP = EQ.V_BELT_POWER[sec];
  if (P.vbelt.dTab >= 1 && P.vbelt.dTab <= rowsP.length) {
    const ratio = big / small;
    small = rowsP[P.vbelt.dTab - 1][0];
    big = small * ratio;
  }
  const V = EQ.beltSpeedFtPerMin(dD, P.drive.n);
  const sizes = EQ.V_BELT_CIRCUMFERENCES[sec];
  const want = EQ.vBeltPitchLengthFromCenterDistance(P.vbelt.C / IN, big, small) - EQ.V_BELT_LENGTH_ADD[sec];
  // the standard length chosen in the V-belt card, or (Automatic) the next one up from the wanted length
  const LinAuto = sizes.find(x => x >= want) || sizes[sizes.length - 1];
  const Lin = P.vbelt.len >= 1 && P.vbelt.len <= sizes.length ? sizes[P.vbelt.len - 1] : LinAuto;
  const C = EQ.vBeltCenterDistance(EQ.vBeltPitchLength(sec, Lin), big, small);
  const Ptab = EQ.vBeltTabulatedPower(sec, small, V);
  let Nb = null;
  if (Ptab != null) {
    const Pa = EQ.vBeltAllowablePower(EQ.vBeltAngleFactor(big, small, C), EQ.vBeltLengthFactor(sec, Lin), Ptab);
    Nb = EQ.vBeltCount(Pd, Pa);
  }
  return { sec, auto, chosen: P.vbelt.section >= 1, S, Pd, big, small, V, C, Ptab, Nb, Lin, LinAuto, lenChosen: Lin !== LinAuto || P.vbelt.len >= 1 };
}

export const nf = (x, n) => String(Math.round(x * Math.pow(10, n == null ? 1 : n)) / Math.pow(10, n == null ? 1 : n));
export const minPinionTeeth = () => EQ.MIN_TEETH_VS_RACK[P.gear.phi] || Math.ceil(EQ.minTeethNoInterference(EQ.rad(P.gear.phi)));
// gear B's normal module m_n and the standard m_n and p_d: chosen in the gear card, or (Automatic) the next
// standard size, so the teeth are at least as large as the gear needs. Returns { mn, mStd, mAuto, pdStd, pdAuto }.
export function gearStandards(g) {
  const mn = EQ.normalModule(g.gear.m, g.gear.beta);
  const mAuto = EQ.nextStandardModule(mn), pdA = EQ.standardDiametralPitch(mn);
  const mStd = P.gear.mn >= 1 ? EQ.STANDARD_MODULES[P.gear.mn - 1] : mAuto;
  const pdStd = P.gear.pd >= 1 ? EQ.STANDARD_PITCHES[P.gear.pd - 1] : pdA.std;
  return { mn, pd: pdA.pd, mAuto, mStd, mChosen: P.gear.mn >= 1, pdAuto: pdA.std, pdStd, pdChosen: P.gear.pd >= 1 };
}
export const widestGear = () => Math.max(P.gear.w, P.pinion.w);
export const seatRadius = () => P.shaft.dB / 2;
// Shaft as a beam on bearings A and C (T01, T04): reactions, the shear force, bending moment, torque and
// axial force all along it, and the critical sections: every change of diameter (a shoulder, where the
// fillet concentrates the stress: Kt from T02, q from T03) and the two places of largest bending moment
// (gear B and bearing C, where the diameter does not change). At each one: stresses, the Goodman fatigue
// factor, the diameter Goodman asks for, and the yield factor at the starting peak.
// x is measured from bearing A, as in derive(). Forces in N, lengths in mm, moments in N mm, stresses in MPa.
// Rolling bearings (Norton 7.10): the loads on each one, the life wanted, the equivalent load and the ratings
// the bearing needs (the minimums), and whether the ratings typed in for the bearing picked reach them.
export function bearingDesign(g) {
  const a = shaftAnalysis(g), d = P.shaft.d;
  const L = 60 * SPEED_RPM * P.given.bearLife / 1e6;               // 10^6 rev
  const KR = EQ.bearingReliabilityFactor(P.given.relBear);
  const one = (id, Fr, Fa) => {
    const C = P[id].C * 1000, C0 = P[id].C0 * 1000;
    const type = EQ.BEARING_TYPES[P[id].type] || 'deepGroove', rows = P[id].rows === 1 ? 2 : 1, alpha = P[id].alpha;
    // static load (T07): F0 = X0 F_r + Y0 F_a, and N_s = C0 / F0 must reach the s0 of the table
    const st0 = EQ.bearingStaticFactors(type, rows, alpha), F0 = EQ.bearingStaticLoad(type, rows, Fr, Fa, alpha);
    const eq = EQ.bearingFactors(type, rows, Fr, Fa, C0, alpha);    // X, Y, e (deep groove: with the C0 of the bearing picked)
    const roller = eq.roller, p = roller ? 10 / 3 : 3;               // life exponent (7.20a, b)
    const Creq = EQ.requiredDynamicRating(eq.P, L, KR, roller);     // minimum C
    // deep groove, before any bearing is known: the largest Y of Fig. 7-24 (smallest F_a / C0), the safe side
    const Pworst = type === 'deepGroove' && Fa > 0 ? Math.max(Fr, 0.56 * Fr + EQ.BEARING_XY[0][2] * Fa) : eq.P;
    const CreqWorst = EQ.requiredDynamicRating(Pworst, L, KR, roller);
    const life = KR * Math.pow(C / eq.P, p);
    const s0 = EQ.staticSafetyNeeded(P.given.s0Duty, P.given.s0Req, roller), Ns = F0 > 0 ? C0 / F0 : Infinity;
    return { id, type, rows, alpha, roller, p, Fr, Fa, C, C0, X0: st0.X0, Y0: st0.Y0, F0, s0, Ns, C0min: s0 * F0, eq, Creq, Pworst, CreqWorst,
             life, lifeH: life * 1e6 / (60 * SPEED_RPM), ok: C >= Creq && Ns >= s0 };
  };
  // the located bearing takes the axial load of the helical gear; the floating one none
  const Fa = Math.abs(g.loads.Fa), fixedC = P.shaft.fixed === 1;
  return { d, L, KR, fixed: fixedC ? 'C' : 'A', A: one('bearingA', a.RA, fixedC ? 0 : Fa), C: one('bearingC', a.RC, fixedC ? Fa : 0) };
}

// The checks ask for the shaft analysis several times for the same design, and the slider bands ask for it
// for every value of every slider: it is kept for the design object g and the inputs it was worked with.
const shaftCache = new WeakMap();
export function shaftAnalysis(g) {
  const key = JSON.stringify(P), hit = shaftCache.get(g);
  if (hit && hit.key === key) return hit.a;
  const a = shaftAnalysisOf(g);
  shaftCache.set(g, { key, a });
  return a;
}
function shaftAnalysisOf(g) {
  const L = g.loads, ab = P.layout.ab, bc = P.layout.bc, cd = P.layout.cd, span = ab + bc, xD = span + cd;
  const r = P.gear.d / 2, Fb = L.F1 + L.F2, sh = P.shaft;
  // vertical plane (x, y): Fr pushes the gear down, Fa at the pitch radius adds the couple Fa * r
  const RCy = (L.Fr * ab + L.Fa * r) / span, RAy = L.Fr - RCy;
  // horizontal plane (x, z): Ft at B and the belt pull at D point the same way; positive = opposing them
  const RCz = (L.Ft * ab + Fb * xD) / span, RAz = L.Ft + Fb - RCz;
  const MBl = Math.hypot(RAy * ab, RAz * ab), MBr = Math.hypot(RCy * bc, RAz * ab);
  const T = L.torque * 1000, peak = P.drive.peak;

  // Loads on the beam in each plane, as [x, force] (+y up, +z the way Ft points) and [x, couple].
  // Shear force and bending moment at x add up everything to the left of x (T01).
  const vert = { F: [[0, RAy], [ab, -L.Fr], [span, RCy]], C: [[ab, L.Fa * r]] };
  const horz = { F: [[0, -RAz], [ab, L.Ft], [span, -RCz], [xD, Fb]], C: [] };
  const sum = (list, x, fn) => list.reduce((s, [xi, v]) => (xi < x ? s + fn(xi, v) : s), 0);
  const shear = (pl, x) => sum(pl.F, x, (xi, v) => v);
  const moment = (pl, x) => sum(pl.F, x, (xi, v) => v * (x - xi)) + sum(pl.C, x, (xi, c) => c);
  const diag = {
    Vy: x => shear(vert, x), Mz: x => moment(vert, x),       // vertical plane: the moment turns about z
    Vz: x => shear(horz, x), My: x => moment(horz, x),       // horizontal plane: the moment turns about y
    M: x => Math.hypot(moment(vert, x), moment(horz, x)),     // resultant bending moment
    T: x => (x > ab && x < xD ? T : 0),                       // torque: enters at gear B, leaves at pulley D
    // axial force: from gear B to the located bearing (A on its left, or C on its right)
    N: x => (P.shaft.fixed === 1 ? (x > ab && x < span ? L.Fa : 0) : (x > 0 && x < ab ? L.Fa : 0)),
    points: [0, ab, span, xD],                                // where the loads act
  };

  // diameter of the shaft at x (the steps of derive() on top of the journal diameter)
  const dia = x => { let d = g.d; g.zones.forEach(z => { if (x > z[0] && x < z[1]) d = 2 * z[2]; }); return d; };
  diag.dia = dia;

  // notch sensitivity at the shoulder fillets (T03 p. 18): q by Neuber's formula, q_shear from the chart
  const rf = sh.r, eps = 1e-6;
  const sqrtA = EQ.neuberConstantSteel(sh.Sut / EQ.MPA_PER_KPSI), HB = EQ.brinellFromSut(sh.Sut), hard = HB > 200;
  const q = EQ.notchSensitivity(sqrtA, rf / 25.4), qs = EQ.notchSensitivityShear(rf, hard);
  const ka = EQ.marinSurfaceFactor(sh.Sut), ke = EQ.marinReliabilityFactor(P.given.relShaft), Se0 = EQ.enduranceLimitSteel(sh.Sut);
  // kc: the alternating stress of a rotating shaft is the bending one; kd: at the working temperature (T03 p. 15, 16)
  const kc = EQ.marinLoadFactor('bending', sh.Sut), kd = EQ.marinTempFactor(P.given.temp);

  // at: the point just beside x where the section is worked (the smaller diameter, or the side of the larger moment)
  // over: values that replace the ones read at that point ({ T, N })
  const section = (id, kind, x, at, d, D, over) => {
    const My = diag.My(at), Mz = diag.Mz(at), M = Math.hypot(My, Mz);
    const Tq = over && over.T != null ? over.T : diag.T(at), N = over && over.N != null ? over.N : diag.N(at);
    const Kt = D > d ? EQ.shoulderKt('bending', D, d, rf) : 1, Kts = D > d ? EQ.shoulderKt('torsion', D, d, rf) : 1;
    const Kf = EQ.fatigueConcentrationFactor(D > d ? q : 0, Kt), Kfs = EQ.fatigueConcentrationFactor(D > d ? qs : 0, Kts);
    const sa = EQ.shaftBendingStress(Kf, M, d), sax = EQ.shaftAxialStress(Kf, N, d);
    const tm = EQ.shaftTorsionStress(Kfs, Tq, d);
    const saEq = sa, smEq = EQ.vonMisesStress(sax, tm);          // no alternating shear, no mean bending
    const kb = EQ.marinSizeFactor(d), Se = ka * kb * kc * kd * ke * Se0;
    const smax = peak * EQ.vonMisesStress(sa + sax, tm);
    // Diameter Goodman asks for at this section (T04 p. 21): rotating bending is alternating, the torque is
    // steady. Se depends on the diameter through kb, so the formula is applied again until d stops changing.
    let dReq = d;
    for (let i = 0; i < 40; i++) {
      const next = EQ.shaftDiameterGoodman(P.given.nf, Kf, Kfs, M, 0, 0, Tq, ka * EQ.marinSizeFactor(dReq) * kc * kd * ke * Se0, sh.Sut);
      if (!(next > 0)) { dReq = 0; break; }
      if (Math.abs(next - dReq) < 1e-6) { dReq = next; break; }
      dReq = next;
    }
    return { id, kind, x, d, D, My, Mz, M, T: Tq, N, Kt, Kts, Kf, Kfs, sa, sax, tm, saEq, smEq, ka, kb, kc, kd, ke, Se, smax, dReq,
             Nf: EQ.goodmanSafetyFactor(saEq, smEq, Se, sh.Sut), Ny: EQ.yieldSafetyFactor(sh.Sy, smax) };
  };

  // every change of diameter, left to right; the stress is worked in the smaller diameter, right at the fillet
  const edges = [...new Set(g.zones.slice(1).map(z => z[0]))].sort((a, b) => a - b);
  const sections = [];
  edges.forEach(x => {
    const dl = dia(x - eps), dr = dia(x + eps);
    if (Math.abs(dl - dr) < 1e-9) return;
    const at = dl < dr ? x - eps : x + eps;                   // the side with the smaller diameter
    sections.push(section('S' + (sections.length + 1), 'step', x, at, Math.min(dl, dr), Math.max(dl, dr)));
  });
  // Largest bending moment: at gear B and at bearing C, where the diameter does not change. B is worked on
  // the side with the larger moment, with the torque and the axial force both present (the gear hands them
  // over across its width); C on the side of pulley D, where the torque runs.
  const atB = MBl >= MBr ? ab - eps : ab + eps;
  sections.push(section('B', 'max', ab, atB, dia(ab), dia(ab), { T, N: L.Fa }));
  sections.push(section('C', 'max', span, span + eps, dia(span), dia(span)));

  const worst = key => sections.reduce((a, b) => (b[key] < a[key] ? b : a));

  // ---- deformation (T04 3.3): worked out only when asked for (the deflection and twist steps and checks) ----
  let deformed = null;
  const deformation = () => {
    // Deflection: in each plane θ(x) = ∫ M / (E I(x)) dx + C1 and δ(x) = ∫∫ M / (E I(x)) dx dx + C1 x + C2, I(x) of
    // the stepped shaft; the bearings hold the shaft, δ(A) = δ(C) = 0. The two planes add as vectors.
    const E = sh.E * 1000, G = sh.G * 1000;                        // GPa → MPa (N/mm²)
    // Between two load points or shoulders M is linear and E I constant, so each piece integrates exactly:
    // θ(s) = θ0 + (M0 s + V s² / 2) / (E I) ,  δ(s) = δ0 + θ0 s + (M0 s² / 2 + V s³ / 6) / (E I)
    const bp = [...new Set([0, ab, span, xD, ...g.zones.flatMap(z => [z[0], z[1]])])].filter(x => x >= 0 && x <= xD).sort((p, q) => p - q);
    const SUB = 8, xs = [];                                        // points drawn and searched in each piece
    bp.slice(0, -1).forEach((x0, i) => { for (let j = 0; j < SUB; j++) xs.push(x0 + (bp[i + 1] - x0) * j / SUB); });
    xs.push(xD);
    const plane = (Mf, Vf) => {
      const th = [], de = [], ends = [];                           // values at xs, and at the start of each piece
      let t0 = 0, d0 = 0, n = 0;
      for (let i = 0; i + 1 < bp.length; i++) {
        const x0 = bp[i], L = bp[i + 1] - x0, mid = x0 + L / 2, EI = E * Math.PI * dia(mid) ** 4 / 64;
        const V = Vf(mid), M0 = Mf(mid) - V * L / 2;               // the line through the piece (a couple jumps at x0)
        const at = s => [t0 + (M0 * s + V * s * s / 2) / EI, d0 + t0 * s + (M0 * s * s / 2 + V * s ** 3 / 6) / EI];
        ends.push([x0, t0, d0]);
        for (let j = 0; j < SUB; j++) { const [tt, dd] = at(L * j / SUB); th[n] = tt; de[n++] = dd; }
        [t0, d0] = at(L);
      }
      th[n] = t0; de[n] = d0;
      const dC = (() => { const e = ends.find(q => Math.abs(q[0] - span) < 1e-9); return e ? e[2] : d0; })();
      const C1 = -dC / span;                                       // δ(0) = 0 gives C2 = 0; δ(C) = 0 gives C1
      return { th: th.map(v => v + C1), de: de.map((v, i) => v + C1 * xs[i]), C1 };
    };
    const pv = plane(diag.Mz, diag.Vy), ph = plane(diag.My, diag.Vz);
    const dy = pv.de, dz = ph.de, defl = xs.map((x, i) => Math.hypot(dy[i], dz[i]));
    let iMax = 0; defl.forEach((v, i) => { if (v > defl[iMax]) iMax = i; });
    const near = x => xs.reduce((bi, xi, i) => (Math.abs(xi - x) < Math.abs(xs[bi] - x) ? i : bi), 0);
    const at = x => defl[near(x)];
    const slopeAt = x => { const i = near(x); return Math.hypot(pv.th[i], ph.th[i]); };
    // Twist (T04 p. 28): φ = Σ T l_i / (G J_i) over the pieces of shaft the torque runs through, gear B to pulley D
    const cuts = [ab, ...[...new Set(g.zones.flatMap(z => [z[0], z[1]]))].filter(x => x > ab && x < xD).sort((p, q) => p - q), xD];
    const pieces = [];
    for (let i = 0; i + 1 < cuts.length; i++) {
      const l = cuts[i + 1] - cuts[i]; if (l < 1e-6) continue;
      const d = dia((cuts[i] + cuts[i + 1]) / 2), last = pieces[pieces.length - 1];
      if (last && Math.abs(last.d - d) < 1e-9) last.l += l; else pieces.push({ d, l });
    }
    pieces.forEach(p => { p.J = Math.PI * p.d ** 4 / 32; p.phi = T * p.l / (G * p.J); });
    const phi = pieces.reduce((s, p) => s + p.phi, 0);
    const deform = { E, G, xs, defl, dy, dz, yMax: defl[iMax], xMax: xs[iMax], yB: at(ab), yD: at(xD),
                     slopeA: slopeAt(0), slopeC: slopeAt(span), pieces, phi, phiDeg: phi * 180 / Math.PI };
    return deform;
  };

  return { RAy, RCy, RAz, RCz, RA: Math.hypot(RAy, RAz), RC: Math.hypot(RCy, RCz), MBl, MBr, Fb, T, diag, sections,
           get deform() { return deformed || (deformed = deformation()); },
           rf, sqrtA, HB, hard, q, qs,
           Nf: worst('Nf').Nf, Ny: worst('Ny').Ny, worstF: worst('Nf'), worstY: worst('Ny') };
}
