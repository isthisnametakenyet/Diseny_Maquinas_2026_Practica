/* Parametric shaft assembly: bearing A, helical gear B, bearing C, V-belt pulley D.
 * All dimensions in mm. x = shaft axis, y = up, z = towards the viewer (as in the figure).
 * 3D: Three.js   2D: Two.js
 *
 * One file, built from the modules of the "modules" branch, one section per module, in the order they
 * depend on each other. equations.js (EQ) and tables.js (TABLES, TableFigure) are plain scripts loaded
 * before this one.
 */
(function () {
'use strict';

// ==================================================================
// i18n.js
// ==================================================================
/* Every text of the interface in three languages, and the language in use. */

// ------------------------------------------------------------------
// Translations: key → [English, Spanish, Catalan]
// ------------------------------------------------------------------
const LANGS = ['en', 'es', 'ca'];
let lang = 'en';
function setLang(next) {
  if (LANGS.includes(next)) lang = next;
}

const T = {
  docTitle:   ['PBL - Comprehensive machine design exercise',
               'ABP - Ejercicio integral de diseño de máquinas',
               'ABP - Exercici integral de disseny de màquines'],
  title:      ['Machine Design PBL', 'Diseño Maquinas ABP', 'Disseny Màquines ABP'],
  subtitle:   ['{kW} kW, {n} rpm, bearings A ({roleA}) and C ({roleC}), helical gear B, V-belt pulley D',
               '{kW} kW, {n} rpm, rodamientos A ({roleA}) y C ({roleC}), rueda helicoidal B, polea trapezoidal D',
               '{kW} kW, {n} rpm, rodaments A ({roleA}) i C ({roleC}), roda helicoïdal B, politja de canals en V D'],
  language:   ['Language', 'Idioma', 'Idioma'],
  panelVars:  ['Variables', 'Variables', 'Variables'],
  panelLoads: ['Loads and checks', 'Cargas y comprobaciones', 'Càrregues i comprovacions'],
  dark:       ['Dark', 'Oscuro', 'Fosc'],
  light:      ['Light', 'Claro', 'Clar'],
  pause:      ['Pause', 'Pausar', 'Pausa'],
  play:       ['Play', 'Reproducir', 'Reprodueix'],
  animOn:     ['Animation running', 'Animación en marcha', 'Animació en marxa'],
  animOff:    ['Animation paused', 'Animación en pausa', 'Animació en pausa'],
  forces:     ['Forces', 'Fuerzas', 'Forces'],
  labels:     ['Labels', 'Etiquetas', 'Etiquetes'],
  edges:      ['Edges', 'Aristas', 'Arestes'],
  unions:     ['Unions', 'Uniones', 'Unions'],
  cubeFront:  ['Front', 'Frente', 'Davant'],
  cubeBack:   ['Back', 'Detrás', 'Darrere'],
  cubeTop:    ['Top', 'Arriba', 'Dalt'],
  cubeBottom: ['Bottom', 'Abajo', 'Baix'],
  cubeLeft:   ['Left', 'Izquierda', 'Esquerra'],
  cubeRight:  ['Right', 'Derecha', 'Dreta'],
  viewsShown: ['Views shown', 'Vistas mostradas', 'Vistes mostrades'],
  views3d2d:  ['3D + 2D', '3D + 2D', '3D + 2D'],
  views3d:    ['Only 3D', 'Solo 3D', 'Només 3D'],
  views2d:    ['Only 2D', 'Solo 2D', 'Només 2D'],
  pinion:     ['Pinion', 'Piñón', 'Pinyó'],
  pulleyD:    ['Pulley D', 'Polea D', 'Politja D'],
  drivenPulley: ['Driven pulley', 'Polea conducida', 'Politja conduïda'],
  expandAll:  ['Expand all', 'Desplegar todo', 'Desplega-ho tot'],
  collapseAll:['Collapse all', 'Plegar todo', 'Plega-ho tot'],
  resetAll:   ['Reset all', 'Restablecer todo', 'Restableix-ho tot'],
  skfLink:    ['SKF catalogue', 'Catálogo SKF', 'Catàleg SKF'],
  skfLinkTip: ['SKF deep groove ball bearings, with C and C₀ of each (opens in a new tab)', 'Rodamientos rígidos de bolas SKF, con C y C₀ de cada uno (se abre en una pestaña nueva)', 'Rodaments rígids de boles SKF, amb C i C₀ de cadascun (s\'obre en una pestanya nova)'],
  exportVars: ['Export', 'Exportar', 'Exporta'],
  importVars: ['Import', 'Importar', 'Importa'],
  exportTip:  ['Save every variable to a file: its value, and whether it is fixed or to be found (?)', 'Guardar todas las variables en un archivo: su valor, y si está fijada o por encontrar (?)', 'Desa totes les variables en un fitxer: el seu valor, i si està fixada o per trobar (?)'],
  presets:    ['Presets', 'Preajustes', 'Predefinits'],
  presetTip:  ['Load a complete design: it replaces every variable', 'Cargar un diseño completo: sustituye todas las variables', 'Carrega un disseny complet: substitueix totes les variables'],
  'preset.project':    ['Original project', 'Proyecto original', 'Projecte original'],
  'preset.twoGrooves': ['2 grooves, thick gears', '2 canales, engranajes gruesos', '2 canals, engranatges gruixuts'],
  'preset.compact':    ['Compact', 'Compacto', 'Compacte'],
  'preset.heavy':      ['Heavy duty, 9 kW', 'Servicio pesado, 9 kW', 'Servei pesat, 9 kW'],
  importTip:  ['Load the variables from a file made with Export', 'Cargar las variables de un archivo hecho con Exportar', 'Carrega les variables d\'un fitxer fet amb Exporta'],
  importDone: ['Loaded {n} variables from {file} ({fixed} fixed, {unk} to find)', 'Cargadas {n} variables de {file} ({fixed} fijadas, {unk} por encontrar)', 'Carregades {n} variables de {file} ({fixed} fixades, {unk} per trobar)'],
  importBad:  ['{file} is not a file made with Export', '{file} no es un archivo hecho con Exportar', '{file} no és un fitxer fet amb Exporta'],
  show:       ['show', 'mostrar', 'mostra'],
  reset:      ['reset', 'restablecer', 'restableix'],
  loadsTitle: ['Loads', 'Cargas', 'Càrregues'],
  loadsSub:   ['from current sizes', 'con las dimensiones actuales', 'amb les dimensions actuals'],
  tabVisual:  ['Visual', 'Visual', 'Visual'],
  tabShare:   ['Share', 'Compartir', 'Comparteix'],
  shareHint:  ['Scan the code or open the link', 'Escanea el código o abre el enlace', "Escaneja el codi o obre l'enllaç"],
  credits:    ['Project created by: Carlos Sierra and Pol Colomer', 'Proyecto creado por: Carlos Sierra y Pol Colomer', 'Projecte creat per: Carlos Sierra i Pol Colomer'],
  shareQr:    ['QR code of this page', 'Código QR de esta página', "Codi QR d'aquesta pàgina"],
  tabCalc:    ['Calculations', 'Cálculos', 'Càlculs'],
  view3d:     ['3D view', 'Vista 3D', 'Vista 3D'],
  hint3d:     ['click to select, drag to orbit, wheel to zoom, middle or right drag to pan',
               'clic para seleccionar, arrastrar para orbitar, rueda para zoom, botón central o derecho para desplazar',
               'clic per seleccionar, arrossegar per orbitar, roda per fer zoom, botó central o dret per desplaçar'],
  view2d:     ['2D views', 'Vistas 2D', 'Vistes 2D'],
  hint2d:     ['side view (x–y) and pulley end view (z–y)',
               'vista lateral (x–y) y vista frontal de la polea (z–y)',
               'vista lateral (x–y) i vista frontal de la politja (z–y)'],

  // components
  'c.drive':    ['Power and speed', 'Potencia y velocidad', 'Potència i velocitat'],
  'c.shaft':    ['Shaft', 'Árbol', 'Arbre'],
  'c.bearingA': ['Bearing A ({role})', 'Rodamiento A ({role})', 'Rodament A ({role})'],
  'roleLocated': ['located', 'fijo', 'localitzat'],
  'roleFloating': ['floating', 'libre', 'lliure'],
  'p.shaft.fixed': ['Located bearing (takes the axial force)', 'Rodamiento fijo (toma la fuerza axial)', "Rodament localitzat (pren la força axial)"],
  'opt.fixedA': ['A located, C floating', 'A fijo, C libre', 'A localitzat, C lliure'],
  'opt.fixedC': ['C located, A floating', 'C fijo, A libre', 'C localitzat, A lliure'],
  'c.gear':     ['Helical gear B', 'Rueda helicoidal B', 'Roda helicoïdal B'],
  'c.pinion':   ['Pinion (motor, drives B)', 'Piñón (motor, acciona B)', 'Pinyó (motor, acciona B)'],
  'c.bearingC': ['Bearing C ({role})', 'Rodamiento C ({role})', 'Rodament C ({role})'],
  'c.pulley':   ['V-belt pulley D', 'Polea trapezoidal D', 'Politja de canals en V D'],
  'c.layout':   ['Positions along the shaft', 'Posiciones a lo largo del árbol', "Posicions al llarg de l'arbre"],

  // parameters
  'p.drive.kW':     ['Power (kW)', 'Potencia (kW)', 'Potència (kW)'],
  'p.drive.peak': ['Peak load (motor start), × nominal torque', 'Carga de pico (arranque del motor), × par nominal', 'Càrrega de pic (arrencada del motor), × parell nominal'],
  'p.gear.phi':     ['Transverse pressure angle φ (°)', 'Ángulo de presión transversal φ (°)', 'Angle de pressió transversal φ (°)'],
  'p.vbelt.ratio':  ['Belt tension ratio F1/F2', 'Relación de tensiones F1/F2', 'Relació de tensions F1/F2'],
  'p.drive.n':      ['Shaft speed (rpm)', 'Velocidad del árbol (rpm)', "Velocitat de l'arbre (rpm)"],
  'p.shaft.d':      ['Bearing journals A and C, diameter (mm)', 'Muñones de los rodamientos A y C, diámetro (mm)', 'Monyons dels rodaments A i C, diàmetre (mm)'],
  'p.shaft.dB':     ['Gear B seat, diameter (mm)', 'Asiento de la rueda B, diámetro (mm)', 'Seient de la roda B, diàmetre (mm)'],
  'p.shaft.ds':     ['Shoulder between B and C, diameter (mm)', 'Resalte entre B y C, diámetro (mm)', 'Ressalt entre B i C, diàmetre (mm)'],
  'p.shaft.dD':     ['Pulley D zone, diameter (mm)', 'Zona de la polea D, diámetro (mm)', 'Zona de la politja D, diàmetre (mm)'],
  'p.shaft.overL':  ['Left overhang past A (mm)', 'Voladizo izquierdo tras A (mm)', 'Voladís esquerre més enllà de A (mm)'],
  'p.shaft.Sut': ['Steel ultimate strength Sut (MPa)', 'Resistencia última del acero Sut (MPa)', "Resistència última de l'acer Sut (MPa)"],
  'p.shaft.Sy': ['Steel yield strength Sy (MPa)', 'Límite elástico del acero Sy (MPa)', "Límit elàstic de l'acer Sy (MPa)"],
  'p.shaft.r': ['Fillet radius at the shoulders r (mm)', 'Radio de acuerdo en los resaltes r (mm)', "Radi d'acord als ressalts r (mm)"],
  'p.shaft.E': ['Steel elastic modulus E (GPa)', 'Módulo elástico del acero E (GPa)', "Mòdul d'elasticitat de l'acer E (GPa)"],
  'p.shaft.G': ['Steel shear modulus G (GPa)', 'Módulo de cizalla del acero G (GPa)', "Mòdul d'elasticitat transversal de l'acer G (GPa)"],
  'p.shaft.yMax': ['Largest deflection allowed δ (mm)', 'Flecha máxima admisible δ (mm)', 'Fletxa màxima admissible δ (mm)'],
  'p.shaft.phiMax': ['Largest twist allowed, gear B to pulley D φ (°)', 'Giro máximo admisible, engranaje B a polea D φ (°)', 'Gir màxim admissible, engranatge B a politja D φ (°)'],
  'p.shaft.overR':  ['Right overhang past D (mm)', 'Voladizo derecho tras D (mm)', 'Voladís dret més enllà de D (mm)'],
  'p.bearingA.D':   ['Outer diameter (mm)', 'Diámetro exterior (mm)', 'Diàmetre exterior (mm)'],
  'p.bearingA.w':   ['Width (mm)', 'Anchura (mm)', 'Amplada (mm)'],
  'p.bearingC.D':   ['Outer diameter (mm)', 'Diámetro exterior (mm)', 'Diàmetre exterior (mm)'],
  'p.bearingC.w':   ['Width (mm)', 'Anchura (mm)', 'Amplada (mm)'],
  'p.gear.d':       ['Pitch diameter (mm)', 'Diámetro primitivo (mm)', 'Diàmetre primitiu (mm)'],
  'p.gear.w':       ['Face width (mm)', 'Anchura del dentado (mm)', 'Amplada del dentat (mm)'],
  'p.gear.z':       ['Number of teeth', 'Número de dientes', 'Nombre de dents'],
  'p.gear.beta':    ['Helix angle ψ (°)', 'Ángulo de hélice ψ (°)', "Angle d'hèlix ψ (°)"],
  'p.pinion.z':     ['Number of teeth (same module as B)', 'Número de dientes (mismo módulo que B)', 'Nombre de dents (mateix mòdul que B)'],
  'p.pinion.w':     ['Face width (mm)', 'Anchura del dentado (mm)', 'Amplada del dentat (mm)'],
  'p.pulley.D':     ['Outer diameter (mm)', 'Diámetro exterior (mm)', 'Diàmetre exterior (mm)'],
  'p.pulley.w':     ['Width (mm)', 'Anchura (mm)', 'Amplada (mm)'],
  'p.pulley.n':     ['Number of grooves', 'Número de canales', 'Nombre de canals'],
  'p.pulley.depth': ['Groove depth (mm)', 'Profundidad del canal (mm)', 'Profunditat del canal (mm)'],
  'p.layout.ab':    ['A → B distance (mm)', 'Distancia A → B (mm)', 'Distància A → B (mm)'],
  'p.layout.bc':    ['B → C distance (mm)', 'Distancia B → C (mm)', 'Distància B → C (mm)'],
  'p.layout.cd':    ['C → D distance (mm)', 'Distancia C → D (mm)', 'Distància C → D (mm)'],

  // loads panel
  rTorque:  ['Torque T', 'Par T', 'Parell T'],
  rFt:      ['Gear tangential F<sub>t</sub>', 'Tangencial en la rueda F<sub>t</sub>', 'Tangencial a la roda F<sub>t</sub>'],
  rFr:      ['Gear radial F<sub>r</sub>', 'Radial en la rueda F<sub>r</sub>', 'Radial a la roda F<sub>r</sub>'],
  rFa:      ['Gear axial F<sub>a</sub>', 'Axial en la rueda F<sub>a</sub>', 'Axial a la roda F<sub>a</sub>'],
  rF1:      ['Belt tight side F<sub>1</sub>', 'Ramal tenso F<sub>1</sub>', 'Ramal tens F<sub>1</sub>'],
  rF2:      ['Belt slack side F<sub>2</sub>', 'Ramal flojo F<sub>2</sub>', 'Ramal fluix F<sub>2</sub>'],
  rPeak:    ['Peak torque ({k} × T)', 'Par de pico ({k} × T)', 'Parell de pic ({k} × T)'],
  rBelt:    ['Belt F<sub>1</sub> − F<sub>2</sub>', 'Correa F<sub>1</sub> − F<sub>2</sub>', 'Corretja F<sub>1</sub> − F<sub>2</sub>'],
  rModule:  ['Gear module (transverse)', 'Módulo (transversal)', 'Mòdul (transversal)'],
  rPinionD: ['Pinion pitch diameter', 'Diámetro primitivo del piñón', 'Diàmetre primitiu del pinyó'],
  rPinionN: ['Pinion speed (ratio {i})', 'Velocidad del piñón (relación {i})', 'Velocitat del pinyó (relació {i})'],
  rLength:  ['Shaft length', 'Longitud del árbol', "Longitud de l'arbre"],

  // calculation steps: titles (ct) and notes (cw)
  ct0: ['Angular speed of the shaft', 'Velocidad angular del árbol', "Velocitat angular de l'arbre"],
  ct1: ['Torque transmitted by the shaft', 'Par transmitido por el árbol', "Parell transmès per l'arbre"],
  ct2: ['Transverse module of gear B', 'Módulo transversal de la rueda B', 'Mòdul transversal de la roda B'],
  ct3: ['Tangential force on gear B', 'Fuerza tangencial en la rueda B', 'Força tangencial a la roda B'],
  ct4: ['Radial force on gear B', 'Fuerza radial en la rueda B', 'Força radial a la roda B'],
  ct5: ['Axial force on gear B', 'Fuerza axial en la rueda B', 'Força axial a la roda B'],
  ct6: ['Belt forces on pulley D', 'Fuerzas de la correa en la polea D', 'Forces de la corretja a la politja D'],
  ct7: ['Pinion pitch diameter', 'Diámetro primitivo del piñón', 'Diàmetre primitiu del pinyó'],
  ct8: ['Gear ratio and pinion speed', 'Relación de transmisión y velocidad del piñón', 'Relació de transmissió i velocitat del pinyó'],
  ct9: ['Shaft length', 'Longitud del árbol', "Longitud de l'arbre"],
  // gear check steps (table lookups)
  'c.design':   ['Gear check', 'Comprobación del engranaje', "Comprovació de l'engranatge"],
  'p.design.life': ['Required gear life (h)', 'Vida requerida de las ruedas (h)', 'Vida requerida de les rodes (h)'],
  'p.design.Qv': ['Quality index Qv', 'Índice de calidad Qv', 'Índex de qualitat Qv'],
  ct10: ['Minimum pinion teeth (interference)', 'Número mínimo de dientes del piñón (interferencia)', 'Nombre mínim de dents del pinyó (interferència)'],
  ct11: ['Normal module and next standard module', 'Módulo normal y siguiente módulo estándar', 'Mòdul normal i següent mòdul estàndard'],
  stdNone: ['above the largest standard module', 'por encima del mayor módulo estándar', 'per sobre del mòdul estàndard més gran'],
  ct12: ['Application factor K<sub>a</sub>', 'Factor de aplicación K<sub>a</sub>', "Factor d'aplicació K<sub>a</sub>"],
  kaSel: ['Driver: {drv} (row) ; driven machine: {dn} (column)',
          'Máquina impulsora: {drv} (fila) ; máquina impulsada: {dn} (columna)',
          'Màquina impulsora: {drv} (fila) ; màquina impulsada: {dn} (columna)'],
  'p.design.kaDriver': ['Ka driving machine', 'Ka máquina impulsora', 'Ka màquina impulsora'],
  'p.design.kaDriven': ['Ka driven machine', 'Ka máquina impulsada', 'Ka màquina impulsada'],
  'opt.kaDrvUniform': ['Uniform (electric motor)', 'Uniforme (motor eléctrico)', 'Uniforme (motor elèctric)'],
  'opt.kaDrvLight':   ['Light shock (multi-cylinder engine)', 'Impacto ligero (motor multicilindro)', 'Impacte lleuger (motor multicilindre)'],
  'opt.kaDrvMedium':  ['Medium shock (single-cylinder engine)', 'Impacto medio (motor monocilindro)', 'Impacte mitjà (motor monocilindre)'],
  'opt.kaDnUniform':  ['Uniform', 'Uniforme', 'Uniforme'],
  'opt.kaDnModerate': ['Moderate shock', 'Impacto moderado', 'Impacte moderat'],
  'opt.kaDnHeavy':    ['Heavy shock', 'Impacto fuerte', 'Impacte fort'],
  ct13: ['Load distribution factor K<sub>m</sub>', 'Factor de distribución de carga K<sub>m</sub>', 'Factor de distribució de càrrega K<sub>m</sub>'],
  kmSel: ['{F} mm (face width of gear B) ;  {range} → row "{row} mm" of the table', '{F} mm (anchura de cara de la rueda B) ;  {range} → fila «{row} mm» de la tabla', '{F} mm (amplada de cara de la roda B) ;  {range} → fila «{row} mm» de la taula'],
  ct14: ['Pitch-line velocity and dynamic factor K<sub>v</sub>', 'Velocidad en la línea de paso y factor dinámico K<sub>v</sub>', 'Velocitat a la línia de pas i factor dinàmic K<sub>v</sub>'],
  ct15: ['Bending geometry factor J', 'Factor geométrico de flexión J', 'Factor geomètric de flexió J'],
  jTable: ['Table {t} (φ = {phi}°, ψ = {psi}°{near})', 'Tabla {t} (φ = {phi}°, ψ = {psi}°{near})', 'Taula {t} (φ = {phi}°, ψ = {psi}°{near})'],
  jNear:  ['; the closest to the angles set', '; la más cercana a los ángulos fijados', '; la més propera als angles fixats'],
  jSel:  ['Pinion {np} teeth, gear {ng} teeth → read at pinion {npu}, gear {ngu}',
          'Piñón de {np} dientes, rueda de {ng} dientes → se lee en piñón {npu}, rueda {ngu}',
          'Pinyó de {np} dents, roda de {ng} dents → es llegeix a pinyó {npu}, roda {ngu}'],
  jNone: ['Pinion {np} teeth, gear {ng} teeth → not in the table',
          'Piñón de {np} dientes, rueda de {ng} dientes → fuera de la tabla',
          'Pinyó de {np} dents, roda de {ng} dents → fora de la taula'],
  jNoneR: ['J not tabulated for this pair', 'J no tabulado para este par', 'J no tabulat per a aquest parell'],
  ct16: ['Elastic coefficient C<sub>p</sub>', 'Coeficiente elástico C<sub>p</sub>', 'Coeficient elàstic C<sub>p</sub>'],
  cpSel: ['Pinion: {p}; Gear: {g}', 'Piñón: {p}; Rueda: {g}', 'Pinyó: {p}; Roda: {g}'],
  'p.pinion.mat': ['Material (for Cp)', 'Material (para Cp)', 'Material (per a Cp)'],
  'p.gear.mat':   ['Material (for Cp)', 'Material (para Cp)', 'Material (per a Cp)'],
  'opt.steel':          ['Steel', 'Acero', 'Acer'],
  'opt.malleableIron':  ['Malleable iron', 'Fundición maleable', 'Fosa mal·leable'],
  'opt.nodularIron':    ['Nodular iron', 'Fundición nodular', 'Fosa nodular'],
  'opt.castIron':       ['Cast iron', 'Fundición gris', 'Fosa grisa'],
  'opt.aluminumBronze': ['Aluminum bronze', 'Bronce al aluminio', "Bronze d'alumini"],
  'opt.tinBronze':      ['Tin bronze', 'Bronce al estaño', 'Bronze a l\'estany'],
  'p.vbelt.dTab': ['Rated-power table diameter (T12-10)', 'Diámetro en la tabla de potencia (T12-10)', 'Diàmetre a la taula de potència (T12-10)'],
  'opt.j_spur20tip': ['Table 8-8 (spur, φ 20°)', 'Tabla 8-8 (spur, φ 20°)', 'Taula 8-8 (spur, φ 20°)'],
  'opt.j_spur25tip': ['Table 8-12 (spur, φ 25°)', 'Tabla 8-12 (spur, φ 25°)', 'Taula 8-12 (spur, φ 25°)'],
  'opt.j_helical20psi10tip': ['Table 9-1 (φ 20°, ψ 10°)', 'Tabla 9-1 (φ 20°, ψ 10°)', 'Taula 9-1 (φ 20°, ψ 10°)'],
  'opt.j_helical20psi20tip': ['Table 9-2 (φ 20°, ψ 20°)', 'Tabla 9-2 (φ 20°, ψ 20°)', 'Taula 9-2 (φ 20°, ψ 20°)'],
  'opt.j_helical20psi30tip': ['Table 9-3 (φ 20°, ψ 30°)', 'Tabla 9-3 (φ 20°, ψ 30°)', 'Taula 9-3 (φ 20°, ψ 30°)'],
  'opt.j_helical25psi10tip': ['Table 9-4 (φ 25°, ψ 10°)', 'Tabla 9-4 (φ 25°, ψ 10°)', 'Taula 9-4 (φ 25°, ψ 10°)'],
  'opt.j_helical25psi20tip': ['Table 9-5 (φ 25°, ψ 20°)', 'Tabla 9-5 (φ 25°, ψ 20°)', 'Taula 9-5 (φ 25°, ψ 20°)'],
  'opt.j_helical25psi30tip': ['Table 9-6 (φ 25°, ψ 30°)', 'Tabla 9-6 (φ 25°, ψ 30°)', 'Taula 9-6 (φ 25°, ψ 30°)'],
  'opt.autoJ':   ['Automatic (closest to φ and ψ)', 'Automático (la más cercana a φ y ψ)', 'Automàtic (la més propera a φ i ψ)'],
  'opt.autoKm':  ['Automatic (from the face width)', 'Automático (según la anchura de cara)', 'Automàtic (segons l\'amplada de cara)'],
  'opt.lenAuto': ['Automatic (next standard length)', 'Automático (siguiente longitud estándar)', 'Automàtic (següent longitud estàndard)'],
  'p.gear.jTab': ['J table', 'Tabla de J', 'Taula de J'],
  'p.design.Km': ['Load distribution factor Km', 'Factor de distribución de carga Km', 'Factor de distribució de càrrega Km'],
  'p.vbelt.len': ['Standard belt length', 'Longitud estándar de la correa', 'Longitud estàndard de la corretja'],
  'opt.dauto':    ['Automatic (smaller pulley)', 'Automático (polea menor)', 'Automàtic (politja menor)'],
  ct17: ['Bending stress at the tooth root', 'Tensión de flexión en la raíz del diente', "Tensió de flexió a l'arrel de la dent"],
  noJ:  ['needs J, which is not tabulated for this tooth count', 'requiere J, no tabulado para este número de dientes', 'requereix J, no tabulat per a aquest nombre de dents'],
  // V-belt drive steps
  'c.vbelt':        ['V-belt drive (pulley D)', 'Transmisión por correa trapezoidal (polea D)', 'Transmissió per corretja trapezoïdal (politja D)'],
  'c.vbeltSection': ['Section', 'Sección', 'Secció'],
  'p.vbelt.section': ['Belt section', 'Sección de la correa', 'Secció de la corretja'],
  'opt.auto':       ['Automatic (by power)', 'Automática (por potencia)', 'Automàtica (per potència)'],
  'p.vbelt.D2':     ['Other pulley pitch diameter (mm)', 'Diámetro de paso de la otra polea (mm)', "Diàmetre de pas de l'altra politja (mm)"],
  'p.vbelt.C':      ['Centre distance (mm)', 'Distancia entre centros (mm)', 'Distància entre centres (mm)'],
  'p.vbelt.source':   ['Power source torque (for Ks)', 'Par de la fuente de potencia (para Ks)', 'Parell de la font de potència (per a Ks)'],
  'opt.normalTorque': ['Normal torque', 'Par de torsión normal', 'Parell de torsió normal'],
  'opt.highTorque':   ['High or non-uniform torque', 'Par de torsión alto o no uniforme', 'Parell de torsió alt o no uniforme'],
  'p.vbelt.Nd':     ['Design factor Nd', 'Factor de diseño Nd', 'Factor de disseny Nd'],
  'p.vbelt.Ks':     ['Service factor Ks', 'Factor de servicio Ks', 'Factor de servei Ks'],
  ct18: ['V-belt: design power', 'Correa trapezoidal: potencia de diseño', 'Corretja trapezoïdal: potència de disseny'],
  ct19: ['V-belt: section', 'Correa trapezoidal: sección', 'Corretja trapezoïdal: secció'],
  secSel: ['P<sub>d</sub> = {P} hp, smaller pulley d = {d} in → section {s}',
           'P<sub>d</sub> = {P} hp, polea menor d = {d} pulg → sección {s}',
           'P<sub>d</sub> = {P} hp, politja menor d = {d} in → secció {s}'],
  secChosen: ['P<sub>d</sub> = {P} hp, smaller pulley d = {d} in → section {s} (chosen; by power it would be {a})',
              'P<sub>d</sub> = {P} hp, polea menor d = {d} pulg → sección {s} (elegida; por potencia sería {a})',
              'P<sub>d</sub> = {P} hp, politja menor d = {d} in → secció {s} (escollida; per potència seria {a})'],
  ct20: ['V-belt: belt speed', 'Correa trapezoidal: velocidad de la correa', 'Corretja trapezoïdal: velocitat de la corretja'],
  ct21: ['V-belt: belt length and standard belt', 'Correa trapezoidal: longitud y correa normalizada', 'Corretja trapezoïdal: longitud i corretja normalitzada'],
  ct22: ['V-belt: centre distance with the standard belt', 'Correa trapezoidal: distancia entre centros con la correa normalizada', 'Corretja trapezoïdal: distància entre centres amb la corretja normalitzada'],
  ct23: ['V-belt: rated power per belt', 'Correa trapezoidal: potencia tabulada por correa', 'Corretja trapezoïdal: potència tabulada per corretja'],
  ptSel: ['Section {s}, d = {d} in, V = {V} ft/min', 'Sección {s}, d = {d} pulg, V = {V} pies/min', 'Secció {s}, d = {d} in, V = {V} ft/min'],
  ptNone: ['the smaller pulley is below the smallest tabulated diameter', 'la polea menor está por debajo del menor diámetro tabulado', 'la politja menor està per sota del menor diàmetre tabulat'],
  ct24: ['V-belt: contact angle factor K<sub>1</sub>', 'Correa trapezoidal: factor del ángulo de contacto K<sub>1</sub>', "Corretja trapezoïdal: factor de l'angle de contacte K<sub>1</sub>"],
  ct25: ['V-belt: length factor K<sub>2</sub>', 'Correa trapezoidal: factor de longitud K<sub>2</sub>', 'Corretja trapezoïdal: factor de longitud K<sub>2</sub>'],
  k2Sel: ['Belt {b} → section {s}, nominal length {L} in', 'Correa {b} → sección {s}, longitud nominal {L} pulg', 'Corretja {b} → secció {s}, longitud nominal {L} in'],
  ct26: ['V-belt: allowable power and number of belts', 'Correa trapezoidal: potencia admisible y número de correas', 'Corretja trapezoïdal: potència admissible i nombre de corretges'],
  ct27: ['V-belt: belt forces', 'Correa trapezoidal: fuerzas en la correa', 'Corretja trapezoïdal: forces a la corretja'],
  // fixing variables and design checks
  met:        ['Met', 'Se cumple', 'Es compleix'],
  notMet:     ['Not met', 'No se cumple', 'No es compleix'],
  calcLocked: ['Fix at least one variable (the pin next to it) to see the calculations. While every value is still free, only the design checks are shown.',
               'Fija al menos una variable (la chincheta a su lado) para ver los cálculos. Mientras todos los valores sigan libres, solo se muestran las comprobaciones de diseño.',
               'Fixa almenys una variable (la xinxeta del costat) per veure els càlculs. Mentre tots els valors siguin lliures, només es mostren les comprovacions de disseny.'],
  whyNone:    ['no value passes all of these checks at once:', 'ningún valor cumple todas estas comprobaciones a la vez:', 'cap valor compleix totes aquestes comprovacions alhora:'],
  whyOut:     ['outside its valid range because of these checks:', 'fuera de su rango válido por estas comprobaciones:', 'fora del seu rang vàlid per aquestes comprovacions:'],
  copyLatex:  ['Copy this equation as LaTeX', 'Copiar esta ecuación como LaTeX', 'Copia aquesta equació com a LaTeX'],
  animSpeed:  ['Animation speed', 'Velocidad de la animación', "Velocitat de l'animació"],
  whyRule:    ['Why this rule?', '¿Por qué esta regla?', 'Per què aquesta regla?'],
  whyNeeds:   ['needs {r}', 'necesita {r}', 'necessita {r}'],
  whyNow:     ['Now:', 'Ahora:', 'Ara:'],
  varsFixed:  ['Fixed', 'Fijas', 'Fixades'],
  varsFree:   ['Free', 'Libres', 'Lliures'],
  rngValid:   ['valid {r}', 'válido {r}', 'vàlid {r}'],
  rngSpan:    ['{a} to {b}', '{a} a {b}', '{a} a {b}'],
  rngAny:     ['any value', 'cualquier valor', 'qualsevol valor'],
  rngNone:    ['no valid value', 'ningún valor válido', 'cap valor vàlid'],
  showCalc:   ['Show the calculation', 'Ver el cálculo', 'Mostra el càlcul'],
  fix:        ['fix', 'fijar', 'fixa'],
  fixed:      ['fixed', 'fijo', 'fixat'],
  // unknown variables (the ? button): found by the app, solve.js
  unknownOff: ['not known: let the app find it', 'desconocida: que la app la calcule', "desconeguda: que l'app la calculi"],
  unknownOn:  ['unknown: found by the app (click to give it a value again)', 'desconocida: la calcula la app (clic para volver a darle un valor)', "desconeguda: la calcula l'app (clic per tornar-li a donar un valor)"],
  varsFound:  ['Found', 'Calculadas', 'Calculades'],
  rngFound:   ['found by the app', 'calculada por la app', "calculada per l'app"],
  slvTitle:   ['Unknown variables', 'Variables desconocidas', 'Variables desconegudes'],
  slvIntro:   ['These variables are marked as unknown (?): their slider no longer gives them. Each one is found from the others, and everything after this is worked with the value found.',
               'Estas variables están marcadas como desconocidas (?): su deslizador ya no las da. Cada una se calcula a partir de las demás, y todo lo que sigue se calcula con el valor encontrado.',
               "Aquestes variables estan marcades com a desconegudes (?): el seu control lliscant ja no les dona. Cadascuna es calcula a partir de les altres, i tot el que segueix es calcula amb el valor trobat."],
  slvFormula: ['An equation of the course gives it directly:', 'Una ecuación del curso la da directamente:', 'Una equació del curs la dona directament:'],
  slvRound:   ['rounded to a step of its slider', 'redondeado a un paso de su deslizador', 'arrodonit a un pas del seu control lliscant'],
  slvOut:     ['outside its slider, {a} to {b}: the nearest end is used', 'fuera de su deslizador, {a} a {b}: se usa el extremo más cercano', 'fora del seu control lliscant, {a} a {b}: es fa servir l\'extrem més proper'],
  slvAlso:    ['Also unknown, so the value found for it is used: {v}.', 'También desconocida, así que se usa el valor encontrado para ella: {v}.', 'També desconeguda, així que es fa servir el valor trobat per a ella: {v}.'],
  slvRulesMin: ['No equation gives it directly, so it is the smallest value of its slider that meets every design rule it affects (the least material):',
                'Ninguna ecuación la da directamente, así que es el menor valor de su deslizador que cumple todas las reglas de diseño a las que afecta (el mínimo material):',
                "Cap equació la dona directament, així que és el valor més petit del seu control lliscant que compleix totes les regles de disseny a les quals afecta (el mínim material):"],
  slvRulesMax: ['No equation gives it directly, so it is the largest value of its slider that still meets every design rule it affects (the most the design allows):',
                'Ninguna ecuación la da directamente, así que es el mayor valor de su deslizador que aún cumple todas las reglas de diseño a las que afecta (lo máximo que permite el diseño):',
                "Cap equació la dona directament, així que és el valor més gran del seu control lliscant que encara compleix totes les regles de disseny a les quals afecta (el màxim que permet el disseny):"],
  slvClashMin: ['No value of its slider meets every rule it affects at once (✗ below), so it is the smallest of the values that meet the most of them. Change another variable to free it:',
                'Ningún valor de su deslizador cumple a la vez todas las reglas a las que afecta (✗ abajo), así que es el menor de los valores que cumplen más. Cambia otra variable para liberarla:',
                "Cap valor del seu control lliscant compleix alhora totes les regles a les quals afecta (✗ a sota), així que és el més petit dels valors que en compleixen més. Canvia una altra variable per alliberar-la:"],
  slvClashMax: ['No value of its slider meets every rule it affects at once (✗ below), so it is the largest of the values that meet the most of them. Change another variable to free it:',
                'Ningún valor de su deslizador cumple a la vez todas las reglas a las que afecta (✗ abajo), así que es el mayor de los valores que cumplen más. Cambia otra variable para liberarla:',
                "Cap valor del seu control lliscant compleix alhora totes les regles a les quals afecta (✗ a sota), així que és el més gran dels valors que en compleixen més. Canvia una altra variable per alliberar-la:"],
  slvNone:    ['No equation and no design rule ties it to the other variables, so it cannot be found: the value on its slider is kept.',
               'Ninguna ecuación ni regla de diseño la relaciona con las demás variables, así que no se puede encontrar: se mantiene el valor de su deslizador.',
               "Cap equació ni regla de disseny la relaciona amb les altres variables, així que no es pot trobar: es manté el valor del seu control lliscant."],
  checksTitle: ['Design checks', 'Comprobaciones de diseño', 'Comprovacions de disseny'],
  checksCount: ['{a} of {b} pass', '{a} de {b} correctas', '{a} de {b} correctes'],
  bandTip:    ['works from {a} to {b}', 'válido de {a} a {b}', 'vàlid de {a} a {b}'],
  bandNone:   ['No value of this variable makes its checks pass', 'Ningún valor de esta variable cumple sus comprobaciones', "Cap valor d'aquesta variable compleix les seves comprovacions"],
  // why each design check exists (shown with the check in the Calculations tab)
  'y.rim': ["The rim is the material between the tooth roots and the bore. If it is thin, the gear cracks through the rim instead of at the tooth root, and the bending stress formula no longer holds. AGMA keeps its rim factor at 1 (no penalty) only while the rim is at least 1.2 times the whole tooth depth, which is 2.25 modules.", "La llanta es el material entre el pie de los dientes y el agujero. Si es delgada, la rueda se agrieta a través de la llanta en lugar de por el pie del diente, y la fórmula de la tensión de flexión deja de valer. AGMA mantiene su factor de llanta en 1 (sin penalización) solo mientras la llanta sea al menos 1,2 veces la altura total del diente, que es 2,25 módulos.", "La llanta és el material entre el peu de les dents i el forat. Si és prima, la roda s'esquerda a través de la llanta en lloc de pel peu de la dent, i la fórmula de la tensió de flexió deixa de valdre. AGMA manté el seu factor de llanta en 1 (sense penalització) només mentre la llanta sigui almenys 1,2 vegades l'alçada total de la dent, que és 2,25 mòduls."],
  'y.face': ["The face width F shares the tooth load along its length. Too narrow (under 8 modules) and the load per millimetre, and so the stress, is high. Too wide (over 16 modules) and the shaft's bending and misalignment stop the load from spreading evenly, so one end of the tooth carries most of it and the extra width is wasted. That is why the limits are multiples of the module: they scale with the tooth size.", "El ancho de cara F reparte la carga del diente a lo largo de su longitud. Demasiado estrecho (menos de 8 módulos) y la carga por milímetro, y por tanto la tensión, es alta. Demasiado ancho (más de 16 módulos) y la flexión del árbol y la desalineación impiden que la carga se reparta por igual, de modo que un extremo del diente soporta casi todo y el ancho extra no sirve. Por eso los límites son múltiplos del módulo: crecen con el tamaño del diente.", "L'amplada de cara F reparteix la càrrega de la dent al llarg de la seva longitud. Massa estreta (menys de 8 mòduls) i la càrrega per mil·límetre, i per tant la tensió, és alta. Massa ampla (més de 16 mòduls) i la flexió de l'arbre i la desalineació impedeixen que la càrrega es reparteixi per igual, de manera que un extrem de la dent ho suporta gairebé tot i l'amplada extra no serveix. Per això els límits són múltiples del mòdul: creixen amb la mida de la dent."],
  'y.minTeeth': ["With too few teeth, the tip of the mating tooth reaches below the base circle of the pinion and digs into the flank near its root (interference). Cutting the gear then removes that material (undercut) and weakens the tooth. The minimum number depends only on the pressure angle: a larger angle allows fewer teeth.", "Con muy pocos dientes, la punta del diente conjugado llega por debajo de la circunferencia base del piñón y se clava en el flanco cerca del pie (interferencia). Al tallar la rueda ese material se elimina (socavado) y el diente queda debilitado. El número mínimo depende solo del ángulo de presión: un ángulo mayor permite menos dientes.", "Amb massa poques dents, la punta de la dent conjugada arriba per sota de la circumferència base del pinyó i es clava al flanc prop del peu (interferència). En tallar la roda aquest material s'elimina (soscavat) i la dent queda debilitada. El nombre mínim depèn només de l'angle de pressió: un angle més gran permet menys dents."],
  'y.motor': ["The pinion is on the motor shaft, so it turns at the motor speed. The ratio of teeth is what turns that speed into the speed the shaft needs: {in:drive.n|n} × {in:gear.z|z<sub>B</sub>} / {in:pinion.z|z<sub>p</sub>} has to equal the motor speed. Teeth are whole numbers, so the exact ratio is rarely possible; the 2 % allowed is a tolerance chosen by the app.", "El piñón está en el eje del motor, así que gira a la velocidad del motor. La relación de dientes es la que convierte esa velocidad en la que necesita el árbol: {in:drive.n|n} × {in:gear.z|z<sub>B</sub>} / {in:pinion.z|z<sub>p</sub>} debe ser igual a la velocidad del motor. Los dientes son números enteros, por lo que la relación exacta rara vez es posible; el 2 % admitido es una tolerancia elegida por la app.", "El pinyó és a l'eix del motor, de manera que gira a la velocitat del motor. La relació de dents és la que converteix aquesta velocitat en la que necessita l'arbre: {in:drive.n|n} × {in:gear.z|z<sub>B</sub>} / {in:pinion.z|z<sub>p</sub>} ha de ser igual a la velocitat del motor. Les dents són nombres enters, per això la relació exacta poques vegades és possible; el 2 % admès és una tolerància triada per l'app."],
  'y.pinionW': ["The pinion is usually made a little wider than the gear so that the whole face of the gear stays in mesh even if the two are not perfectly aligned along the shaft. The pinion is also the cheaper part to widen. This is common practice, not a value from the statement.", "El piñón suele hacerse algo más ancho que la rueda para que toda la cara de la rueda siga engranando aunque no estén perfectamente alineados a lo largo del árbol. Además el piñón es la pieza más barata de ensanchar. Es práctica habitual, no un dato del enunciado.", "El pinyó se sol fer una mica més ample que la roda perquè tota la cara de la roda continuï engranant encara que no estiguin perfectament alineats al llarg de l'arbre. A més, el pinyó és la peça més barata d'eixamplar. És pràctica habitual, no una dada de l'enunciat."],
  'y.groove': ["A V-belt grips by wedging its sides into the groove. The groove must be at least as deep as the belt section (b), or the belt sits on the bottom and loses the wedge effect. Under the groove there must still be material above the hub; the 5 mm is the app's own margin.", "Una correa trapezoidal agarra al acuñarse por sus flancos en la canal. La canal debe ser al menos tan profunda como la sección de la correa (b); si no, la correa apoya en el fondo y pierde el efecto cuña. Bajo la canal debe quedar material por encima del cubo; los 5 mm son un margen propio de la app.", "Una corretja trapezoïdal agafa en falcar-se pels flancs dins la canal. La canal ha de ser almenys tan fonda com la secció de la corretja (b); si no, la corretja recolza al fons i perd l'efecte falca. Sota la canal ha de quedar material per sobre del cub; els 5 mm són un marge propi de l'app."],
  'y.pitch': ["Each groove has to be at least as wide as the top of the belt section (a, Table 12-5), or the belts do not fit side by side. The wall between grooves is not included: the course material gives no value for it.", "Cada canal debe ser al menos tan ancho como la parte superior de la sección de la correa (a, tabla 12-5), o las correas no caben una junto a otra. La pared entre canales no se incluye: el material del curso no da ningún valor para ella.", "Cada canal ha de ser almenys tan ample com la part superior de la secció de la corretja (a, taula 12-5), o les corretges no hi caben una al costat de l'altra. La paret entre canals no s'hi inclou: el material del curs no en dona cap valor."],
  'y.dmin': ["A belt bends every time it goes round a pulley. On a pulley that is too small it bends too sharply, which overstresses its cords and shortens its life quickly. Each belt section has a minimum pulley diameter in the T12 table for that reason.", "Una correa se dobla cada vez que pasa por una polea. En una polea demasiado pequeña se dobla en exceso, lo que sobrecarga sus cuerdas y acorta mucho su vida. Por eso cada sección de correa tiene un diámetro mínimo de polea en la tabla de T12.", "Una corretja es doblega cada vegada que passa per una politja. En una politja massa petita es doblega en excés, cosa que sobrecarrega les seves cordes i n'escurça molt la vida. Per això cada secció de corretja té un diàmetre mínim de politja a la taula de T12."],
  'y.speed': ["The belt power tables of T12 only go up to 5000 ft/min. Above that, centrifugal force throws the belt outwards, it presses less on the grooves and transmits less, so the tables can no longer be used.", "Las tablas de potencia de las correas de T12 solo llegan a 5000 ft/min. Por encima, la fuerza centrífuga lanza la correa hacia fuera, aprieta menos en las canales y transmite menos, de modo que las tablas ya no sirven.", "Les taules de potència de les corretges de T12 només arriben a 5000 ft/min. Per sobre, la força centrífuga llança la corretja cap enfora, prem menys a les canals i transmet menys, de manera que les taules ja no serveixen."],
  'y.centre': ["If the pulleys are too close (C below the larger diameter), the belt wraps little of the small pulley, so it slips, and each point of the belt bends too often. If they are too far apart (C above three times the sum of the diameters), the long free spans vibrate and whip. T12 gives this range.", "Si las poleas están demasiado cerca (C menor que el diámetro mayor), la correa abraza poco la polea pequeña, por lo que patina, y cada punto de la correa se dobla con demasiada frecuencia. Si están demasiado lejos (C mayor que tres veces la suma de los diámetros), los tramos libres largos vibran y dan latigazos. T12 da este intervalo.", "Si les politges són massa a prop (C més petit que el diàmetre gran), la corretja abraça poc la politja petita, per això patina, i cada punt de la corretja es doblega massa sovint. Si són massa lluny (C més gran que tres vegades la suma dels diàmetres), els trams lliures llargs vibren i fan fuetades. T12 dona aquest interval."],
  'y.fillet': ["The fillet is the rounded corner where the shaft changes diameter. Its radius cannot be larger than the height of the step, (D − d) / 2, or the rounding would take up the whole shoulder and leave nothing for the bearing or the gear to rest against. A larger fillet lowers K<sub>t</sub>, so the best one is the largest that still fits (the bore of the part resting on it needs a chamfer at least as large).",
                "El acuerdo es la esquina redondeada donde el árbol cambia de diámetro. Su radio no puede ser mayor que la altura del escalón, (D − d) / 2, o el redondeo ocuparía todo el resalte y no quedaría donde apoyar el rodamiento o la rueda. Un acuerdo mayor reduce K<sub>t</sub>, así que el mejor es el mayor que aún cabe (el agujero de la pieza que apoya necesita un chaflán al menos igual).",
                "L'acord és la cantonada arrodonida on l'arbre canvia de diàmetre. El seu radi no pot ser més gran que l'alçada de l'esglaó, (D − d) / 2, o l'arrodoniment ocuparia tot el ressalt i no quedaria on recolzar el rodament o la roda. Un acord més gran redueix K<sub>t</sub>, així que el millor és el més gran que encara hi cap (el forat de la peça que hi recolza necessita un xamfrà almenys igual)."],
  'y.fatigue': ["The loads keep their direction while the shaft turns, so every point of its surface goes from tension to compression once per turn: millions of cycles. A stress far below the yield strength can then start a crack. Every change of diameter multiplies the stress there by {step:ct.shKf|K<sub>f</sub>}, so each shoulder is checked as well as the places of largest moment. The Goodman factor compares the stresses with what the steel endures for an unlimited number of cycles, and the statement asks for at least {in:given.nf}.", "Las cargas mantienen su dirección mientras el árbol gira, así que cada punto de su superficie pasa de tracción a compresión una vez por vuelta: millones de ciclos. Una tensión muy inferior al límite elástico puede entonces iniciar una grieta. Cada cambio de diámetro multiplica allí la tensión por {step:ct.shKf|K<sub>f</sub>}, así que se comprueba cada resalte además de los puntos de momento máximo. El coeficiente de Goodman compara las tensiones con lo que el acero aguanta durante un número ilimitado de ciclos, y el enunciado pide al menos {in:given.nf}.", "Les càrregues mantenen la seva direcció mentre l'arbre gira, de manera que cada punt de la seva superfície passa de tracció a compressió un cop per volta: milions de cicles. Una tensió molt inferior al límit elàstic pot llavors iniciar una esquerda. Cada canvi de diàmetre multiplica allà la tensió per {step:ct.shKf|K<sub>f</sub>}, així que es comprova cada ressalt a més dels punts de moment màxim. El coeficient de Goodman compara les tensions amb el que l'acer aguanta durant un nombre il·limitat de cicles, i l'enunciat demana almenys {in:given.nf}."],
  'y.peak': ["When the motor starts it gives {in:drive.peak} times the nominal torque for a moment. That happens too few times to cause fatigue, but a single peak can bend the shaft permanently if the stress reaches the yield strength. So the largest stress at the peak is compared with the yield strength, and the statement asks for a factor of at least {in:given.npeak}.", "Al arrancar, el motor da {in:drive.peak} veces el par nominal durante un instante. Eso ocurre muy pocas veces para causar fatiga, pero un solo pico puede doblar el árbol de forma permanente si la tensión alcanza el límite elástico. Por eso la tensión máxima en el pico se compara con el límite elástico, y el enunciado pide un coeficiente de al menos {in:given.npeak}.", "En arrencar, el motor dona {in:drive.peak} vegades el parell nominal durant un instant. Això passa massa poques vegades per causar fatiga, però un sol pic pot doblegar l'arbre de manera permanent si la tensió arriba al límit elàstic. Per això la tensió màxima al pic es compara amb el límit elàstic, i l'enunciat demana un coeficient d'almenys {in:given.npeak}."],
  'y.deflect': ["Besides breaking, a shaft fails if it bends too much: the gears stop meshing well and the bearings wear and misalign (T04 p. 18). The {step:ct.shDefl|deflection} all along the shaft, gear B and pulley D included, must stay under {in:shaft.yMax} mm, the limit of T04 example 4.5.", "Además de romperse, un árbol falla si se flecta demasiado: los engranajes dejan de engranar bien y los rodamientos se desgastan y desalinean (T04 p. 18). La {step:ct.shDefl|flecha} en todo el árbol, incluidos el engranaje B y la polea D, debe quedar por debajo de {in:shaft.yMax} mm, el límite del ejemplo 4.5 de T04.", "A més de trencar-se, un arbre falla si es flecta massa: els engranatges deixen d'engranar bé i els rodaments es desgasten i es desalineen (T04 p. 18). La {step:ct.shDefl|fletxa} a tot l'arbre, inclosos l'engranatge B i la politja D, ha de quedar per sota de {in:shaft.yMax} mm, el límit de l'exemple 4.5 de T04."],
  'y.twist': ["The torque twists the shaft between gear B, where it enters, and pulley D, where it leaves. Too much {step:ct.shTwist|twist} makes the drive lag and vibrate, so it must stay under {in:shaft.phiMax}°, the limit between the pulley and the gear in T04 example 4.5.", "El par retuerce el árbol entre el engranaje B, por donde entra, y la polea D, por donde sale. Un {step:ct.shTwist|giro} excesivo hace que la transmisión se retrase y vibre, así que debe quedar por debajo de {in:shaft.phiMax}°, el límite entre la polea y el engranaje del ejemplo 4.5 de T04.", "El parell torça l'arbre entre l'engranatge B, per on entra, i la politja D, per on surt. Un {step:ct.shTwist|gir} excessiu fa que la transmissió es retardi i vibri, així que ha de quedar per sota de {in:shaft.phiMax}°, el límit entre la politja i l'engranatge de l'exemple 4.5 de T04."],
  'y.belts': ["One belt can only carry a limited power (its table value, corrected for wrap angle and length). The number of belts is the design power divided by that, rounded up, and every belt needs its own groove on the pulley.", "Una correa solo puede transmitir una potencia limitada (su valor de tabla, corregido por el ángulo de contacto y la longitud). El número de correas es la potencia de diseño dividida por ese valor, redondeado hacia arriba, y cada correa necesita su propia canal en la polea.", "Una corretja només pot transmetre una potència limitada (el seu valor de taula, corregit per l'angle de contacte i la longitud). El nombre de corretges és la potència de disseny dividida per aquest valor, arrodonit cap amunt, i cada corretja necessita la seva pròpia canal a la politja."],
  'y.roomAB': ["The statement fixes the distance between the centres of the two parts. Half the width of each has to fit in that distance, plus 2 mm so they do not touch (the gap is the app's choice). Otherwise the parts would occupy the same space.", "El enunciado fija la distancia entre los centros de las dos piezas. La mitad del ancho de cada una debe caber en esa distancia, más 2 mm para que no se toquen (la holgura la elige la app). De lo contrario las piezas ocuparían el mismo espacio.", "L'enunciat fixa la distància entre els centres de les dues peces. La meitat de l'amplada de cadascuna ha de cabre en aquesta distància, més 2 mm perquè no es toquin (el joc el tria l'app). Altrament les peces ocuparien el mateix espai."],
  'y.roomBC': ["The statement fixes the distance between the centres of the two parts. Half the width of each has to fit in that distance, plus 2 mm so they do not touch (the gap is the app's choice). Otherwise the parts would occupy the same space.", "El enunciado fija la distancia entre los centros de las dos piezas. La mitad del ancho de cada una debe caber en esa distancia, más 2 mm para que no se toquen (la holgura la elige la app). De lo contrario las piezas ocuparían el mismo espacio.", "L'enunciat fixa la distància entre els centres de les dues peces. La meitat de l'amplada de cadascuna ha de cabre en aquesta distància, més 2 mm perquè no es toquin (el joc el tria l'app). Altrament les peces ocuparien el mateix espai."],
  'y.roomCD': ["The statement fixes the distance between the centres of the two parts. Half the width of each has to fit in that distance, plus 2 mm so they do not touch (the gap is the app's choice). Otherwise the parts would occupy the same space.", "El enunciado fija la distancia entre los centros de las dos piezas. La mitad del ancho de cada una debe caber en esa distancia, más 2 mm para que no se toquen (la holgura la elige la app). De lo contrario las piezas ocuparían el mismo espacio.", "L'enunciat fixa la distància entre els centres de les dues peces. La meitat de l'amplada de cadascuna ha de cabre en aquesta distància, més 2 mm perquè no es toquin (el joc el tria l'app). Altrament les peces ocuparien el mateix espai."],
  'k.rim':      ['Gear B rim at least 1.2 × the tooth depth', 'Llanta de la rueda B de al menos 1,2 × la altura del diente', "Llanta de la roda B d'almenys 1,2 × l'alçada de la dent"],
  'ct.brgLoads': ['Bearings: radial and axial load on A and C', 'Rodamientos: carga radial y axial en A y C', 'Rodaments: càrrega radial i axial a A i C'],
  'ct.brgKR':    ['Bearings: reliability factor of the life', 'Rodamientos: factor de fiabilidad de la vida', 'Rodaments: factor de fiabilitat de la vida'],
  'ct.brgP':     ['Bearings: equivalent load', 'Rodamientos: carga equivalente', 'Rodaments: càrrega equivalent'],
  'ct.brgC':      ['Bearings: minimum dynamic rating (bore and C)', 'Rodamientos: capacidad dinámica mínima (agujero y C)', 'Rodaments: capacitat dinàmica mínima (forat i C)'],
  'ct.brgF0':     ['Bearings: static equivalent load F₀', 'Rodamientos: carga estática equivalente F₀', 'Rodaments: càrrega estàtica equivalent F₀'],
  'ct.brgStatic': ['Bearings: static safety factor and minimum C₀', 'Rodamientos: factor de seguridad estático y C₀ mínima', 'Rodaments: factor de seguretat estàtic i C₀ mínima'],
  'brgTaperX0':   ['not in the T07 table: ISO 76 values', 'no está en la tabla de T07: valores de la ISO 76', 'no és a la taula de T07: valors de la ISO 76'],
  'ct.brgLife':  ['Bearings: life of the bearings picked', 'Rodamientos: vida de los rodamientos elegidos', 'Rodaments: vida dels rodaments triats'],
  'brgWorst':    ['before knowing C<sub>0</sub>, with the largest Y (2.30)', 'sin conocer C<sub>0</sub>, con la Y más alta (2.30)', 'sense conèixer C<sub>0</sub>, amb la Y més alta (2.30)'],
  'tableWord':   ['Table', 'Tabla', 'Taula'],
  'elseWord':    ['otherwise', 'si no', 'si no'],
  'rollerWord':  ['roller bearings', 'rodamientos de rodillos', 'rodaments de corrons'],
  'andWord':     ['and', 'y', 'i'],
  'brgNoAxial1': ['one row: not in the table; below e, F<sub>e</sub> = V F<sub>r</sub> (T07 p. 40)', 'una hilera: no está en la tabla; por debajo de e, F<sub>e</sub> = V F<sub>r</sub> (T07 p. 40)', 'una filera: no és a la taula; per sota de e, F<sub>e</sub> = V F<sub>r</sub> (T07 p. 40)'],
  'brgNoAxial2': ['two rows: the F<sub>a</sub> / V F<sub>r</sub> ≤ e columns', 'dos hileras: las columnas F<sub>a</sub> / V F<sub>r</sub> ≤ e', 'dues fileres: les columnes F<sub>a</sub> / V F<sub>r</sub> ≤ e'],
  'brgOneRowLe': ['with one row: X = 1 , Y = 0', 'con una hilera: X = 1 , Y = 0', 'amb una filera: X = 1 , Y = 0'],
  'ballWord':    ['ball bearings', 'rodamientos de bolas', 'rodaments de boles'],
  'p.bearingA.C':  ['Dynamic load rating C (kN)', 'Capacidad de carga dinámica C (kN)', 'Capacitat de càrrega dinàmica C (kN)'],
  'p.bearingA.C0': ['Static load rating C₀ (kN)', 'Capacidad de carga estática C₀ (kN)', 'Capacitat de càrrega estàtica C₀ (kN)'],
  'p.bearingA.lube': ['Lubrication (T05)', 'Lubricación (T05)', 'Lubricació (T05)'],
  'p.bearingC.lube': ['Lubrication (T05)', 'Lubricación (T05)', 'Lubricació (T05)'],
  'opt.grease':    ['Grease', 'Grasa', 'Greix'],
  'opt.oil':       ['Oil', 'Aceite', 'Oli'],
  'opt.solidLube': ['Solid lubricant', 'Lubricante sólido', 'Lubricant sòlid'],
  'opt.paste':     ['Paste', 'Mezcla pastosa', 'Mescla pastosa'],
  'lubeWord':      ['lubricated with', 'lubricado con', 'lubricat amb'],
  'p.bearingA.type': ['Bearing type (Fig. 7-24)', 'Tipo de rodamiento (fig. 7-24)', 'Tipus de rodament (fig. 7-24)'],
  'p.bearingA.alpha': ['Contact angle α (°)', 'Ángulo de contacto α (°)', 'Angle de contacte α (°)'],
  'p.bearingC.type': ['Bearing type (Fig. 7-24)', 'Tipo de rodamiento (fig. 7-24)', 'Tipus de rodament (fig. 7-24)'],
  'p.bearingC.alpha': ['Contact angle α (°)', 'Ángulo de contacto α (°)', 'Angle de contacte α (°)'],
  'opt.deepGroove': ['Deep groove ball (radial contact)', 'Bolas de ranura, contacto radial', 'Boles de ranura, contacte radial'],
  'opt.angular20': ['Angular contact ball, 20°', 'Bolas de contacto angular, 20°', 'Boles de contacte angular, 20°'],
  'opt.angular25': ['Angular contact ball, 25°', 'Bolas de contacto angular, 25°', 'Boles de contacte angular, 25°'],
  'opt.angular30': ['Angular contact ball, 30°', 'Bolas de contacto angular, 30°', 'Boles de contacte angular, 30°'],
  'opt.angular35': ['Angular contact ball, 35°', 'Bolas de contacto angular, 35°', 'Boles de contacte angular, 35°'],
  'opt.angular40': ['Angular contact ball, 40°', 'Bolas de contacto angular, 40°', 'Boles de contacte angular, 40°'],
  'opt.selfAligning': ['Self-aligning ball', 'Bolas de autoalineación', "Boles d'autoalineació"],
  'opt.taperedRoller': ['Tapered roller', 'Rodillos cónicos', 'Corrons cònics'],
  'p.bearingA.rows': ['Rows', 'Hileras', 'Fileres'],
  'p.bearingC.rows': ['Rows', 'Hileras', 'Fileres'],
  'opt.singleRow': ['Single row', 'Una hilera', 'Una filera'],
  'opt.doubleRow': ['Double row', 'Dos hileras', 'Dues fileres'],
  'p.bearingC.C':  ['Dynamic load rating C (kN)', 'Capacidad de carga dinámica C (kN)', 'Capacitat de càrrega dinàmica C (kN)'],
  'p.bearingC.C0': ['Static load rating C₀ (kN)', 'Capacidad de carga estática C₀ (kN)', 'Capacitat de càrrega estàtica C₀ (kN)'],
  'k.brgA':      ['Bearing A ratings reach the minimums (life and static load)', 'Las capacidades del rodamiento A alcanzan los mínimos (vida y carga estática)', 'Les capacitats del rodament A arriben als mínims (vida i càrrega estàtica)'],
  'k.brgC':      ['Bearing C ratings reach the minimums (life and static load)', 'Las capacidades del rodamiento C alcanzan los mínimos (vida y carga estática)', 'Les capacitats del rodament C arriben als mínims (vida i càrrega estàtica)'],
  'y.brgA':      ["The catalogue gives C, the load a bearing carries for 10<sup>6</sup> revolutions. The life falls with the load to the power a, 3 for ball bearings and 10/3 for roller bearings (Norton 7.20, T07 pp. 28 and 31), so the bearing needs C at least {step:ct.brgP|F<sub>e</sub>} ({step:ct32|L} / {step:ct.brgKR|K<sub>R</sub>})<sup>1/a</sup> to last the hours asked at the reliability asked. Its bore must be the journal diameter, and C<sub>0</sub> must hold the static load without denting the races: {step:ct.brgStatic|N<sub>s</sub>} = C<sub>0</sub> / F<sub>0</sub> has to reach the s<sub>0</sub> of the T07 table for how the bearing runs.", "El catálogo da C, la carga que un rodamiento soporta durante 10<sup>6</sup> revoluciones. La vida cae con la carga elevada al exponente a, 3 en rodamientos de bolas y 10/3 en los de rodillos (Norton 7.20, T07 pp. 28 y 31), así que el rodamiento necesita C de al menos {step:ct.brgP|F<sub>e</sub>} ({step:ct32|L} / {step:ct.brgKR|K<sub>R</sub>})<sup>1/a</sup> para durar las horas pedidas con la fiabilidad pedida. Su agujero debe ser el diámetro del apoyo, y C<sub>0</sub> debe aguantar la carga estática sin marcar las pistas: {step:ct.brgStatic|N<sub>s</sub>} = C<sub>0</sub> / F<sub>0</sub> tiene que llegar al s<sub>0</sub> de la tabla de T07 según cómo funciona el rodamiento.", "El catàleg dona C, la càrrega que un rodament suporta durant 10<sup>6</sup> revolucions. La vida cau amb la càrrega elevada a l'exponent a, 3 en rodaments de boles i 10/3 en els de corrons (Norton 7.20, T07 pp. 28 i 31), així que el rodament necessita C d'almenys {step:ct.brgP|F<sub>e</sub>} ({step:ct32|L} / {step:ct.brgKR|K<sub>R</sub>})<sup>1/a</sup> per durar les hores demanades amb la fiabilitat demanada. El seu forat ha de ser el diàmetre del suport, i C<sub>0</sub> ha d'aguantar la càrrega estàtica sense marcar les pistes: {step:ct.brgStatic|N<sub>s</sub>} = C<sub>0</sub> / F<sub>0</sub> ha d'arribar a l's<sub>0</sub> de la taula de T07 segons com funciona el rodament."],
  'y.brgC':      ["The catalogue gives C, the load a bearing carries for 10<sup>6</sup> revolutions. The life falls with the load to the power a, 3 for ball bearings and 10/3 for roller bearings (Norton 7.20, T07 pp. 28 and 31), so the bearing needs C at least {step:ct.brgP|F<sub>e</sub>} ({step:ct32|L} / {step:ct.brgKR|K<sub>R</sub>})<sup>1/a</sup> to last the hours asked at the reliability asked. Its bore must be the journal diameter, and C<sub>0</sub> must hold the static load without denting the races: {step:ct.brgStatic|N<sub>s</sub>} = C<sub>0</sub> / F<sub>0</sub> has to reach the s<sub>0</sub> of the T07 table for how the bearing runs.", "El catálogo da C, la carga que un rodamiento soporta durante 10<sup>6</sup> revoluciones. La vida cae con la carga elevada al exponente a, 3 en rodamientos de bolas y 10/3 en los de rodillos (Norton 7.20, T07 pp. 28 y 31), así que el rodamiento necesita C de al menos {step:ct.brgP|F<sub>e</sub>} ({step:ct32|L} / {step:ct.brgKR|K<sub>R</sub>})<sup>1/a</sup> para durar las horas pedidas con la fiabilidad pedida. Su agujero debe ser el diámetro del apoyo, y C<sub>0</sub> debe aguantar la carga estática sin marcar las pistas: {step:ct.brgStatic|N<sub>s</sub>} = C<sub>0</sub> / F<sub>0</sub> tiene que llegar al s<sub>0</sub> de la tabla de T07 según cómo funciona el rodamiento.", "El catàleg dona C, la càrrega que un rodament suporta durant 10<sup>6</sup> revolucions. La vida cau amb la càrrega elevada a l'exponent a, 3 en rodaments de boles i 10/3 en els de corrons (Norton 7.20, T07 pp. 28 i 31), així que el rodament necessita C d'almenys {step:ct.brgP|F<sub>e</sub>} ({step:ct32|L} / {step:ct.brgKR|K<sub>R</sub>})<sup>1/a</sup> per durar les hores demanades amb la fiabilitat demanada. El seu forat ha de ser el diàmetre del suport, i C<sub>0</sub> ha d'aguantar la càrrega estàtica sense marcar les pistes: {step:ct.brgStatic|N<sub>s</sub>} = C<sub>0</sub> / F<sub>0</sub> ha d'arribar a l's<sub>0</sub> de la taula de T07 segons com funciona el rodament."],
  'k.kmChoice':  ['Km at least the value for the face width', 'Km de al menos el valor para la anchura de cara', 'Km d\'almenys el valor per a l\'amplada de cara'],
  'y.kmChoice':  ["Km grows with the face width, because a wide gear is harder to keep evenly loaded across its face. A smaller Km than the table gives for this width would underestimate the bending stress.", "Km crece con la anchura de cara, porque en una rueda ancha es más difícil repartir la carga por igual. Un Km menor que el de la tabla para esta anchura subestimaría la tensión de flexión.", "Km creix amb l'amplada de cara, perquè en una roda ampla és més difícil repartir la càrrega per igual. Un Km menor que el de la taula per a aquesta amplada subestimaria la tensió de flexió."],
  'k.stdModule': ['Standard normal module at least the module of gear B', 'Módulo normal estándar de al menos el módulo de la rueda B', 'Mòdul normal estàndard d\'almenys el mòdul de la roda B'],
  'k.stdPitch':  ['Standard diametral pitch at most the pitch of gear B', 'Paso diametral estándar como máximo el paso de la rueda B', 'Pas diametral estàndard com a màxim el pas de la roda B'],
  'y.stdModule': ["Gears are cut with standard tools, one per standard module. The module chosen must not be smaller than the one gear B has ({step:ct2|m<sub>t</sub>} × cos {in:gear.beta|ψ}), or its teeth would be smaller and weaker than the ones worked out. Automatic takes the next standard size up.", "Los engranajes se tallan con herramientas estándar, una por módulo estándar. El módulo elegido no puede ser menor que el que tiene la rueda B ({step:ct2|m<sub>t</sub>} × cos {in:gear.beta|ψ}), o sus dientes serían más pequeños y débiles que los calculados. Automático toma el siguiente tamaño estándar hacia arriba.", "Els engranatges es tallen amb eines estàndard, una per mòdul estàndard. El mòdul triat no pot ser més petit que el que té la roda B ({step:ct2|m<sub>t</sub>} × cos {in:gear.beta|ψ}), o les seves dents serien més petites i febles que les calculades. Automàtic pren la següent mida estàndard cap amunt."],
  'y.stdPitch':  ["The diametral pitch is the same tooth size in teeth per inch, p<sub>d</sub> = 25.4 / {step:ct11|m<sub>n</sub>}: a larger pitch means smaller teeth. The standard pitch chosen must not be larger than the one gear B has. Automatic takes the next standard size down.", "El paso diametral es el mismo tamaño de diente en dientes por pulgada, p<sub>d</sub> = 25,4 / {step:ct11|m<sub>n</sub>}: un paso mayor significa dientes más pequeños. El paso estándar elegido no puede ser mayor que el de la rueda B. Automático toma el siguiente tamaño estándar hacia abajo.", "El pas diametral és la mateixa mida de dent en dents per polzada, p<sub>d</sub> = 25,4 / {step:ct11|m<sub>n</sub>}: un pas més gran vol dir dents més petites. El pas estàndard triat no pot ser més gran que el de la roda B. Automàtic pren la següent mida estàndard cap avall."],
  'p.gear.mn':   ['Standard normal module mn (mm)', 'Módulo normal estándar mn (mm)', 'Mòdul normal estàndard mn (mm)'],
  'p.gear.pd':   ['Standard diametral pitch pd (1/in)', 'Paso diametral estándar pd (1/pulg)', 'Pas diametral estàndard pd (1/in)'],
  'opt.autoStd': ['Automatic (next standard size)', 'Automático (siguiente tamaño estándar)', 'Automàtic (següent mida estàndard)'],
  chosenWord:    ['chosen', 'elegido', 'triat'],
  'k.face':     ['Gear B face width between 8 and 16 modules', 'Anchura de la rueda B entre 8 y 16 módulos', 'Amplada de la roda B entre 8 i 16 mòduls'],
  'k.minTeeth': ['Pinion has at least the minimum teeth without interference', 'El piñón tiene al menos el mínimo de dientes sin interferencia', 'El pinyó té almenys el mínim de dents sense interferència'],
  'k.motor':    ['Pinion speed within 2 % of the motor speed', 'Velocidad del piñón dentro del 2 % de la velocidad del motor', 'Velocitat del pinyó dins del 2 % de la velocitat del motor'],
  'k.pinionW':  ['Pinion at least as wide as gear B', 'Piñón al menos tan ancho como la rueda B', 'Pinyó almenys tan ample com la roda B'],
  'k.roomAB':   ['Bearing A and the gears do not overlap along the shaft', 'El rodamiento A y los engranajes no se solapan a lo largo del árbol', "El rodament A i els engranatges no se solapen al llarg de l'arbre"],
  'k.roomBC':   ['The gears and bearing C do not overlap along the shaft', 'Los engranajes y el rodamiento C no se solapan a lo largo del árbol', "Els engranatges i el rodament C no se solapen al llarg de l'arbre"],
  'k.roomCD':   ['Bearing C and pulley D do not overlap along the shaft', 'El rodamiento C y la polea D no se solapan a lo largo del árbol', "El rodament C i la politja D no se solapen al llarg de l'arbre"],
  'k.groove':   ['Pulley D grooves deep enough for the belt and clear of the hub', 'Canales de la polea D con profundidad suficiente para la correa y sin tocar el cubo', 'Canals de la politja D prou profunds per a la corretja i sense tocar la boixa'],
  'k.pitch':    ['Pulley D wide enough for its grooves', 'Polea D con anchura suficiente para sus canales', 'Politja D prou ampla per als seus canals'],
  'k.dmin':     ['Smaller pulley at least the minimum diameter of the belt section', 'Polea menor de al menos el diámetro mínimo de la sección de correa', "Politja menor d'almenys el diàmetre mínim de la secció de corretja"],
  'k.speed':    ['Belt speed within the rated range (up to 5000 ft/min)', 'Velocidad de la correa dentro del intervalo tabulado (hasta 5000 pies/min)', "Velocitat de la corretja dins de l'interval tabulat (fins a 5000 ft/min)"],
  'k.centre':   ['Centre distance between D and 3 (D + d)', 'Distancia entre centros entre D y 3 (D + d)', 'Distància entre centres entre D i 3 (D + d)'],
  'k.fillet':   ['Fillet radius fits in every shoulder', 'El radio de acuerdo cabe en todos los resaltes', "El radi d'acord cap a tots els ressalts"],
  'k.fatigue':  ['Shaft fatigue safety factor reached (infinite life)', 'Coeficiente de seguridad a fatiga del árbol alcanzado (vida infinita)', "Coeficient de seguretat a fatiga de l'arbre assolit (vida infinita)"],
  'k.peak':     ['Shaft does not yield at the starting peak', 'El árbol no plastifica en el pico de arranque', "L'arbre no plastifica en el pic d'arrencada"],
  'k.deflect':  ['Shaft deflection within the limit', 'Flecha del árbol dentro del límite', "Fletxa de l'arbre dins del límit"],
  'k.twist':    ['Shaft twist from B to D within the limit', 'Giro de torsión del árbol de B a D dentro del límite', "Gir de torsió de l'arbre de B a D dins del límit"],
  'k.belts':    ['Enough grooves for the belts needed', 'Canales suficientes para las correas necesarias', 'Canals suficients per a les corretges necessàries'],
  ct28: ['Gear life: load cycles', 'Vida de las ruedas: ciclos de carga', 'Vida de les rodes: cicles de càrrega'],
  ct29: ['Gear life: bending life factor K<sub>L</sub>', 'Vida de las ruedas: factor de vida a flexión K<sub>L</sub>', 'Vida de les rodes: factor de vida a flexió K<sub>L</sub>'],
  ct30: ['Gear life: surface life factor C<sub>L</sub>', 'Vida de las ruedas: factor de vida superficial C<sub>L</sub>', 'Vida de les rodes: factor de vida superficial C<sub>L</sub>'],
  // starting data of the statement
  'c.given':          ['Bearings: life and conditions', 'Rodamientos: vida y condiciones', 'Rodaments: vida i condicions'],
  'p.given.motor':    ['Motor speed (rpm)', 'Velocidad del motor (rpm)', 'Velocitat del motor (rpm)'],
  'p.given.nf':       ['Shaft fatigue safety factor (infinite life)', 'Coeficiente de seguridad a fatiga del árbol (vida infinita)', "Coeficient de seguretat a fatiga de l'arbre (vida infinita)"],
  'p.given.relShaft': ['Shaft reliability (%)', 'Fiabilidad del árbol (%)', "Fiabilitat de l'arbre (%)"],
  'p.given.npeak': ['Peak safety factor, minimum (Npic)', 'Coeficiente de seguridad de pico, mínimo (Npic)', 'Coeficient de seguretat de pic, mínim (Npic)'],
  'p.given.bearLife': ['Bearing life (h)', 'Vida de los rodamientos (h)', 'Vida dels rodaments (h)'],
  'p.given.relBear':  ['Bearing reliability (%)', 'Fiabilidad de los rodamientos (%)', 'Fiabilitat dels rodaments (%)'],
  'p.given.s0Duty': ['Bearings: kind of running (for s₀)', 'Rodamientos: tipo de funcionamiento (para s₀)', 'Rodaments: tipus de funcionament (per a s₀)'],
  'p.given.s0Req':  ['Bearings: running requirements, quiet or vibration free (for s₀)', 'Rodamientos: requisitos de funcionamiento, silencioso o sin vibraciones (para s₀)', 'Rodaments: requisits de funcionament, silenciós o sense vibracions (per a s₀)'],
  'opt.s0Smooth':   ['Smooth, no vibration', 'Suave, sin vibración', 'Suau, sense vibració'],
  'opt.s0Normal':   ['Normal', 'Normal', 'Normal'],
  'opt.s0Shock':    ['Pronounced shock loads', 'Cargas de choque pronunciadas', 'Càrregues de xoc pronunciades'],
  'opt.s0ReqNone':  ['Unimportant', 'Sin importancia', 'Sense importància'],
  'opt.s0ReqNormal':['Normal', 'Normal', 'Normal'],
  'opt.s0ReqHigh':  ['High', 'Elevados', 'Elevats'],
  'p.given.temp':     ['Working temperature (°C)', 'Temperatura de trabajo (°C)', 'Temperatura de treball (°C)'],
  ct31: ['Temperature factor K<sub>T</sub>', 'Factor de temperatura K<sub>T</sub>', 'Factor de temperatura K<sub>T</sub>'],
  ct32: ['Bearings: required life in revolutions', 'Rodamientos: vida requerida en revoluciones', 'Rodaments: vida requerida en revolucions'],
  ct33: ['Shaft: bearing reactions, vertical plane (x, y)', 'Árbol: reacciones en los rodamientos, plano vertical (x, y)', 'Arbre: reaccions als rodaments, pla vertical (x, y)'],
  ct34: ['Shaft: bearing reactions, horizontal plane (x, z)', 'Árbol: reacciones en los rodamientos, plano horizontal (x, z)', 'Arbre: reaccions als rodaments, pla horitzontal (x, z)'],
  // the shaft steps after the reactions: each has its own key, as some only appear when the shaft has shoulders
  'ct.shDiag':   ['Shaft: shear force, bending moment and torque diagrams', 'Árbol: diagramas de cortante, momento flector y par', 'Arbre: diagrames de tallant, moment flector i parell'],
  'ct.shSec':    ['Shaft: critical sections', 'Árbol: secciones críticas', 'Arbre: seccions crítiques'],
  'ct.shQ':      ['Shaft: notch sensitivity of the fillets', 'Árbol: sensibilidad a la entalla de los acuerdos', "Arbre: sensibilitat a l'entalla dels acords"],
  'ct.shKt':     ['Shaft: stress concentration at each change of diameter', 'Árbol: concentración de tensiones en cada cambio de diámetro', 'Arbre: concentració de tensions a cada canvi de diàmetre'],
  'ct.shKf':     ['Shaft: fatigue stress concentration factors K<sub>f</sub> and K<sub>fs</sub>', 'Árbol: factores de concentración de tensiones a fatiga K<sub>f</sub> y K<sub>fs</sub>', 'Arbre: factors de concentració de tensions a fatiga K<sub>f</sub> i K<sub>fs</sub>'],
  'ct.shSe':     ['Shaft: endurance limit S<sub>e</sub>', 'Árbol: límite de fatiga S<sub>e</sub>', 'Arbre: límit de fatiga S<sub>e</sub>'],
  'ct.shStress': ['Shaft: stresses at the critical sections', 'Árbol: tensiones en las secciones críticas', 'Arbre: tensions a les seccions crítiques'],
  'ct.shNf':     ['Shaft: fatigue safety factor (Goodman)', 'Árbol: coeficiente de seguridad a fatiga (Goodman)', 'Arbre: coeficient de seguretat a fatiga (Goodman)'],
  'ct.shDmin':   ['Shaft: minimum diameter at each section (Goodman)', 'Árbol: diámetro mínimo en cada sección (Goodman)', 'Arbre: diàmetre mínim a cada secció (Goodman)'],
  'ct.shPeak':   ['Shaft: yield safety factor at the starting peak', 'Árbol: coeficiente de seguridad a fluencia en el pico de arranque', "Arbre: coeficient de seguretat a fluència en el pic d'arrencada"],
  'kcBending':   ['the alternating stress is bending', "la tensión alternante es de flexión", "la tensió alternant és de flexió"],
  'ct.shDefl':   ['Shaft: deflection (beam on bearings A and C)', 'Árbol: flecha (viga sobre los rodamientos A y C)', 'Arbre: fletxa (biga sobre els rodaments A i C)'],
  'ct.shTwist':  ['Shaft: twist from gear B to pulley D', 'Árbol: giro de torsión del engranaje B a la polea D', "Arbre: gir de torsió de l'engranatge B a la politja D"],
  'deflBothPlanes': ['worked in the vertical and the horizontal plane, then added as vectors', 'calculada en el plano vertical y en el horizontal, y sumadas como vectores', 'calculada al pla vertical i a l\'horitzontal, i sumades com a vectors'],
  // under each worked step: what every symbol of its equation is
  'cv.shDiag': ["F<sub>i</sub> are the forces on the shaft (loads and bearing reactions) and x<sub>i</sub> the points where they act; the sums take the forces to the left of x. C<sub>i</sub> are the couples: C<sub>B</sub> comes from F<sub>a</sub> at the pitch radius of gear B. M<sub>y</sub> and M<sub>z</sub> are the bending moments of the horizontal and vertical planes. T is the torque.",
                "F<sub>i</sub> son las fuerzas sobre el árbol (cargas y reacciones) y x<sub>i</sub> los puntos donde actúan; las sumas toman las fuerzas a la izquierda de x. C<sub>i</sub> son los pares: C<sub>B</sub> viene de F<sub>a</sub> en el radio primitivo de la rueda B. M<sub>y</sub> y M<sub>z</sub> son los momentos flectores de los planos horizontal y vertical. T es el par.",
                "F<sub>i</sub> són les forces sobre l'arbre (càrregues i reaccions) i x<sub>i</sub> els punts on actuen; les sumes prenen les forces a l'esquerra de x. C<sub>i</sub> són els parells: C<sub>B</sub> ve de F<sub>a</sub> al radi primitiu de la roda B. M<sub>y</sub> i M<sub>z</sub> són els moments flectors dels plans horitzontal i vertical. T és el parell."],
  'cv.shSec': ["M<sub>y</sub> and M<sub>z</sub> are the bending moments of the two planes at the section. S1, S2, ... are the changes of diameter from left to right, worked in the smaller diameter d (D is the larger one). B and C are gear B and bearing C, where the moment is largest.",
               "M<sub>y</sub> y M<sub>z</sub> son los momentos flectores de los dos planos en la sección. S1, S2, ... son los cambios de diámetro de izquierda a derecha, calculados en el diámetro menor d (D es el mayor). B y C son la rueda B y el rodamiento C, donde el momento es mayor.",
               "M<sub>y</sub> i M<sub>z</sub> són els moments flectors dels dos plans a la secció. S1, S2, ... són els canvis de diàmetre d'esquerra a dreta, calculats al diàmetre menor d (D és el major). B i C són la roda B i el rodament C, on el moment és més gran."],
  'cv.shQ': ["q and q<sub>cortante</sub> are the notch sensitivities in bending and in shear. √a is the Neuber constant of the steel. r is the fillet radius. S<sub>ut</sub> is the ultimate strength of the steel. HB is its Brinell hardness, which picks the curve of the shear chart.",
             "q y q<sub>cortante</sub> son las sensibilidades a la entalla en flexión y en cortante. √a es la constante de Neuber del acero. r es el radio de acuerdo. S<sub>ut</sub> es la resistencia última del acero. HB es su dureza Brinell, que elige la curva del ábaco de cortante.",
             "q i q<sub>cortante</sub> són les sensibilitats a l'entalla a flexió i a tallant. √a és la constant de Neuber de l'acer. r és el radi d'acord. S<sub>ut</sub> és la resistència última de l'acer. HB és la seva duresa Brinell, que tria la corba de l'àbac de tallant."],
  'cv.shKt': ["K<sub>t</sub> and K<sub>ts</sub> are the theoretical stress concentration factors in bending and in torsion. D and d are the larger and smaller diameters of the shoulder. r is the fillet radius. A and b are the constants of the chart curve for that D / d.",
              "K<sub>t</sub> y K<sub>ts</sub> son los factores teóricos de concentración de tensiones en flexión y en torsión. D y d son los diámetros mayor y menor del resalte. r es el radio de acuerdo. A y b son las constantes de la curva del ábaco para ese D / d.",
              "K<sub>t</sub> i K<sub>ts</sub> són els factors teòrics de concentració de tensions a flexió i a torsió. D i d són els diàmetres major i menor del ressalt. r és el radi d'acord. A i b són les constants de la corba de l'àbac per a aquest D / d."],
  'cv.shKf': ["K<sub>f</sub> and K<sub>fs</sub> are the fatigue stress concentration factors in bending and in torsion. q and q<sub>cortante</sub> are the notch sensitivities. K<sub>t</sub> and K<sub>ts</sub> are the theoretical factors.",
              "K<sub>f</sub> y K<sub>fs</sub> son los factores de concentración de tensiones a fatiga en flexión y en torsión. q y q<sub>cortante</sub> son las sensibilidades a la entalla. K<sub>t</sub> y K<sub>ts</sub> son los factores teóricos.",
              "K<sub>f</sub> i K<sub>fs</sub> són els factors de concentració de tensions a fatiga a flexió i a torsió. q i q<sub>cortante</sub> són les sensibilitats a l'entalla. K<sub>t</sub> i K<sub>ts</sub> són els factors teòrics."],
  'cv.shSe': ["S<sub>ut</sub> is the ultimate strength of the steel. S′<sub>e</sub> is the endurance limit of the test specimen. k<sub>a</sub>, k<sub>b</sub>, k<sub>c</sub>, k<sub>d</sub> and k<sub>e</sub> are the surface, size, load, temperature and reliability factors. d is the diameter of the section and T the working temperature.", "S<sub>ut</sub> es la resistencia última del acero. S′<sub>e</sub> es el límite de fatiga de la probeta. k<sub>a</sub>, k<sub>b</sub>, k<sub>c</sub>, k<sub>d</sub> y k<sub>e</sub> son los factores de superficie, tamaño, carga, temperatura y fiabilidad. d es el diámetro de la sección y T la temperatura de trabajo.", "S<sub>ut</sub> és la resistència última de l'acer. S′<sub>e</sub> és el límit de fatiga de la proveta. k<sub>a</sub>, k<sub>b</sub>, k<sub>c</sub>, k<sub>d</sub> i k<sub>e</sub> són els factors de superfície, mida, càrrega, temperatura i fiabilitat. d és el diàmetre de la secció i T la temperatura de treball."],
  'cv.shStress': ["K<sub>f</sub> and K<sub>fs</sub> are the fatigue stress concentration factors in bending and in torsion. M is the bending moment at the section. T is the torque. F<sub>a</sub> is the axial force the section carries (between gear B and the located bearing). d is the diameter of the section.", "K<sub>f</sub> y K<sub>fs</sub> son los factores de concentración de tensiones a fatiga en flexión y en torsión. M es el momento flector en la sección. T es el par. F<sub>a</sub> es la fuerza axial que soporta la sección (entre el engranaje B y el rodamiento fijo). d es el diámetro de la sección.", "K<sub>f</sub> i K<sub>fs</sub> són els factors de concentració de tensions a fatiga en flexió i en torsió. M és el moment flector a la secció. T és el parell. F<sub>a</sub> és la força axial que suporta la secció (entre l'engranatge B i el rodament localitzat). d és el diàmetre de la secció."],
  'cv.shNf': ["σ<sub>a</sub> and τ<sub>a</sub> are the alternating stresses. σ<sub>m</sub> and τ<sub>m</sub> are the mean stresses. S<sub>e</sub> is the endurance limit. S<sub>ut</sub> is the ultimate strength of the steel.", "σ<sub>a</sub> y τ<sub>a</sub> son las tensiones alternantes. σ<sub>m</sub> y τ<sub>m</sub> son las tensiones medias. S<sub>e</sub> es el límite de fatiga. S<sub>ut</sub> es la resistencia última del acero.", "σ<sub>a</sub> i τ<sub>a</sub> són les tensions alternants. σ<sub>m</sub> i τ<sub>m</sub> són les tensions mitjanes. S<sub>e</sub> és el límit de fatiga. S<sub>ut</sub> és la resistència última de l'acer."],
  'cv.shDmin': ["d is the smallest diameter that reaches the fatigue safety factor N<sub>f</sub>. M<sub>a</sub> and T<sub>a</sub> are the alternating bending moment and torque; M<sub>m</sub> and T<sub>m</sub> the mean ones. K<sub>f</sub> and K<sub>fs</sub> are the fatigue stress concentration factors. S<sub>e</sub> is the endurance limit and S<sub>ut</sub> the ultimate strength.",
                "d es el diámetro mínimo que alcanza el coeficiente de seguridad a fatiga N<sub>f</sub>. M<sub>a</sub> y T<sub>a</sub> son el momento flector y el par alternantes; M<sub>m</sub> y T<sub>m</sub> los medios. K<sub>f</sub> y K<sub>fs</sub> son los factores de concentración de tensiones a fatiga. S<sub>e</sub> es el límite de fatiga y S<sub>ut</sub> la resistencia última.",
                "d és el diàmetre mínim que assoleix el coeficient de seguretat a fatiga N<sub>f</sub>. M<sub>a</sub> i T<sub>a</sub> són el moment flector i el parell alternants; M<sub>m</sub> i T<sub>m</sub> els mitjans. K<sub>f</sub> i K<sub>fs</sub> són els factors de concentració de tensions a fatiga. S<sub>e</sub> és el límit de fatiga i S<sub>ut</sub> la resistència última."],
  'cv.shPeak': ["S<sub>y</sub> is the yield strength of the steel. k<sub>pic</sub> is the peak load factor. σ<sub>a</sub>, σ<sub>m, axial</sub> and τ<sub>m</sub> are the stresses at the section.", "S<sub>y</sub> es el límite elástico del acero. k<sub>pic</sub> es el factor de carga de pico. σ<sub>a</sub>, σ<sub>m, axial</sub> y τ<sub>m</sub> son las tensiones en la sección.", "S<sub>y</sub> és el límit elàstic de l'acer. k<sub>pic</sub> és el factor de càrrega de pic. σ<sub>a</sub>, σ<sub>m, axial</sub> i τ<sub>m</sub> són les tensions a la secció."],
  'cv.shDefl': ["M is the bending moment at x. E is the elastic modulus of the steel. I is the moment of inertia of the section at x, which changes at every shoulder. C<sub>1</sub> and C<sub>2</sub> make the deflection zero at both bearings. θ is the slope and δ the deflection.", "M es el momento flector en x. E es el módulo elástico del acero. I es el momento de inercia de la sección en x, que cambia en cada resalte. C<sub>1</sub> y C<sub>2</sub> hacen que la flecha sea cero en los dos rodamientos. θ es el giro y δ la flecha.", "M és el moment flector a x. E és el mòdul d'elasticitat de l'acer. I és el moment d'inèrcia de la secció a x, que canvia a cada ressalt. C<sub>1</sub> i C<sub>2</sub> fan que la fletxa sigui zero als dos rodaments. θ és el gir i δ la fletxa."],
  'cv.shTwist': ["T is the torque. l<sub>i</sub> is the length of each piece of shaft between gear B and pulley D, and J<sub>i</sub> the polar moment of its diameter. G is the shear modulus of the steel.", "T es el par. l<sub>i</sub> es la longitud de cada tramo de árbol entre el engranaje B y la polea D, y J<sub>i</sub> el momento polar de su diámetro. G es el módulo de cizalla del acero.", "T és el parell. l<sub>i</sub> és la longitud de cada tram d'arbre entre l'engranatge B i la politja D, i J<sub>i</sub> el moment polar del seu diàmetre. G és el mòdul d'elasticitat transversal de l'acer."],
  // shaft diagrams, notch sensitivity, minimum diameter
  sdShaft:   ['Shaft', 'Árbol', 'Arbre'],
  sdVy:      ['V_y', 'V_y', 'V_y'],
  sdMz:      ['M_z', 'M_z', 'M_z'],
  sdVz:      ['V_z', 'V_z', 'V_z'],
  sdMy:      ['M_y', 'M_y', 'M_y'],
  sdM:       ['M', 'M', 'M'],
  sdT:       ['T', 'T', 'T'],
  sdCaption: ['Shear force V, bending moment M and torque T along the shaft. Vertical plane (x, y): Vy and Mz. Horizontal plane (x, z): Vz and My. M is the resultant. Dashed lines: changes of diameter S1, S2, ... and largest moments B and C.',
              'Cortante V, momento flector M y par T a lo largo del árbol. Plano vertical (x, y): Vy y Mz. Plano horizontal (x, z): Vz y My. M es el resultante. Líneas discontinuas: cambios de diámetro S1, S2, ... y momentos máximos B y C.',
              "Tallant V, moment flector M i parell T al llarg de l'arbre. Pla vertical (x, y): Vy i Mz. Pla horitzontal (x, z): Vz i My. M és el resultant. Línies discontínues: canvis de diàmetre S1, S2, ... i moments màxims B i C."],
  qHard:     ['quenched and drawn steel, Bhn > 200', 'acero templado y estirado, Bhn > 200', 'acer trempat i estirat, Bhn > 200'],
  qAnnealed: ['annealed steel, Bhn < 200', 'acero recocido, Bhn < 200', 'acer recuit, Bhn < 200'],
  ktFitOf:   ['A and b: chart curve for', 'A y b: curva del ábaco para', "A i b: corba de l'àbac per a"],
  dHas:      ['has {d} mm', 'tiene {d} mm', 'en té {d} mm'],
  noStep:    ['the shaft has no change of diameter', 'el árbol no tiene cambios de diámetro', "l'arbre no té canvis de diàmetre"],
  dShort:    ['has only {d} mm', 'solo tiene {d} mm', 'només en té {d} mm'],
  cv0: ["n is the shaft speed.", "n es la velocidad del árbol.", "n és la velocitat de l'arbre."],
  cv1: ["P is the power transmitted. ω is the angular speed of the shaft.", "P es la potencia transmitida. ω es la velocidad angular del árbol.", "P és la potència transmesa. ω és la velocitat angular de l'arbre."],
  cv2: ["d<sub>B</sub> is the pitch diameter of gear B. z<sub>B</sub> is its number of teeth.", "d<sub>B</sub> es el diámetro primitivo de la rueda B. z<sub>B</sub> es su número de dientes.", "d<sub>B</sub> és el diàmetre primitiu de la roda B. z<sub>B</sub> és el seu nombre de dents."],
  cv3: ["T is the torque on the shaft. d<sub>B</sub> is the pitch diameter of gear B.", "T es el par en el árbol. d<sub>B</sub> es el diámetro primitivo de la rueda B.", "T és el parell a l'arbre. d<sub>B</sub> és el diàmetre primitiu de la roda B."],
  cv4: ["F<sub>t</sub> is the tangential force on gear B. φ<sub>t</sub> is the transverse pressure angle.", "F<sub>t</sub> es la fuerza tangencial en la rueda B. φ<sub>t</sub> es el ángulo de presión transversal.", "F<sub>t</sub> és la força tangencial a la roda B. φ<sub>t</sub> és l'angle de pressió transversal."],
  cv5: ["F<sub>t</sub> is the tangential force on gear B. ψ is the helix angle.", "F<sub>t</sub> es la fuerza tangencial en la rueda B. ψ es el ángulo de hélice.", "F<sub>t</sub> és la força tangencial a la roda B. ψ és l'angle d'hèlix."],
  cv6: ["T is the torque on the shaft. D is the outer diameter of pulley D. k is the ratio of belt tensions F<sub>1</sub> / F<sub>2</sub>.", "T es el par en el árbol. D es el diámetro exterior de la polea D. k es la relación de tensiones de las correas F<sub>1</sub> / F<sub>2</sub>.", "T és el parell a l'arbre. D és el diàmetre exterior de la politja D. k és la relació de tensions de les corretges F<sub>1</sub> / F<sub>2</sub>."],
  cv7: ["m<sub>t</sub> is the transverse module. z<sub>p</sub> is the number of teeth of the pinion.", "m<sub>t</sub> es el módulo transversal. z<sub>p</sub> es el número de dientes del piñón.", "m<sub>t</sub> és el mòdul transversal. z<sub>p</sub> és el nombre de dents del pinyó."],
  cv8: ["z<sub>B</sub> and z<sub>p</sub> are the numbers of teeth of gear B and of the pinion. n is the shaft speed.", "z<sub>B</sub> y z<sub>p</sub> son los números de dientes de la rueda B y del piñón. n es la velocidad del árbol.", "z<sub>B</sub> i z<sub>p</sub> són els nombres de dents de la roda B i del pinyó. n és la velocitat de l'arbre."],
  cv9: ["e<sub>L</sub> and e<sub>R</sub> are the left and right overhangs. w<sub>A</sub> and w<sub>D</sub> are the widths of bearing A and of pulley D. AB, BC and CD are the distances between the parts.", "e<sub>L</sub> y e<sub>R</sub> son los voladizos izquierdo y derecho. w<sub>A</sub> y w<sub>D</sub> son los anchos del rodamiento A y de la polea D. AB, BC y CD son las distancias entre las piezas.", "e<sub>L</sub> i e<sub>R</sub> són els voladissos esquerre i dret. w<sub>A</sub> i w<sub>D</sub> són les amplades del rodament A i de la politja D. AB, BC i CD són les distàncies entre les peces."],
  cv10: ["φ is the transverse pressure angle.", "φ es el ángulo de presión transversal.", "φ és l'angle de pressió transversal."],
  cv11: ["m<sub>t</sub> is the transverse module. ψ is the helix angle.", "m<sub>t</sub> es el módulo transversal. ψ es el ángulo de hélice.", "m<sub>t</sub> és el mòdul transversal. ψ és l'angle d'hèlix."],
  cv12: ["K<sub>a</sub> is read from the table with the kind of driver and of driven machine.", "K<sub>a</sub> se lee en la tabla con el tipo de máquina motriz y de máquina conducida.", "K<sub>a</sub> es llegeix a la taula amb el tipus de màquina motriu i de màquina conduïda."],
  cv13: ["F is the face width of gear B. K<sub>m</sub> is read at the next tabulated width up.", "F es el ancho de cara de la rueda B. K<sub>m</sub> se lee en el siguiente ancho tabulado.", "F és l'amplada de cara de la roda B. K<sub>m</sub> es llegeix a la següent amplada tabulada."],
  cv14: ["ω is the angular speed of the shaft. d<sub>B</sub> is the pitch diameter of gear B. Q<sub>v</sub> is the gear quality index, which picks the curve of K<sub>v</sub>.", "ω es la velocidad angular del árbol. d<sub>B</sub> es el diámetro primitivo de la rueda B. Q<sub>v</sub> es el índice de calidad del engranaje, que elige la curva de K<sub>v</sub>.", "ω és la velocitat angular de l'arbre. d<sub>B</sub> és el diàmetre primitiu de la roda B. Q<sub>v</sub> és l'índex de qualitat de l'engranatge, que tria la corba de K<sub>v</sub>."],
  cv15: ["J is read from the table with the number of teeth of the pinion and of the gear.", "J se lee en la tabla con el número de dientes del piñón y de la rueda.", "J es llegeix a la taula amb el nombre de dents del pinyó i de la roda."],
  cv16: ["C<sub>p</sub> is read from the table with the materials of the pinion and of the gear.", "C<sub>p</sub> se lee en la tabla con los materiales del piñón y de la rueda.", "C<sub>p</sub> es llegeix a la taula amb els materials del pinyó i de la roda."],
  cv17: ["F<sub>t</sub> is the tangential force. F is the face width of gear B. m is the transverse module. J is the bending geometry factor. K<sub>a</sub>, K<sub>m</sub> and K<sub>v</sub> are the application, load distribution and dynamic factors.", "F<sub>t</sub> es la fuerza tangencial. F es el ancho de cara de la rueda B. m es el módulo transversal. J es el factor geométrico de flexión. K<sub>a</sub>, K<sub>m</sub> y K<sub>v</sub> son los factores de aplicación, de distribución de carga y dinámico.", "F<sub>t</sub> és la força tangencial. F és l'amplada de cara de la roda B. m és el mòdul transversal. J és el factor geomètric de flexió. K<sub>a</sub>, K<sub>m</sub> i K<sub>v</sub> són els factors d'aplicació, de distribució de càrrega i dinàmic."],
  cv18: ["P<sub>nom</sub> is the power transmitted. K<sub>s</sub> is the service factor. N<sub>d</sub> is the design factor.", "P<sub>nom</sub> es la potencia transmitida. K<sub>s</sub> es el factor de servicio. N<sub>d</sub> es el factor de diseño.", "P<sub>nom</sub> és la potència transmesa. K<sub>s</sub> és el factor de servei. N<sub>d</sub> és el factor de disseny."],
  cv19: ["P<sub>d</sub> is the design power. d is the diameter of the smaller pulley.", "P<sub>d</sub> es la potencia de diseño. d es el diámetro de la polea menor.", "P<sub>d</sub> és la potència de disseny. d és el diàmetre de la politja petita."],
  cv20: ["d is the diameter of pulley D, in inches. n is the shaft speed.", "d es el diámetro de la polea D, en pulgadas. n es la velocidad del árbol.", "d és el diàmetre de la politja D, en polzades. n és la velocitat de l'arbre."],
  cWanted: ['C asked for:', 'C pedida:', 'C demanada:'],
  cv21: ["C is the centre distance you set, the one wanted. D and d are the diameters of the larger and of the smaller pulley.", "C es la distancia entre centros que has fijado, la deseada. D y d son los diámetros de la polea mayor y de la menor.", "C és la distància entre centres que has fixat, la desitjada. D i d són els diàmetres de la politja gran i de la petita."],
  cv22: ["Belts are only made in standard lengths, so the length found for C is rounded up to the next standard belt. With that belt the pulleys end up a little further apart: C<sub>r</sub> is the real centre distance, used from here on. L<sub>p</sub> is the pitch length of the standard belt. D and d are the diameters of the larger and of the smaller pulley.", "Las correas solo se fabrican en longitudes normalizadas, así que la longitud hallada para C se redondea a la correa normalizada siguiente. Con esa correa las poleas quedan algo más separadas: C<sub>r</sub> es la distancia entre centros real, la que se usa a partir de aquí. L<sub>p</sub> es la longitud primitiva de la correa normalizada. D y d son los diámetros de la polea mayor y de la menor.", "Les corretges només es fabriquen en longituds normalitzades, així que la longitud trobada per a C s'arrodoneix a la corretja normalitzada següent. Amb aquesta corretja les politges queden una mica més separades: C<sub>r</sub> és la distància entre centres real, la que s'usa a partir d'aquí. L<sub>p</sub> és la longitud primitiva de la corretja normalitzada. D i d són els diàmetres de la politja gran i de la petita."],
  cv23: ["P<sub>tab</sub> is read from the table with the belt section, the diameter d of the smaller pulley and the belt speed V.", "P<sub>tab</sub> se lee en la tabla con la sección de la correa, el diámetro d de la polea menor y la velocidad V de la correa.", "P<sub>tab</sub> es llegeix a la taula amb la secció de la corretja, el diàmetre d de la politja petita i la velocitat V de la corretja."],
  cv24: ["D and d are the diameters of the larger and of the smaller pulley. C<sub>r</sub> is the real centre distance, with the standard belt. K<sub>1</sub> is read from the table with this value.", "D y d son los diámetros de la polea mayor y de la menor. C<sub>r</sub> es la distancia entre centros real, con la correa normalizada. K<sub>1</sub> se lee en la tabla con este valor.", "D i d són els diàmetres de la politja gran i de la petita. C<sub>r</sub> és la distància entre centres real, amb la corretja normalitzada. K<sub>1</sub> es llegeix a la taula amb aquest valor."],
  cv25: ["K<sub>2</sub> is read from the table with the belt section and its nominal length.", "K<sub>2</sub> se lee en la tabla con la sección de la correa y su longitud nominal.", "K<sub>2</sub> es llegeix a la taula amb la secció de la corretja i la seva longitud nominal."],
  cv26: ["K<sub>1</sub> is the contact angle factor. K<sub>2</sub> is the length factor. P<sub>tab</sub> is the rated power of one belt. P<sub>d</sub> is the design power.", "K<sub>1</sub> es el factor de ángulo de contacto. K<sub>2</sub> es el factor de longitud. P<sub>tab</sub> es la potencia nominal de una correa. P<sub>d</sub> es la potencia de diseño.", "K<sub>1</sub> és el factor d'angle de contacte. K<sub>2</sub> és el factor de longitud. P<sub>tab</sub> és la potència nominal d'una corretja. P<sub>d</sub> és la potència de disseny."],
  cv27: ["K<sub>c</sub> is the centrifugal constant of the belt section. V is the belt speed. T is the torque. d is the diameter of the smaller pulley. N<sub>b</sub> is the number of belts. θ is the contact angle on the smaller pulley.", "K<sub>c</sub> es la constante centrífuga de la sección de la correa. V es la velocidad de la correa. T es el par. d es el diámetro de la polea menor. N<sub>b</sub> es el número de correas. θ es el ángulo de contacto en la polea menor.", "K<sub>c</sub> és la constant centrífuga de la secció de la corretja. V és la velocitat de la corretja. T és el parell. d és el diàmetre de la politja petita. N<sub>b</sub> és el nombre de corretges. θ és l'angle de contacte a la politja petita."],
  cv28: ["n is the speed of the wheel (pinion or gear). h is the required gear life, in hours.", "n es la velocidad de la rueda (piñón o rueda). h es la vida requerida de las ruedas, en horas.", "n és la velocitat de la roda (pinyó o roda). h és la vida requerida de les rodes, en hores."],
  cv29: ["N is the number of load cycles.", "N es el número de ciclos de carga.", "N és el nombre de cicles de càrrega."],
  cv30: ["N is the number of load cycles.", "N es el número de ciclos de carga.", "N és el nombre de cicles de càrrega."],
  cv31: ["T is the working temperature. T<sub>F</sub> is the same temperature in °F.", "T es la temperatura de trabajo. T<sub>F</sub> es la misma temperatura en °F.", "T és la temperatura de treball. T<sub>F</sub> és la mateixa temperatura en °F."],
  cv32: ["n is the shaft speed. h is the required bearing life, in hours.", "n es la velocidad del árbol. h es la vida requerida de los rodamientos, en horas.", "n és la velocitat de l'arbre. h és la vida requerida dels rodaments, en hores."],
  cv33: ["F<sub>r</sub> and F<sub>a</sub> are the radial and axial forces on gear B. d<sub>B</sub> is the pitch diameter of gear B. AB and BC are the distances between A, B and C.", "F<sub>r</sub> y F<sub>a</sub> son las fuerzas radial y axial en la rueda B. d<sub>B</sub> es el diámetro primitivo de la rueda B. AB y BC son las distancias entre A, B y C.", "F<sub>r</sub> i F<sub>a</sub> són les forces radial i axial a la roda B. d<sub>B</sub> és el diàmetre primitiu de la roda B. AB i BC són les distàncies entre A, B i C."],
  cv34: ["F<sub>t</sub> is the tangential force on gear B. F<sub>1</sub> and F<sub>2</sub> are the belt forces on pulley D. AB, BC and AD are the distances between the parts.", "F<sub>t</sub> es la fuerza tangencial en la rueda B. F<sub>1</sub> y F<sub>2</sub> son las fuerzas de las correas en la polea D. AB, BC y AD son las distancias entre las piezas.", "F<sub>t</sub> és la força tangencial a la roda B. F<sub>1</sub> i F<sub>2</sub> són les forces de les corretges a la politja D. AB, BC i AD són les distàncies entre les peces."],
  pinionWord: ['pinion', 'piñón', 'pinyó'],
  gearWord:   ['gear', 'rueda', 'roda'],
};
const raw = key => (T[key] ? T[key][LANGS.indexOf(lang)] : key);
// The names of the bearing cards say whether each bearing is the located or the floating one ({role}); which
// one is located is an input, read when the text is asked for (the UI hands over how to read it).
let locatedBearing = () => 'A';
const setLocatedBearing = fn => { locatedBearing = fn; };
const t = key => {
  const s = raw(key), m = /^c\.bearing([AC])$/.exec(key);
  return m ? s.replace('{role}', raw(locatedBearing() === m[1] ? 'roleLocated' : 'roleFloating')) : s;
};

// ==================================================================
// schema.js
// ==================================================================
/* What the app is made of before any value is set: the colours of each theme, the cards with their
 * sliders (ranges and defaults), and the icons.
 */

// ------------------------------------------------------------------
// Colours: one calm palette per theme. Everything drawn in 2D and 3D reads from COLORS (state.js).
// ------------------------------------------------------------------
const PALETTES = {
  light: {
    ink: '#2b3138', dim: '#3d444d', muted: '#6b7480', paper: '#ffffff', line: '#d9dde2', sceneBg: '#f1f2f4',
    select: '#2f6fc4', edge: '#22272d', force: '#b5463c', valid: '#6a9f7c', invalid: '#e6cfcb',
    steel: '#dfe3e7', steel2: '#d2d7dc', steel3: '#c5cbd1', ring: '#cfdae4', ball: '#f1f3f5', chrome: '#e3e6e9',
    belt: '#4d5257', belt3d: '#3f4347', beltMark: '#a9afb6', hole: '#2a2d31',
    comp: { given: '#7a8794', drive: '#5b7fa6', shaft: '#8b949e', bearingA: '#5c85ad', pinion: '#b0705f', gear: '#b8904f',
            bearingC: '#5f9a90', pulley: '#8676a8', layout: '#6a727b', design: '#6f9a7c', vbelt: '#a56f8a' },
    fill: { gear: '#eadfc8', pinion: '#ead3cb', pulley: '#e2dcee', pulleyHub: '#d6cfe6',
            driven: '#efdfe7', drivenHub: '#e3cdd8', pitch: '#8a6a2c' },
  },
  dark: {
    ink: '#d7dce2', dim: '#b4bcc5', muted: '#98a2ad', paper: '#1e2125', line: '#3a4048', sceneBg: '#1a1c20',
    select: '#7fb4f5', edge: '#08090b', force: '#d9796f', valid: '#6fae86', invalid: '#5a3b38',
    steel: '#4a5057', steel2: '#555c64', steel3: '#616973', ring: '#42566a', ball: '#6c747d', chrome: '#9aa2ab',
    belt: '#9aa1a8', belt3d: '#6d747c', beltMark: '#c2c8ce', hole: '#111315',
    comp: { given: '#9aa6b2', drive: '#7d9dc0', shaft: '#9aa3ad', bearingA: '#7ba0c4', pinion: '#c58d7d', gear: '#cdaa6e',
            bearingC: '#7fb3a9', pulley: '#a295c2', layout: '#8a929b', design: '#8cb497', vbelt: '#bf8ea6' },
    fill: { gear: '#4a4233', pinion: '#4a3832', pulley: '#3d3850', pulleyHub: '#4a4460',
            driven: '#473843', drivenHub: '#55434f', pitch: '#cdaa6e' },
  },
};

// solve: what an unknown variable (the ? button) is set to when the design rules leave a range of values
// (solve.js): 'min', the default, is the smallest value that meets them (the least material: a diameter,
// a width, a number of teeth); 'max' is the largest, for what the design should carry or reach (power,
// peak factor, safety factors, reliability, the fillet radius).
// SKF's list of deep groove ball bearings, with C and C0 of each (sortable by bore); next to C on the bearing cards
const SKF_BEARINGS = 'https://www.skf.com/es/products/rolling-bearings/ball-bearings/deep-groove-ball-bearings#cid-blted3ec0a0057aad3f';

const SCHEMA = [
  { id: 'drive', noToggle: true, params: [
    // the range is chosen so that the statement's 4 kW sits a quarter of the way along the slider
    { key: 'kW', min: 0.5, max: 14.5, step: 0.1, def: 4, solve: 'max' },
    { key: 'n',  min: 50,  max: 3000, step: 10,  def: 1500 },   // the statement gives 800 rpm
    { key: 'peak', min: 1, max: 5,    step: 0.1, def: 2.5, solve: 'max' },
  ]},
  { id: 'shaft', params: [
    // one diameter per zone, left to right as in the statement's drawing: the journals of bearings A and C
    // (the same size), the seat of gear B, the shoulder between B and C, and the zone of pulley D
    { key: 'd',  min: 10, max: 80,  step: 1, def: 30 },
    { key: 'dB', min: 10, max: 100, step: 1, def: 35 },
    { key: 'ds', min: 12, max: 120, step: 1, def: 42 },
    { key: 'dD', min: 8,  max: 80,  step: 1, def: 25 },
    { key: 'overL',  min: 0, max: 80, step: 1, def: 12 },
    { key: 'overR', min: 0, max: 80, step: 1, def: 18 },
    // not given by the statement: the shaft steel (the one of the T04 examples) and the fillet radius at
    // every change of diameter (1.5 mm, as in T04 example 4.2), which sets the stress concentration there
    { key: 'Sut', min: 300, max: 1500, step: 5,    def: 615 },
    { key: 'Sy',  min: 200, max: 1300, step: 5,    def: 380 },
    { key: 'r',   min: 0.2, max: 5,    step: 0.1,  def: 1.5, solve: 'max' },
    // which bearing locates the shaft axially and takes the gear's axial force (T04 p. 18); the other one floats
    { key: 'fixed', min: 0, max: 1, step: 1, def: 0, options: ['fixedA', 'fixedC'] },
    // elastic moduli of the steel (GPa), for the deflection and the twist (T04 3.3)
    { key: 'E',   min: 150, max: 230,  step: 1,    def: 207 },
    { key: 'G',   min: 60,  max: 90,   step: 0.1,  def: 79.3 },
    // the limits of the deformation: the T04 example 4.5 ones, 0.002 in of deflection, 0.5° of twist
    // between the pulley and the gear
    { key: 'yMax',   min: 0.01, max: 1, step: 0.001, def: 0.051 },
    { key: 'phiMax', min: 0.05, max: 2, step: 0.01,  def: 0.5 },
  ]},
  { id: 'bearingA', params: [
    { key: 'D', min: 20, max: 200, step: 1, def: 72 },
    { key: 'w',          min: 5,  max: 60,  step: 1, def: 19 },
    // load ratings of the bearing the user picks from a catalogue (kN): the defaults are a 6306 (30 x 72 x 19)
    { key: 'C',  min: 1, max: 300, step: 0.1, def: 29.6, link: SKF_BEARINGS },   // link: where to look the bearing up
    { key: 'C0', min: 1, max: 300, step: 0.1, def: 16 },
    // one or two rows of balls: the column group of Fig. 7-24 the X and Y factors are read from
    { key: 'rows', min: 0, max: 1, step: 1, def: 0, options: ['singleRow', 'doubleRow'] },
    // the row of Fig. 7-24: deep groove, angular contact at 20 to 40°, self-aligning ball, tapered roller
    { key: 'type', min: 0, max: 7, step: 1, def: 0, options: ['deepGroove', 'angular20', 'angular25', 'angular30', 'angular35', 'angular40', 'selfAligning', 'taperedRoller'] },
    // contact angle α (°): only self-aligning and tapered roller bearings use it (Y and e are given with cot α, tan α)
    { key: 'alpha', min: 5, max: 40, step: 0.5, def: 12, showIf: c => c.type >= 6 },
    // the lubricant (T05 p. 12 and 13): grease, oil, solid lubricant or paste
    { key: 'lube', min: 0, max: 3, step: 1, def: 0, options: ['grease', 'oil', 'solidLube', 'paste'] },
  ]},
  { id: 'pinion', params: [
    { key: 'z', min: 6,  max: 40,  step: 1, def: 18 },
    { key: 'w', min: 10, max: 160, step: 1, def: 66 },
    // material of the pinion, for Cp (Table 8-18); the index into EQ.CP_MATERIALS
    { key: 'mat', min: 0, max: 5, step: 1, def: 0, options: ['steel', 'malleableIron', 'nodularIron', 'castIron', 'aluminumBronze', 'tinBronze'] },
  ]},
  { id: 'gear', params: [
    { key: 'd', min: 40, max: 400, step: 1, def: 150 },
    { key: 'w', min: 10, max: 150, step: 1, def: 60 },
    { key: 'z', min: 10, max: 200, step: 1, def: 30 },
    { key: 'beta', min: 0,    max: 40, step: 1,   def: 10 },
    { key: 'phi',  min: 14.5, max: 25, step: 0.5, def: 20 },
    // standard normal module and diametral pitch (T08 p. 23): 0 = Automatic, the app picks the next standard
    // size for the module the gear has; 1.. = that entry of EQ.STANDARD_MODULES / EQ.STANDARD_PITCHES
    { key: 'mn', min: 0, max: 18, step: 1, def: 0, options: ['autoStd', '0.3', '0.4', '0.5', '0.8', '1', '1.25', '1.5', '2', '3', '4', '5', '6', '8', '10', '12', '16', '20', '25'] },
    // J table (Norton 8-8, 8-12, 9-1 … 9-6): 0 = Automatic, the one closest to φ and ψ
    { key: 'jTab', min: 0, max: 8, step: 1, def: 0, options: ['autoJ', 'j_spur20tip', 'j_spur25tip', 'j_helical20psi10tip', 'j_helical20psi20tip', 'j_helical20psi30tip', 'j_helical25psi10tip', 'j_helical25psi20tip', 'j_helical25psi30tip'] },
    { key: 'pd', min: 0, max: 25, step: 1, def: 0, options: ['autoStd', '1', '1.25', '1.5', '1.75', '2', '2.5', '3', '4', '5', '6', '8', '10', '12', '14', '16', '18', '20', '24', '32', '48', '64', '72', '80', '96', '120'] },
    { key: 'mat', min: 0, max: 5, step: 1, def: 0, options: ['steel', 'malleableIron', 'nodularIron', 'castIron', 'aluminumBronze', 'tinBronze'] },
  ]},
  { id: 'bearingC', params: [
    { key: 'D', min: 20, max: 200, step: 1, def: 72 },
    { key: 'w',          min: 5,  max: 60,  step: 1, def: 19 },
    // load ratings of the bearing the user picks from a catalogue (kN): the defaults are a 6306 (30 x 72 x 19)
    { key: 'C',  min: 1, max: 300, step: 0.1, def: 29.6, link: SKF_BEARINGS },   // link: where to look the bearing up
    { key: 'C0', min: 1, max: 300, step: 0.1, def: 16 },
    // one or two rows of balls: the column group of Fig. 7-24 the X and Y factors are read from
    { key: 'rows', min: 0, max: 1, step: 1, def: 0, options: ['singleRow', 'doubleRow'] },
    // the row of Fig. 7-24: deep groove, angular contact at 20 to 40°, self-aligning ball, tapered roller
    { key: 'type', min: 0, max: 7, step: 1, def: 0, options: ['deepGroove', 'angular20', 'angular25', 'angular30', 'angular35', 'angular40', 'selfAligning', 'taperedRoller'] },
    // contact angle α (°): only self-aligning and tapered roller bearings use it (Y and e are given with cot α, tan α)
    { key: 'alpha', min: 5, max: 40, step: 0.5, def: 12, showIf: c => c.type >= 6 },
    // the lubricant (T05 p. 12 and 13): grease, oil, solid lubricant or paste
    { key: 'lube', min: 0, max: 3, step: 1, def: 0, options: ['grease', 'oil', 'solidLube', 'paste'] },
  ]},
  // Statement values that are not a size of a component. The card of this group shows the ones both
  // bearings share (life, reliability, temperature); the others are shown elsewhere: see HOME.
  { id: 'given', noToggle: true, params: [
    { key: 'motor',    min: 500,  max: 3600,   step: 10,   def: 2900 },
    { key: 'nf',       min: 1,    max: 5,      step: 0.1,  def: 2, solve: 'max' },
    { key: 'relShaft', min: 90,   max: 99.99,  step: 0.01, def: 99, solve: 'max' },
    { key: 'npeak',    min: 1,    max: 5,      step: 0.1,  def: 1.5, solve: 'max' },
    { key: 'bearLife', min: 1000, max: 100000, step: 500,  def: 20000 },
    { key: 'relBear',  min: 90,   max: 99,     step: 1,    def: 90 },
    // the static safety factor s0 the bearings need (T07 p. 35): how they run, and how quietly they must run
    { key: 's0Duty',   min: 0, max: 2, step: 1, def: 1, options: ['s0Smooth', 's0Normal', 's0Shock'] },
    { key: 's0Req',    min: 0, max: 2, step: 1, def: 1, options: ['s0ReqNone', 's0ReqNormal', 's0ReqHigh'] },
    { key: 'temp',     min: -20,  max: 200,    step: 1,    def: 20 },
  ]},
  { id: 'pulley', params: [
    { key: 'D', min: 50, max: 500, step: 1, def: 220 },
    { key: 'w', min: 15, max: 200, step: 1, def: 70 },
    { key: 'n', min: 1,  max: 8,   step: 1, def: 3 },
    { key: 'depth',   min: 3,  max: 40,  step: 1, def: 14 },
  ]},
  { id: 'layout', noToggle: true, params: [
    { key: 'ab', min: 20, max: 300, step: 1, def: 100 },
    { key: 'bc', min: 20, max: 300, step: 1, def: 100 },
    { key: 'cd', min: 20, max: 300, step: 1, def: 60 },
  ]},
  { id: 'design', noToggle: true, params: [
    { key: 'Qv', min: 5, max: 11, step: 1, def: 6 },
    // application factor Ka (Table 8-17): the driving machine (row) and the driven machine (column)
    // load distribution factor Km (T08 p. 45): 0 = Automatic, the row for the face width
    { key: 'Km', min: 0, max: 4, step: 1, def: 0, options: ['autoKm', '1.6', '1.7', '1.8', '2.0'] },
    { key: 'kaDriver', min: 0, max: 2, step: 1, def: 0, options: ['kaDrvUniform', 'kaDrvLight', 'kaDrvMedium'] },
    { key: 'kaDriven', min: 0, max: 2, step: 1, def: 1, options: ['kaDnUniform', 'kaDnModerate', 'kaDnHeavy'] },
    { key: 'life', min: 1000, max: 100000, step: 500, def: 20000 },
  ]},
  { id: 'vbelt', params: [
    // belt section: 0 lets the app pick the smallest section whose power range covers the design power
    // (T12 p. 5); 1 to 5 are sections A to E. Shown as a drop-down list.
    { key: 'section', min: 0, max: 5, step: 1, def: 0, options: ['auto', 'A', 'B', 'C', 'D', 'E'] },
    // small-sheave diameter row of the rated-power table (T12-10): 0 = from the pulleys' own diameter;
    // 1.. = the rows of the current section. The list is rebuilt when the section changes (ui.js).
    { key: 'dTab', min: 0, max: 8, step: 1, def: 0, options: ['dauto'], dynamic: true },
    // standard belt length (T12 lengths of the section): 0 = Automatic, the next one up from the wanted length
    { key: 'len', min: 0, max: 40, step: 1, def: 0, options: ['lenAuto'], dynamic: true },
    { key: 'D2', min: 50,  max: 600,  step: 1,    def: 300 },
    { key: 'C',  min: 150, max: 2000, step: 10,   def: 500 },
    // power source of the Ks table (T12-13): the column Ks is read in
    { key: 'source', min: 0, max: 1, step: 1, def: 0, options: ['normalTorque', 'highTorque'] },
    { key: 'Ks', min: 1,   max: 1.8,  step: 0.05, def: 1.2 },
    // design factor Nd of Pd = Pnom Ks Nd (T12-13): 1 unless the design asks for extra margin
    { key: 'Nd', min: 1,   max: 2,    step: 0.05, def: 1, solve: 'max' },
    { key: 'ratio', min: 1.5, max: 10, step: 0.1, def: 5 },
  ]},
];

// ------------------------------------------------------------------
// Presets: complete designs offered in the list next to Import. The first is the project's own design; the
// others are written as what they change in it. Every variable is fixed but the ones in PRESET_FREE.
// ------------------------------------------------------------------
const PRESET_BASE = {
  drive:    { kW: 4, n: 800, peak: 2.5 },
  shaft:    { d: 50, dB: 40, ds: 45, dD: 35, overL: 12, overR: 18, Sut: 615, Sy: 380, r: 1.5, fixed: 0, E: 207, G: 79.3, yMax: 0.051, phiMax: 0.5 },
  bearingA: { D: 65, w: 7, C: 5.4, C0: 4.15, rows: 0, type: 0, alpha: 12, lube: 0 },
  pinion:   { z: 24, w: 40, mat: 0 },
  gear:     { d: 220, w: 40, z: 87, beta: 10, phi: 20, mn: 0, jTab: 0, pd: 12, mat: 0 },
  bearingC: { D: 80, w: 16, C: 22.9, C0: 16, rows: 0, type: 0, alpha: 12, lube: 0 },
  given:    { motor: 2900, nf: 2, relShaft: 99, npeak: 1.5, bearLife: 20000, relBear: 90, s0Duty: 1, s0Req: 1, temp: 20 },
  pulley:   { D: 178, w: 70, n: 4, depth: 14 },
  layout:   { ab: 100, bc: 100, cd: 60 },
  design:   { Qv: 6, Km: 0, kaDriver: 0, kaDriven: 1, life: 20000 },
  vbelt:    { section: 2, dTab: 8, len: 0, D2: 178, C: 500, source: 1, Ks: 1.4, Nd: 1.1, ratio: 5 },
};
const PRESET_FREE = {
  drive:    ['peak'],
  shaft:    ['overL', 'overR', 'Sut', 'Sy', 'r', 'fixed', 'E', 'G', 'yMax', 'phiMax'],
  bearingA: ['alpha'],
  pinion:   ['mat'],
  gear:     ['mn', 'jTab', 'mat'],
  bearingC: ['alpha'],
  design:   ['Qv', 'Km', 'kaDriver', 'kaDriven', 'life'],
  vbelt:    ['len'],
};
const PRESETS = [
  { id: 'project', changes: {} },
  // two grooves (C section belts carry more each), an 18-tooth pinion and extra thick gears
  { id: 'twoGrooves', changes: {
    pinion: { z: 18, w: 66 }, gear: { d: 264, z: 65, w: 64, pd: 0 },
    pulley: { n: 2, D: 250, w: 46 }, vbelt: { section: 3, D2: 250, dTab: 0, C: 600 },
  } },
  // short and light: narrow gears of small teeth, parts close together
  { id: 'compact', changes: {
    pinion: { z: 24, w: 32 }, gear: { d: 177, z: 87, w: 30, pd: 0 },
    layout: { ab: 45, bc: 45, cd: 50 },
  } },
  // more than twice the power: large teeth, C section belts, a thicker shaft and larger bearings
  { id: 'heavy', changes: {
    drive: { kW: 9 },
    shaft: { d: 60, dB: 65, ds: 72, dD: 50 },
    bearingA: { D: 110, w: 22, C: 55.3, C0: 36 }, bearingC: { D: 130, w: 31, C: 85.2, C0: 52 },
    pinion: { z: 20, w: 74 }, gear: { d: 292, z: 72, w: 64, pd: 0 },
    pulley: { D: 250, n: 4, w: 92 }, vbelt: { section: 3, D2: 250, dTab: 0, C: 600 }, layout: { cd: 75 },
  } },
];
// a preset in the form of the variables of an exported file: { component: { key: { value, state } } }
const presetVariables = preset => {
  const out = {};
  Object.keys(PRESET_BASE).forEach(c => {
    const values = { ...PRESET_BASE[c], ...preset.changes[c] };
    out[c] = {};
    Object.keys(values).forEach(k => { out[c][k] = { value: values[k], state: (PRESET_FREE[c] || []).includes(k) ? 'free' : 'fixed' }; });
  });
  return out;
};

// Some values are stored in one group but belong, for the user, with the part they affect.
// HOME says in which card the input of such a value is shown.
const HOME = {
  'given.motor': 'pinion',        // the motor drives the pinion
  'drive.peak': 'shaft',          // peak torque at start, shaft safety factors and reliability
  'given.nf': 'shaft',
  'given.relShaft': 'shaft',
  'given.npeak': 'shaft',
  'vbelt.ratio': 'pulley',
  'vbelt.section': 'pulley',     // belt section and rated-power table row, chosen with the pulley
  'vbelt.dTab': 'pulley',
  'vbelt.len': 'pulley',        // belt tensions act on pulley D
  'layout.ab': 'shaft',           // where the parts sit along the shaft
  'layout.bc': 'shaft',
  'layout.cd': 'shaft',
};

// small line icons, drawn in the current text colour
const svgIcon = (cls, body) =>
  `<svg class="icon ${cls}" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" `
  + `stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const ICON = {
  eye:    svgIcon('eye-on', '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  eyeOff: svgIcon('eye-off', '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/>'),
  sun:    svgIcon('', '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  reset:  svgIcon('', '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>'),
  pin:    svgIcon('', '<path d="M9 3h6l-1 6 3 4H7l3-4z"/><path d="M12 13v8"/>'),
  unknown: svgIcon('', '<path d="M8.5 9a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.2-1.5 2.3v.5"/><path d="M12 19v.5"/>'),
  play:     svgIcon('', '<path d="M7 4l13 8-13 8z" fill="currentColor"/>'),
  pause:    svgIcon('', '<path d="M8 5v14M16 5v14"/>'),
  expand:   svgIcon('', '<path d="M7 4l5 5 5-5"/><path d="M7 13l5 5 5-5"/>'),
  collapse: svgIcon('', '<path d="M7 11l5-5 5 5"/><path d="M7 20l5-5 5 5"/>'),
  info:   svgIcon('', '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'),
  copy:   svgIcon('', '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>'),
  check:  svgIcon('', '<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  moon:   svgIcon('', '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>'),
};

// ==================================================================
// state.js
// ==================================================================
/* The state of the app: the value of every variable, what is shown, what is fixed, the theme, the
 * selection, and what is kept in localStorage. Other files read these and ask for a redraw with refresh().
 */


// ------------------------------------------------------------------
// Persistence: language, every input value, show/hide and view options are kept in localStorage
// ------------------------------------------------------------------
const STORE_KEY = 'shaft-state-v3';   // bumped when the defaults changed, so old saved values do not hide them
function readState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* storage unavailable */ }
  return null;
}
function saveState() {
  // the theme is stored only once the user has picked one; until then the system setting decides
  const json = JSON.stringify({ lang, theme: themeChosen ? theme : undefined, P, visible, opts, locked, unknown, speed: animSpeed });
  try { localStorage.setItem(STORE_KEY, json); } catch (e) { /* storage unavailable */ }
}
const saved = readState() || {};
try { document.cookie = STORE_KEY + '=; max-age=0; path=/'; } catch (e) { /* remove the cookie older versions set */ }
setLang(saved.lang);

// ------------------------------------------------------------------
// Theme. COLORS always holds the colours of the theme in use: it is one object, refilled when the theme
// changes, so every file that reads it sees the new colours.
// ------------------------------------------------------------------
// light or dark: the saved choice, else whatever the system prefers
const systemDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
let themeChosen = saved.theme === 'dark' || saved.theme === 'light';
let theme = themeChosen ? saved.theme : (systemDark && systemDark.matches ? 'dark' : 'light');
const COLORS = Object.assign({}, PALETTES[theme]);
document.documentElement.dataset.theme = theme;
function setThemeName(next) {
  theme = next;
  Object.assign(COLORS, PALETTES[theme]);
  document.documentElement.dataset.theme = theme;
}
function markThemeChosen() { themeChosen = true; }

const P = {};        // P[componentId][paramKey] = value
const visible = {};  // visible[componentId] = bool
const opts = { spin: true, forces: true, labels: true, edges: true, unions: false, showVars: true, showLoads: true };
const colorOf = {};
// animation speed, 0.1 to 1 in steps of 0.1 (1 is the full pace); half pace unless one was saved
const ANIM_SPEED_DEFAULT = 0.5;
let animSpeed = Number(saved.speed);
if (!(animSpeed >= 0.1 && animSpeed <= 1)) animSpeed = ANIM_SPEED_DEFAULT;
animSpeed = Math.round(animSpeed * 10) / 10;
function setAnimSpeed(v) { animSpeed = v; }

SCHEMA.forEach(c => {
  P[c.id] = {};
  visible[c.id] = true;
  colorOf[c.id] = COLORS.comp[c.id];
  c.params.forEach(p => { P[c.id][p.key] = p.def; });
});

// locked[componentId][paramKey] = true when the user has fixed that variable
const locked = {};
SCHEMA.forEach(c => {
  locked[c.id] = {};
  c.params.forEach(p => { locked[c.id][p.key] = !!(saved.locked && saved.locked[c.id] && saved.locked[c.id][p.key]); });
});

// unknown[componentId][paramKey] = true when the user has marked that variable as not known: its slider
// no longer gives it, the app finds it from the equations and the design rules (solve.js). A variable is
// fixed, unknown or neither. A drop-down list (a choice, not a number to find) is never unknown.
const unknown = {};
SCHEMA.forEach(c => {
  unknown[c.id] = {};
  c.params.forEach(p => {
    unknown[c.id][p.key] = !p.options && !locked[c.id][p.key] && !!(saved.unknown && saved.unknown[c.id] && saved.unknown[c.id][p.key]);
  });
});

// restore saved values, ignoring anything unknown or out of range
SCHEMA.forEach(c => {
  const sp = saved.P && saved.P[c.id];
  c.params.forEach(p => {
    const v = sp ? Number(sp[p.key]) : NaN;
    // a list choice must be one of its items; a number typed in the box may lie outside the slider's range
    if (isFinite(v)) P[c.id][p.key] = p.options ? Math.min(p.max, Math.max(p.min, v)) : v;
  });
  if (saved.visible && typeof saved.visible[c.id] === 'boolean' && !c.noToggle) visible[c.id] = saved.visible[c.id];
});
Object.keys(opts).forEach(k => {
  if (saved.opts && typeof saved.opts[k] === 'boolean') opts[k] = saved.opts[k];
});

// ------------------------------------------------------------------
// The page: a short way to find an element, and the inputs and cards of the sidebar (filled by buildUI)
// ------------------------------------------------------------------
const $ = sel => document.querySelector(sel);
const inputs = [];   // { comp, param, range, number }
const cards = {};    // cards[componentId] = sidebar card element
const anyLocked = () => inputs.some(i => locked[i.comp][i.key]);
const anyUnknown = () => inputs.some(i => unknown[i.comp][i.key]);

// The selected component (its id in SCHEMA) or null. It is highlighted in both views and in its card.
let selected = null;
function setSelected(id) { selected = id; }

// ------------------------------------------------------------------
// Redraw. Any file calls refresh() after changing a value; main.js says what a redraw does (onRefresh).
// ------------------------------------------------------------------
let redraw = () => {};
function onRefresh(fn) { redraw = fn; }
function refresh() { redraw(); }

// ==================================================================
// model.js
// ==================================================================
/* The machine as numbers: the geometry and loads both views draw (derive), the V-belt selection and
 * the strength of the shaft. No drawing and no page here.
 */


let POWER_W = 4000;      // W,   set from the "Power and speed" card in derive()
let SPEED_RPM = 800;     // rpm, set from the "Power and speed" card in derive()

// ------------------------------------------------------------------
// Derived geometry shared by the 2D and 3D views
// ------------------------------------------------------------------
function derive() {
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
function pulleyProfile(pl) {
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
function vbeltDesign() {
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

const nf = (x, n) => String(Math.round(x * Math.pow(10, n == null ? 1 : n)) / Math.pow(10, n == null ? 1 : n));
const minPinionTeeth = () => EQ.MIN_TEETH_VS_RACK[P.gear.phi] || Math.ceil(EQ.minTeethNoInterference(EQ.rad(P.gear.phi)));
// gear B's normal module m_n and the standard m_n and p_d: chosen in the gear card, or (Automatic) the next
// standard size, so the teeth are at least as large as the gear needs. Returns { mn, mStd, mAuto, pdStd, pdAuto }.
function gearStandards(g) {
  const mn = EQ.normalModule(g.gear.m, g.gear.beta);
  const mAuto = EQ.nextStandardModule(mn), pdA = EQ.standardDiametralPitch(mn);
  const mStd = P.gear.mn >= 1 ? EQ.STANDARD_MODULES[P.gear.mn - 1] : mAuto;
  const pdStd = P.gear.pd >= 1 ? EQ.STANDARD_PITCHES[P.gear.pd - 1] : pdA.std;
  return { mn, pd: pdA.pd, mAuto, mStd, mChosen: P.gear.mn >= 1, pdAuto: pdA.std, pdStd, pdChosen: P.gear.pd >= 1 };
}
const widestGear = () => Math.max(P.gear.w, P.pinion.w);
const seatRadius = () => P.shaft.dB / 2;
// Shaft as a beam on bearings A and C (T01, T04): reactions, the shear force, bending moment, torque and
// axial force all along it, and the critical sections: every change of diameter (a shoulder, where the
// fillet concentrates the stress: Kt from T02, q from T03) and the two places of largest bending moment
// (gear B and bearing C, where the diameter does not change). At each one: stresses, the Goodman fatigue
// factor, the diameter Goodman asks for, and the yield factor at the starting peak.
// x is measured from bearing A, as in derive(). Forces in N, lengths in mm, moments in N mm, stresses in MPa.
// Rolling bearings (Norton 7.10): the loads on each one, the life wanted, the equivalent load and the ratings
// the bearing needs (the minimums), and whether the ratings typed in for the bearing picked reach them.
function bearingDesign(g) {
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
function shaftAnalysis(g) {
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

// ==================================================================
// arrows.js
// ==================================================================
/* How a force arrow is sized, shared by the 2D and the 3D view. */

// How a force arrow shows its size: mostly by its thickness, a little by its length.
// The thickness follows the square root of the force: 1.2 times the base size for the tangential force
// of the statement's 4 kW (637 N), held between 0.5 and 3 times. The base sizes are ARROW_2D (line width
// in pixels) and ARROW_3D (shaft radius as a share of the largest radius of the model).
const FORCE_REF = 637;
const ARROW_2D = 3.6;
const ARROW_3D = 0.035;
function forceLook(F) {
  const k = Math.max(1e-6, F) / FORCE_REF;
  return { thick: Math.max(0.5, Math.min(3, 1.2 * Math.sqrt(k))), long: Math.max(0.8, Math.min(1.35, Math.pow(k, 0.12))) };
}

// ==================================================================
// mathtext.js
// ==================================================================
/* Formulas as text. The formulas of the app are HTML strings such as "2 × T / d<sub>B</sub>"; this file
 * turns their symbols into links, puts numbers in place of symbols, stacks fractions and writes LaTeX.
 */


// ---- symbols in an equation that are input variables: a click on one goes to its input ----
// Key: the symbol, plus "_" and its subscript when it has one. Value: 'component.parameter'.
// Only symbols that mean the same input everywhere are listed here; a check can add its own (see SYM_IN).
const SYM = {
  'P': 'drive.kW', 'n': 'drive.n', 'n_motor': 'given.motor', 'k_pic': 'drive.peak',
  'z_B': 'gear.z', 'z_p': 'pinion.z', 'd_B': 'gear.d', 'ψ': 'gear.beta', 'φ': 'gear.phi', 'φ_t': 'gear.phi',
  'w_A': 'bearingA.w', 'w_B': 'gear.w', 'w_C': 'bearingC.w', 'w_D': 'pulley.w', 'w_p': 'pinion.w',
  'D_A': 'bearingA.D', 'D_C': 'bearingC.D', 'd_s': 'shaft.ds', 'd_seat': 'shaft.dB', 'd_D': 'shaft.dD', 'e_L': 'shaft.overL', 'e_R': 'shaft.overR',
  'AB': 'layout.ab', 'BC': 'layout.bc', 'CD': 'layout.cd',
  'S_ut': 'shaft.Sut', 'S_y': 'shaft.Sy',
  'N_f, min': 'given.nf', 'N_pic, min': 'given.npeak', 'Q_v': 'design.Qv', 'K_s': 'vbelt.Ks', 'k': 'vbelt.ratio',
};
// symbols whose meaning depends on the check they appear in
const SYM_IN = {
  bearingA: { d: 'shaft.d' }, bearingC: { d: 'shaft.d' },
  face: { F: 'gear.w' }, centre: { C: 'vbelt.C', D: 'step:ct19', d: 'step:ct19' },
  fillet: { r: 'shaft.r', D: false, d: false },   // D and d: the two diameters of each shoulder
  speed: { d: 'step:ct20', V: 'step:ct20' },   // d: the pulley the belt speed is worked out on
  groove: { depth: 'pulley.depth', D: 'pulley.D' },
  pitch: { grooves: 'pulley.n', a_A: 'step:ct19', a_B: 'step:ct19', a_C: 'step:ct19', a_D: 'step:ct19', a_E: 'step:ct19' },   // a: top width of the belt section
  belts: { grooves: 'pulley.n' },
  deflect: { 'δ_lim': 'shaft.yMax' }, twist: { 'φ_lim': 'shaft.phiMax' },   // the limits typed in
  // the ratings typed in for each bearing, against the minimums worked out
  brgA: { C: 'bearingA.C', C_0: 'bearingA.C0', 'C_min,A': 'step:ct.brgC', 'F_0,A': 'step:ct.brgF0', N_s: 'step:ct.brgStatic', s_0: 'step:ct.brgStatic' },
  brgC: { C: 'bearingC.C', C_0: 'bearingC.C0', 'C_min,C': 'step:ct.brgC', 'F_0,C': 'step:ct.brgF0', N_s: 'step:ct.brgStatic', s_0: 'step:ct.brgStatic' },
};
// Symbols the app calculates: symDefs lists, for every worked step, the symbols its result line defines
// ("Ft = 636.6 N" defines Ft). A calculated symbol in a later equation links to the nearest step before
// it that defines it. Filled each time the steps are rendered.
let symDefs = [];   // [{ key, k }] in step order
const SYM_UNITS = { in: 1, mm: 1, ft: 1, hp: 1, rpm: 1, lbf: 1, rad: 1, max: 1, min: 1, N: 0 };
const SYM_ALIAS = { m: 'm_t' };   // the checks write the transverse module as m
const SYM_RE = /<su[bp]>[^<]*<\/su[bp]>|<[^>]+>|([A-Za-z\u00C0-\u024F\u0370-\u03FF]+)(<sub>([^<]*)<\/sub>)?/g;
// a citation, not a symbol: the T of a chapter (T07) or the p of a page (p. 28)
const citeAt = (html, end) => /^(\d|\.\s*\d)/.test(html.slice(end, end + 4));
let stepTitle = [];   // title key of every step, for the tooltip of a link to it
function readSymDefs(steps) {
  symDefs = [];
  stepTitle = steps.map((st, k) => (st.key ? 'ct.' + st.key : 'ct' + k));
  steps.forEach((st, k) => {
    const re = /([A-Za-z\u0370-\u03FF]+)(?:<sub>([^<]*)<\/sub>)?\s*=/g;
    let m;
    while ((m = re.exec(st.r || ''))) symDefs.push({ key: m[2] != null ? m[1] + '_' + m[2] : m[1], k });
  });
}
const definingStep = (key, before) => {
  let found = -1;
  symDefs.forEach(d => { if (d.key === key && d.k < before) found = d.k; });
  return symDefs.some(d => d.key === key && d.k === before) ? -1 : found;   // a step does not link to itself
};

// Links in prose (the explanations of the checks): {in:comp.key} is the input's current value, linked to it;
// {in:comp.key|label} and {step:titleKey|label} link the label to an input or to a step.
function linkProse(html) {
  return html.replace(/\{(in|step):([^|}]+)(?:\|([^}]*))?\}/g, (m, kind, key, label) => {
    if (kind === 'step') {
      const k = stepTitle.indexOf(key);
      if (k < 0) return label || m;
      const title = (t(stepTitle[k]) || '').replace(/<[^>]+>/g, '');
      return `<button type="button" class="sym calc" data-step="${k}" title="${k + 1}. ${title}">${label}</button>`;
    }
    const [c, p] = key.split('.');
    const shown = label != null ? label : String(P[c][p]);
    return `<button type="button" class="sym" data-var="${key}" title="${t('p.' + key)}">${shown}</button>`;
  });
}

// wrap every known symbol of a formula (HTML) in a button; tags and unknown symbols are left as they are.
// `at` is the index of the step the formula belongs to (checks come after every step).
function linkSymbols(html, extra, at) {
  if (at == null) at = Infinity;
  return html.replace(SYM_RE, (m, sym, subTag, sub, offset) => {
    if (!sym || html[offset - 1] === '°' || citeAt(html, offset + m.length)) return m;   // a tag, the C of °C, or a citation
    const withSub = sub != null ? sym + '_' + sub : null;
    // a step can mark a symbol as a local name (false): it is then not linked anywhere
    if (extra && extra[withSub || sym] === false) return m;
    // or as the symbol of a given step ('step:' + its title key), when another step defines it later
    const toStep = extra && extra[withSub || sym];
    if (typeof toStep === 'string' && toStep.startsWith('step:')) {
      const k = stepTitle.indexOf(toStep.slice(5));
      if (k < 0) return m;
      const title = (t(stepTitle[k]) || '').replace(/<[^>]+>/g, '');
      return `<button type="button" class="sym calc" data-step="${k}" title="${k + 1}. ${title}">${m}</button>`;
    }
    const hit = (withSub && ((extra && extra[withSub]) || SYM[withSub])) || (!subTag && ((extra && extra[sym]) || SYM[sym]));
    if (!hit || !T['p.' + hit]) {
      const key = withSub || sym, k = definingStep(SYM_ALIAS[key] || key, at);
      // units and words are not symbols; in the temperature step T is the temperature, not the torque
      if (k < 0 || (!subTag && SYM_UNITS[sym]) || (key === 'T' && /K<sub>T<\/sub> = 1/.test(html))) return m;
      const title = (t(stepTitle[k] || 'ct' + k) || '').replace(/<[^>]+>/g, '');
      return `<button type="button" class="sym calc" data-step="${k}" title="${k + 1}. ${title}">${m}</button>`;
    }
    return `<button type="button" class="sym" data-var="${hit}" title="${t('p.' + hit)}">${m}</button>`;
  });
}
// The same formula with every symbol replaced by its current number: inputs from their sliders, calculated
// symbols from `calc` ({ key: number }). Returns null when a symbol has no known value, or when there is
// nothing to work out (no operation in the formula), so the caller can leave that line out.
const SYM_WORDS = { mm: 1, max: 1, min: 1, ft: 1, π: 1 };
function substituteSymbols(html, extra, calc) {
  if (!/[×/+−]/.test(html.replace(/<[^>]+>/g, ''))) return null;
  let unknown = false;
  const out = html.replace(SYM_RE, (m, sym, subTag, sub, offset) => {
    if (!sym || citeAt(html, offset + m.length)) return m;
    const withSub = sub != null ? sym + '_' + sub : null;
    const hit = (withSub && ((extra && extra[withSub]) || SYM[withSub])) || (!subTag && ((extra && extra[sym]) || SYM[sym]));
    if (hit && T['p.' + hit]) { const [c, k] = hit.split('.'); return String(P[c][k]); }
    const key = withSub || sym;
    if (calc && typeof calc[key] === 'number' && isFinite(calc[key])) return String(Math.round(calc[key] * 100) / 100);
    if (!subTag && SYM_WORDS[sym]) return m;
    unknown = true;
    return m;
  });
  return unknown ? null : out;
}

// ---- LaTeX ----
// One piece of a formula (text with <sub>/<sup> tags) as LaTeX: tags become _{ } and ^{ }, the special
// characters become commands, and words and units go inside \text{ }.
const TEX_CHAR = {
  '×': '\\times ', '−': '-', '≤': '\\le ', '≥': '\\ge ', '≈': '\\approx ', '→': '\\rightarrow ', '⇒': '\\Rightarrow ',
  'π': '\\pi ', 'ω': '\\omega ', 'φ': '\\varphi ', 'β': '\\beta ', 'σ': '\\sigma ', 'τ': '\\tau ', 'θ': '\\theta ',
  'ψ': '\\psi ', 'Δ': '\\Delta ', '′': "'", '°': '^{\\circ}', '%': '\\%', '²': '^{2}', '³': '^{3}', '√': '\\sqrt{}',
  '{': '\\{', '}': '\\}', ' ': '\\,', '«': '\\text{«}', '»': '\\text{»}', '&': '\\&', '#': '\\#', '_': '\\_',
};
const TEX_FUNC = { tan: 1, sin: 1, cos: 1, max: 1, min: 1, log: 1, exp: 1 };
function texText(str) {
  return str.replace(/<su([bp])>([\s\S]*?)<\/su[bp]>|<[^>]+>|([^<]+)/g, (m, kind, inner, plain) => {
    if (kind) return (kind === 'b' ? '_{' : '^{') + texText(inner) + '}';
    if (plain == null) return '';
    const conv = part => part
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
      .replace(/[A-Za-zÀ-ÖØ-öø-ÿ]{2,}(?: [A-Za-zÀ-ÖØ-öø-ÿ]{2,})*|[^A-Za-zÀ-ÖØ-öø-ÿ]/g, w =>
        (w.length > 1 ? (TEX_FUNC[w] ? '\\' + w + ' ' : `\\text{${w}}`) : TEX_CHAR[w] != null ? TEX_CHAR[w] : w));
    // a root sign written straight before a symbol or a number (√a, √3) takes it as its argument
    return plain.split(/(√[A-Za-z0-9.]+)/).map(part => (/^√./.test(part) ? `\\sqrt{${conv(part.slice(1))}}` : conv(part))).join('');
  });
}
const toLatex = html => stackFractions(html || '', true)
  .replace(/ {2,}/g, ' ').replace(/ ,/g, ',')
  .replace(/(\d) (?=\\text\{|[A-Za-z])/g, '$1\\,')                     // a thin space between a number and its unit
  .replace(/\\,([NWJmsh])(?![A-Za-z_^{])/g, '\\,\\mathrm{$1}')         // one-letter units upright
  .replace(/\\mathrm\{N\} (m|\\text\{mm\})/g, (m, u) => `\\mathrm{N\\,${u === 'm' ? 'm' : 'mm'}}`)
  .trim();
// latexOf['step-3'] or latexOf['check-face']: the LaTeX the copy button of that equation puts on the clipboard
let latexOf = {};
function resetLatex() { latexOf = {}; }
function copyLatex(btn) {
  const tex = latexOf[btn.dataset.eq];
  if (!tex) return;
  const done = () => {
    btn.classList.add('done');
    btn.innerHTML = ICON.check;
    setTimeout(() => { btn.classList.remove('done'); btn.innerHTML = ICON.copy; }, 1300);
  };
  const fallback = () => {                       // older browsers, or a page not served over https
    const ta = document.createElement('textarea');
    ta.value = tex;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { /* nothing more to try */ }
    ta.remove();
  };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(tex).then(done, fallback);
  else fallback();
}
const copyButton = id =>
  `<button type="button" class="copy-eq" data-eq="${id}" title="${t('copyLatex')}" aria-label="${t('copyLatex')}">${ICON.copy}</button>`;

// ---- equations written the way they are written by hand: a / b becomes a stacked fraction ----
// The formulas of this file are plain HTML strings such as "2 × T / d<sub>B</sub>". stackFractions()
// reads one and rebuilds every " / " (with spaces; units like ft/min are left alone) as a fraction:
// the numerator is everything before it in the same term, the denominator what follows up to the
// next × or the end of the term. Terms end at + − = ≤ ≥ < > , ; : and at the enclosing bracket.
function stackFractions(html, latex) {
  if (!latex && html.indexOf(' / ') < 0) return html;
  // 1. tokens
  const toks = [];
  const TAG = /<button[^>]*>[\s\S]*?<\/button>|<su[bp]>[\s\S]*?<\/su[bp]>|<\/?[a-zA-Z][^>]*>/g;
  const text = str => {
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch === '(' ) toks.push({ t: 'open' });
      else if (ch === ')') toks.push({ t: 'close' });
      else if (ch === '|') toks.push({ t: 'bar' });
      else if (ch === '/' && str[i - 1] === ' ' && str[i + 1] === ' ') toks.push({ t: 'div' });
      else if (ch === '×') toks.push({ t: 'mul', v: ch });
      else if ('+−=≤≥≈<>,;:→'.indexOf(ch) >= 0) toks.push({ t: 'sep', v: ch });
      else if (ch === ' ' || ch === ' ') toks.push({ t: 'sp', v: ch });
      else if (toks.length && toks[toks.length - 1].t === 'txt') toks[toks.length - 1].v += ch;
      else toks.push({ t: 'txt', v: ch });
    }
  };
  let last = 0, m;
  while ((m = TAG.exec(html))) {
    text(html.slice(last, m.index));
    toks.push({ t: 'txt', v: m[0] });
    last = m.index + m[0].length;
  }
  text(html.slice(last));

  // 2. tree: brackets and |bars| become groups
  let pos = 0;
  const parse = closer => {
    const out = [];
    while (pos < toks.length) {
      const k = toks[pos++];
      if (k.t === 'close') { if (closer === 'close') return out; out.push({ t: 'txt', v: ')' }); }
      else if (k.t === 'bar') {
        if (closer === 'bar') return out;
        out.push({ t: 'grp', o: '|', c: '|', kids: parse('bar') });
      } else if (k.t === 'open') out.push({ t: 'grp', o: '(', c: ')', kids: parse('close') });
      else out.push(k);
    }
    return out;
  };
  const tree = parse(null);

  // 3. render
  const trim = list => {
    let a = 0, b = list.length;
    while (a < b && list[a].t === 'sp') a++;
    while (b > a && list[b - 1].t === 'sp') b--;
    return list.slice(a, b);
  };
  const one = n => {
    if (n.t === 'html') return n.v;
    if (n.t === 'grp') {
      if (!latex) return n.o + seq(n.kids) + n.c;
      return n.o === '|' ? `\\left| ${seq(n.kids)} \\right|` : `\\left( ${seq(n.kids)} \\right)`;
    }
    return latex ? texText(n.v || '') : n.v || '';
  };
  // a list of nodes; in LaTeX a root sign takes the bracket that follows it
  const run = list => {
    let out = '';
    for (let i = 0; i < list.length; i++) {
      const n = list[i], nx = list[i + 1];
      if (latex && n.t === 'txt' && /√$/.test(n.v) && nx && nx.t === 'grp' && nx.o === '(') {
        out += texText(n.v.slice(0, -1)) + `\\sqrt{${seq(nx.kids)}}`;
        i++;
      } else out += one(n);
    }
    return out;
  };
  const side = list => {                       // numerator or denominator: a lone (bracket) loses its brackets
    const l = trim(list);
    return l.length === 1 && l[0].t === 'grp' && l[0].o === '(' ? seq(l[0].kids) : run(l);
  };
  const term = items => {
    for (;;) {
      const i = items.findIndex(n => n.t === 'div');
      if (i < 0) break;
      let j = i + 1;
      while (j < items.length && items[j].t !== 'mul' && items[j].t !== 'div') j++;
      const num = items.slice(0, i), den = items.slice(i + 1, j);
      const lead = [];                          // keep the spaces in front of the fraction
      while (num.length && num[0].t === 'sp') lead.push(num.shift());
      const frac = { t: 'html', v: latex ? `\\frac{${side(num)}}{${side(den)}}`
        : `<span class="frac"><span class="fnum">${side(num)}</span><span class="fden">${side(den)}</span></span>` };
      const tail = den.length && den[den.length - 1].t === 'sp' ? [{ t: 'sp', v: ' ' }] : [];
      items = lead.concat([frac], tail, items.slice(j));
    }
    return run(items);
  };
  function seq(nodes) {
    let out = '', cur = [];
    nodes.forEach(n => {
      if (n.t === 'sep') { out += term(cur) + (latex ? texText(n.v) : n.v); cur = []; } else cur.push(n);
    });
    return out + term(cur);
  }
  return seq(tree);
}

// ==================================================================
// checks.js
// ==================================================================
/* The design checks: every rule the design has to meet, whether it is met now, and for each free
 * variable the range of values in which the rules it affects are met (painted on its slider).
 */


// Every rule the design has to meet: [id, test, detail].
//   test(g, v)   → true when the rule is met for the current inputs
//   detail(g, v) → { f: the condition as a formula, s: the same with the current numbers } for the Calculations tab
// the lowest step of the shaft, (D − d) / 2, over every change of diameter (none: any fillet fits)
const stepHeight = g => {
  const st = shaftAnalysis(g).sections.filter(x => x.kind === 'step');
  return st.length ? Math.min(...st.map(x => (x.D - x.d) / 2)) : Infinity;
};

const CHECKS = [
  ['fillet', g => P.shaft.r <= stepHeight(g),
    g => ({ f: 'r ≤ (D − d) / 2', s: isFinite(stepHeight(g)) ? `${P.shaft.r} mm ≤ ${nf(stepHeight(g), 1)} mm` : t('noStep') })],
  ...['A', 'C'].map(k => ['brg' + k, g => bearingDesign(g)[k].ok, g => {
    const x = bearingDesign(g)[k];
    return { f: `C ≥ C<sub>min,${k}</sub> ,  N<sub>s</sub> = C<sub>0</sub> / F<sub>0,${k}</sub> ≥ s<sub>0</sub>`,
             s: `${nf(x.C / 1000)} ≥ ${nf(x.Creq / 1000)} kN ,  ${nf(x.C0 / 1000)} / ${nf(x.F0 / 1000, 3)} = ${isFinite(x.Ns) ? nf(x.Ns) : '∞'} ≥ ${nf(x.s0)}` };
  }]),
  ['rim', g => g.gear.rf - seatRadius() >= 1.2 * 2.25 * g.gear.m,
    g => ({ f: 't<sub>R</sub> ≥ 1.2 × h<sub>t</sub> ,  t<sub>R</sub> = r<sub>f</sub> − r<sub>seat</sub> ,  h<sub>t</sub> = 2.25 × m',
            s: `${nf(g.gear.rf)} − ${nf(seatRadius())} = ${nf(g.gear.rf - seatRadius())} mm ≥ 1.2 × ${nf(2.25 * g.gear.m, 2)} = ${nf(2.7 * g.gear.m, 2)} mm` })],
  ['face', g => P.gear.w >= 8 * g.gear.m && P.gear.w <= 16 * g.gear.m,
    g => ({ f: '8 × m ≤ F ≤ 16 × m', s: `${nf(8 * g.gear.m)} mm ≤ ${P.gear.w} mm ≤ ${nf(16 * g.gear.m)} mm` })],
  // a standard size chosen in the gear card must give teeth at least as large as the gear needs
  ['stdModule', g => { const s = gearStandards(g); return s.mStd != null && s.mStd >= s.mn - 1e-9; },
    g => { const s = gearStandards(g); return { f: 'm<sub>n, std</sub> ≥ m<sub>t</sub> × cos ψ', s: `${s.mStd} mm ≥ ${nf(s.mn, 2)} mm` }; }],
  ['stdPitch', g => { const s = gearStandards(g); return s.pdStd != null && s.pdStd <= s.pd + 1e-9; },
    g => { const s = gearStandards(g); return { f: 'p<sub>d, std</sub> ≤ 25.4 / m<sub>n</sub>', s: `${s.pdStd} ≤ ${nf(s.pd, 2)} in⁻¹` }; }],
  // a Km chosen in the Gear check card must not be below the one the face width asks for
  ['kmChoice', () => !(P.design.Km >= 1) || EQ.KM_VALUES[P.design.Km - 1] >= EQ.loadDistributionFactorSI(P.gear.w),
    () => ({ f: 'K<sub>m</sub> ≥ K<sub>m</sub>(F)', s: `${P.design.Km >= 1 ? EQ.KM_VALUES[P.design.Km - 1] : EQ.loadDistributionFactorSI(P.gear.w)} ≥ ${EQ.loadDistributionFactorSI(P.gear.w)}` })],
  ['minTeeth', () => P.pinion.z >= minPinionTeeth(),
    () => ({ f: 'z<sub>p</sub> ≥ N<sub>min</sub>', s: `${P.pinion.z} ≥ ${minPinionTeeth()}` })],
  ['motor', () => Math.abs(P.drive.n * P.gear.z / P.pinion.z - P.given.motor) / P.given.motor <= 0.02,
    () => {
      const np = P.drive.n * P.gear.z / P.pinion.z, M = P.given.motor;
      return { f: '| n × z<sub>B</sub> / z<sub>p</sub> − n<sub>motor</sub> | / n<sub>motor</sub> ≤ 2 %',
               s: `${P.drive.n} × ${P.gear.z} / ${P.pinion.z} = ${nf(np, 0)} rpm ,  | ${nf(np, 0)} − ${M} | / ${M} = ${nf(Math.abs(np - M) / M * 100, 1)} %` };
    }],
  ['pinionW', () => P.pinion.w >= P.gear.w,
    () => ({ f: 'w<sub>p</sub> ≥ w<sub>B</sub>', s: `${P.pinion.w} mm ≥ ${P.gear.w} mm` })],
  ['roomAB', () => P.bearingA.w / 2 + widestGear() / 2 + 2 <= P.layout.ab,
    () => ({ f: 'w<sub>A</sub> / 2 + max(w<sub>B</sub>, w<sub>p</sub>) / 2 + 2 ≤ AB',
             s: `${nf(P.bearingA.w / 2)} + ${nf(widestGear() / 2)} + 2 = ${nf(P.bearingA.w / 2 + widestGear() / 2 + 2)} mm ≤ ${P.layout.ab} mm` })],
  ['roomBC', () => widestGear() / 2 + P.bearingC.w / 2 + 2 <= P.layout.bc,
    () => ({ f: 'max(w<sub>B</sub>, w<sub>p</sub>) / 2 + w<sub>C</sub> / 2 + 2 ≤ BC',
             s: `${nf(widestGear() / 2)} + ${nf(P.bearingC.w / 2)} + 2 = ${nf(widestGear() / 2 + P.bearingC.w / 2 + 2)} mm ≤ ${P.layout.bc} mm` })],
  ['roomCD', () => P.bearingC.w / 2 + P.pulley.w / 2 + 2 <= P.layout.cd,
    () => ({ f: 'w<sub>C</sub> / 2 + w<sub>D</sub> / 2 + 2 ≤ CD',
             s: `${nf(P.bearingC.w / 2)} + ${nf(P.pulley.w / 2)} + 2 = ${nf(P.bearingC.w / 2 + P.pulley.w / 2 + 2)} mm ≤ ${P.layout.cd} mm` })],
  ['groove', (g, v) => P.pulley.depth >= v.S.b * 25.4 && P.pulley.D / 2 - P.pulley.depth >= g.pulley.rHub + 5,
    (g, v) => ({ f: `depth ≥ b<sub>${v.sec}</sub> ,  D / 2 − depth ≥ r<sub>hub</sub> + 5`,
                 s: `${P.pulley.depth} mm ≥ ${nf(v.S.b * 25.4)} mm ,  ${nf(P.pulley.D / 2 - P.pulley.depth)} mm ≥ ${nf(g.pulley.rHub + 5)} mm` })],
  ['pitch', (g, v) => P.pulley.w / P.pulley.n >= v.S.a * 25.4,
    (g, v) => ({ f: `w<sub>D</sub> / grooves ≥ a<sub>${v.sec}</sub>`,
                 s: `${P.pulley.w} / ${P.pulley.n} = ${nf(P.pulley.w / P.pulley.n)} mm ≥ ${nf(v.S.a * 25.4)} mm` })],
  ['dmin', (g, v) => v.small >= v.S.dMin,
    (g, v) => ({ f: `d<sub>small</sub> ≥ d<sub>min, ${v.sec}</sub>`, s: `${nf(v.small * 25.4)} mm ≥ ${nf(v.S.dMin * 25.4)} mm` })],
  ['speed', (g, v) => v.V <= 5000,
    (g, v) => ({ f: 'V = π × d × n / 12 ≤ 5000 ft/min', s: `${nf(v.V, 0)} ft/min  (${nf(v.V * 0.00508, 1)} m/s) ≤ 5000 ft/min` })],
  ['centre', (g, v) => EQ.vBeltCenterDistanceOk(P.vbelt.C / 25.4, v.big, v.small),
    (g, v) => ({ f: 'D < C < 3 (D + d)',
                 s: `${nf(v.big * 25.4)} mm < ${P.vbelt.C} mm < 3 × (${nf(v.big * 25.4)} + ${nf(v.small * 25.4)}) = ${nf(3 * (v.big + v.small) * 25.4)} mm` })],
  ['fatigue', g => shaftAnalysis(g).Nf >= P.given.nf,
    g => { const a = shaftAnalysis(g);
           return { f: 'N<sub>f</sub> = 1 / (σ′<sub>a</sub> / S<sub>e</sub> + σ′<sub>m</sub> / S<sub>ut</sub>) ≥ N<sub>f, min</sub>',
                    s: a.sections.map(x => `${x.id}: ${nf(x.Nf, 2)}`).join(' ,  ') + ` ,  min = ${nf(a.Nf, 2)} ≥ ${P.given.nf}` }; }],
  ['peak', g => shaftAnalysis(g).Ny >= P.given.npeak,
    g => { const a = shaftAnalysis(g);
           return { f: 'N<sub>pic</sub> = S<sub>y</sub> / σ′<sub>max</sub> ≥ N<sub>pic, min</sub>',
                    s: a.sections.map(x => `${x.id}: ${nf(x.Ny, 2)}`).join(' ,  ') + ` ,  min = ${nf(a.Ny, 2)} ≥ ${P.given.npeak}` }; }],
  ['deflect', g => shaftAnalysis(g).deform.yMax <= P.shaft.yMax,
    g => { const d = shaftAnalysis(g).deform;
           return { f: 'δ<sub>max</sub> ≤ δ<sub>lim</sub>', s: `${nf(d.yMax, 4)} mm ≤ ${P.shaft.yMax} mm` }; }],
  ['twist', g => shaftAnalysis(g).deform.phiDeg <= P.shaft.phiMax,
    g => { const d = shaftAnalysis(g).deform;
           return { f: 'φ<sub>BD</sub> ≤ φ<sub>lim</sub>', s: `${nf(d.phiDeg, 4)}° ≤ ${P.shaft.phiMax}°` }; }],
  ['belts', (g, v) => v.Nb != null && v.Nb <= P.pulley.n,
    (g, v) => ({ f: 'N<sub>b</sub> ≤ grooves', s: v.Nb != null ? `${v.Nb} ≤ ${P.pulley.n}` : t('ptNone') })],
];

// The checks as worked items for the Calculations tab; each has id="check-<id>" so the list can jump to it.
function checksHtml(g) {
  let v;
  try { v = vbeltDesign(); } catch (e) { return ''; }
  // values of the calculated symbols the check formulas use
  const calc = { m: g.gear.m, 'm_t': g.gear.m, 'r_f': g.gear.rf, 'r_seat': seatRadius(),
                 't_R': g.gear.rf - seatRadius(), 'h_t': 2.25 * g.gear.m, 'N_min': minPinionTeeth() };
  const items = CHECKS.map(c => {
    let ok = false, d = { f: '', s: '' };
    try { ok = !!c[1](g, v); d = c[2](g, v); } catch (e) { /* shown as not met */ }
    const known = d.f ? substituteSymbols(d.f, SYM_IN[c[0]], calc) : null;   // the formula with its numbers
    latexOf['check-' + c[0]] = [d.f, known, d.s].filter(Boolean).map(toLatex).join(' \\;\\Rightarrow\\; ');
    return `
    <div class="calc-step calc-check ${ok ? 'ok' : 'bad'}" id="check-${c[0]}">
      <div class="num">${ok ? '✓' : '✗'}</div>
      <h3>${t('k.' + c[0])}</h3>
      ${copyButton('check-' + c[0])}
      <div class="formula">${stackFractions(linkSymbols(d.f, SYM_IN[c[0]]))}</div>
      ${known ? `<div class="subst known">${stackFractions(known)}</div>` : ''}
      <div class="subst">${stackFractions(d.s)}</div>
      <div class="result">${t(ok ? 'met' : 'notMet')}</div>
      ${T['y.' + c[0]] ? `<details class="check-why"><summary>${ICON.info}<span>${t('whyRule')}</span></summary><p>${linkProse(t('y.' + c[0]))}</p></details>` : ''}
    </div>`;
  }).join('');
  return `<h2 class="calc-heading">${t('checksTitle')}</h2>${items}`;
}

function runChecks() {
  try {
    const g = derive(), v = vbeltDesign();
    return CHECKS.map(c => { try { return !!c[1](g, v); } catch (e) { return false; } });
  } catch (e) {
    return CHECKS.map(() => false);
  }
}

function renderChecks(results) {
  const pass = results.filter(Boolean).length;
  $('#checksCount').textContent = t('checksCount').replace('{a}', pass).replace('{b}', results.length);
  $('#checksList').innerHTML = CHECKS.map((c, i) =>
    `<button type="button" class="check ${results[i] ? 'ok' : 'bad'}" data-check="${c[0]}" title="${t('showCalc')}">`
    + `<b>${results[i] ? '✓' : '✗'}</b><span>${t('k.' + c[0])}</span></button>`).join('');
}

// stretches of consecutive slider values for which `pass` is true
const runsOf = (vals, pass) => {
  const out = [];
  for (let i = 0; i < vals.length; i++) {
    if (!pass[i]) continue;
    let j = i;
    while (j + 1 < vals.length && pass[j + 1]) j++;
    out.push([vals[i], vals[j]]);
    i = j;
  }
  return out;
};

// the values of a slider worth trying: every step when there are few, else a fine sampling; always with
// the current value
function sliderValues(p, cur) {
  const steps = Math.round((p.max - p.min) / p.step), n = Math.min(steps, 320);
  const set = new Set([cur]);
  for (let i = 0; i <= n; i++) set.add(Math.round((p.min + Math.round(i * steps / n) * p.step) * 1e6) / 1e6);
  return [...set].sort((a, b) => a - b);
}

// bandOf['comp.key'] = { runs: [[from, to], ...], ok } for a free variable some check limits,
// { any: true } for a free variable no check limits. Filled by updateBands().
let bandOf = {};
let checkNow = {};   // checkNow[checkId] = that check written with the current numbers

// For every variable that is not fixed, try each value of its slider with everything else as it is now.
// A value is good when every check that this variable can influence passes. The good stretch is painted
// on the slider track. Checks that fail whatever this variable is set to are not held against it.
function updateBands() {
  bandOf = {};
  const base = runChecks();
  checkNow = {};
  try {
    const g0 = derive(), v0 = vbeltDesign();
    CHECKS.forEach(c => { try { checkNow[c[0]] = c[2](g0, v0).s; } catch (e) { /* no numbers for this one */ } });
  } catch (e) { /* keep the list without the current numbers */ }
  renderChecks(base);
  const show = anyLocked();
  const GREEN = COLORS.valid, GREY = COLORS.line;
  const stop = f => `calc(8px + (100% - 16px) * ${Math.round(f * 10000) / 10000})`;

  inputs.forEach(inp => {
    const p = inp.p, isLocked = locked[inp.comp][inp.key];
    inp.range.style.background = '';
    inp.range.title = '';
    if (p.options) [...inp.range.options].forEach(o => { o.style.background = ''; o.style.color = ''; });
    inp.row.classList.remove('out');
    // a fixed variable is given; an unknown one is found by the app (solve.js), not chosen on its slider
    if (!show || isLocked || unknown[inp.comp][inp.key]) return;

    const cur = P[inp.comp][inp.key];
    const vals = sliderValues(p, cur);
    const res = vals.map(v => { P[inp.comp][inp.key] = v; return runChecks(); });
    P[inp.comp][inp.key] = cur;

    const mine = CHECKS.map((c, j) => res.some(r => r[j]) && res.some(r => !r[j]));   // checks this variable can flip
    if (!mine.some(Boolean)) { bandOf[inp.comp + '.' + inp.key] = { any: true }; return; }   // it affects no check
    const good = res.map(r => mine.every((m, j) => !m || r[j]));
    inp.row.classList.toggle('out', !good[vals.indexOf(cur)]);   // current value outside the green: red knob

    // contiguous good runs → gradient stops; edges fall halfway between neighbouring samples
    const f = v => (v - p.min) / (p.max - p.min);
    const parts = [], ranges = [], runs = [];
    let i = 0;
    while (i < vals.length) {
      if (!good[i]) { i++; continue; }
      let j = i;
      while (j + 1 < vals.length && good[j + 1]) j++;
      const a = i === 0 ? 0 : f((vals[i - 1] + vals[i]) / 2), b = j === vals.length - 1 ? 1 : f((vals[j] + vals[j + 1]) / 2);
      parts.push(`${GREY} ${stop(a)}, ${GREEN} ${stop(a)}, ${GREEN} ${stop(b)}, ${GREY} ${stop(b)}`);
      runs.push([vals[i], vals[j]]);
      ranges.push(vals[i] === vals[j] ? String(vals[i]) : t('bandTip').replace('{a}', vals[i]).replace('{b}', vals[j]));
      i = j + 1;
    }
    // the checks that limit this variable, each with the values it accepts on its own
    const at = vals.indexOf(cur);
    const limits = CHECKS.map((c, j) => (mine[j] ? { id: c[0], ok: res[at][j], runs: runsOf(vals, res.map(r => r[j])) } : null))
      .filter(Boolean).sort((a, b) => a.ok - b.ok);
    bandOf[inp.comp + '.' + inp.key] = { runs, ok: good[at], limits };
    if (p.options) {
      // a drop-down list: paint each choice that meets the checks, and the closed list by its current choice
      [...inp.range.options].forEach(o => {
        const k = vals.indexOf(Number(o.value));
        if (k >= 0 && good[k]) { o.style.background = GREEN; o.style.color = '#fff'; }
      });
      inp.range.style.background = good[at] ? GREEN : COLORS.invalid;
      inp.range.title = ranges.join(' ; ');
      return;
    }
    if (parts.length) {
      inp.range.style.background = `linear-gradient(to right, ${GREY} 0, ${parts.join(', ')}, ${GREY} 100%)`;
      inp.range.title = ranges.join(' ; ');
    } else {
      inp.range.style.background = COLORS.invalid;
      inp.range.title = t('bandNone');
    }
  });
  derive();   // the trial values moved the shared power / speed values: put them back
}

// ==================================================================
// solve.js
// ==================================================================
/* Unknown variables (the ? button next to the pin): their slider does not give them, the app finds them
 * from the others. Two ways, in this order:
 *   1. an equation of the course that gives the variable directly (the gear ratio between the motor and
 *      the shaft ties n, n_motor, z_B and z_p);
 *   2. otherwise the design rules: every value of its slider is tried with everything else as it is, and
 *      the smallest one (or the largest, see `solve` in schema.js) that meets every rule it affects is kept.
 * solveUnknowns() writes the found values into P before each redraw; foundHtml() explains them in the
 * Calculations tab.
 */


// Variables an equation gives directly: f the equation, s the same with the numbers, v its value.
// uses: the variables it is worked from (one of them may be unknown too: then its found value is used).
const RULES = {
  'drive.n': {
    f: 'n = n<sub>motor</sub> × z<sub>p</sub> / z<sub>B</sub>', uses: ['given.motor', 'pinion.z', 'gear.z'],
    s: () => `${P.given.motor} × ${P.pinion.z} / ${P.gear.z}`, v: () => P.given.motor * P.pinion.z / P.gear.z },
  'given.motor': {
    f: 'n<sub>motor</sub> = n × z<sub>B</sub> / z<sub>p</sub>', uses: ['drive.n', 'gear.z', 'pinion.z'],
    s: () => `${P.drive.n} × ${P.gear.z} / ${P.pinion.z}`, v: () => P.drive.n * P.gear.z / P.pinion.z },
  'gear.z': {
    f: 'z<sub>B</sub> = n<sub>motor</sub> × z<sub>p</sub> / n', uses: ['given.motor', 'pinion.z', 'drive.n'],
    s: () => `${P.given.motor} × ${P.pinion.z} / ${P.drive.n}`, v: () => P.given.motor * P.pinion.z / P.drive.n },
  'pinion.z': {
    f: 'z<sub>p</sub> = n × z<sub>B</sub> / n<sub>motor</sub>', uses: ['drive.n', 'gear.z', 'given.motor'],
    s: () => `${P.drive.n} × ${P.gear.z} / ${P.given.motor}`, v: () => P.drive.n * P.gear.z / P.given.motor },
};

const idOf = inp => inp.comp + '.' + inp.key;
const get = id => { const [c, k] = id.split('.'); return P[c][k]; };
const isUnknown = id => { const [c, k] = id.split('.'); return !!(unknown[c] && unknown[c][k]); };
// a value on the slider: a whole number of steps from its start, inside its ends
const onSlider = (p, v) => {
  const x = Math.min(p.max, Math.max(p.min, p.min + Math.round((v - p.min) / p.step) * p.step));
  return Math.round(x * 1e6) / 1e6;
};

function solveOne(inp) {
  const id = idOf(inp), p = inp.p, cur = P[inp.comp][inp.key];
  const rule = RULES[id];
  if (rule) {
    const raw = rule.v(), v = onSlider(p, raw);
    P[inp.comp][inp.key] = v;
    return { how: 'formula', v, raw, s: rule.s(), f: rule.f, out: raw < p.min || raw > p.max,
             also: rule.uses.filter(isUnknown) };
  }
  // try every value of the slider; keep the checks this variable can turn from failed to met
  const vals = sliderValues(p, cur);
  const res = vals.map(v => { P[inp.comp][inp.key] = v; return runChecks(); });
  const mine = CHECKS.map((c, j) => res.some(r => r[j]) && res.some(r => !r[j]));
  if (!mine.some(Boolean)) {
    P[inp.comp][inp.key] = cur;
    return { how: 'none', v: cur };
  }
  // the values that meet the most of its rules (all of them when possible), then the smallest or largest
  const count = res.map(r => r.filter((ok, j) => mine[j] && ok).length);
  const best = Math.max(...count), all = mine.filter(Boolean).length;
  const ok = vals.map((v, i) => count[i] === best);
  const pref = p.solve === 'max' ? 'max' : 'min';
  const at = pref === 'max' ? ok.lastIndexOf(true) : ok.indexOf(true);
  P[inp.comp][inp.key] = vals[at];
  const limits = CHECKS.map((c, j) => (mine[j] ? { id: c[0], ok: res[at][j], runs: runsOf(vals, res.map(r => r[j])) } : null))
    .filter(Boolean);
  return { how: best === all ? 'rules' : 'clash', pref, v: vals[at], limits };
}

// found['comp.key'] = how the unknown variable was found, from the last solveUnknowns()
let found = {};

// Find every unknown variable and write it into P. With several unknowns, one may depend on another, so
// the round is made twice: the second one works from the values the first one found.
function solveUnknowns() {
  found = {};
  const list = inputs.filter(i => unknown[i.comp][i.key]);
  if (!list.length) return found;
  for (let pass = 0; pass < (list.length > 1 ? 2 : 1); pass++) {
    list.forEach(inp => {
      try { found[idOf(inp)] = solveOne(inp); } catch (e) { found[idOf(inp)] = { how: 'none', v: P[inp.comp][inp.key] }; }
    });
  }
  derive();   // the trials moved the shared power / speed values: put them back
  return found;
}

// The Calculations tab: how each unknown variable was found
function foundHtml() {
  const ids = Object.keys(found);
  if (!ids.length) return '';
  const span = r => (r[0] === r[1] ? String(r[0]) : t('rngSpan').replace('{a}', r[0]).replace('{b}', r[1]));
  const items = ids.map(id => {
    const x = found[id], inp = inputs.find(i => idOf(i) === id), name = t('p.' + id);
    const head = `<h3>${name} <small>(${t('c.' + (HOME[id] || inp.comp))})</small></h3>`;
    let body;
    if (x.how === 'formula') {
      const also = x.also.length
        ? `<p class="found-note">${t('slvAlso').replace('{v}', x.also.map(a => `${t('p.' + a)} = ${get(a)}`).join(', '))}</p>` : '';
      body = `<p>${t('slvFormula')}</p>
        <div class="work">
          <div class="formula">${stackFractions(linkSymbols(x.f))}</div>
          <div class="subst">= ${stackFractions(x.s)} = ${nf(x.raw, 2)}</div>
          <div class="result">${name} = ${x.v}${x.out ? ` <small>(${t('slvOut').replace('{a}', inp.p.min).replace('{b}', inp.p.max)})</small>`
                                                       : x.v !== Math.round(x.raw * 100) / 100 ? ` <small>(${t('slvRound')})</small>` : ''}</div>
        </div>${also}`;
    } else if (x.how === 'none') {
      body = `<p>${t('slvNone')}</p><div class="result">${name} = ${x.v}</div>`;
    } else {
      const lines = x.limits.map(c => `
        <li class="${c.ok ? 'ok' : 'bad'}"><b>${c.ok ? '✓' : '✗'}</b>
          <span><button type="button" class="why-link" data-check="${c.id}">${t('k.' + c.id)}</button>:
          ${c.runs.length ? t('whyNeeds').replace('{r}', c.runs.map(span).join(' ; ')) : t('rngNone')}</span></li>`).join('');
      body = `<p>${t((x.how === 'clash' ? 'slvClash' : 'slvRules') + (x.pref === 'max' ? 'Max' : 'Min'))}</p>
        <ul class="found-rules">${lines}</ul>
        <div class="result">${name} = ${x.v}</div>`;
    }
    return `<div class="calc-step calc-found ${x.how}" id="found-${id.replace('.', '-')}"><div class="num">?</div>${head}${body}</div>`;
  }).join('');
  return `<h2 class="calc-heading calc-heading-first">${t('slvTitle')}</h2><p class="calc-empty">${t('slvIntro')}</p>${items}`;
}

// ==================================================================
// shaftdiagram.js
// ==================================================================
/* Diagrams of the loads along the shaft (T01, T04 p. 10): the shaft outline with its critical sections,
 * then shear force and bending moment in each plane, the resultant bending moment and the torque.
 * Returns an SVG string drawn with the page colours, for the Calculations tab.
 */

// "V_y" → V with a subscript y (SVG text has no <sub>)
const label = str => str.replace(/([^_]+)_(\S+)/, (m, a, b) => `${a}<tspan baseline-shift="sub" font-size="9">${b}</tspan>`);
const n1 = v => Math.round(v * 10) / 10;

// a: shaftAnalysis(g); g: derive(); tr(key): the translated text of a key
function shaftDiagramsSvg(g, a, tr) {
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

// ==================================================================
// calc.js
// ==================================================================
/* The Calculations tab: every worked step with the current numbers (calcSteps), the tab itself
 * (updateCalc) and, under each step, the variables it depends on with their valid ranges (annotateCalc).
 */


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
function anchorOf() {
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
function restoreAnchor(a) {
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

function updateCalc(g) {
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
function annotateCalc() {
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

// ==================================================================
// geometry3d.js
// ==================================================================
/* Shapes of the 3D view that need some working out: a hollow cylinder, a helical gear with involute
 * teeth, and the holes in the web of a pulley. THREE is loaded by view3d.js and handed in here, together
 * with `mat`, its function that makes a material.
 */


function makeGeometry(THREE, mat) {
  // hollow cylinder along local Y
  function tube(rIn, rOut, w) {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, rOut, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, rIn, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: w, bevelEnabled: false, curveSegments: 40 });
    geo.translate(0, 0, -w / 2);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }

  // helical gear along local Y, built as twisted slices of a simple trapezoidal tooth profile
  function helicalGear(gr) {
    const pitch = 2 * Math.PI / gr.z;
    const prof = [];
    // Involute teeth. Two involute gears with the same module and pressure angle roll on each other
    // without their flanks ever crossing, whatever their sizes, so the meshing teeth touch and do not
    // sink into one another. Half the tooth thickness, as an angle, at radius R is
    //   psi(R) = pi / (2 z) + inv(phi) - inv(alpha_R) ,  cos(alpha_R) = r_base / R ,  inv(a) = tan(a) - a
    // (half a pitch thick at the pitch circle, so there is no backlash). Below the base circle, where
    // there is no involute, the flank goes straight down a radius.
    const phi = gr.phi || 0, rb = gr.r * Math.cos(phi);
    const inv = a => Math.tan(a) - a;
    const psi = R => {
      const half = Math.PI / (2 * gr.z) + inv(phi) - (R > rb ? inv(Math.acos(rb / R)) : 0);
      return Math.min(half, 0.98 * Math.PI / gr.z);
    };
    // a tooth so pointed that its flanks meet below the tip circle ends where they meet
    let rTip = gr.ra;
    if (psi(rTip) < 0.004) {
      let lo = gr.r, hi = gr.ra;
      for (let it = 0; it < 30; it++) { const mid = (lo + hi) / 2; if (psi(mid) > 0.004) lo = mid; else hi = mid; }
      rTip = lo;
    }
    const STEPS = 7, radii = [];
    for (let q = 0; q <= STEPS; q++) radii.push(gr.rf + (rTip - gr.rf) * q / STEPS);
    if (rb > gr.rf && rb < rTip) { radii.push(rb); radii.sort((a, b) => a - b); }    // keep the corner at the base circle
    const perTooth = 2 * radii.length;
    for (let i = 0; i < gr.z; i++) {
      const c = (i + 0.5) * pitch;                                                       // tooth centre
      radii.forEach(R => prof.push([R, c - psi(R)]));                                    // up one flank
      radii.slice().reverse().forEach(R => prof.push([R, c + psi(R)]));                  // down the other
    }
    const n = prof.length, slices = 14;
    const twist = gr.w * Math.tan(gr.beta) / gr.r;
    const pt = (i, k) => {
      const q = prof[i % n], t = k / slices, a = q[1] + (t - 0.5) * twist;
      return [q[0] * Math.cos(a), q[0] * Math.sin(a), (t - 0.5) * gr.w];
    };
    const pos = [];
    for (let k = 0; k < slices; k++) {
      for (let i = 0; i < n; i++) {
        const a = pt(i, k), b = pt(i + 1, k), c = pt(i + 1, k + 1), d = pt(i, k + 1);
        pos.push(...a, ...b, ...c, ...a, ...c, ...d);
      }
    }
    [0, slices].forEach(k => {
      const zc = (k / slices - 0.5) * gr.w;
      for (let i = 0; i < n; i++) pos.push(0, 0, zc, ...pt(i, k), ...pt(i + 1, k));
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.computeVertexNormals();
    geo.rotateX(-Math.PI / 2);

    // Outline of the gear, built by hand: finding edges automatically also marks the triangles the flat
    // end faces are made of. It is the profile at both ends plus, along the face, the two tip corners and
    // the two root corners of each tooth.
    const line = [];
    [0, slices].forEach(k => { for (let i = 0; i < n; i++) line.push(...pt(i, k), ...pt(i + 1, k)); });
    for (let tooth = 0; tooth < gr.z; tooth++) {
      [0, perTooth / 2 - 1, perTooth / 2, perTooth - 1].forEach(c => {
        const i = tooth * perTooth + c;
        for (let k = 0; k < slices; k++) line.push(...pt(i, k), ...pt(i, k + 1));
      });
    }
    const edges = new THREE.BufferGeometry();
    edges.setAttribute('position', new THREE.Float32BufferAttribute(line, 3));
    edges.rotateX(-Math.PI / 2);
    geo.userData.outline = edges;
    return geo;
  }

  // A pulley is a body of revolution, so its rotation is invisible: add a ring of dark through-holes
  // in the web (between hub and groove roots) that turn with it.
  function addWebHoles(mesh, pl) {
    const rin = pl.rHub, rout = pl.R - pl.depth, web = rout - rin;
    if (web < 10) return;
    const rh = Math.min(web * 0.32, rout * 0.22), rm = (rin + rout) / 2;
    const count = Math.max(3, Math.min(6, Math.round(2 * Math.PI * rm / (rh * 4.5))));
    const geo = new THREE.CylinderGeometry(rh, rh, pl.w + 1.2, 28);
    const dark = mat(COLORS.hole, { metalness: 0.2, roughness: 0.8 });
    for (let i = 0; i < count; i++) {
      const a = i / count * Math.PI * 2;
      const hole = new THREE.Mesh(geo, dark);
      hole.position.set(rm * Math.cos(a), 0, rm * Math.sin(a));
      mesh.add(hole);
    }
  }

  return { tube, helicalGear, addWebHoles };
}

// ==================================================================
// view2d.js
// ==================================================================
/* 2D views (Two.js): the side view of the shaft and the end view. onSelect(id) is called on a click. */


let two = null;

function init2D(onSelect) {
  if (typeof Two === 'undefined') {
    $('#view2d').innerHTML = '<p style="padding:40px;color:#66727e">Two.js could not be loaded (check the internet connection).</p>';
    return;
  }
  two = new Two({ type: Two.Types.svg, width: 100, height: 100, autostart: false }).appendTo($('#view2d'));
  // a click on a component selects it; a click on the empty drawing clears the selection
  $('#view2d').addEventListener('click', e => {
    const hit = e.target.closest ? e.target.closest('[data-part]') : null;
    onSelect(hit ? hit.dataset.part : null);
  });
}

function draw2D(g) {
  if (!two) return;
  const el = $('#view2d');
  const W = el.clientWidth, H = el.clientHeight;
  if (W < 50 || H < 50) return;
  two.renderer.setSize(W, H);
  two.width = W;
  two.height = H;
  two.clear();

  // `part` is the component being drawn; its shapes are tagged so a click on them selects it,
  // and the selected component is outlined in the selection colour
  let part = null;
  const tagged = [];
  const tag = shape => { if (part) tagged.push([shape, part]); return shape; };

  // ---- drawing helpers ----
  const style = (shape, fill, stroke, lw) => {
    shape.fill = fill || 'none';
    shape.stroke = stroke || COLORS.ink;
    shape.linewidth = lw == null ? 1.2 : lw;
    if (part && part === selected) { shape.stroke = COLORS.select; shape.linewidth += 1.6; }
    return tag(shape);
  };
  const line = (x1, y1, x2, y2, stroke, lw, dashes) => {
    const ln = two.makeLine(x1, y1, x2, y2);
    ln.stroke = stroke || COLORS.ink;
    ln.linewidth = lw || 1;
    if (dashes) ln.dashes = dashes;
    return tag(ln);
  };
  const poly = (pts, fill, stroke, lw, closed) => {
    const path = new Two.Path(pts.map(p => new Two.Anchor(p[0], p[1])), closed !== false, false);
    two.add(path);
    return style(path, fill, stroke, lw);
  };
  const texts = [];   // every name and number: drawn last, on a halo, so no shape or belt ever covers one
  const text = (str, x, y, size, fill, italic, weight) => {
    const t = two.makeText(str, x, y);
    texts.push(t);
    t.size = size || 12;
    t.fill = fill || COLORS.ink;
    t.family = 'system-ui, Segoe UI, sans-serif';
    if (italic) t.style = 'italic';
    if (weight) t.weight = weight;
    return tag(t);
  };
  const arrow = (x1, y1, x2, y2, color, lw) => {
    color = color || COLORS.force;
    line(x1, y1, x2, y2, color, lw || 2);
    const ang = Math.atan2(y2 - y1, x2 - x1), h = 9 + Math.max(0, (lw || 2) - 2) * 1.6;   // a thicker arrow has a bigger head
    poly([
      [x2, y2],
      [x2 - h * Math.cos(ang - 0.35), y2 - h * Math.sin(ang - 0.35)],
      [x2 - h * Math.cos(ang + 0.35), y2 - h * Math.sin(ang + 0.35)],
    ], color, color, 1);
  };

  // ---- layout: side view on the left, end view on the right ----
  const { pulley: pl, gear } = g;
  // the side view takes the largest scale that fits it; the end view (pulley) has its own, below, so a large
  // pulley does not shrink the shaft. In a short, wide pane the side view is limited by the height: then it
  // takes a larger share of the width only if that lets it grow, and the end view gets the rest.
  // A tall pane (Only 2D, or a narrow window) puts the end view under the side view instead of beside it.
  const stacked = H > W * 0.55;
  const sideH = stacked ? H * 0.62 : H;
  const sH = (sideH - 100) / (g.Rmax + g.top);
  let sideW = stacked ? W : W * 0.62;
  if (!stacked && sH < (sideW - 90) / g.len) sideW = Math.max(W * 0.5, Math.min(W * 0.62, g.len * sH + 130));
  const endW = stacked ? W : W - sideW, endH = stacked ? H - sideH : H, endY0 = stacked ? sideH : 0;
  const s = Math.min((sideW - 90) / g.len, sH);
  const cy = sideH / 2 + 2 + (g.top - g.Rmax) * s / 2;
  const ox = 45 + ((sideW - 90) - g.len * s) / 2;
  const X = x => ox + (x - g.x0) * s;
  const Y = y => cy - y * s;
  const rectX = (xa, xb, r, fill, stroke, lw) =>
    style(two.makeRectangle((X(xa) + X(xb)) / 2, cy, (xb - xa) * s, 2 * r * s), fill, stroke, lw);

  if (stacked) line(12, sideH, W - 12, sideH, COLORS.line, 1);
  else line(sideW, 34, sideW, H - 12, COLORS.line, 1);

  // ===================== SIDE VIEW =====================
  if (visible.shaft) {
    part = 'shaft';
    rectX(g.x0, g.x1, g.d / 2, COLORS.steel);
    g.steps.forEach(st => rectX(st[0], st[1], st[2], COLORS.steel2));
  }

  // gear seen from the side: rectangle with slanted helix lines, centred at height yc
  const gearFace = (gr, yc, fill, col) => {
    const xl = gr.x - gr.w / 2;
    style(two.makeRectangle(X(gr.x), Y(yc), gr.w * s, 2 * gr.ra * s), fill, col, 1.4);
    const dy = gr.w * Math.tan(gr.beta);              // drop of a tooth line across the face
    const pitch = Math.max(Math.PI * gr.m, 4 / s);
    for (let y = -gr.ra + Math.min(dy, 0); y <= gr.ra + Math.max(dy, 0); y += pitch) {
      let t0 = 0, t1 = 1;                             // clip y - dy t to [-ra, ra]
      if (Math.abs(dy) > 1e-6) {
        const ta = (y - gr.ra) / dy, tb = (y + gr.ra) / dy;
        t0 = Math.max(0, Math.min(ta, tb));
        t1 = Math.min(1, Math.max(ta, tb));
      } else if (Math.abs(y) > gr.ra) continue;
      if (t1 - t0 > 0.02) {
        line(X(xl + t0 * gr.w), Y(yc + y - dy * t0), X(xl + t1 * gr.w), Y(yc + y - dy * t1), col, 0.8);
      }
    }
  };

  if (visible.gear) {
    part = 'gear';
    const xl = gear.x - gear.w / 2, xr = gear.x + gear.w / 2;
    gearFace(gear, 0, COLORS.fill.gear, colorOf.gear);
    [gear.r, -gear.r].forEach(r => line(X(xl) - 6, Y(r), X(xr) + 6, Y(r), COLORS.fill.pitch, 0.8, [8, 3, 2, 3]));
  }

  if (visible.pinion) {
    part = 'pinion';
    const pn = g.pinion, stub = 50, rs = pn.rf * 0.55;
    style(two.makeRectangle(X(pn.x - pn.w / 2 - stub / 2), Y(pn.yc), stub * s, 2 * rs * s), COLORS.steel, COLORS.ink, 1.2);
    gearFace(pn, pn.yc, COLORS.fill.pinion, colorOf.pinion);
    line(X(pn.x - pn.w / 2 - stub) - 8, Y(pn.yc), X(pn.x + pn.w / 2) + 10, Y(pn.yc), COLORS.ink, 0.7, [14, 4, 3, 4]);
    if (opts.labels) text(t('pinion'), X(pn.x + pn.w / 2) + 26, Y(pn.yc) + 4, 13, colorOf.pinion, false, 700);
  }

  if (visible.pulley) {
    part = 'pulley';
    const prof = pulleyProfile(pl);
    [1, -1].forEach(sgn => {
      poly(prof.map(p => [X(pl.x + p[1]), Y(sgn * p[0])]), COLORS.fill.pulleyHub, colorOf.pulley, 1.4);
    });
  }

  [['bearingA', g.bA], ['bearingC', g.bC]].forEach(([id, b]) => {
    if (!visible[id]) return;
    part = id;
    const col = colorOf[id];
    const xl = b.x - b.w / 2, xr = b.x + b.w / 2, cx = (X(xl) + X(xr)) / 2;
    [1, -1].forEach(sgn => {
      const band = (r1, r2, fill) =>
        style(two.makeRectangle(cx, Y(sgn * (r1 + r2) / 2), b.w * s, Math.abs(r2 - r1) * s), fill, col, 1.2);
      band(b.rIn, b.rOut, COLORS.paper);
      band(b.rOut - b.t, b.rOut, COLORS.ring);
      band(b.rIn, b.rIn + b.t, COLORS.ring);
      style(two.makeCircle(cx, Y(sgn * b.rMid), Math.min(b.rBall, b.w * 0.45) * s), COLORS.ball, col, 1.2);
    });
    // located bearing: the housing holds its outer ring on both sides (it takes the axial force);
    // floating bearing: its outer ring is free to slide along the housing (an arrow both ways under it)
    const located = (id === 'bearingC') === (P.shaft.fixed === 1);
    if (located) {
      const sw = Math.max(3, Math.min(6, b.w * s * 0.18)), sh = (b.t + 3) * s;
      [1, -1].forEach(sgn => [X(xl) - sw / 2, X(xr) + sw / 2].forEach(x =>
        style(two.makeRectangle(x, Y(sgn * (b.rOut - b.t / 2 + 1.5)), sw, sh), COLORS.ink, COLORS.ink, 0.8)));
    } else {
      const ya = Y(-b.rOut) + 9, half = Math.max(b.w * s / 2 + 6, 14);
      arrow(cx, ya, cx - half, ya, COLORS.muted, 1.2);
      arrow(cx, ya, cx + half, ya, COLORS.muted, 1.2);
    }
  });

  // centre line
  part = null;
  line(X(g.x0) - 18, cy, X(g.x1) + 18, cy, COLORS.ink, 0.8, [14, 4, 3, 4]);

  // labels
  if (opts.labels) {
    const lab = (id, str, x, r, role) => {
      part = id;
      if (visible[id]) {
        text(str, X(x), Y(r) - 12, 15, colorOf[id], false, 700);
        if (role) text(t(role), X(x), Y(r) - 29, 11, colorOf[id]);   // located or floating
      }
      part = null;
    };
    const roleOf = id => ((id === 'bearingC') === (P.shaft.fixed === 1) ? 'roleLocated' : 'roleFloating');
    lab('bearingA', 'A', g.xA, g.bA.rOut, roleOf('bearingA'));
    lab('bearingC', 'C', g.xC, g.bC.rOut, roleOf('bearingC'));
    lab('pulley', 'D', g.xD, pl.R);
    part = 'gear';
    if (visible.gear) text('B', X(g.xB) + gear.w * s / 2 + 12, Y(gear.ra) + 6, 15, colorOf.gear, false, 700);

    part = null;
    // coordinate axes
    const ax = X(g.x0) - 26, ay = cy;
    arrow(ax, ay, ax, ay - 34, COLORS.ink, 1.2);
    text('y', ax - 9, ay - 30, 12, COLORS.ink, true);
    style(two.makeCircle(ax, ay, 5), COLORS.paper, COLORS.ink, 1.2);
    style(two.makeCircle(ax, ay, 1.4), COLORS.ink, COLORS.ink, 1);
    text('z', ax - 12, ay + 4, 12, COLORS.ink, true);
    arrow(X(g.x1) + 6, cy, X(g.x1) + 32, cy, COLORS.ink, 1.2);
    text('x', X(g.x1) + 30, cy + 14, 12, COLORS.ink, true);
  }

  // dimension chain A–B–C–D
  const yd = Math.min(Y(-g.Rmax) + 30, sideH - 22);
  const stations = [g.xA, g.xB, g.xC, g.xD];
  stations.forEach(x => line(X(x), cy, X(x), yd + 6, COLORS.muted, 0.7));
  for (let i = 0; i < 3; i++) {
    const xa = X(stations[i]), xb = X(stations[i + 1]);
    arrow((xa + xb) / 2, yd, xa, yd, COLORS.dim, 1);
    arrow((xa + xb) / 2, yd, xb, yd, COLORS.dim, 1);
    // the unit only where there is room for it, so close stations do not run their labels together
    const len = (stations[i + 1] - stations[i]).toFixed(0);
    text(xb - xa > 58 ? len + ' mm' : len, (xa + xb) / 2, yd + 13, xb - xa > 30 ? 11.5 : 10, COLORS.dim);
  }

  // diameter of each zone of the shaft, as a vertical dimension across it, where the zone is thick enough and
  // has a stretch free of the parts mounted on it (bearings, gear, pulley) to draw it in
  if (visible.shaft) {
    const covered = [];
    if (visible.bearingA) covered.push([g.xA - g.bA.w / 2, g.xA + g.bA.w / 2]);
    if (visible.bearingC) covered.push([g.xC - g.bC.w / 2, g.xC + g.bC.w / 2]);
    if (visible.gear) covered.push([g.xB - g.gear.w / 2, g.xB + g.gear.w / 2]);
    if (visible.pulley) covered.push([g.pulley.x - g.pulley.w / 2 - (g.pulley.hubLen || 0), g.pulley.x + g.pulley.w / 2 + (g.pulley.hubLen || 0)]);
    g.zones.forEach(([za, zb, r]) => {
      const hpx = 2 * r * s;
      if (hpx < 24) return;   // room for the two arrow heads
      // the widest stretch of this zone that no part covers
      let free = [[za, zb]];
      covered.forEach(([ca, cb]) => {
        free = free.flatMap(([fa, fb]) => (cb <= fa || ca >= fb ? [[fa, fb]] : [[fa, ca], [cb, fb]].filter(q => q[1] - q[0] > 0.5)));
      });
      const best = free.sort((p, q) => (q[1] - q[0]) - (p[1] - p[0]))[0];
      if (!best || (best[1] - best[0]) * s < 34) return;
      const x = X((best[0] + best[1]) / 2) - 8, yt = cy - r * s, yb = cy + r * s;
      arrow(x, cy, x, yt, COLORS.dim, 1);
      arrow(x, cy, x, yb, COLORS.dim, 1);
      text('Ø' + (2 * r).toFixed(0), x + 16, cy - r * s / 2, 11, COLORS.dim);
    });
  }

  // gear forces
  if (opts.forces && visible.gear) {
    // with the pinion shown the forces act at the pitch point of the mesh
    const pin = visible.pinion;
    const px = X(g.xB), py = Y(pin ? gear.r : gear.ra);
    const L = pin ? (g.pinion.yc + g.pinion.ra - gear.r) * s + 26 : 42;
    const La = pin ? Math.max(g.pinion.w, gear.w) * s / 2 + 34 : 54;
    const kr = forceLook(g.loads.Fr), ka = forceLook(g.loads.Fa), kt = forceLook(g.loads.Ft);
    const Lr = L * kr.long, Lax = La * ka.long;
    arrow(px, py - Lr, px, py, COLORS.force, ARROW_2D * kr.thick);
    text('Fr', px + 13, py - Lr + 4, 13, COLORS.force, true);
    arrow(px - Lax, py, px - 4, py, COLORS.force, ARROW_2D * ka.thick);
    text('Fa', px - Lax + 10, py - 10, 13, COLORS.force, true);
    style(two.makeCircle(px, py, 4 + 1.5 * kt.thick), COLORS.paper, COLORS.force, 1.6 * kt.thick);   // Ft: out of the page (+z)
    style(two.makeCircle(px, py, 1.2 + 0.4 * kt.thick), COLORS.force, COLORS.force, 1);
    text('Ft', px - 15, py - 14, 13, COLORS.force, true);
  }

  // ===================== END VIEW (looking along −x, z to the left) =====================
  const drv = visible.vbelt ? g.vbelt : null;                 // driven pulley of the V-belt drive, if shown
  // own scale, so a long centre distance does not shrink the side view
  const se0 = Math.min(s, (endW - 70) / (pl.R * 3.5), (endH - 90) / (2 * pl.R));
  const se = drv ? Math.min(se0, (endW - 80) / (pl.R + drv.C + drv.R2), (endH - 90) / (2 * Math.max(pl.R, drv.R2))) : se0;
  const R = pl.R * se;
  // side by side: pulley D at the right edge, level with the shaft; stacked: the drive centred under it
  const ex = stacked ? W / 2 + (drv ? (drv.C * se + drv.R2 * se - R) / 2 : 0) : W - 35 - R;
  const ey = stacked ? endY0 + endH / 2 - 4 : cy;
  const BELT = COLORS.belt;
  const beltW = Math.max(2.5, pl.depth * 0.6 * se);
  const rp = (pl.R - pl.depth / 2) * se;                      // pitch radius the belt runs on
  let pulls = null;                                           // [[x, y, ux, uy] for F2 (top), same for F1 (bottom)]

  if (drv) {
    part = 'vbelt';
    // open belt: the two outer tangents between the pitch circles (screen x = ex − z, screen y = ey − y)
    const Cpx = drv.C * se, R2 = drv.R2 * se, rp2 = Math.max(2, (drv.R2 - pl.depth / 2) * se);
    const a = Math.asin(Math.max(-1, Math.min(1, (rp2 - rp) / Cpx))), ca = Math.cos(a), sa = Math.sin(a);
    const ex2 = ex - Cpx;
    const top = [ex + rp * sa, ey - rp * ca, ex2 + rp2 * sa, ey - rp2 * ca];
    const bot = [ex + rp * sa, ey + rp * ca, ex2 + rp2 * sa, ey + rp2 * ca];
    line(top[0], top[1], top[2], top[3], BELT, beltW);
    line(bot[0], bot[1], bot[2], bot[3], BELT, beltW);

    style(two.makeCircle(ex2, ey, R2), COLORS.fill.driven, colorOf.vbelt, 1.5);
    if ((drv.R2 - pl.depth) * se > 3) {
      const gr2 = two.makeCircle(ex2, ey, (drv.R2 - pl.depth) * se);
      style(gr2, 'none', colorOf.vbelt, 0.9);
      gr2.dashes = [5, 4];
    }
    style(two.makeCircle(ex2, ey, Math.max(2, Math.min(drv.R2 * 0.3, g.d / 2) * se)), COLORS.fill.drivenHub, colorOf.vbelt, 1.2);
    line(ex2 - R2 - 10, ey, ex2 + R2 + 10, ey, COLORS.ink, 0.7, [14, 4, 3, 4]);
    line(ex2, ey - R2 - 10, ex2, ey + R2 + 10, COLORS.ink, 0.7, [14, 4, 3, 4]);

    // centre distance
    const yd2 = Math.min(ey + Math.max(R, R2) + 22, H - 20);
    line(ex, ey, ex, yd2 + 6, COLORS.muted, 0.7);
    line(ex2, ey, ex2, yd2 + 6, COLORS.muted, 0.7);
    arrow((ex + ex2) / 2, yd2, ex, yd2, COLORS.dim, 1);
    arrow((ex + ex2) / 2, yd2, ex2, yd2, COLORS.dim, 1);
    text(drv.C.toFixed(0) + ' mm', (ex + ex2) / 2, yd2 + 13, 11.5, COLORS.dim);
    if (opts.labels) text(t('drivenPulley'), ex2, ey - R2 - 16, 12, colorOf.vbelt, false, 600);

    // force arrows sit on the belts, near the middle, pointing away from pulley D
    const anchor = b => {
      const len = Math.hypot(b[2] - b[0], b[3] - b[1]) || 1;
      return [b[0] + (b[2] - b[0]) * 0.45, b[1] + (b[3] - b[1]) * 0.45, (b[2] - b[0]) / len, (b[3] - b[1]) / len];
    };
    pulls = [anchor(top), anchor(bot)];
    part = null;
  } else if (visible.pulley) {
    // drive hidden: just two belt stubs leaving towards +z (left), slightly converging
    const conv = 0.12, beltLen = pl.R * 1.5 * se;
    const tx = Math.sin(conv) * rp, ty = Math.cos(conv) * rp;
    const bx = ex - beltLen, byTop = ey - ty + Math.tan(conv) * (beltLen - tx), byBot = ey + ty - Math.tan(conv) * (beltLen - tx);
    line(ex - tx, ey - ty, bx, byTop, BELT, beltW);
    line(ex - tx, ey + ty, bx, byBot, BELT, beltW);
    pulls = [[bx, byTop, -Math.cos(conv), Math.sin(conv)], [bx, byBot, -Math.cos(conv), -Math.sin(conv)]];
  }

  if (visible.pulley) {
    part = 'pulley';
    style(two.makeCircle(ex, ey, R), COLORS.fill.pulley, colorOf.pulley, 1.5);
    const gr = two.makeCircle(ex, ey, (pl.R - pl.depth) * se);
    style(gr, 'none', colorOf.pulley, 0.9);
    gr.dashes = [5, 4];
    style(two.makeCircle(ex, ey, pl.rHub * se), COLORS.fill.pulleyHub, colorOf.pulley, 1.2);

    if (opts.labels) {
      text(t('pulleyD'), ex - R * 0.72 - 8, ey - R - 2, 12, colorOf.pulley, false, 600);
      // rotation arrow
      const ra = R * 0.72, arc = [];
      for (let a = -0.15; a <= 0.5; a += 0.05) arc.push([ex + ra * Math.cos(a), ey - ra * Math.sin(a)]);
      poly(arc, 'none', COLORS.ink, 1.2, false);
      const n = arc.length;
      arrow(arc[n - 2][0], arc[n - 2][1], arc[n - 1][0], arc[n - 1][1], COLORS.ink, 1.2);
    }
  }
  part = null;
  if (opts.forces && pulls && visible.pulley) {
    const [f2, f1] = pulls, k1 = forceLook(g.loads.F1), k2 = forceLook(g.loads.F2);
    const L2 = 40 * k2.long, L1 = 40 * k1.long;
    arrow(f2[0], f2[1], f2[0] + f2[2] * L2, f2[1] + f2[3] * L2, COLORS.force, ARROW_2D * k2.thick);
    text('F2', f2[0] + f2[2] * L2 * 0.5, f2[1] + f2[3] * L2 * 0.5 - 13, 13, COLORS.force, true);
    arrow(f1[0], f1[1], f1[0] + f1[2] * L1, f1[1] + f1[3] * L1, COLORS.force, ARROW_2D * k1.thick);
    text('F1', f1[0] + f1[2] * L1 * 0.5, f1[1] + f1[3] * L1 * 0.5 + 17, 13, COLORS.force, true);
  }
  if (visible.shaft) {
    part = 'shaft';
    style(two.makeCircle(ex, ey, g.d / 2 * se), COLORS.steel3, COLORS.ink, 1.2);
    const k = g.d * 0.13 * se;                                   // key
    style(two.makeRectangle(ex, ey + g.d / 2 * se, 2 * k, 2 * k), COLORS.paper, COLORS.ink, 1);
  }
  part = null;
  line(ex - R - 14, ey, ex + R + 14, ey, COLORS.ink, 0.7, [14, 4, 3, 4]);
  line(ex, ey - R - 14, ex, ey + R + 14, COLORS.ink, 0.7, [14, 4, 3, 4]);
  if (opts.labels) {
    arrow(ex, ey - R - 8, ex, ey - R - 30, COLORS.ink, 1.2);
    text('y', ex + 10, ey - R - 24, 12, COLORS.ink, true);
    text('z', ex - R - 20, ey + 14, 12, COLORS.ink, true);
  }

  texts.forEach(tx => { two.add(tx); tx.stroke = COLORS.paper; tx.linewidth = 3.5; });
  two.update();
  texts.forEach(tx => { const el = tx._renderer && tx._renderer.elem; if (el) { el.style.paintOrder = 'stroke'; el.style.strokeLinejoin = 'round'; } });
  // the SVG elements exist now: mark each with its component so a click can find it
  tagged.forEach(([shape, id]) => {
    const elem = shape._renderer && shape._renderer.elem;
    if (elem) { elem.dataset.part = id; elem.style.cursor = 'pointer'; }
  });
}

// ==================================================================
// view3d.js
// ==================================================================
/* 3D view (Three.js): scene, camera, the parts, the arrows and the animation. onSelect(id) is called on a click. */


let view3d = null;   // { rebuild(g), resize(), highlight() }

async function init3D(onSelect) {
  let THREE, OrbitControls;
  try {
    THREE = await import('three');
    ({ OrbitControls } = await import('three/addons/controls/OrbitControls.js'));
  } catch (err) {
    const msg = $('#msg3d');
    msg.hidden = false;
    msg.textContent = 'Three.js could not be loaded (check the internet connection): ' + err.message;
    return;
  }

  const host = $('#view3d');
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COLORS.sceneBg);
  const camera = new THREE.PerspectiveCamera(40, 1, 1, 10000);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  // left drag orbits, wheel zooms, middle or right drag pans
  controls.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.PAN, RIGHT: THREE.MOUSE.PAN };
  const canvas = renderer.domElement;

  // Zoom. A mouse wheel sends a few large steps (about 100 per notch); a touchpad sends a stream of very
  // small ones (two-finger scroll), or small ones with ctrlKey set (pinch). The same gain cannot suit both,
  // so the wheel is handled here: the distance to the orbit centre is scaled by the amount scrolled, with
  // a larger gain for the touchpad.
  controls.enableZoom = false;
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    const px = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 300 : 1);   // lines or pages, as pixels
    if (!px) return;
    const mouse = e.deltaMode !== 0 || (!e.ctrlKey && Number.isInteger(e.deltaY) && Math.abs(e.deltaY) >= 50);
    // per pixel scrolled: a touchpad scroll gets 5 times the mouse gain, a pinch more still
    const gain = mouse ? 0.0011 : e.ctrlKey ? 0.02 : 0.0055;
    const factor = Math.exp(Math.max(-0.5, Math.min(0.5, px * gain)));
    const offset = camera.position.clone().sub(controls.target);
    const dist = Math.max(15, Math.min(8000, offset.length() * factor));
    camera.position.copy(controls.target).add(offset.setLength(dist));
  }, { passive: false });
  // two fingers on a touch screen: OrbitControls does the pinch zoom, only while a finger is down
  controls.minDistance = 15;
  controls.maxDistance = 8000;
  canvas.addEventListener('pointerdown', e => { controls.enableZoom = e.pointerType === 'touch'; });
  ['pointerup', 'pointercancel'].forEach(ev => canvas.addEventListener(ev, () => { controls.enableZoom = false; }));
  canvas.addEventListener('mousedown', e => { if (e.button === 1) e.preventDefault(); });   // no browser auto-scroll

  // ---- view cube, top left: turns with the camera; a click on a face looks at the model from that side ----
  const cubeSize = 100;
  const cubeRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  cubeRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  cubeRenderer.setSize(cubeSize, cubeSize);
  cubeRenderer.domElement.className = 'viewcube';
  host.appendChild(cubeRenderer.domElement);
  const cubeScene = new THREE.Scene();
  const cubeCam = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
  cubeScene.add(new THREE.AmbientLight(0xffffff, 2.2));
  // faces in BoxGeometry order: +x, −x, +y, −y, +z, −z (x along the shaft from A to D, y up, z towards the belt)
  const FACES = [['cubeRight', [1, 0, 0]], ['cubeLeft', [-1, 0, 0]], ['cubeTop', [0, 1, 0]],
                 ['cubeBottom', [0, -1, 0]], ['cubeFront', [0, 0, 1]], ['cubeBack', [0, 0, -1]]];
  const faceTex = (key, hover) => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 128;
    const c = cv.getContext('2d');
    c.fillStyle = hover ? '#4f7fd6' : '#d8dde3';
    c.fillRect(0, 0, 128, 128);
    c.strokeStyle = '#6b7480'; c.lineWidth = 6; c.strokeRect(3, 3, 122, 122);
    c.fillStyle = hover ? '#ffffff' : '#2b3138';
    c.font = '700 30px system-ui, Segoe UI, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(t(key), 64, 64);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  let cubeLang = null, cubeHover = -1;
  const cubeMats = FACES.map(() => new THREE.MeshBasicMaterial());
  const paintCube = () => {
    cubeMats.forEach((m, i) => { if (m.map) m.map.dispose(); m.map = faceTex(FACES[i][0], i === cubeHover); m.needsUpdate = true; });
    cubeLang = t('cubeFront');
  };
  const cube = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 1.6), cubeMats);
  cube.add(new THREE.LineSegments(new THREE.EdgesGeometry(cube.geometry), new THREE.LineBasicMaterial({ color: 0x4a515a })));
  cubeScene.add(cube);
  const cubeRay = new THREE.Raycaster(), cubePtr = new THREE.Vector2();
  const cubeFaceAt = e => {
    const r = cubeRenderer.domElement.getBoundingClientRect();
    cubePtr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    cubeRay.setFromCamera(cubePtr, cubeCam);
    const hit = cubeRay.intersectObject(cube, false)[0];
    return hit ? hit.face.materialIndex : -1;
  };
  cubeRenderer.domElement.addEventListener('pointermove', e => {
    const i = cubeFaceAt(e);
    if (i !== cubeHover) { cubeHover = i; paintCube(); }
    cubeRenderer.domElement.style.cursor = i >= 0 ? 'pointer' : 'default';
  });
  cubeRenderer.domElement.addEventListener('pointerleave', () => { if (cubeHover >= 0) { cubeHover = -1; paintCube(); } });
  cubeRenderer.domElement.addEventListener('click', e => {
    const i = cubeFaceAt(e);
    if (i < 0) return;
    const dir = new THREE.Vector3(...FACES[i][1]);
    if (dir.y) {
      // straight down or up: keep the side the camera is on now, so the model is not turned round on screen
      const h = camera.position.clone().sub(controls.target).setY(0);
      if (h.lengthSq() < 1e-9) h.set(0, 0, 1);
      dir.addScaledVector(h.normalize(), 0.001);
    }
    // turn the camera round the orbit centre to the new side, over a short time (eased), at the same distance
    const from = camera.position.clone().sub(controls.target);
    camTween = { from: from.clone().normalize(), dist: from.length(), t0: performance.now(),
                 q: new THREE.Quaternion().setFromUnitVectors(from.clone().normalize(), dir.normalize()) };
  });
  let camTween = null;
  const TWEEN_MS = 500, qNow = new THREE.Quaternion(), qId = new THREE.Quaternion();
  controls.addEventListener('start', () => { camTween = null; });   // a drag by the user takes over
  const stepTween = () => {
    if (!camTween) return;
    const u = Math.min(1, (performance.now() - camTween.t0) / TWEEN_MS), e = u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u);
    qNow.slerpQuaternions(qId, camTween.q, e);
    camera.position.copy(controls.target).add(camTween.from.clone().applyQuaternion(qNow).multiplyScalar(camTween.dist));
    camera.lookAt(controls.target);
    if (u >= 1) camTween = null;
  };
  const drawCube = () => {
    if (cubeLang !== t('cubeFront')) paintCube();      // the face names follow the language
    cubeCam.position.copy(camera.position).sub(controls.target).setLength(6);
    cubeCam.quaternion.copy(camera.quaternion);
    cubeRenderer.render(cubeScene, cubeCam);
  };

  // the component a mesh belongs to: its own tag, or the tag of the mesh it is attached to
  const partOf = o => {
    for (; o; o = o.parent) if (o.userData && o.userData.part) return o.userData.part;
    return null;
  };
  const part3 = (mesh, id) => { mesh.userData.part = id; return mesh; };

  // a left click that did not turn into a drag selects the component under the pointer
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  let down = null;
  // (a second finger is a pinch, not a click)
  canvas.addEventListener('pointerdown', e => { down = e.button === 0 && e.isPrimary ? [e.clientX, e.clientY] : null; });
  canvas.addEventListener('pointerup', e => {
    if (!down || e.button !== 0) return;
    const moved = Math.hypot(e.clientX - down[0], e.clientY - down[1]);
    down = null;
    if (moved > (e.pointerType === 'touch' ? 10 : 4)) return;
    const r = canvas.getBoundingClientRect();
    ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects([spin, fixed, drive], true).find(h => partOf(h.object));
    onSelect(hit ? partOf(hit.object) : null);
  });

  // the selected component glows in the selection colour
  function highlight() {
    [spin, fixed, drive].forEach(grp => grp.traverse(o => {
      if (!o.material || !o.material.emissive) return;
      const on = !!selected && partOf(o) === selected;
      o.material.emissive.set(on ? COLORS.select : 0x000000);
      o.material.emissiveIntensity = on ? 0.5 : 1;
    }));
  }
  let lastTarget = '';

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a94a0, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(300, 500, 400);
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xffffff, 0.7);
  fill.position.set(-400, 100, -300);
  scene.add(fill);

  // root: local +Y is the shaft axis, mapped onto world +X
  const root = new THREE.Group();
  root.rotation.z = -Math.PI / 2;
  scene.add(root);
  const spin = new THREE.Group();      // rotating parts
  const fixed = new THREE.Group();     // bearing outer rings
  const drive = new THREE.Group();     // pinion (counter-rotating about its own axis)
  root.add(spin, fixed, drive);
  let pinionMesh = null;
  let gearPitch = 0.1;                 // angle between two teeth of gear B, rad
  let drivenMesh = null;               // driven pulley of the V-belt drive
  let beltRun = null;                  // belts and the marks that travel along them
  const markPos = new THREE.Vector3(), markObj = new THREE.Object3D();
  const overlay = new THREE.Group();   // arrows, labels, axes (world coordinates)
  scene.add(overlay);

  const mat = (color, extra) => new THREE.MeshStandardMaterial(Object.assign(
    { color, metalness: 0.45, roughness: 0.45 }, extra));
  const { tube, helicalGear, addWebHoles } = makeGeometry(THREE, mat);

  function label(str, color, size) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 128;
    const ctx = cv.getContext('2d');
    ctx.font = 'bold 76px system-ui, Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 10;
    ctx.strokeStyle = COLORS.paper;
    ctx.strokeText(str, 64, 68);
    ctx.fillStyle = color;
    ctx.fillText(str, 64, 68);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
    sp.scale.set(size, size, 1);
    sp.renderOrder = 10;
    return sp;
  }

  function clear(group) {
    group.traverse(o => {
      if (o.geometry) {
        if (o.geometry.userData.outline) o.geometry.userData.outline.dispose();
        o.geometry.dispose();
      }
      if (o.material) {
        if (o.material.map) o.material.map.dispose();
        o.material.dispose();
      }
    });
    group.clear();
  }

  const at = (mesh, x) => { mesh.position.y = x; return mesh; };   // place along the shaft axis

  function rebuild(g) {
    scene.background.set(COLORS.sceneBg);
    clear(spin); clear(fixed); clear(overlay); clear(drive);
    pinionMesh = null;
    drivenMesh = null;
    beltRun = null;
    gearPitch = 2 * Math.PI / g.gear.z;

    // keys (chavetas, DIN 6885): b × h for a shaft radius, the keyway it sits in, and the key itself
    const keySize = r => (r * 2 <= 22 ? [6, 6] : r * 2 <= 30 ? [8, 7] : r * 2 <= 38 ? [10, 8] : r * 2 <= 44 ? [12, 8] : r * 2 <= 50 ? [14, 9] : [16, 10]);
    // a stretch with the keyway cut in: the shaft section (a circle with a b × t1 notch at +x) extruded along it
    const slotted = (xa, xb, r, k, m) => {
      const a0 = Math.asin(k.b / 2 / r), sh = new THREE.Shape();
      sh.moveTo(r * Math.cos(a0), r * Math.sin(a0));
      sh.absarc(0, 0, r, a0, 2 * Math.PI - a0, false);
      sh.lineTo(r - k.t1, -k.b / 2);
      sh.lineTo(r - k.t1, k.b / 2);
      sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth: xb - xa, bevelEnabled: false, curveSegments: 48 });
      geo.rotateX(-Math.PI / 2);               // extruded along +z, turned to run along the shaft axis (y)
      geo.translate(0, xa, 0);
      return new THREE.Mesh(geo, m);
    };
    const keyMesh = k => {
      const keyMat = mat('#e0a83a', { metalness: 0.3, roughness: 0.5 });
      keyMat.depthTest = false; keyMat.transparent = true; keyMat.opacity = 0.9;
      const key = new THREE.Mesh(new THREE.BoxGeometry(k.h, k.len, k.b), keyMat);   // h radial (local x), len along the axis
      key.position.set(k.r - k.t1 + k.h / 2, k.x, 0);
      key.renderOrder = 10;
      return key;
    };

    if (visible.pinion) {
      const pn = g.pinion;
      pinionMesh = new THREE.Mesh(helicalGear(pn), mat(colorOf.pinion, { flatShading: true, side: THREE.DoubleSide }));
      pinionMesh.position.set(-pn.yc, pn.x, 0);        // local −X is world +Y: sits on top of B
      pinionMesh.userData = { ratio: g.gear.z / pn.z, pitchG: 2 * Math.PI / g.gear.z, part: 'pinion' };
      const stub = 50, rs = pn.rf * 0.55, ms = mat(colorOf.shaft, { metalness: 0.7, roughness: 0.35 });
      const motorShaft = new THREE.Mesh(new THREE.CylinderGeometry(rs, rs, stub, 32), ms);
      motorShaft.position.y = -(pn.w / 2 + stub / 2);
      pinionMesh.add(motorShaft);
      // the motor shaft goes on through the pinion, with its own keyway and key (hidden with the pinion)
      const [kb, kh] = keySize(rs), pk = { x: 0, len: pn.w * 0.9, r: rs, b: kb, h: kh, t1: 0.6 * kh };
      // 1 mm past each face of the pinion, so its end is not in the same plane as the pinion face (z-fighting)
      pinionMesh.add(slotted(-pn.w / 2 - 1, pn.w / 2 + 1, rs, pk, ms));
      if (opts.unions) pinionMesh.add(keyMesh(pk));
      drive.add(pinionMesh);
    }

    // parallel keys (chavetas longitudinales, DIN 6885): about 0.6 h deep in a keyway cut into the shaft, the
    // rest in the hub, so the torque passes from the shaft to gear B and pulley D. With Unions on they are drawn
    // through the hubs (no depth test, on top), to be seen turning with the shaft, whether or not the hubs are.
    const zoneAt = x => g.zones.find(z => x >= z[0] && x <= z[1]) || g.zones[0];
    const keys = [[g.gear.x, g.gear.w * 0.9], [g.pulley.x, g.pulley.w * 0.9]].map(([x, len]) => {
      const r = zoneAt(x)[2], [b, h] = keySize(r);
      return { x0: x - len / 2, x1: x + len / 2, x, len, r, b, h, t1: 0.6 * h };
    });

    if (visible.shaft) {
      const m = mat(colorOf.shaft, { metalness: 0.7, roughness: 0.35 });
      const cyl = (xa, xb, r) => part3(at(new THREE.Mesh(new THREE.CylinderGeometry(r, r, xb - xa, 48), m), (xa + xb) / 2), 'shaft');
      // each zone of one diameter, split where a keyway runs through it
      g.zones.forEach(([za, zb, r]) => {
        let x = za;
        keys.filter(k => k.x0 < zb && k.x1 > za).sort((p, q) => p.x0 - q.x0).forEach(k => {
          const ka = Math.max(za, k.x0), kb = Math.min(zb, k.x1);
          if (ka > x + 0.01) spin.add(cyl(x, ka, r));
          spin.add(part3(slotted(ka, kb, r, k, m), 'shaft'));
          x = kb;
        });
        if (zb > x + 0.01) spin.add(cyl(x, zb, r));
      });
    }

    if (opts.unions) keys.forEach(k => spin.add(part3(keyMesh(k), 'shaft')));


    if (visible.gear) {
      spin.add(part3(at(new THREE.Mesh(helicalGear(g.gear),
        mat(colorOf.gear, { flatShading: true, side: THREE.DoubleSide })), g.gear.x), 'gear'));
    }

    if (visible.pulley) {
      const pts = pulleyProfile(g.pulley).map(p => new THREE.Vector2(p[0], p[1]));
      const pulleyMesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 96),
        mat(colorOf.pulley, { flatShading: true, side: THREE.DoubleSide }));
      addWebHoles(pulleyMesh, g.pulley);
      spin.add(part3(at(pulleyMesh, g.pulley.x), 'pulley'));
    }

    // V-belt drive: the driven pulley on its own shaft at +z, and one belt loop per groove
    if (visible.vbelt) {
      const v = g.vbelt, pl = g.pulley;
      const depth2 = Math.max(1, Math.min(pl.depth, v.R2 * 0.4));
      const bore2 = Math.max(4, Math.min(pl.rBore, v.R2 * 0.3));
      const pl2 = Object.assign({}, pl, { R: v.R2, depth: depth2, rBore: bore2, rHub: Math.max(bore2 + 2, Math.min(pl.rHub, v.R2 * 0.55)) });
      const pts2 = pulleyProfile(pl2).map(p => new THREE.Vector2(p[0], p[1]));
      drivenMesh = new THREE.Mesh(new THREE.LatheGeometry(pts2, 96),
        mat(colorOf.vbelt, { flatShading: true, side: THREE.DoubleSide }));
      drivenMesh.position.set(0, pl.x, v.C);                    // local z is world z: the drive runs towards +z
      drivenMesh.userData = { ratio: pl.R / v.R2, part: 'vbelt' };
      addWebHoles(drivenMesh, pl2);
      drivenMesh.add(new THREE.Mesh(new THREE.CylinderGeometry(bore2, bore2, pl.w + 90, 32),
        mat(colorOf.shaft, { metalness: 0.7, roughness: 0.35 })));
      drive.add(drivenMesh);

      // belt centre line in the (y, z) plane: wrap on pulley D, tangent, wrap on the driven pulley, tangent back
      const r1 = pl.R - pl.depth / 2, r2 = Math.max(2, v.R2 - depth2 / 2);
      const a = Math.asin(Math.max(-1, Math.min(1, (r2 - r1) / v.C)));
      const loop = [];
      const arc = (r, zc, from, to) => {
        const n = Math.max(6, Math.ceil(Math.abs(to - from) / 0.12));
        for (let i = 0; i <= n; i++) {
          const th = from + (to - from) * i / n;
          loop.push([r * Math.cos(th), zc + r * Math.sin(th)]);
        }
      };
      const span = (p, q) => { for (let i = 1; i < 8; i++) loop.push([p[0] + (q[0] - p[0]) * i / 8, p[1] + (q[1] - p[1]) * i / 8]); };
      arc(r1, 0, -a, -Math.PI + a);
      const p1 = loop[loop.length - 1], q1 = [r2 * Math.cos(Math.PI + a), v.C + r2 * Math.sin(Math.PI + a)];
      span(p1, q1);
      arc(r2, v.C, Math.PI + a, -a);
      span(loop[loop.length - 1], loop[0]);

      const beltMat = mat(COLORS.belt3d, { metalness: 0.05, roughness: 0.95 });
      const tubeR = Math.max(1.5, pl.depth * 0.32), pitch = pl.w / pl.n;
      const curves = [];
      for (let i = 0; i < pl.n; i++) {
        const xg = pl.x - pl.w / 2 + pitch * (i + 0.5);
        // world (x, y, z) is local (−y, x, z) inside `root`
        const curve = new THREE.CatmullRomCurve3(loop.map(q => new THREE.Vector3(-q[0], xg, q[1])), true, 'centripetal');
        drive.add(part3(new THREE.Mesh(new THREE.TubeGeometry(curve, loop.length * 2, tubeR, 6, true), beltMat), 'vbelt'));
        curves.push(curve);
      }
      // light marks riding on the belts; the animation loop moves them along at the belt speed
      const len = curves[0].getLength();
      const per = Math.max(12, Math.min(48, Math.round(len / (tubeR * 9))));
      const marks = new THREE.InstancedMesh(new THREE.SphereGeometry(tubeR * 1.28, 10, 8),
        mat(COLORS.beltMark, { metalness: 0.05, roughness: 0.9 }), per * curves.length);
      marks.frustumCulled = false;
      marks.userData.part = 'vbelt';
      drive.add(marks);
      beltRun = { curves, len, per, r1, marks };
    }

    [['bearingA', g.bA], ['bearingC', g.bC]].forEach(([id, b]) => {
      if (!visible[id]) return;
      const ring = mat(colorOf[id], { metalness: 0.6, roughness: 0.3 });
      fixed.add(part3(at(new THREE.Mesh(tube(b.rOut - b.t, b.rOut, b.w), ring), b.x), id));
      spin.add(part3(at(new THREE.Mesh(tube(b.rIn, b.rIn + b.t, b.w), ring), b.x), id));
      const rBall = Math.min(b.rBall, b.w * 0.45);
      const count = Math.max(6, Math.floor(2 * Math.PI * b.rMid / (rBall * 2.5)));
      const ballGeo = new THREE.SphereGeometry(rBall, 20, 14);
      const ballMat = mat(COLORS.chrome, { metalness: 0.9, roughness: 0.15 });
      for (let i = 0; i < count; i++) {
        const a = i / count * Math.PI * 2;
        const ball = new THREE.Mesh(ballGeo, ballMat);
        ball.position.set(b.rMid * Math.cos(a), b.x, b.rMid * Math.sin(a));
        spin.add(part3(ball, id));
      }
    });

    // ---- overlay (world coordinates: x axis = shaft) ----
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const arrow3 = (dir, tip, len, color, name, force) => {
      const d = dir.clone().normalize();
      const look = forceLook(force);
      len *= look.long;
      const origin = tip.clone().addScaledVector(d, -len);
      // a round shaft and a cone head, so the arrow can be as thick as the force is large
      const rad = g.Rmax * ARROW_3D * look.thick, head = Math.min(len * 0.45, rad * 7);
      const m = new THREE.MeshBasicMaterial({ color });
      const turn = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d);
      const shaftMesh = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len - head, 16), m);
      shaftMesh.position.copy(origin).addScaledVector(d, (len - head) / 2);
      shaftMesh.quaternion.copy(turn);
      const headMesh = new THREE.Mesh(new THREE.ConeGeometry(rad * 2.6, head, 20), m);
      headMesh.position.copy(tip).addScaledVector(d, -head / 2);
      headMesh.quaternion.copy(turn);
      overlay.add(shaftMesh, headMesh);
      if (name && opts.labels) {
        const sp = label(name, color, lsz * 0.9);
        sp.position.copy(origin).addScaledVector(d, -lsz * 0.35);
        overlay.add(sp);
      }
    };
    const lsz = Math.max(22, g.Rmax * 0.28);

    if (opts.forces && visible.gear) {
      // with the pinion shown the forces act at the pitch point; lengthen the arrows so they stick out of it
      const pn = g.pinion, pin = visible.pinion, L = g.Rmax * 0.45;
      const tip = V(g.xB, pin ? g.gear.r : g.gear.ra, 0);
      arrow3(V(0, -1, 0), tip, L + (pin ? 2 * pn.r + pn.m : 0), COLORS.force, 'Fr', g.loads.Fr);
      arrow3(V(1, 0, 0), tip, L + (pin ? Math.max(pn.w, g.gear.w) / 2 : 0), COLORS.force, 'Fa', g.loads.Fa);
      arrow3(V(0, 0, 1), tip, L + (pin ? pn.ra : 0), COLORS.force, 'Ft', g.loads.Ft);
    }
    if (opts.forces && visible.pulley) {
      const rp = g.pulley.R - g.pulley.depth / 2, L = g.Rmax * 0.45;
      arrow3(V(0, 0, 1), V(g.xD, rp, g.pulley.R * 1.1 + L), L, COLORS.force, 'F2', g.loads.F2);
      arrow3(V(0, 0, 1), V(g.xD, -rp, g.pulley.R * 1.1 + L), L, COLORS.force, 'F1', g.loads.F1);
    }
    if (opts.labels) {
      const put = (id, str, x, r) => {
        if (!visible[id]) return;
        const sp = label(str, colorOf[id], lsz);
        sp.position.set(x, -(r + lsz * 0.6), 0);
        overlay.add(sp);
      };
      put('bearingA', 'A', g.xA, g.bA.rOut);
      put('gear', 'B', g.xB, g.gear.ra);
      put('bearingC', 'C', g.xC, g.bC.rOut);
      put('pulley', 'D', g.xD, g.pulley.R);

      const o = V(g.x0 - 30, 0, 0), al = g.Rmax * 0.4;
      [[V(1, 0, 0), 'x'], [V(0, 1, 0), 'y'], [V(0, 0, 1), 'z']].forEach(([d, n]) => {
        overlay.add(new THREE.ArrowHelper(d, o, al, COLORS.ink, al * 0.2, al * 0.09));
        const sp = label(n, COLORS.ink, lsz * 0.7);
        sp.position.copy(o).addScaledVector(d, al + lsz * 0.3);
        overlay.add(sp);
      });
    }

    // Outlines: a dark line along every sharp edge, so that parts of one flat colour still show where a
    // face ends and which one is in front. Belts and balls are round all over and get none.
    if (opts.edges) {
      const edgeMat = new THREE.LineBasicMaterial({ color: COLORS.edge, transparent: true, opacity: 0.6 });
      const solids = [];
      [spin, fixed, drive].forEach(grp => grp.traverse(o => {
        if (!o.isMesh || o.isInstancedMesh) return;
        const type = o.geometry.type;
        if (type === 'TubeGeometry' || type === 'SphereGeometry') return;
        solids.push(o);
      }));
      solids.forEach(o => o.add(new THREE.LineSegments(
        o.geometry.userData.outline || new THREE.EdgesGeometry(o.geometry, 24), edgeMat)));
    }
    highlight();
    // re-centre the orbit only when the model's centre moved, so a pan survives ordinary redraws
    const tgt = [(g.x0 + g.x1) / 2, 0, visible.vbelt ? g.vbelt.C / 2 : 0];
    if (tgt.join() !== lastTarget) { lastTarget = tgt.join(); controls.target.set(tgt[0], tgt[1], tgt[2]); }
  }

  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  const g0 = derive();
  if (visible.vbelt) {
    // stand back, up and to the front left (the bearing A end), so the whole belt drive is in view
    const dist = Math.max(g0.len, g0.Rmax * 2, g0.vbelt.C + g0.vbelt.R2 + g0.pulley.R) * 1.25;
    camera.position.set((g0.x0 + g0.x1) / 2 - dist * 0.85, dist * 0.42, g0.vbelt.C / 2 + dist * 0.75);
  } else {
    const dist = Math.max(g0.len, g0.Rmax * 2) * 1.9;
    camera.position.set((g0.x0 + g0.x1) / 2 - dist * 0.3, dist * 0.32, dist * 0.95);
  }
  resize();
  rebuild(g0);

  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = clock.getDelta();
    if (!host.clientWidth) return;                   // another tab is open: nothing to draw
    // the real angular speed of the shaft, slowed 50 times so the teeth can be followed, times the speed chosen
    if (opts.spin) {
      let step = dt * (SPEED_RPM * 2 * Math.PI / 60) / 50 * animSpeed;
      // A screen shows separate frames. If a tooth moved more than half the way to the next tooth between
      // two frames, the eye would pair it with the wrong tooth and the gear would seem to turn backwards
      // (the wagon wheel effect). The marks on the belt repeat too. So the step of one frame is held under
      // 0.4 of the smallest repeat: the speed still grows with the shaft speed, then levels off.
      let repeat = gearPitch;
      if (beltRun) repeat = Math.min(repeat, beltRun.len / beltRun.per / beltRun.r1);
      const limit = 0.4 * repeat;
      step = limit * Math.tanh(step / limit);
      spin.rotation.y += step;
    }
    if (pinionMesh) {                                // keep the teeth in mesh with gear B
      const u = pinionMesh.userData;
      pinionMesh.rotation.y = -(spin.rotation.y - Math.PI + 0.5 * u.pitchG) * u.ratio;
    }
    if (drivenMesh) drivenMesh.rotation.y = spin.rotation.y * drivenMesh.userData.ratio;   // same direction as pulley D
    if (beltRun) {
      // belt travel = pulley D angle × pitch radius; the top strand runs from pulley D to the driven pulley
      const { curves, len, per, r1, marks } = beltRun;
      const shift = spin.rotation.y * r1 / len;
      let k = 0;
      curves.forEach(curve => {
        for (let i = 0; i < per; i++) {
          let u = (i / per - shift) % 1;
          if (u < 0) u += 1;
          curve.getPointAt(u, markPos);
          markObj.position.copy(markPos);
          markObj.updateMatrix();
          marks.setMatrixAt(k++, markObj.matrix);
        }
      });
      marks.instanceMatrix.needsUpdate = true;
    }
    stepTween();
    controls.update();
    renderer.render(scene, camera);
    drawCube();
  });

  view3d = { rebuild, resize, highlight };
}

// ==================================================================
// ui.js
// ==================================================================
/* The page around the views: the cards of variables, the toolbar buttons, the theme, the loads list,
 * the language, and selecting a component.
 */


function buildUI() {
  setLocatedBearing(() => (P.shaft.fixed === 1 ? 'C' : 'A'));
  const host = $('#components');
  SCHEMA.forEach(comp => {
    const card = document.createElement('section');
    card.className = 'card';
    card.style.setProperty('--swatch', colorOf[comp.id]);
    if (comp.noToggle) card.classList.add('plain');   // not a component: no colour bar

    const head = document.createElement('div');
    head.className = 'card-head';
    const h = document.createElement('h2');
    h.dataset.i18n = 'c.' + comp.id;
    head.appendChild(h);

    if (!comp.noToggle) {
      const lab = document.createElement('label');
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = visible[comp.id];
      card.classList.toggle('hidden-part', !visible[comp.id]);
      cb.addEventListener('change', () => {
        visible[comp.id] = cb.checked;
        card.classList.toggle('hidden-part', !cb.checked);
        refresh();
      });
      // an eye instead of a word: open and coloured when the part is drawn, crossed and grey when hidden
      lab.className = 'eye';
      lab.dataset.i18nTitle = 'show';
      cb.dataset.i18nLabel = 'show';
      lab.append(cb);
      lab.insertAdjacentHTML('beforeend', ICON.eye + ICON.eyeOff);
      head.appendChild(lab);
    }

    const reset = document.createElement('button');
    reset.type = 'button';
    // a circular arrow instead of the word, which is long in Spanish; the word is the tooltip
    reset.className = 'icon-btn';
    reset.innerHTML = ICON.reset;
    reset.dataset.i18nTitle = 'reset';
    reset.dataset.i18nLabel = 'reset';
    reset.addEventListener('click', () => {
      inputs.filter(i => i.row.parentNode === card)
        .forEach(i => { if (!locked[i.comp][i.key]) P[i.comp][i.key] = i.p.def; });
      syncInputs();
      refresh();
    });
    head.appendChild(reset);
    card.appendChild(head);
    cards[comp.id] = card;

    comp.params.forEach(p => {
      const row = document.createElement('div');
      row.className = 'param';
      const name = document.createElement('span');
      name.dataset.i18n = 'p.' + comp.id + '.' + p.key;
      // a variable with a list of choices gets a drop-down list in place of the slider and the number box;
      // its value is still a number (the index of the choice), so fixing, saving and the checks work the same
      let range, number;
      if (p.options) {
        range = number = document.createElement('select');
        range.className = 'choice';
        p.options.forEach((label, k) => {
          const o = document.createElement('option');
          o.value = String(k);
          if (T['opt.' + label]) o.dataset.i18n = 'opt.' + label;   // a word to translate; a letter stays as it is
          o.textContent = label;
          range.appendChild(o);
        });
        range.value = String(P[comp.id][p.key]);
      } else {
        range = document.createElement('input');
        range.type = 'range';
        number = document.createElement('input');
        number.type = 'number';
        range.min = p.min; range.max = p.max;   // the slider has a range; the number box takes any value
        [range, number].forEach(el => { el.step = p.step; el.value = P[comp.id][p.key]; });
      }

      const set = (raw, from) => {
        if (locked[comp.id][p.key] || unknown[comp.id][p.key]) return;
        let v = parseFloat(raw);
        if (!isFinite(v)) return;
        if (p.options || from === range) v = Math.min(p.max, Math.max(p.min, v));
        P[comp.id][p.key] = v;
        if (from !== range) range.value = v;
        if (from !== number) number.value = v;
        refresh();
      };
      if (p.options) {
        range.addEventListener('change', () => set(range.value, range));
      } else {
        range.addEventListener('input', () => set(range.value, range));
        number.addEventListener('input', () => set(number.value, number));
        number.addEventListener('change', () => { number.value = P[comp.id][p.key]; });
      }

      const fixBtn = document.createElement('button');
      fixBtn.type = 'button';
      fixBtn.className = 'fix';
      // the question mark, left of the pin: "I do not know this one", the app finds it (solve.js).
      // A drop-down list has none: it already offers its own automatic choice.
      let unkBtn = null;
      if (!p.options) {
        unkBtn = document.createElement('button');
        unkBtn.type = 'button';
        unkBtn.className = 'unk';
      }
      const entry = { comp: comp.id, key: p.key, p, range, number, fixBtn, unkBtn, row };
      // a variable is fixed, unknown or neither: turning one on turns the other off
      fixBtn.addEventListener('click', () => {
        locked[comp.id][p.key] = !locked[comp.id][p.key];
        if (locked[comp.id][p.key]) unknown[comp.id][p.key] = false;
        applyLock(entry);
        refresh();
      });
      if (unkBtn) {
        unkBtn.addEventListener('click', () => {
          unknown[comp.id][p.key] = !unknown[comp.id][p.key];
          if (unknown[comp.id][p.key]) locked[comp.id][p.key] = false;
          applyLock(entry);
          refresh();
        });
      }

      if (p.options) row.append(name, range, fixBtn);
      else row.append(name, range, number, unkBtn, fixBtn);
      // a link to where the value is looked up (the bearing catalogue for C), at the right of the label
      if (p.link) {
        const a = document.createElement('a');
        a.className = 'param-link';
        a.href = p.link;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.dataset.i18n = 'skfLink';
        a.dataset.i18nTitle = 'skfLinkTip';
        a.textContent = t('skfLink');
        a.title = t('skfLinkTip');
        row.append(a);
      }
      card.appendChild(row);
      inputs.push(entry);
      applyLock(entry);
    });

    host.appendChild(card);
  });
  // move the inputs that belong with another part into that part's card; a card left empty is dropped
  Object.keys(HOME).forEach(id => {
    const i = inputs.find(x => x.comp + '.' + x.key === id);
    if (i && cards[HOME[id]]) cards[HOME[id]].appendChild(i.row);
  });
  // the material lists always close their card
  inputs.filter(i => i.key === 'mat').forEach(i => i.row.parentNode.appendChild(i.row));
  // order of the cards in the sidebar
  ['drive', 'shaft', 'layout', 'bearingA', 'pinion', 'gear', 'design', 'bearingC', 'given', 'pulley', 'vbelt']
    .forEach(id => { if (cards[id]) host.appendChild(cards[id]); });
  SCHEMA.forEach(c => {
    if (!cards[c.id].querySelector('.param')) { cards[c.id].remove(); delete cards[c.id]; }
  });

  // every card (components and loads) collapses to its title; collapsed by default
  const allCards = [...document.querySelectorAll('.card')];
  const expandBtn = $('#btnExpand');
  const setCollapsed = (card, on) => {
    card.classList.toggle('collapsed', on);
    card.querySelector('h2').setAttribute('aria-expanded', String(!on));
    updateExpandButton();
  };
  allCards.forEach(card => {
    const title = card.querySelector('h2');
    title.tabIndex = 0;
    title.setAttribute('role', 'button');
    const toggle = () => setCollapsed(card, !card.classList.contains('collapsed'));
    title.addEventListener('click', toggle);
    title.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
    setCollapsed(card, true);
  });
  expandBtn.addEventListener('click', () => {
    const anyCollapsed = allCards.some(c => c.classList.contains('collapsed'));
    allCards.forEach(c => setCollapsed(c, !anyCollapsed));
  });

  $('#btnReset').innerHTML = ICON.reset;
  $('#btnReset').addEventListener('click', () => {
    SCHEMA.forEach(c => c.params.forEach(p => { if (!locked[c.id][p.key]) P[c.id][p.key] = p.def; }));
    setAnimSpeed(ANIM_SPEED_DEFAULT);
    $('#selSpeed').value = String(animSpeed);
    syncInputs();
    refresh();
  });
  // Export / Import: every variable with its value and whether it is fixed, to be found (?) or free
  $('#btnExport').addEventListener('click', exportVariables);
  $('#btnImport').addEventListener('click', () => { $('#fileImport').value = ''; $('#fileImport').click(); });
  $('#fileImport').addEventListener('change', e => { const file = e.target.files && e.target.files[0]; if (file) importVariables(file); });
  PRESETS.forEach(pr => {
    const o = document.createElement('option');
    o.value = pr.id;
    o.dataset.i18n = 'preset.' + pr.id;
    $('#selPreset').appendChild(o);
  });
  $('#selPreset').addEventListener('change', e => {
    const preset = PRESETS.find(pr => pr.id === e.target.value);
    if (preset) applyVariables(presetVariables(preset));
  });
  $('#btnTheme').addEventListener('click', () => { markThemeChosen(); setTheme(theme === 'dark' ? 'light' : 'dark'); });
  // with no choice stored, follow the system when it switches between light and dark
  if (systemDark && systemDark.addEventListener) {
    systemDark.addEventListener('change', e => { if (!themeChosen) setTheme(e.matches ? 'dark' : 'light'); });
  }
  const speedSel = $('#selSpeed');
  for (let i = 1; i <= 10; i++) {
    const o = document.createElement('option');
    o.value = String(i / 10);
    o.textContent = (i / 10).toFixed(1) + ' ×';
    speedSel.appendChild(o);
  }
  speedSel.value = String(animSpeed);
  speedSel.addEventListener('change', () => { setAnimSpeed(Number(speedSel.value)); saveState(); });
  $('#btnPlay').addEventListener('click', () => {
    opts.spin = !opts.spin;
    updatePlayButton();
    refresh();
  });
  // which views the Visual tab shows: both, only the 3D one or only the 2D one (kept between visits)
  const viewsSel = $('#selViews');
  const showViews = v => {
    $('#pane3d').hidden = v === '2d';
    $('#pane2d').hidden = v === '3d';
    try { localStorage.setItem('shaftViews', v); } catch (e) { /* storage unavailable */ }
  };
  try { viewsSel.value = localStorage.getItem('shaftViews') || 'both'; } catch (e) { /* storage unavailable */ }
  if (!viewsSel.value) viewsSel.value = 'both';
  showViews(viewsSel.value);
  viewsSel.addEventListener('change', () => showViews(viewsSel.value));
  [['#optForces', 'forces'], ['#optLabels', 'labels'], ['#optEdges', 'edges'], ['#optUnions', 'unions']].forEach(([sel, key]) => {
    $(sel).checked = opts[key];
    $(sel).addEventListener('change', e => { opts[key] = e.target.checked; refresh(); });
  });
}

// the toolbar buttons are icons only; their words are the tooltips
function updateExpandButton() {
  const b = $('#btnExpand');
  const expand = !!document.querySelector('.card.collapsed');
  b.innerHTML = expand ? ICON.expand : ICON.collapse;
  b.title = t(expand ? 'expandAll' : 'collapseAll');
  b.setAttribute('aria-label', b.title);
}

// ---- Export and Import of the variables ----
const EXPORT_APP = 'shaft-design-variables';
const stateOf = (c, k) => (locked[c][k] ? 'fixed' : unknown[c][k] ? 'unknown' : 'free');
function exportVariables() {
  const variables = {};
  SCHEMA.forEach(c => {
    variables[c.id] = {};
    c.params.forEach(p => { variables[c.id][p.key] = { value: P[c.id][p.key], state: stateOf(c.id, p.key) }; });
  });
  const now = new Date(), pad = n => String(n).padStart(2, '0');
  const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`;
  const json = JSON.stringify({ app: EXPORT_APP, version: 1, saved: now.toISOString(), variables }, null, 2);
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `shaft-variables_${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function ioMessage(text, bad) {
  const m = $('#ioMsg');
  m.textContent = text;
  m.classList.toggle('bad', !!bad);
  m.hidden = false;
  clearTimeout(ioMessage.timer);
  ioMessage.timer = setTimeout(() => { m.hidden = true; }, 8000);
}
// Variables that are not given keep their value and state; values are taken as typed (a list choice
// must be one of its items), states as saved (a list choice is never to be found).
function applyVariables(variables) {
  let n = 0, nFixed = 0, nUnk = 0;
  SCHEMA.forEach(c => c.params.forEach(p => {
    const e = variables[c.id] && variables[c.id][p.key];
    if (!e || typeof e !== 'object') return;
    const v = Number(e.value);
    if (isFinite(v)) P[c.id][p.key] = p.options ? Math.min(p.max, Math.max(p.min, Math.round(v))) : v;
    locked[c.id][p.key] = e.state === 'fixed';
    unknown[c.id][p.key] = e.state === 'unknown' && !p.options;
    n++;
    if (locked[c.id][p.key]) nFixed++;
    if (unknown[c.id][p.key]) nUnk++;
  }));
  syncInputs();
  inputs.forEach(applyLock);
  refresh();
  return { n, nFixed, nUnk };
}
// the list names a preset only while every variable is still as that preset has it
function syncPreset() {
  const same = PRESETS.find(pr => {
    const vars = presetVariables(pr);
    return Object.keys(vars).every(c => Object.keys(vars[c]).every(k => vars[c][k].value === P[c][k] && vars[c][k].state === stateOf(c, k)));
  });
  $('#selPreset').value = same ? same.id : '';
}
function importVariables(file) {
  const reader = new FileReader();
  reader.onload = () => {
    let data = null;
    try { data = JSON.parse(reader.result); } catch (e) { /* not JSON */ }
    if (!data || data.app !== EXPORT_APP || typeof data.variables !== 'object' || !data.variables) {
      ioMessage(t('importBad').replace('{file}', file.name), true);
      return;
    }
    const { n, nFixed, nUnk } = applyVariables(data.variables);
    ioMessage(t('importDone').replace('{n}', n).replace('{file}', file.name).replace('{fixed}', nFixed).replace('{unk}', nUnk));
  };
  reader.onerror = () => ioMessage(t('importBad').replace('{file}', file.name), true);
  reader.readAsText(file);
}

// the animation toggle shows what a click will do: pause while running, play while paused
function updatePlayButton() {
  const b = $('#btnPlay');
  b.innerHTML = opts.spin ? ICON.pause : ICON.play;
  b.setAttribute('aria-label', t(opts.spin ? 'pause' : 'play'));
  b.setAttribute('aria-pressed', String(opts.spin));
  b.title = t(opts.spin ? 'animOn' : 'animOff');
}

// a fixed variable has its slider and number box disabled and its pin lit; an unknown one too, with its
// question mark lit, and the slider shows the value the app found
function applyLock(i) {
  const on = locked[i.comp][i.key], unk = unknown[i.comp][i.key];
  i.range.disabled = i.number.disabled = on || unk;
  i.row.classList.toggle('fixed', on);
  i.row.classList.toggle('unknown', unk);
  i.fixBtn.setAttribute('aria-pressed', String(on));
  // a pin: lit when the variable is fixed; the word is the tooltip
  if (!i.fixBtn.firstChild) i.fixBtn.innerHTML = ICON.pin;
  i.fixBtn.title = t(on ? 'fixed' : 'fix');
  i.fixBtn.setAttribute('aria-label', i.fixBtn.title);
  if (i.unkBtn) {
    if (!i.unkBtn.firstChild) i.unkBtn.innerHTML = ICON.unknown;
    i.unkBtn.setAttribute('aria-pressed', String(unk));
    i.unkBtn.title = t(unk ? 'unknownOn' : 'unknownOff');
    i.unkBtn.setAttribute('aria-label', i.unkBtn.title);
  }
}

// light / dark: swap the palette, repaint the cards, and redraw everything
function updateThemeButton() {
  const b = $('#btnTheme');
  // only the icon of the theme a click switches to; its name is the tooltip
  b.innerHTML = theme === 'dark' ? ICON.sun : ICON.moon;
  b.title = t(theme === 'dark' ? 'light' : 'dark');
  b.setAttribute('aria-label', b.title);
  b.setAttribute('aria-pressed', String(theme === 'dark'));
}
function setTheme(next) {
  setThemeName(next);
  SCHEMA.forEach(c => {
    colorOf[c.id] = COLORS.comp[c.id];
    if (cards[c.id]) cards[c.id].style.setProperty('--swatch', colorOf[c.id]);
  });
  updateThemeButton();
  refresh();
}

// the diameter list of the V-belt rated-power table follows the section in use
let dTabSec = null;
function syncTableDiameters() {
  const i = inputs.find(x => x.comp === 'vbelt' && x.key === 'dTab');
  if (!i) return;
  const { sec } = vbeltDesign();
  const rows = EQ.V_BELT_POWER[sec];
  if (P.vbelt.dTab > rows.length) P.vbelt.dTab = 0;
  if (sec !== dTabSec) {
    dTabSec = sec;
    const o0 = document.createElement('option');
    o0.value = '0'; o0.dataset.i18n = 'opt.dauto'; o0.textContent = t('opt.dauto');
    i.range.replaceChildren(o0, ...rows.map((r, k) => {
      const o = document.createElement('option');
      o.value = String(k + 1);
      o.textContent = `${sec}: ${r[0].toFixed(1)} in (${Math.round(r[0] * 25.4)} mm)` + (k === rows.length - 1 ? ' +' : '');
      return o;
    }));
  }
  i.range.value = String(P.vbelt.dTab);
}

let lenSec = null;
function syncBeltLengths() {
  const i = inputs.find(x => x.comp === 'vbelt' && x.key === 'len');
  if (!i) return;
  const { sec } = vbeltDesign();
  const sizes = EQ.V_BELT_CIRCUMFERENCES[sec];
  if (P.vbelt.len > sizes.length) P.vbelt.len = 0;
  if (sec !== lenSec) {
    lenSec = sec;
    const o0 = document.createElement('option');
    o0.value = '0'; o0.dataset.i18n = 'opt.lenAuto'; o0.textContent = t('opt.lenAuto');
    i.range.replaceChildren(o0, ...sizes.map((L, k) => {
      const o = document.createElement('option');
      o.value = String(k + 1); o.textContent = sec + L;
      return o;
    }));
  }
  i.range.value = String(P.vbelt.len);
}

function syncInputs() {
  inputs.forEach(i => { i.range.value = i.number.value = P[i.comp][i.key]; });
}

function updateReadout(g) {
  // inputs that only apply to some choices (showIf): hidden for the others
  inputs.forEach(i => { if (i.p.showIf) i.row.style.display = i.p.showIf(P[i.comp]) ? '' : 'none'; });
  syncTableDiameters();
  syncBeltLengths();
  // the located bearing and the floating one, as chosen (shaft card)
  const roleA = t(P.shaft.fixed === 1 ? 'roleFloating' : 'roleLocated'), roleC = t(P.shaft.fixed === 1 ? 'roleLocated' : 'roleFloating');
  $('#subtitle').textContent = t('subtitle').replace('{kW}', P.drive.kW).replace('{n}', P.drive.n).replace('{roleA}', roleA).replace('{roleC}', roleC);
  // the card titles hold the role too (t() fills it in): set again when the choice changes
  document.querySelectorAll('[data-i18n="c.bearingA"], [data-i18n="c.bearingC"]').forEach(h => { h.textContent = t(h.dataset.i18n); });
  const L = g.loads;
  const rows = [
    [t('rTorque'), L.torque.toFixed(1) + ' N m'],
    [t('rFt'), L.Ft.toFixed(0) + ' N'],
    [t('rFr'), L.Fr.toFixed(0) + ' N'],
    [t('rFa'), L.Fa.toFixed(0) + ' N'],
    [t('rBelt'), L.belt.toFixed(0) + ' N'],
    [t('rF1'), L.F1.toFixed(0) + ' N'],
    [t('rF2'), L.F2.toFixed(0) + ' N'],
    [t('rPeak').replace('{k}', P.drive.peak), L.peakTorque.toFixed(1) + ' N m'],
    [t('rModule'), g.gear.m.toFixed(2) + ' mm'],
    [t('rPinionD'), (2 * g.pinion.r).toFixed(1) + ' mm'],
    [t('rPinionN').replace('{i}', (g.gear.z / g.pinion.z).toFixed(3)), (SPEED_RPM * g.gear.z / g.pinion.z).toFixed(0) + ' rpm'],
    [t('rLength'), g.len.toFixed(0) + ' mm'],
  ];
  $('#loadsList').innerHTML = rows.map(r => `<div class="row"><span>${r[0]}</span><b>${r[1]}</b></div>`).join('');
}

// open the card of a variable, bring its row into view and flash it
function goToVariable(id) {
  const inp = inputs.find(i => i.comp + '.' + i.key === id);
  if (!inp) return;
  if (narrow.matches) showTab('vars');
  else if (document.body.classList.contains('no-vars')) $('#btnVars').click();
  const card = inp.row.closest('.card');
  if (card && card.classList.contains('collapsed')) card.querySelector('h2').click();
  inp.row.scrollIntoView({ block: 'center', behavior: 'smooth' });
  inp.row.classList.remove('flash');
  void inp.row.offsetWidth;
  inp.row.classList.add('flash');
}

// Select a component (its id in SCHEMA) or nothing: its card is marked and opened, and both views redraw it
function select(id) {
  setSelected(id && cards[id] ? id : null);
  Object.keys(cards).forEach(k => cards[k].classList.toggle('selected', k === selected));
  if (selected) {
    const card = cards[selected];
    card.classList.remove('collapsed');
    card.querySelector('h2').setAttribute('aria-expanded', 'true');
    updateExpandButton();
    if (card.offsetParent) card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    else cardToShow = card;                        // picked in the Visual tab: shown when Variables is opened
  }
  draw2D(derive());
  if (view3d) view3d.highlight();
}

// language: fill every [data-i18n] element, then redraw the generated text (loads, calculations, 2D labels)
function applyLang() {
  document.documentElement.lang = lang;
  document.title = t('docTitle');
  updatePlayButton();
  updateThemeButton();
  inputs.forEach(applyLock);
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
  document.querySelectorAll('[data-i18n-label]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nLabel)); });
  // the button carries the flag in use, the list offers the other languages
  document.querySelectorAll('#langMenu button').forEach(b => {
    b.hidden = b.dataset.lang === lang;
    if (b.hidden) $('#btnLang').replaceChildren(b.querySelector('svg').cloneNode(true));
  });
  $('#btnLang').title = t('language');
  $('#btnLang').setAttribute('aria-label', t('language') + ': ' + $(`#langMenu [data-lang="${lang}"] span`).textContent);
  updateExpandButton();
  refresh();
}

// ---- tabs ----
// Wide screens: Visual, Calculations and Share are tabs, next to the columns of variables and loads.
// Narrow screens: all five are tabs and one is shown at a time (style.css reads body[data-tab]).
const narrow = window.matchMedia('(max-width: 950px)');   // the same width as in style.css
const TABS = {
  vars: ['#tabBtnVars', '#sidebar'], loads: ['#tabBtnLoads', '#loads'],
  visual: ['#tabBtnVisual', '#tabVisual'], calc: ['#tabBtnCalc', '#tabCalc'],
  share: ['#tabBtnShare', '#tabShare'],
};
let tab = 'visual', mainTab = 'visual';   // open tab on narrow screens; on wide ones
let cardToShow = null;                  // card of a part selected while the variables were hidden
const tabScroll = {};                   // how far down each tab was left
function applyTab() {
  const current = narrow.matches ? tab : mainTab;
  document.body.dataset.tab = tab;
  Object.keys(TABS).forEach(k => $(TABS[k][0]).setAttribute('aria-selected', String(k === current)));
  $('#tabVisual').hidden = mainTab !== 'visual';
  $('#tabCalc').hidden = mainTab !== 'calc';
  $('#tabShare').hidden = mainTab !== 'share';
}
// the address of this page, as a QR code and as a link
function drawShare() {
  const url = window.location.href;
  $('#shareLink').href = url;
  $('#shareLink').textContent = url;
  $('#shareQr').hidden = typeof qrcode === 'undefined';       // the library did not load: the link is still there
  if ($('#shareQr').hidden) return;
  const qr = qrcode(0, 'M');                                  // 0: the smallest size that holds the address
  qr.addData(url);
  qr.make();
  $('#shareQr').innerHTML = qr.createSvgTag({ cellSize: 4, margin: 16, scalable: true });
}
function showTab(next) {
  const from = narrow.matches ? tab : mainTab;
  if (next === from) return;
  tabScroll[from] = $(TABS[from][1]).scrollTop;
  tab = next;
  if (next !== 'vars' && next !== 'loads') mainTab = next;
  if (next === 'share') drawShare();
  applyTab();
  $(TABS[next][1]).scrollTop = tabScroll[next] || 0;
  if (next === 'vars' && cardToShow) { cardToShow.scrollIntoView({ block: 'nearest' }); cardToShow = null; }
}

// the two side columns (variables; loads and checks) can be hidden to leave only the views
function applyPanels() {
  document.body.classList.toggle('no-vars', !opts.showVars);
  document.body.classList.toggle('no-loads', !opts.showLoads);
  $('#btnVars').setAttribute('aria-pressed', String(opts.showVars));
  $('#btnLoads').setAttribute('aria-pressed', String(opts.showLoads));
}

// ==================================================================
// main.js
// ==================================================================
/* Parametric shaft assembly: bearing A, helical gear B, bearing C, V-belt pulley D.
 * All dimensions in mm. x = shaft axis, y = up, z = towards the viewer (as in the figure).
 * 3D: Three.js   2D: Two.js
 *
 * This file only starts the app and says what a redraw is. The rest lives in:
 *   i18n.js        texts in three languages          schema.js      cards, sliders, colours, icons
 *   state.js       values, theme, storage            model.js       geometry, loads, belt, shaft strength
 *   checks.js      design checks and valid ranges    mathtext.js    fractions, symbol links, LaTeX
 *   calc.js        the Calculations tab              ui.js          cards, buttons, language, selection
 *   solve.js       finds the unknown (?) variables   shaftdiagram.js  shear and moment diagrams
 *   view2d.js      2D drawings                       view3d.js      3D scene (with geometry3d.js)
 *   arrows.js      size of the force arrows
 * equations.js (EQ) and tables.js (TABLES, TableFigure) are plain scripts loaded before this one.
 */


let bandTimer = 0;
function scheduleBands() {
  clearTimeout(bandTimer);
  bandTimer = setTimeout(() => { const a = anchorOf(); updateBands(); annotateCalc(); restoreAnchor(a); }, 140);   // ranges first: the steps list them
}

// the table figures fit their boxes to the printed numbers once their images are read: draw them again then
window.addEventListener('tablefigs-ready', () => redrawAll());

let pending = false;
function redrawAll() {
  if (pending) return;
  pending = true;
  // next frame, or after a short delay when the tab is in the background and frames are paused
  let done = false;
  const run = () => {
    if (done) return;
    done = true;
    pending = false;
    // the unknown variables first: everything else is worked from the values found for them
    if (Object.keys(solveUnknowns()).length) syncInputs();
    saveState();
    const g = derive();
    updateReadout(g);
    syncPreset();
    updateCalc(g);
    draw2D(g);
    if (view3d) view3d.rebuild(g);
    scheduleBands();
  };
  requestAnimationFrame(run);
  setTimeout(run, 150);
}

function openLangMenu(on) {
  $('#langMenu').hidden = !on;
  $('#btnLang').setAttribute('aria-expanded', String(on));
}
$('#btnLang').addEventListener('click', () => openLangMenu($('#langMenu').hidden));
document.querySelectorAll('#langMenu button').forEach(b => {
  b.addEventListener('click', () => {
    setLang(b.dataset.lang);
    applyLang();
    openLangMenu(false);
    $('#btnLang').focus();
  });
});
// a press anywhere else, or Escape, closes the list
document.addEventListener('pointerdown', e => { if (!e.target.closest('.langs')) openLangMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || $('#langMenu').hidden) return;
  openLangMenu(false);
  $('#btnLang').focus();
});

// clicking a check opens the Calculations tab at the item that works it out
$('#checksList').addEventListener('click', e => {
  const btn = e.target.closest('[data-check]');
  if (!btn) return;
  $('#tabBtnCalc').click();
  const item = document.getElementById('check-' + btn.dataset.check);
  if (!item) return;
  item.scrollIntoView({ block: 'center' });
  item.classList.remove('flash');
  void item.offsetWidth;            // restart the highlight if it is clicked twice
  item.classList.add('flash');
});

[['#btnVars', 'showVars'], ['#btnLoads', 'showLoads']].forEach(([sel, key]) => {
  $(sel).addEventListener('click', () => {
    opts[key] = !opts[key];
    applyPanels();
    refresh();
  });
});
applyPanels();

$('#calcList').addEventListener('click', e => {
  const copy = e.target.closest('.copy-eq');
  if (copy) { copyLatex(copy); return; }
  const sym = e.target.closest('.sym[data-var]');
  if (sym) { goToVariable(sym.dataset.var); return; }
  const calc = e.target.closest('.sym[data-step]');
  if (calc) {
    const step = document.getElementById('step-' + calc.dataset.step);
    if (step) {
      step.scrollIntoView({ block: 'center' });
      step.classList.remove('flash');
      void step.offsetWidth;
      step.classList.add('flash');
    }
    return;
  }
  const btn = e.target.closest('.why-link[data-check]');
  const item = btn && document.getElementById('check-' + btn.dataset.check);
  if (!item) return;
  item.scrollIntoView({ block: 'center' });
  item.classList.remove('flash');
  void item.offsetWidth;
  item.classList.add('flash');
});

onRefresh(redrawAll);   // what refresh() does, for every file
buildUI();
applyLang();
init2D(select);
refresh();
init3D(select).then(refresh);

Object.keys(TABS).forEach(k => $(TABS[k][0]).addEventListener('click', () => showTab(k)));
narrow.addEventListener('change', applyTab);
applyTab();

// also fires when the Visual tab becomes visible again
const ro = new ResizeObserver(() => {
  if (view3d) view3d.resize();
  refresh();
});
ro.observe($('#pane3d'));
ro.observe($('#pane2d'));
})();
