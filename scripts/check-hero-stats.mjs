import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import vm from 'node:vm';
const statsSource = readFileSync('src/lib/cleaningStats.ts', 'utf8');
const compiled = ts.transpileModule(statsSource, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { parseRollingArea, requestRollingArea, MAX_STATS_AGE_MS } = await import('data:text/javascript;base64,' + Buffer.from(compiled).toString('base64'));

const now = Date.parse('2026-11-16T09:00:00Z');
const valid = { periodDays: 30, area: 954, updatedAt: '2026-11-16T08:05:00Z', scope: 'all-cities' };
assert.equal(parseRollingArea(valid, now), 954);
assert.equal(parseRollingArea({ ...valid, area: 0 }, now), 0);
for (const payload of [null, {}, { ...valid, area: -1 }, { ...valid, area: NaN }, { ...valid, area: Infinity }, { ...valid, area: '954' }, { ...valid, scope: 'city' }, { ...valid, periodDays: 31 }, { ...valid, periodDays: undefined, month: '2026-11' }, { ...valid, updatedAt: 'bad' }, { ...valid, updatedAt: new Date(now - MAX_STATS_AGE_MS - 1).toISOString() }, { ...valid, updatedAt: new Date(now + 60001).toISOString() }]) assert.equal(parseRollingArea(payload, now), null);
// Moscow midnight should not reset a valid aggregate at month or year boundaries.
assert.equal(parseRollingArea({ ...valid, updatedAt: '2026-12-31T20:05:00Z' }, Date.parse('2026-12-31T21:01:00Z')), 954);
assert(statsSource.includes('/functions/v1/cleaning-stats-30d'));
const hero = readFileSync('src/components/Hero.tsx', 'utf8');
const badge = readFileSync('src/components/MonthlyCleaningBadge.tsx', 'utf8');
assert.equal((hero.match(/<MonthlyCleaningBadge\s*\/>/g) || []).length, 1);
const winterHero = readFileSync('src/components/WinterHero.tsx', 'utf8');
assert.equal((winterHero.match(/<MonthlyCleaningBadge\s*\/>/g) || []).length, 1);
assert(!/computeArea|monthsSince|const \[area\]|47 пунктов|приёмка по стандарту/.test(hero));
assert(badge.includes('убрано за последние 30 дней') && badge.includes('м²'));
assert(!badge.includes('по всем городам'), 'Keep the approved two-line tile');
assert(badge.includes('Данные временно недоступны'));
assert(!badge.includes('hidden') && !badge.includes('md:block'), 'Badge must remain visible on mobile');
const originalFetch = globalThis.fetch;
try {
  globalThis.fetch = async () => ({ ok: false });
  await assert.rejects(requestRollingArea(new AbortController().signal));
  globalThis.fetch = async () => ({ ok: true, json: async () => ({}) });
  await assert.rejects(requestRollingArea(new AbortController().signal));
  globalThis.fetch = async () => { throw new Error('Network unavailable'); };
  await assert.rejects(requestRollingArea(new AbortController().signal));
} finally { globalThis.fetch = originalFetch; }

// Exercise the real component's effect/render without a browser or network.
const badgeJs = ts.transpileModule(badge, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
async function renderScenario(value, fail = false) {
  const slots = []; let cursor = 0; let effect;
  const exports = {};
  const jsx = (type, props) => ({ type, props });
  const context = {
    exports, AbortController,
    window: { setTimeout: () => 1, clearTimeout: () => {} },
    require: name => {
      if (name === 'react') return { useState: initial => { const i = cursor++; if (!(i in slots)) slots[i] = initial; return [slots[i], next => { slots[i] = next; }]; }, useEffect: cb => { effect = cb; } };
      if (name === 'react/jsx-runtime') return { jsx, jsxs: jsx };
      if (name === '../lib/cleaningStats') return { requestRollingArea: async () => { if (fail) throw Error('offline'); return value; } };
      throw Error('Unexpected import ' + name);
    },
  };
  vm.runInNewContext(badgeJs, context);
  const render = () => { cursor = 0; return exports.default(); };
  const flatten = node => node == null || node === false ? '' : typeof node === 'object' ? Array.isArray(node) ? node.map(flatten).join('') : flatten(node.props.children) : String(node);
  const initial = render(); assert(flatten(initial).includes('— м²')); assert(!flatten(initial).includes('47 пунктов'));
  const cleanup = effect();
  await new Promise(resolve => setImmediate(resolve));
  const text = flatten(render()); cleanup();
  return text;
}
assert((await renderScenario(954)).includes('954 м²'));
assert((await renderScenario(0)).includes('0 м²'));
assert((await renderScenario(null, true)).includes('Данные временно недоступны'));
console.log('Hero statistics passed: valid/zero/stale/rolling window/scope/invalid/error; no fabricated count; mobile badge retained');

// Winter artwork has its own files. The New Year and standard themes stay independent.
const winterPhoto = '/images/winter-volzhsky-';
assert(!/newyear-living-room|stavropol-festive-living-room/.test(winterHero));
for (const width of [560, 840, 1120]) {
  const url = winterPhoto + width + '.webp';
  assert(winterHero.includes(url), 'Missing winter hero source ' + url);
  const bytes = readFileSync('public' + url);
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
  assert(!bytes.equals(readFileSync('public/images/newyear-living-room-' + width + '.webp')), 'Use the winter room');
}
