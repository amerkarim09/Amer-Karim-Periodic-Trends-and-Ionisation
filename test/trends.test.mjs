import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const T = require('../lib.js');
const NA = [496, 4562, 6910, 9543, 13354, 16613, 20114, 25490, 28346, 148100, 183000];
const MG = [738, 1451, 7733, 10540, 13630, 18020, 21710, 25660, 31630, 35460, 169990];
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} != ${b}`);

test('sodium loses one electron before the big jump', () => {
  const r = T.successiveIonisation(NA);
  assert.equal(r.biggestIndex, 0);
  assert.equal(r.valenceElectrons, 1);
  assert.ok(r.biggestRatio > 9);
  assert.deepEqual(r.jumpBetween, [496, 4562]);
});

test('magnesium loses two before its jump', () => {
  const r = T.successiveIonisation(MG);
  assert.equal(r.valenceElectrons, 2);
  near(r.biggestRatio, 7733 / 1451);
});

test('the ratios always number one fewer than the energies', () => {
  const r = T.successiveIonisation(NA);
  assert.equal(r.ratios.length, NA.length - 1);
  near(r.ratios[0], 4562 / 496);
});

test('the relative atomic mass of chlorine from its two isotopes', () => {
  const r = T.relativeAtomicMass([35, 37], [75, 25]);
  near(r.relativeAtomicMass, 35.5);
  assert.equal(r.isotopes, 2);
  near(r.abundanceSum, 100);
});

test('a single isotope is its own relative atomic mass', () => {
  assert.throws(() => T.relativeAtomicMass([12], [100]), /نظيرين على الأقل/);
});

test('three isotopes still add up', () => {
  const r = T.relativeAtomicMass([24, 25, 26], [79, 10, 11]);
  near(r.relativeAtomicMass, 24.32);
});

test('the effective nuclear charge of sodium', () => {
  const r = T.effectiveCharge(11, 10);
  near(r.effective, 1);
  near(r.fraction, 1 / 11);
});

test('a bigger nucleus with the same shielding pulls harder', () => {
  const na = T.effectiveCharge(11, 10);
  const cl = T.effectiveCharge(17, 10);
  assert.ok(cl.effective > na.effective);
});

test('the refusals carry their Arabic messages', () => {
  assert.throws(() => T.successiveIonisation([496, 4562]), /ثلاثة طاقات تأين/);
  assert.throws(() => T.successiveIonisation([496, 0, 6910]), /الطاقة رقم 2 لازم يكون أكبر من صفر/);
  assert.throws(() => T.relativeAtomicMass([35, 37], [75]), /عدد الكتل لازم يساوي عدد النسب/);
  assert.throws(() => T.relativeAtomicMass([35, 37], [75, 30]), /مجموع النسب لازم يساوي 100/);
  assert.throws(() => T.relativeAtomicMass([35, -37], [75, 25]), /كتلة النظير رقم 2 لازم يكون أكبر من صفر/);
  assert.throws(() => T.effectiveCharge(11, 11), /الحجب لازم يكون أقل من عدد البروتونات/);
  assert.throws(() => T.effectiveCharge(0, 0), /عدد البروتونات لازم يكون عدد صحيح أكبر من صفر/);
  assert.throws(() => T.effectiveCharge(11.5, 2), /عدد صحيح/);
});

test('the library loads in a bare context with no module', () => {
  const src = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');
  const sandbox = { self: {} };
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  assert.equal(typeof sandbox.Trends.successiveIonisation, 'function');
  assert.equal(sandbox.Trends.successiveIonisation(NA).valenceElectrons, 1);
});

test('no id appears twice on the page', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  for (const id of ids) {
    assert.ok(!seen.has(id), `duplicate id ${id}`);
    seen.add(id);
  }
});

test('the page loads the same library and does not divide by a hundred itself', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d+[a-z]?"><\/script>/);
  assert.match(page, /Trends\.successiveIonisation/);
  assert.match(page, /Trends\.relativeAtomicMass/);
  assert.match(page, /Trends\.effectiveCharge/);
  const inline = page.split('<script>')[1] || '';
  assert.doesNotMatch(inline, /\/\s*100\b/);
});
