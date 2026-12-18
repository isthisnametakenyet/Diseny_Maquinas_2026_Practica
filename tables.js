/* Table and chart images (taken from the T02, T03, T08 to T12 slides) and how to point at a value on them.
 *
 * TABLES[id] describes one image: where each row and column sits, in image pixels.
 * TableFigure.render(id, picks) returns an SVG showing the image with the value marked the way you would
 * read it by hand: the row label and the column heading are highlighted, a red arrow runs from each of
 * them to the value, and the value gets a red box. Arrows are straight; one only curves when another
 * red-boxed value is in its way.
 *
 *   grid tables:  picks = [{ row: <row key>, col: <column key> }, ...]   (colOnly: true → no row arrow, for a value
 *                 the column gives for every row)
 *   charts:       picks = [{ x: <x value>, y: <y value> }]        (axis units of the chart)
 *   no picks      → the plain image, with no marks
 */
(function (root) {
  'use strict';

  const seq = (keys, start, step) => Object.fromEntries(keys.map((k, i) => [k, start + step * i]));
  const J_TEETH = [12, 14, 17, 21, 26, 35, 55, 135];
  const MATERIALS = ['steel', 'malleableIron', 'nodularIron', 'castIron', 'aluminumBronze', 'tinBronze'];
  const MODULES = [0.3, 0.4, 0.5, 0.8, 1, 1.25, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 25];

  // J tables: one row per gear tooth count, two columns (P, G) per pinion tooth count → keys '21P', '21G'
  const jCols = (x0, dx) => {
    const cols = {};
    J_TEETH.forEach((n, k) => { cols[n + 'P'] = x0 + dx * 2 * k; cols[n + 'G'] = x0 + dx * (2 * k + 1); });
    return cols;
  };
  const jSpur = (src, title) => ({
    src, title, w: 1124, h: 443,
    rows: seq(J_TEETH, 200, 31), cols: jCols(150, 62.5),
    rowLabel: { x: 67, w: 44 }, colHead: { y: 161, h: 24, w: 32 }, cell: { w: 52, h: 25 },
  });

  // helical J tables 9-1 … 9-6, cut from Norton (4th ed., pp. 616-617) at the same size and position
  const jHelical = (n, title) => ({
    src: 'tables/table-' + n + '-J-helical-norton.png', title, w: 985, h: 395,
    rows: seq(J_TEETH, 178, 27), cols: jCols(134, 54.65),
    rowLabel: { x: 63, w: 44 }, colHead: { y: 147, h: 22, w: 30 }, cell: { w: 50, h: 24 },
  });

  const TABLES = {
    // Marin factors of the endurance limit, cut from Norton (4th ed., pp. 263 and 265)
    surfaceFactor: {
      src: 'tables/table-4-3-surface-factor-norton.png', title: 'Coeficientes del factor de superficie, Norton tabla 4-3, T03 p. 13', w: 1012, h: 437,
      rows: { ground: 259, machined: 302, hotRolled: 345, forged: 390 },
      cols: { A: 352, b: 565 }, colWidth: { b: 96 }, maxW: 700,
      rowLabel: { x: 171, w: 262 }, colHead: { y: 192, h: 30, w: 30, at: { A: [349, 30], b: [547, 30] } }, cell: { w: 76, h: 32 },
    },
    reliabilityFactor: {
      src: 'tables/table-4-4-reliability-factor-norton.png', title: 'Factores de confiabilidad, Norton tabla 4-4, T03 p. 16', w: 334, h: 559, maxW: 230,
      rows: { 50: 258, 90: 295, 95: 332, 99: 369, 99.9: 406, 99.99: 443 },
      cols: { C: 245 },
      rowLabel: { x: 90, w: 64 }, colHead: { y: 205, h: 30, w: 60 }, cell: { w: 80, h: 28 },
    },
    // the other Marin factors, cut from T03 (pp. 14 to 16)
    sizeFactor: {
      src: 'tables/table-T03-size-factor-kb.png', title: 'Factor de mida kb, T03 p. 14', w: 1795, h: 185, maxW: 760,
      rows: { kb: 122 },
      cols: { 10: 320, 15: 457, 20: 603, 25: 749, 30: 892, 35: 1033, 40: 1175, 45: 1317, 50: 1459, gt50: 1605 },
      rowLabel: { x: 128, w: 60 }, colHead: { y: 42, h: 50, w: 60, at: { 15: [466, 60], 20: [612, 60], 25: [756, 60], 30: [898, 60], 35: [1040, 60], 40: [1182, 60], 45: [1324, 60], 50: [1467, 60], gt50: [1614, 90] } },
      cell: { w: 110, h: 56 },
    },
    loadFactor: {
      src: 'tables/table-T03-load-factor-kc.png', title: 'Factor de càrrega kc, T03 p. 15', w: 1062, h: 329, maxW: 520,
      rows: { axialLe: 38, axialGt: 105, bending: 187, torsion: 268 },
      cols: { kc: 285 },
      // the labels are right of the values
      rowLabel: { x: 640, w: 480, at: { bending: [442, 95], torsion: [512, 230] } },
      cell: { w: 130, h: 56 },
    },
    tempFactor: {
      src: 'tables/table-T03-temperature-factor-kd.png', title: 'Factor de temperatura kd, T03 p. 16', w: 479, h: 685, maxW: 240,
      rows: { lt300: 120, 300: 192, 350: 265, 400: 338, 450: 410, 500: 484, 550: 557, 600: 630 },
      cols: { kd: 347 },
      rowLabel: { x: 118, w: 100 }, colHead: { y: 47, h: 44, w: 50 }, cell: { w: 140, h: 56 },
    },
    // rolling bearings, cut from Norton (4th ed., pp. 521 and 525)
    bearingKR: {
      src: 'tables/table-7-5-bearing-KR-norton.png', title: 'Factores de confiabilidad K_R, Norton tabla 7-5, T07 p. 31', w: 318, h: 568, maxW: 230,
      rows: { 50: 303, 90: 341, 95: 379, 96: 417, 97: 455, 98: 493, 99: 531 },
      cols: { P: 62, R: 147, KR: 245 },
      rowLabel: { x: 147, w: 46 }, colHead: { y: 246, h: 30, w: 44 }, cell: { w: 64, h: 28 },
    },
    // T07 p. 42: X0 and Y0 of the static equivalent load
    staticX0Y0: {
      src: 'tables/table-T07-static-X0Y0.png', title: 'Factores X0 y Y0 de la carga estática equivalente, T07 p. 42', w: 768, h: 404, maxW: 560,
      rows: { radial: 135, 20: 228, 25: 251, 30: 277, 35: 302, 40: 327, self: 381 },
      cols: { X0s: 421, Y0s: 515, X0d: 600, Y0d: 694 },
      rowLabel: { x: 148, w: 70, at: { radial: [196, 360, 132, 44], self: [154, 280, 381, 24] } },
      colHead: { y: 90, h: 22, w: 30 }, cell: { w: 50, h: 22 }, cellW: { 'self:Y0d': 92, 'self:Y0s': 92 },
      groups: { single: [481, 43, 150, 44], double: [652, 43, 150, 44] },
    },
    // T07 p. 35 (SKF): static safety factor s0 of rotating bearings
    staticS0: {
      src: 'tables/table-T07-static-safety-s0.png', title: 'Factor de seguridad estática s0, T07 p. 35', w: 1366, h: 594, maxW: 700,
      rows: { smooth: 307, normal: 357, shock: 410 },
      cols: { noneBall: 272, noneRoller: 400, normalBall: 538, normalRoller: 686, highBall: 813, highRoller: 951 },
      rowLabel: { x: 120, w: 200, at: { shock: [118, 210, 422, 50] } },
      colHead: { y: 215, h: 44, w: 130, gap: 6, at: { noneBall: [321, 130], noneRoller: [458, 130], normalBall: [596, 130], normalRoller: [734, 130], highBall: [871, 130], highRoller: [1009, 130] } },
      cell: { w: 60, h: 28 },
      groups: { rotating: [380, 74, 250, 24], none: [333, 152, 155, 22], normal: [567, 152, 75, 22], high: [826, 152, 40, 22] },
    },
    bearingXY: {
      src: 'tables/table-7-24-bearing-XY-norton.png', title: 'Factores V, X y Y para cojinetes radiales, Norton figura 7-24, T07 p. 40', w: 1190, h: 851,
      // measured on the image: each row between its F_a/C0 label and its values (the scan slopes ~6 px across)
      rows: { '0.014': 346, '0.028': 367, '0.056': 388, '0.084': 430, '0.11': 451, '0.17': 472, '0.28': 514, '0.42': 534, '0.56': 555, block: 449,
              20: 597, 25: 618, 30: 639, 35: 660, 40: 681, selfAlign: 724, taper: 788 },   // block: the one value between the arrows
      cols: { V: 369, X: 540, Y: 636, X2le: 729, Y2le: 806, X2gt: 917, Y2gt: 1017, e: 1130 },
      // headings of the column groups: one row (F_a/VF_r > e), two rows, and the two cases of two rows
      groups: { deepGroove: [72, 352, 128, 128], single: [607, 60, 150, 52], singleGt: [607, 135, 120, 50], double: [869, 72, 270, 30], doubleLe: [768, 135, 132, 50], doubleGt: [960, 135, 120, 50] },
      rowLabel: { x: 185, w: 62, at: { 20: [42, 52], 25: [42, 52], 30: [42, 52], 35: [42, 52], 40: [42, 52],
        selfAlign: [132, 250, 732, 52], taper: [140, 266, 800, 52] } },
      inkPad: 0.12,
      cellW: { 'selfAlign:Y': 96, 'taper:Y': 96, 'selfAlign:Y2le': 100, 'taper:Y2le': 100, 'selfAlign:Y2gt': 104, 'taper:Y2gt': 104, 'selfAlign:e': 90, 'taper:e': 90 }, colHead: { y: 193, h: 26, w: 36, at: { e: [1130, 36, 147] } }, cell: { w: 66, h: 22 },
    },
    Ka: {
      src: 'tables/table-8-17-Ka.png', title: 'Tabla 8-17, T08 p. 44', w: 1068, h: 373,
      rows: { uniform: 184, lightShock: 251, mediumShock: 319 },
      cols: { uniform: 473, moderateShock: 693, heavyShock: 903 }, colWidth: { heavyShock: 162 },
      rowLabel: { x: 188, w: 296, h: 56 }, cell: { w: 74, h: 30 },
      colHead: { y: 126, h: 30, w: 150, at: { uniform: [475, 112], moderateShock: [687, 210], heavyShock: [910, 166] } },
    },
    Km: {
      src: 'tables/table-T8-45-Km.png', title: 'Factores Km, T08 p. 45', w: 507, h: 466,
      rows: { 50: 244, 150: 303, 250: 363, 500: 422 },
      cols: { Km: 375 },
      rowLabel: { x: 145, w: 176 }, colHead: { y: 145, h: 44, w: 70 }, cell: { w: 70, h: 40 },
    },
    KR: {
      src: 'tables/table-T8-59-KR.png', title: 'Factor KR, T08 p. 59', w: 375, h: 356,
      rows: { 90: 180, 99: 224, 99.9: 268, 99.99: 311 },
      cols: { KR: 318 },
      rowLabel: { x: 138, w: 84 }, colHead: { y: 105, h: 32, w: 60 }, cell: { w: 66, h: 30 },
    },
    minTeeth: {
      src: 'tables/table-T8-27-min-teeth-rack.png', title: 'Número mínimo de dientes, T08 p. 27', w: 339, h: 414,
      rows: { 14.5: 287, 20: 330, 25: 373 },
      cols: { N: 238 },
      rowLabel: { x: 90, w: 64 }, colHead: { y: 208, h: 88, w: 112 }, cell: { w: 54, h: 30 },
    },
    modules: {
      src: 'tables/table-T8-23-standard-modules.png', title: 'Módulos métricos estándares, T08 p. 23', w: 294, h: 773,
      rows: seq(MODULES, 141, 35.35),
      cols: { m: 73 },
      colHead: { y: 75, h: 70, w: 88 }, cell: { w: 62, h: 27 },
    },
    // standard diametral pitches: row k of the coarse column (16 values) and of the fine one (9 values)
    diametralPitches: {
      src: 'tables/table-T8-23-standard-diametral-pitches.png', title: 'Pasos diametrales estándares, T08 p. 23', w: 336, h: 778,
      rows: seq([...Array(16).keys()], 128, 41.13),
      cols: { coarse: 90, fine: 232 },
      colHead: { y: 74, h: 52, w: 124 }, cell: { w: 72, h: 32 },
    },
    Cp: {
      src: 'tables/table-8-18-Cp.jpg', title: 'Tabla 8-18, T08 p. 52', w: 1072, h: 768,
      rows: seq(MATERIALS, 259, 74.7), cols: seq(MATERIALS, 342, 132),
      rowLabel: { x: 82, w: 124 }, colHead: { y: 185, h: 58, w: 112 }, cell: { w: 98, h: 60 },
    },
    spur20tip:   jSpur('tables/table-8-8-J-spur-20-tip.png',    'Tabla 8-8, T08 p. 40'),
    spur20hpstc: jSpur('tables/table-8-9-J-spur-20-hpstc.png',  'Tabla 8-9, T08 p. 41'),
    spur25tip:   jSpur('tables/table-8-12-J-spur-25-tip.png',   'Tabla 8-12, T08 p. 42'),
    spur25hpstc: jSpur('tables/table-8-13-J-spur-25-hpstc.png', 'Tabla 8-13, T08 p. 43'),
    helical20psi10tip: jHelical('9-1', 'Tabla 9-1, Norton p. 616'),
    helical20psi20tip: jHelical('9-2', 'Tabla 9-2, Norton p. 616'),
    helical20psi30tip: jHelical('9-3', 'Tabla 9-3, Norton p. 616'),
    helical25psi10tip: jHelical('9-4', 'Tabla 9-4, Norton p. 617'),
    helical25psi20tip: jHelical('9-5', 'Tabla 9-5, Norton p. 617'),
    helical25psi30tip: jHelical('9-6', 'Tabla 9-6, Norton p. 617'),
    // chart: Kv against pitch-line velocity (top axis ft/min; the m/s axis below it is the same scale)
    Kv: {
      src: 'charts/chart-T8-46-Kv.png', title: 'Factor dinámico Kv, T08 p. 46', w: 1048, h: 597,
      plot: { x0: 93, x1: 1013, xmin: 0, xmax: 10000, y0: 425, y1: 13, ymin: 0.4, ymax: 1.0 },
    },

    // life factor charts: both axes are logarithmic
    KL: {
      src: 'charts/chart-T8-58-KL.jpg', title: 'Factor de vida KL, T08 p. 58', w: 1301, h: 719,
      plot: { x0: 246, x1: 1229, xmin: 1e2, xmax: 1e10, xlog: true, y0: 611, y1: 22, ymin: 0.5, ymax: 5, ylog: true },
    },
    CL: {
      src: 'charts/chart-T8-62-CL.jpg', title: 'Factor de vida CL, T08 p. 62', w: 1468, h: 594,
      plot: { x0: 172, x1: 1385, xmin: 1e2, xmax: 1e10, xlog: true, y0: 457, y1: 18, ymin: 0.5, ymax: 2, ylog: true },
    },

    // ---- shaft (T02, T03): stress concentration at a shoulder fillet and notch sensitivity ----
    KtShoulderBending: {
      src: 'charts/chart-T02-18-Kt-shoulder-bending.png', title: 'Kt, eje redondo con filete en el hombro en flexión, T02 p. 18', w: 646, h: 472,
      plot: { x0: 60.5, x1: 611, xmin: 0, xmax: 0.3, y0: 390.5, y1: 18, ymin: 1, ymax: 3 },
    },
    KtsShoulderTorsion: {
      src: 'charts/chart-T02-20-Kts-shoulder-torsion.png', title: 'Kts, eje redondo con filete en el hombro en torsión, T02 p. 20', w: 867, h: 581,
      plot: { x0: 96, x1: 825.5, xmin: 0, xmax: 0.3, y0: 507, y1: 15.5, ymin: 1, ymax: 3 },
    },
    qBending: {
      src: 'charts/chart-T03-18-q-bending.png', title: 'Sensibilidad a la muesca q, T03 p. 18', w: 799, h: 555,
      plot: { x0: 87, x1: 757, xmin: 0, xmax: 4, y0: 487, y1: 62, ymin: 0, ymax: 1 },
    },
    qShear: {
      src: 'charts/chart-T03-18-q-shear.png', title: 'Sensibilidad a la muesca q cortante, T03 p. 18', w: 748, h: 555,
      plot: { x0: 58, x1: 730, xmin: 0, xmax: 4, y0: 487, y1: 58.5, ymin: 0, ymax: 1 },
    },

    // ---- V-belts (T12) ----
    vbeltKs: {
      src: 'tables/table-T12-13-vbelt-Ks.png', title: 'Factor de servicio Ks, T12 p. 13', w: 706, h: 260,
      rows: { uniform: 125, lightShock: 160, mediumShock: 191, heavyShock: 222 },
      cols: { normalTorque: 340, highTorque: 578 },
      rowLabel: { x: 89, w: 152 }, colHead: { y: 76, h: 58, w: 236, at: { normalTorque: [337, 246] } }, cell: { w: 96, h: 24 },
    },
    vbeltSections: {
      src: 'tables/table-T12-5-vbelt-sections.png', title: 'Secciones de bandas en V, T12 p. 5', w: 1078, h: 392,
      rows: { A: 155, B: 204, C: 253, D: 300, E: 351 },
      cols: { a: 219, b: 399, dMin: 638, hp: 923 }, colWidth: { hp: 190, dMin: 90 },
      rowLabel: { x: 70, w: 44 }, cell: { w: 70, h: 40 },
    },
    vbeltLengths: {
      src: 'tables/table-T12-6-vbelt-circumferences.jpg', title: 'Circunferencias interiores, T12 p. 6', w: 821, h: 356,
      rows: { A: [78, 50], B: [149, 74], C: [220, 50], D: [278, 50], E: [324, 26] },
      rowBand: { x0: 8, x1: 813 },
    },
    vbeltPower: {
      src: 'tables/table-T12-10-vbelt-power.png', title: 'Potencias nominales de bandas en V, T12 p. 10', w: 541, h: 728,
      rows: (() => {
        const ys = { A: [78, 94, 111, 128, 145, 162, 180], B: [200, 217, 233, 250, 267, 284, 301, 319],
                     C: [339, 356, 372, 389, 406, 423, 442], D: [461, 478, 495, 511, 528, 545, 562, 581],
                     E: [600, 617, 634, 650, 667, 684, 703] };
        const dia = { A: [2.6, 3.0, 3.4, 3.8, 4.2, 4.6, 5.0], B: [4.2, 4.6, 5.0, 5.4, 5.8, 6.2, 6.6, 7.0],
                      C: [6, 7, 8, 9, 10, 11, 12], D: [10, 11, 12, 13, 14, 15, 16, 17], E: [16, 18, 20, 22, 24, 26, 28] };
        const out = {};
        Object.keys(ys).forEach(k => ys[k].forEach((y, i) => { out[k + ':' + dia[k][i].toFixed(1)] = y; }));
        return out;
      })(),
      cols: { 1000: 241, 2000: 309, 3000: 378, 4000: 445, 5000: 510 },
      // the last diameter of each section reads "… y mayor": its box takes those words too
      rowLabel: { x: 122, w: 36, at: { 'A:5.0': [146, 84], 'B:7.0': [146, 84], 'C:12.0': [146, 84], 'D:17.0': [146, 84], 'E:28.0': [146, 84] } },
      colHead: { y: 52, h: 18, w: 52 }, cell: { w: 44, h: 16 },
    },
    vbeltK1: {
      src: 'tables/table-T12-11-vbelt-K1.png', title: 'Factor K1, T12 p. 11', w: 446, h: 517,
      rows: (() => { const o = {}; for (let i = 0; i <= 15; i++) o[(i / 10).toFixed(1)] = 87 + 26.75 * i; return o; })(),
      cols: { theta: 149, VV: 262, flat: 380 },
      rowLabel: { x: 34, w: 44 }, colHead: { y: 52, h: 26, w: 56, at: { theta: [149, 92], flat: [380, 106] } }, cell: { w: 48, h: 20 },
    },
    vbeltK2: {
      src: 'tables/table-T12-12-vbelt-K2.png', title: 'Factor K2, T12 p. 12', w: 684, h: 299,
      rows: { '0.85': 82, '0.90': 109, '0.95': 136, '1.00': 162, '1.05': 189, '1.10': 216, '1.15': 245, '1.20': 271 },
      cols: { A: 202, B: 309, C: 415, D: 522, E: 620 },
      rowLabel: { x: 54, w: 46 }, colHead: { y: 52, h: 24, w: 100 }, cell: { w: 98, h: 22 },
    },
    vbeltKc: {
      src: 'tables/table-T12-15-vbelt-Kb-Kc.png', title: 'Parámetros Kb y Kc, T12 p. 15', w: 435, h: 352,
      rows: { A: 90, B: 123, C: 155, D: 188, E: 220, '3V': 253, '5V': 285, '8V': 319 },
      cols: { Kb: 250, Kc: 385 },
      rowLabel: { x: 33, w: 40 }, colHead: { y: 50, h: 30, w: 50 }, cell: { w: 74, h: 24 },
    },

    // images kept for reference only (nothing is read from them automatically yet)
    timingPitch:       { src: 'tables/table-T12-20-timing-belt-pitch.png', title: 'Pasos de bandas dentadas, T12 p. 20', w: 538, h: 239 },
    ansiChains:        { src: 'tables/table-T10-11-ansi-chains.png', title: 'Cadenas ANSI, T10 p. 11', w: 753, h: 827 },
    sprocketTeeth:     { src: 'tables/table-T10-16-sprocket-teeth.png', title: 'Dientes de catarina disponibles, T10 p. 16', w: 1113, h: 529 },
    chainPowerSmall:   { src: 'tables/table-T10-20-chain-power-25-60.jpg', title: 'Potencia de cadenas 25–60, T10 p. 20', w: 828, h: 804 },
    chainPowerLarge:   { src: 'tables/table-T10-20-chain-power-80-240.jpg', title: 'Potencia de cadenas 80–240, T10 p. 20', w: 820, h: 857 },
    chainK1:           { src: 'tables/table-T10-21-chain-K1.png', title: 'Factor K1 de cadenas, T10 p. 21', w: 594, h: 479 },
    chainK2:           { src: 'tables/table-T10-21-chain-K2.png', title: 'Factor K2 de cadenas, T10 p. 21', w: 350, h: 292 },
    chainKs:           { src: 'tables/table-7-8-chain-Ks.jpg', title: 'Tabla 7.8, T10 p. 22', w: 954, h: 639 },
    beltTypes:         { src: 'tables/table-T11-7-belt-types.jpg', title: 'Tipos de bandas, T11 p. 7', w: 1239, h: 582 },
    flatBeltMaterials: { src: 'tables/table-T11-26-flat-belt-materials.jpg', title: 'Materiales de bandas planas, T11 p. 26', w: 1162, h: 831 },
    flatBeltCp:        { src: 'tables/table-T11-29-flat-belt-Cp.png', title: 'Factor Cp de bandas planas, T11 p. 29', w: 1115, h: 399 },
    flatBeltCv:        { src: 'charts/chart-T11-30-flat-belt-Cv.jpg', title: 'Factor Cv de bandas de cuero, T11 p. 30', w: 760, h: 435 },
    toothProportions:  { src: 'tables/table-8-1-tooth-proportions.png', title: 'Tabla 8-1, T08 p. 24', w: 809, h: 443 },
    maxGearTeeth:      { src: 'tables/table-T8-27-max-gear-teeth.png', title: 'Dientes máximos del engrane, T08 p. 27', w: 338, h: 544 },
    Sfb:               { src: 'tables/table-8-20-Sfb.jpg', title: 'Tabla 8-20, T08 p. 57', w: 693, h: 627 },
    Sfc:               { src: 'tables/table-8-21-Sfc.jpg', title: 'Tabla 8-21, T08 p. 61', w: 675, h: 640 },
    CH:                { src: 'tables/table-T8-63-CH.png', title: 'Factor CH, T08 p. 63', w: 932, h: 131 },
    bevelJ:            { src: 'charts/chart-T9-22-J-bevel.jpg', title: 'Factor J cónicos, T09 p. 22', w: 991, h: 801 },
    bevelI:            { src: 'charts/chart-9-7-I-bevel.jpg', title: 'Figura 9-7, T09 p. 23', w: 1134, h: 590 },
  };

  const RED = '#b5463c';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const n1 = v => Math.round(v * 10) / 10;
  let uid = 0;

  // ---- the ink of every grid table: a red box is fitted to the number printed there, so it never cuts it ----
  // The images are read once into a canvas; until they are, the boxes use the positions given above, and
  // 'tablefigs-ready' is sent on window when they are, so the page can draw the figures again.
  const INK = {};
  (function loadInk() {
    if (typeof document === 'undefined') return;
    const ids = Object.keys(TABLES).filter(id => TABLES[id].rows && TABLES[id].cols);
    let left = ids.length;
    const done = () => { if (--left === 0) root.dispatchEvent(new Event('tablefigs-ready')); };
    ids.forEach(id => {
      const T = TABLES[id], img = new Image();
      img.onload = () => {
        try {
          const cv = document.createElement('canvas');
          cv.width = img.naturalWidth; cv.height = img.naturalHeight;
          const cx = cv.getContext('2d', { willReadFrequently: true });
          cx.drawImage(img, 0, 0);
          INK[id] = { w: cv.width, h: cv.height, sx: cv.width / T.w, sy: cv.height / T.h, d: cx.getImageData(0, 0, cv.width, cv.height).data };
        } catch (e) { /* no pixels (file:// pages): keep the given positions */ }
        done();
      };
      img.onerror = done;
      img.src = T.src;
    });
  })();

  // Fit a box { x, y, w, h, left, top } to the printed value around its centre: the text line through it,
  // then the characters along that line. Table rules and the arrows of the tables (long straight lines) are
  // left out. The box only grows: it is at least the given size, centred on the ink.
  function fitInk(id, c) {
    const I = INK[id];
    if (!I) return c;
    const dark = (x, y) => {
      x = Math.round(x * I.sx); y = Math.round(y * I.sy);
      if (x < 0 || y < 0 || x >= I.w || y >= I.h) return false;
      const k = (y * I.w + x) * 4, d = I.d;
      return d[k + 3] > 128 && 0.3 * d[k] + 0.59 * d[k + 1] + 0.11 * d[k + 2] < 120;
    };
    // inkPad: how far past the cell it looks sideways (less where a dotted column rule runs close to the values)
    const side = (TABLES[id] && TABLES[id].inkPad != null ? TABLES[id].inkPad : 0.3) * c.w;
    const X0 = Math.round(c.left - side), X1 = Math.round(c.left + c.w + side);
    const Y0 = Math.round(c.y - c.h * 1.5), Y1 = Math.round(c.y + c.h * 1.5);
    // columns and rows of the window that are a line (inked nearly all along) are not part of any number
    const lineX = {}, lineY = {};
    // (a column rule also when it only runs through part of the window: one unbroken stroke taller than any digit)
    for (let x = X0; x <= X1; x++) {
      let n = 0, run = 0, best = 0;
      for (let y = Y0; y <= Y1; y++) { const k = dark(x, y); n += k; run = k ? run + 1 : 0; best = Math.max(best, run); }
      if (n > 0.7 * (Y1 - Y0) || best > 0.8 * c.h) lineX[x] = 1;
    }
    for (let y = Y0; y <= Y1; y++) { let n = 0; for (let x = X0; x <= X1; x++) n += dark(x, y); if (n > 0.7 * (X1 - X0)) lineY[y] = 1; }
    const ink = (x, y) => !lineX[x] && !lineY[y] && dark(x, y);
    const rowInk = y => { for (let x = X0; x <= X1; x++) if (ink(x, y)) return true; return false; };
    let yc = null;
    for (let dy = 0; dy <= c.h * 0.6 && yc == null; dy++) yc = rowInk(Math.round(c.y + dy)) ? Math.round(c.y + dy) : rowInk(Math.round(c.y - dy)) ? Math.round(c.y - dy) : null;
    if (yc == null) return c;
    let ya = yc, yb = yc;
    // a value printed on several lines (2 300 over (191)): every line the given box reaches is part of it
    // (only lines centred inside it: a neighbour row printed close by only grazes its edge)
    for (let y = Math.max(Y0, Math.round(c.top)); y <= Math.min(Y1, c.top + c.h); y++) {
      if (!rowInk(y)) continue;
      let la = y, lb = y;
      while (la > Y0 && rowInk(la - 1)) la--;
      while (lb < Y1 && rowInk(lb + 1)) lb++;
      const mid = (la + lb) / 2;
      if (mid >= c.top && mid <= c.top + c.h) { ya = Math.min(ya, la); yb = Math.max(yb, lb); }
      y = lb;
    }
    while (ya > Y0 && (rowInk(ya - 1) || lineY[ya - 1])) ya--;
    while (yb < Y1 && (rowInk(yb + 1) || lineY[yb + 1])) yb++;
    while (lineY[ya]) ya++;
    while (lineY[yb]) yb--;
    const colInk = x => { for (let y = ya; y <= yb; y++) if (ink(x, y)) return true; return false; };
    let xc = null;
    for (let dx = 0; dx <= c.w * 0.8 && xc == null; dx++) xc = colInk(Math.round(c.x + dx)) ? Math.round(c.x + dx) : colInk(Math.round(c.x - dx)) ? Math.round(c.x - dx) : null;
    if (xc == null) return c;
    // along the line, characters are a gap of at most about half the text height apart
    const gap = Math.max(4, (yb - ya) * 0.7);
    let xa = xc, xb = xc;
    for (let x = xc - 1, miss = 0; x >= X0 && miss <= gap; x--) { if (colInk(x)) { xa = x; miss = 0; } else miss++; }
    for (let x = xc + 1, miss = 0; x <= X1 && miss <= gap; x++) { if (colInk(x)) { xb = x; miss = 0; } else miss++; }
    const pad = Math.max(3, Math.min(c.h, c.w) * 0.18);
    const w = Math.max(c.w, xb - xa + 2 * pad), h = Math.max(c.h, yb - ya + 2 * pad);
    const x = (xa + xb) / 2, y = (ya + yb) / 2;
    // and it stops halfway to the printed line above and below, so it never runs into a neighbour's digits
    let up = null, dn = null;
    for (let yy = ya - 1; yy >= Y0 && up == null; yy--) if (rowInk(yy)) up = yy;
    for (let yy = yb + 1; yy <= Y1 && dn == null; yy++) if (rowInk(yy)) dn = yy;
    let top = y - h / 2, bottom = y + h / 2;
    if (up != null) top = Math.max(top, Math.min(ya - 1, (up + ya) / 2));
    if (dn != null) bottom = Math.min(bottom, Math.max(yb + 1, (yb + dn) / 2));
    return Object.assign(c, { x, y: (top + bottom) / 2, w, h: bottom - top, left: x - w / 2, top });
  }

  // Fit a heading highlight { x, y, w, h } (centre, size) to the text printed in it: every text line that the
  // given box reaches (at least a third of the line's height inside it), then each of those lines out to the
  // end of its words, so a word the box only half covers is taken whole. Rules are left out. The box grows or
  // shrinks to that text plus a margin, and is centred on it.
  function fitHead(id, b) {
    const I = INK[id];
    if (!I) return b;
    let dark = (x, y) => {
      x = Math.round(x * I.sx); y = Math.round(y * I.sy);
      if (x < 0 || y < 0 || x >= I.w || y >= I.h) return false;
      const k = (y * I.w + x) * 4, d = I.d;
      return d[k + 3] > 128 && 0.3 * d[k] + 0.59 * d[k + 1] + 0.11 * d[k + 2] < 120;
    };
    const T = TABLES[id], L = b.x - b.w / 2, R = b.x + b.w / 2, Tp = b.y - b.h / 2, Bt = b.y + b.h / 2;
    const X0 = Math.max(0, Math.round(L - b.w - 60)), X1 = Math.min(T.w, Math.round(R + b.w + 60));   // room for a phrase the box only starts
    const Y0 = Math.max(0, Math.round(Tp - 12)), Y1 = Math.min(T.h, Math.round(Bt + 12));
    // text is whatever stands out from the paper behind the heading: dark on white, white on the pink headings
    const px = (x, y) => {
      x = Math.round(x * I.sx); y = Math.round(y * I.sy);
      if (x < 0 || y < 0 || x >= I.w || y >= I.h) return null;
      const k = (y * I.w + x) * 4;
      return [I.d[k], I.d[k + 1], I.d[k + 2]];
    };
    const tally = {};
    for (let y = Math.round(Tp); y <= Bt; y += 2) for (let x = Math.round(L); x <= R; x += 2) {
      const p = px(x, y); if (!p) continue;
      const key = p.map(v => v >> 5).join();
      tally[key] = (tally[key] || 0) + 1;
    }
    const bgKey = Object.keys(tally).sort((a, b2) => tally[b2] - tally[a])[0];
    if (bgKey) {
      const bg = bgKey.split(',').map(v => (+v << 5) + 16);
      const lum = c => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
      const bgL = lum(bg);
      dark = (x, y) => {
        const p = px(x, y); if (!p) return false;
        // on paper: darker; on a coloured band: far from its colour and on the other side of its brightness
        return bgL > 170 ? lum(p) < 120 : Math.abs(p[0] - bg[0]) + Math.abs(p[1] - bg[1]) + Math.abs(p[2] - bg[2]) > 150 && Math.abs(lum(p) - bgL) > 60;
      };
    }
    // rules: a row or column inked nearly all along, or an unbroken stroke taller than a capital letter
    const lineX = {}, lineY = {};
    for (let x = X0; x <= X1; x++) {
      let run = 0, best = 0;
      // (a scanned rule wobbles: a pixel either side still counts as the same stroke)
      for (let y = Y0; y <= Y1; y++) { run = dark(x - 1, y) || dark(x, y) || dark(x + 1, y) ? run + 1 : 0; best = Math.max(best, run); }
      if (best > 26) lineX[x] = 1;
    }
    for (let y = Y0; y <= Y1; y++) {
      let run = 0, best = 0;
      for (let x = X0; x <= X1; x++) { run = !lineX[x] && (dark(x, y - 1) || dark(x, y) || dark(x, y + 1)) ? run + 1 : 0; best = Math.max(best, run); }
      if (best > 40) lineY[y] = 1;
    }
    const ink = (x, y) => !lineX[x] && !lineY[y] && dark(x, y);
    const rowIn = (y, a, z) => { for (let x = a; x <= z; x++) if (ink(x, y)) return true; return false; };
    // the text lines across the box's own width
    const lines = [];
    for (let y = Y0, st = null; y <= Y1 + 1; y++) {
      const on = y <= Y1 && rowIn(y, Math.round(L), Math.round(R));
      if (on && st == null) st = y;
      if (!on && st != null) { if (y - st >= 4) lines.push([st, y - 1]); st = null; }   // (thinner: a short rule)
    }
    let take = lines.filter(([a, z]) => Math.min(z, Bt) - Math.max(a, Tp) >= (z - a + 1) / 2);
    // a box that sits between lines: the line nearest its centre
    if (!take.length && lines.length) take = [lines.slice().sort((p, q) => Math.abs((p[0] + p[1]) / 2 - b.y) - Math.abs((q[0] + q[1]) / 2 - b.y))[0]];
    if (!take.length) return b;
    let xa = Infinity, xb = -Infinity, ya = Infinity, yb = -Infinity;
    take.forEach(([a, z]) => {
      const colIn = x => { for (let y = a; y <= z; y++) if (ink(x, y)) return true; return false; };
      // from the printed text nearest the heading's centre, out along the line through the spaces between
      // its words; the wider gap to the next heading, or a rule, ends it
      let xc = null;
      for (let dx = 0; dx <= b.w / 2 + 2 && xc == null; dx++) xc = colIn(Math.round(b.x + dx)) ? Math.round(b.x + dx) : colIn(Math.round(b.x - dx)) ? Math.round(b.x - dx) : null;
      if (xc == null) return;
      let la = xc, lb = xc;
      const gap = b.gap || Math.max(4, (z - a + 1) * 0.9);   // (gap: column headings packed closer than a word space)
      for (let x = xc - 1, miss = 0; x >= X0 && miss <= gap && !lineX[x]; x--) { if (colIn(x)) { la = x; miss = 0; } else miss++; }
      for (let x = xc + 1, miss = 0; x <= X1 && miss <= gap && !lineX[x]; x++) { if (colIn(x)) { lb = x; miss = 0; } else miss++; }
      xa = Math.min(xa, la); xb = Math.max(xb, lb); ya = Math.min(ya, a); yb = Math.max(yb, z);
    });
    if (xa > xb) return b;
    // a margin round the text, the same on both sides (so it stays centred), but never across a rule
    const room = (from, step, lim, isRule) => { let n = 0; for (let v = from + step; n < 6 && v !== lim && !isRule(v); v += step) n++; return n; };
    const px2 = Math.max(1, Math.min(5, room(xa, -1, X0 - 1, v => lineX[v]), room(xb, 1, X1 + 1, v => lineX[v])));
    const py2 = Math.max(1, Math.min(5, room(ya, -1, Y0 - 1, v => lineY[v]), room(yb, 1, Y1 + 1, v => lineY[v])));
    return { x: (xa + xb) / 2, y: (ya + yb) / 2, w: xb - xa + 2 * px2, h: yb - ya + 2 * py2 };
  }

  function render(id, picks, label) {
    const T = TABLES[id];
    if (!T) return '';
    picks = (picks || []).filter(Boolean);
    const lw = Math.max(2.5, T.w / 320);            // stroke width scaled to the image
    const marker = 'tf-arrow-' + (++uid);
    const arrow = d => `<path d="${d}" class="tf-trace" marker-end="url(#${marker})"/>`;
    let marks = '';
    // the T10 to T12 tables have pink headings, where the yellow highlight hardly shows: use blue there
    const head = /table-T1[0-2]-/.test(T.src) ? 'tf-head tf-head-alt' : 'tf-head';

    // ---- pass 1: where every marked value sits ----
    const cells = [];                               // { x, y, left, top, w, h } of each red box
    picks.forEach(p => {
      if (T.plot && p.x != null) {
        // chart: go up from the x axis to the curve, then across to the y axis
        const pl = T.plot;
        // position along an axis, 0 to 1; logarithmic axes when the chart says so
        const along = (v, lo, hi, log) => {
          const c = Math.min(hi, Math.max(lo, v));
          return log ? (Math.log10(c) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo)) : (c - lo) / (hi - lo);
        };
        const cx = pl.x0 + along(p.x, pl.xmin, pl.xmax, pl.xlog) * (pl.x1 - pl.x0);
        const cy = pl.y0 + along(p.y, pl.ymin, pl.ymax, pl.ylog) * (pl.y1 - pl.y0);
        marks += arrow(`M${n1(cx)},${pl.y0} V${n1(cy + 9)}`) + arrow(`M${n1(cx - 9)},${n1(cy)} H${pl.x0 + 6}`)
               + `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(lw * 2.6)}" class="tf-dot"/>`;
        return;
      }
      // a heading of a group of columns (which case of the table is read): highlighted, no arrow
      if (p.group && T.groups && T.groups[p.group]) {
        const g0 = T.groups[p.group], { x: gx, y: gy, w: gw, h: gh } = fitHead(id, { x: g0[0], y: g0[1], w: g0[2], h: g0[3] });
        marks += `<rect x="${n1(gx - gw / 2)}" y="${n1(gy - gh / 2)}" width="${gw}" height="${gh}" rx="6" class="${head}"/>`;
        return;
      }
      if (!T.rows) return;
      const r = T.rows[p.row];
      if (r == null) return;
      const y = Array.isArray(r) ? r[0] : r, h = Array.isArray(r) ? r[1] : T.cell.h;
      if (p.col == null) {
        // whole row picked (lists with no single cell to point at)
        if (T.rowBand) marks += `<rect x="${T.rowBand.x0}" y="${n1(y - h / 2)}" width="${T.rowBand.x1 - T.rowBand.x0}" height="${h}" rx="6" class="tf-cell"/>`;
        return;
      }
      const x = T.cols ? T.cols[p.col] : null;
      if (x == null) return;
      const w = (T.cellW && T.cellW[p.row + ':' + p.col]) || (T.colWidth && T.colWidth[p.col]) || T.cell.w;   // cellW: one wider value
      cells.push(fitInk(id, { x, y, w, h, left: x - w / 2, top: y - h / 2, row: p.row, col: p.col, colOnly: !!p.colOnly, rowY: y }));
    });

    // ---- merge: values of one column that (nearly) touch become one box, each row still pointing into it ----
    cells.forEach(c => { c.rows = [{ row: c.row, y: c.rowY }]; });   // the row's own height, not the fitted box's centre
    cells.sort((a, b) => a.col < b.col ? -1 : a.col > b.col ? 1 : a.top - b.top);
    for (let i = 0; i < cells.length - 1; i++) {
      const a = cells[i], b = cells[i + 1];
      if (Math.abs(a.x - b.x) > Math.min(a.w, b.w) / 2 || a.colOnly || b.colOnly || b.top - (a.top + a.h) > Math.min(a.h, b.h) * 0.6) continue;
      const top = Math.min(a.top, b.top), bottom = Math.max(a.top + a.h, b.top + b.h), w = Math.max(a.w, b.w);
      Object.assign(a, { top, h: bottom - top, y: (top + bottom) / 2, w, left: a.x - w / 2, rows: a.rows.concat(b.rows) });
      cells.splice(i + 1, 1);
      i--;
    }

    // ---- pass 2: highlights and arrows ----
    // An arrow goes straight from the row label / column heading to its value (it may cross ordinary values).
    // Only when another marked value lies in its way does it curve round that red box.
    const pad = Math.max(12, lw * 5);               // clearance kept from a red box when going round it
    const rad = pad * 0.5;                          // corner radius of the detour
    const hitsH = (yy, xa, xb, self) => cells.some(b => b !== self && yy > b.top - 1 && yy < b.top + b.h + 1 && b.left < Math.max(xa, xb) && b.left + b.w > Math.min(xa, xb));
    const hitsV = (xx, ya, yb, self) => cells.some(b => b !== self && xx > b.left - 1 && xx < b.left + b.w + 1 && b.top < Math.max(ya, yb) && b.top + b.h > Math.min(ya, yb));
    const done = { row: {}, col: {} };              // label / heading highlights already drawn

    cells.forEach(c => {
      // row: highlighted label + arrow to the value
      // colOnly: a value that holds for every row (drawn once, an arrow up and down marks its span): only its column points at it
      if (T.rowLabel && !c.colOnly) c.rows.forEach(r => {
        const ry = r.y;
        // a label may sit or reach elsewhere than the others (at: { row: [x, w] }), or span two lines (h)
        // at: { row: [x, w] } for a label off the column of the others, [x, w, y, h] for one at its own height or taller
        const rl = T.rowLabel, [lx, lw0, ly, lhAt] = (rl.at && rl.at[r.row]) || [rl.x, rl.w];
        const lh0 = lhAt || rl.h || (Array.isArray(T.rows[r.row]) ? T.rows[r.row][1] : T.cell.h);   // one row, also in a merged box
        // fitted to the printed label; the arrow leaves from its right edge
        const L = fitHead(id, { x: lx, y: ly != null ? ly : ry, w: lw0, h: lh0 }), rx = L.x - L.w / 2, sx = rx + L.w;
        if (!done.row[ry]) {
          done.row[ry] = true;
          marks += `<rect x="${n1(rx)}" y="${n1(L.y - L.h / 2)}" width="${n1(L.w)}" height="${n1(L.h)}" rx="5" class="${head}"/>`;
        }
        // several values on one row: the arrow runs on from the previous one of that row, not again from the label
        const prev = cells.filter(b => b !== c && b.rows.some(q => q.row === r.row) && b.left + b.w <= c.left)
          .sort((a, b) => b.left - a.left)[0];
        const from = prev ? prev.left + prev.w : sx;
        const blockers = cells.filter(b => b !== c && b !== prev && ry > b.top && ry < b.top + b.h && b.left < c.left && b.left + b.w > from);
        if (prev && !blockers.length) {
          if (c.left - 5 - from > 8) marks += arrow(`M${n1(from)},${n1(ry)} H${n1(c.left - 5)}`);
        } else if (!blockers.length) {
          // a label right next to its value needs no arrow (a shorter one would point backwards)
          if (c.left - 5 - sx > 8) marks += arrow(`M${n1(sx)},${n1(ry)} H${n1(c.left - 5)}`);
        } else {
          // leave the row before the first red box, pass above or below it, and come into the value from that side
          const xt = Math.max(sx + rad + 1, Math.min(...blockers.map(b => b.left)) - pad);
          const xe = c.x - c.w / 4;
          const level = dir => (dir > 0 ? c.top + c.h + pad : c.top - pad);
          const dir = !hitsH(level(1), xt, xe, c) ? 1 : !hitsH(level(-1), xt, xe, c) ? -1 : 1;
          const yd = level(dir), edge = dir > 0 ? c.top + c.h : c.top;
          marks += arrow(`M${n1(sx)},${n1(ry)} H${n1(xt - rad)} Q${n1(xt)},${n1(ry)} ${n1(xt)},${n1(ry + dir * rad)}`
                       + ` V${n1(yd - dir * rad)} Q${n1(xt)},${n1(yd)} ${n1(xt + rad)},${n1(yd)}`
                       + ` H${n1(xe - rad)} Q${n1(xe)},${n1(yd)} ${n1(xe)},${n1(yd - dir * rad)} V${n1(edge + dir * 3)}`);
        }
      });
      // column: highlighted heading + arrow to the value
      if (T.colHead) {
        const ch = T.colHead;
        // a heading may be off its column's centre, or at another height ([x, w, y])
        const colX = Array.isArray(T.cols[c.col]) ? T.cols[c.col][0] : T.cols[c.col];   // the column's own centre (the red box may sit off it)
        const [hx0, hw0, hyc] = (ch.at && ch.at[c.col]) || [colX != null ? colX : c.x, ch.w || c.w];
        // fitted to the printed heading; the arrow leaves from its bottom edge
        const H = fitHead(id, { x: hx0, y: hyc != null ? hyc : ch.y, w: hw0, h: ch.h, gap: ch.gap }), hy = H.y - H.h / 2, hb = hy + H.h;
        if (!done.col[c.x]) {
          done.col[c.x] = true;
          marks += `<rect x="${n1(H.x - H.w / 2)}" y="${n1(hy)}" width="${n1(H.w)}" height="${n1(H.h)}" rx="5" class="${head}"/>`;
        }
        const blockers = cells.filter(b => b !== c && c.x > b.left && c.x < b.left + b.w && b.top < c.top && b.top + b.h > hb);
        if (!blockers.length) {
          marks += arrow(`M${n1(c.x)},${n1(hb)} V${n1(c.top - 5)}`);
        } else {
          // leave the column before the first red box, pass beside it, and come into the value from that side
          const yt = Math.max(hb + rad + 1, Math.min(...blockers.map(b => b.top)) - pad);
          const lane = side => (side > 0 ? c.left + c.w + pad : c.left - pad);
          const ok = side => lane(side) > 3 && lane(side) < T.w - 3 && !hitsV(lane(side), yt, c.y, c);
          const side = ok(1) ? 1 : ok(-1) ? -1 : 1;
          const xd = lane(side), edge = side > 0 ? c.left + c.w : c.left;
          marks += arrow(`M${n1(c.x)},${n1(hb)} V${n1(yt - rad)} Q${n1(c.x)},${n1(yt)} ${n1(c.x + side * rad)},${n1(yt)}`
                       + ` H${n1(xd - side * rad)} Q${n1(xd)},${n1(yt)} ${n1(xd)},${n1(yt + rad)}`
                       + ` V${n1(c.y - rad)} Q${n1(xd)},${n1(c.y)} ${n1(xd - side * rad)},${n1(c.y)} H${n1(edge + side * 3)}`);
        }
      }
    });
    // red box round each value, drawn last so it sits on top of the arrows
    cells.forEach(c => {
      marks += `<rect x="${n1(c.left)}" y="${n1(c.top)}" width="${c.w}" height="${c.h}" rx="6" class="tf-cell"/>`;
    });

    return `<figure class="lookup">
      <svg viewBox="0 0 ${T.w} ${T.h}" style="max-width:${T.maxW || T.w}px" role="img" aria-label="${esc(T.title)}${label ? ': ' + esc(label) : ''}">
        <defs><marker id="${marker}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="${RED}"/></marker></defs>
        <rect width="${T.w}" height="${T.h}" fill="#ffffff"/>
        <image href="${T.src}" width="${T.w}" height="${T.h}"/>
        <g style="--tf-lw:${n1(lw)}px">${marks}</g>
      </svg>
      <figcaption>${esc(T.title)}</figcaption>
    </figure>`;
  }

  // ---- baked figures: each figure turned into one picture, the table with its marks drawn in, so that saving
  // the image (right click) keeps the marks. The SVG is shown first; the picture replaces it when it is ready.
  // Pictures are kept by the figure they come from, so a figure drawn again the same is swapped at once. ----
  const BAKED = new Map(), PENDING = new Map(), BASE = {};
  const MAX_BAKED = 120;
  let tfCss = null;
  // the rules that style the marks (.tf-…), put inside the picture's SVG (it cannot see the page's CSS)
  const marksCss = () => {
    if (tfCss != null) return tfCss;
    const out = [];
    [...document.styleSheets].forEach(sh => {
      let rules = [];
      try { rules = [...sh.cssRules]; } catch (e) { /* another origin */ }
      rules.forEach(r => { if (r.selectorText && /(^|[\s,])\.tf-/.test(r.selectorText)) out.push(r.cssText); });
    });
    return (tfCss = out.join('\n'));
  };
  const loadImage = src => BASE[src] || (BASE[src] = new Promise((ok, no) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = no;
    img.src = src;
  }));
  const svgImage = text => new Promise((ok, no) => {
    const url = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' })), img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); ok(img); };
    img.onerror = e => { URL.revokeObjectURL(url); no(e); };
    img.src = url;
  });
  function bakeOne(svg) {
    const [, , w, h] = svg.getAttribute('viewBox').split(/\s+/).map(Number);
    const base = svg.querySelector('image'), src = base && base.getAttribute('href');
    if (!src) return Promise.resolve(null);
    // the marks alone: no table image and no white backing, with their styles inside
    const marks = svg.cloneNode(true);
    marks.querySelector('image').remove();
    const back = marks.querySelector(':scope > rect'); if (back) back.remove();
    marks.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    marks.setAttribute('width', w); marks.setAttribute('height', h);
    marks.removeAttribute('style');
    const st = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    st.textContent = marksCss();
    marks.insertBefore(st, marks.firstChild);
    const text = new XMLSerializer().serializeToString(marks);
    return Promise.all([loadImage(src), svgImage(text)]).then(([img, over]) => {
      // at the image's own resolution
      const k = Math.max(1, img.naturalWidth / w), cv = document.createElement('canvas');
      cv.width = Math.round(w * k); cv.height = Math.round(h * k);
      const cx = cv.getContext('2d');
      cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, cv.width, cv.height);
      cx.drawImage(img, 0, 0, cv.width, cv.height);
      cx.drawImage(over, 0, 0, cv.width, cv.height);
      return new Promise(ok => cv.toBlob(b => ok(b ? URL.createObjectURL(b) : null), 'image/png'));
    }).catch(() => null);   // a page opened from file:// cannot read its images back: the SVG stays
  }
  const swap = (svg, url) => {
    const img = document.createElement('img');
    img.src = url;
    img.alt = svg.getAttribute('aria-label') || '';
    img.className = 'baked';
    img.style.maxWidth = svg.style.maxWidth;
    svg.replaceWith(img);
  };
  const keep = (key, url) => {
    BAKED.set(key, url);
    while (BAKED.size > MAX_BAKED) {
      const [old, u] = BAKED.entries().next().value;
      BAKED.delete(old);
      if (u) URL.revokeObjectURL(u);
    }
  };
  // the figure a picture is kept for: its SVG without the arrow marker's id, which is new at every drawing
  const keyOf = svg => svg.outerHTML.replace(/tf-arrow-\d+/g, 'tf-arrow');
  let bakeTimer = null;
  // Turn the figures inside el into pictures: the ones baked before at once, the others after a short pause
  // (while a slider is dragged the figures change at every step).
  function bake(el) {
    if (typeof document === 'undefined' || !el) return;
    const todo = [];
    el.querySelectorAll('figure.lookup > svg').forEach(svg => {
      const key = keyOf(svg), url = BAKED.get(key);
      if (url) swap(svg, url);
      else if (url !== null) todo.push(svg);
    });
    clearTimeout(bakeTimer);
    if (!todo.length) return;
    bakeTimer = setTimeout(() => todo.forEach(svg => {
      if (!svg.isConnected) return;
      const key = keyOf(svg);
      if (!PENDING.has(key)) PENDING.set(key, bakeOne(svg).then(url => { PENDING.delete(key); keep(key, url); return url; }));
      PENDING.get(key).then(url => { if (url && svg.isConnected) swap(svg, url); });
    }), 350);
  }

  root.TABLES = TABLES;
  root.TableFigure = { render, fitHead, bake };   // fitHead: also for checking the highlights
})(typeof globalThis !== 'undefined' ? globalThis : this);
