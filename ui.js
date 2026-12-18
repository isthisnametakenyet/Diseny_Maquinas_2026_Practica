/* The page around the views: the cards of variables, the toolbar buttons, the theme, the loads list,
 * the language, and selecting a component.
 */

import { lang, T, t, setLocatedBearing } from './i18n.js';
import { HOME, ICON, SCHEMA } from './schema.js';
import {
  $, ANIM_SPEED_DEFAULT, animSpeed, cards, colorOf, COLORS, inputs, locked, markThemeChosen, opts, P, refresh,
  saveState, selected, setAnimSpeed, setSelected, setThemeName, systemDark, theme, themeChosen, unknown, visible,
} from './state.js';
import { derive, SPEED_RPM, vbeltDesign } from './model.js';
import { draw2D } from './view2d.js';
import { view3d } from './view3d.js';

export function buildUI() {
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
// Variables the file does not hold keep their value and state; values are taken as typed (a list choice
// must be one of its items), states as saved (a list choice is never to be found).
function importVariables(file) {
  const reader = new FileReader();
  reader.onload = () => {
    let data = null;
    try { data = JSON.parse(reader.result); } catch (e) { /* not JSON */ }
    if (!data || data.app !== EXPORT_APP || typeof data.variables !== 'object' || !data.variables) {
      ioMessage(t('importBad').replace('{file}', file.name), true);
      return;
    }
    let n = 0, nFixed = 0, nUnk = 0;
    SCHEMA.forEach(c => c.params.forEach(p => {
      const e = data.variables[c.id] && data.variables[c.id][p.key];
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

export function syncInputs() {
  inputs.forEach(i => { i.range.value = i.number.value = P[i.comp][i.key]; });
}

export function updateReadout(g) {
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
export function goToVariable(id) {
  const inp = inputs.find(i => i.comp + '.' + i.key === id);
  if (!inp) return;
  if (document.body.classList.contains('no-vars')) $('#btnVars').click();
  const card = inp.row.closest('.card');
  if (card && card.classList.contains('collapsed')) card.querySelector('h2').click();
  inp.row.scrollIntoView({ block: 'center', behavior: 'smooth' });
  inp.row.classList.remove('flash');
  void inp.row.offsetWidth;
  inp.row.classList.add('flash');
}

// Select a component (its id in SCHEMA) or nothing: its card is marked and opened, and both views redraw it
export function select(id) {
  setSelected(id && cards[id] ? id : null);
  Object.keys(cards).forEach(k => cards[k].classList.toggle('selected', k === selected));
  if (selected) {
    const card = cards[selected];
    card.classList.remove('collapsed');
    card.querySelector('h2').setAttribute('aria-expanded', 'true');
    updateExpandButton();
    card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  draw2D(derive());
  if (view3d) view3d.highlight();
}

// language: fill every [data-i18n] element, then redraw the generated text (loads, calculations, 2D labels)
export function applyLang() {
  document.documentElement.lang = lang;
  document.title = t('docTitle');
  updatePlayButton();
  updateThemeButton();
  inputs.forEach(applyLock);
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
  document.querySelectorAll('[data-i18n-label]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nLabel)); });
  document.querySelectorAll('.langs button[data-lang]').forEach(b => {
    b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  });
  updateExpandButton();
  refresh();
}

// the two side columns (variables; loads and checks) can be hidden to leave only the views
export function applyPanels() {
  document.body.classList.toggle('no-vars', !opts.showVars);
  document.body.classList.toggle('no-loads', !opts.showLoads);
  $('#btnVars').setAttribute('aria-pressed', String(opts.showVars));
  $('#btnLoads').setAttribute('aria-pressed', String(opts.showLoads));
}
