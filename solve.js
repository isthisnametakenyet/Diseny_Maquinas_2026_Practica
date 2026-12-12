/* Unknown variables (the ? button next to the pin): their slider does not give them, the app finds them
 * from the others. Two ways, in this order:
 *   1. an equation of the course that gives the variable directly (the gear ratio between the motor and
 *      the shaft ties n, n_motor, z_B and z_p);
 *   2. otherwise the design rules: every value of its slider is tried with everything else as it is, and
 *      the smallest one (or the largest, see `solve` in schema.js) that meets every rule it affects is kept.
 * solveUnknowns() writes the found values into P before each redraw; foundHtml() explains them in the
 * Calculations tab.
 */

import { t } from './i18n.js';
import { HOME } from './schema.js';
import { inputs, P, unknown } from './state.js';
import { derive, nf } from './model.js';
import { CHECKS, runChecks, runsOf, sliderValues } from './checks.js';
import { linkSymbols, stackFractions } from './mathtext.js';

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
export let found = {};

// Find every unknown variable and write it into P. With several unknowns, one may depend on another, so
// the round is made twice: the second one works from the values the first one found.
export function solveUnknowns() {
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
export function foundHtml() {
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
