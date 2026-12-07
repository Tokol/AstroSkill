'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const A = require(path.join(__dirname, '../engine/vendor/astronomy.browser.min.js'));
const S = require('../scripts/saturn.cjs');
const ref = require('./swiss-saturn-ingress.json');

const AS_OF = new Date('2026-12-07T12:00:00Z');
const sign = name => S.SIGNS.indexOf(name);
const iso = ms => new Date(ms).toISOString().slice(0, 10);

test('Saturn sidereal sign changes 1990–2045 agree with Swiss Ephemeris (Lahiri) within 6 hours', () => {
  const mine = S.saturnIntervals(A, Date.UTC(1990, 0, 1), Date.UTC(2045, 0, 1)).slice(1);
  assert.equal(mine.length, ref.length);
  ref.forEach((r, i) => {
    assert.equal(mine[i].sign, r.to, `sign after ingress ${i}`);
    const swissMs = (r.jd - 2440587.5) * 86400000;
    assert.ok(Math.abs(mine[i].start - swissMs) < 6 * 3600000, `ingress ${r.iso} differs by ${(mine[i].start - swissMs) / 3600000} h`);
  });
});

test('Moon in Pisces: Sade Sati is current, in the peak phase, 29 Apr 2022 – 17 Apr 2030', () => {
  const r = S.analyze(A, sign('Pisces'), AS_OF);
  assert.equal(r.sadeSati.length, 1);
  const p = r.sadeSati[0];
  assert.equal(p.status, 'current');
  assert.equal(p.activePhase, 'peak');
  assert.equal(iso(p.start), '2022-04-29');
  assert.equal(iso(p.end), '2030-04-17');
  assert.deepEqual(p.phases.map(x => x.sign), ['Aquarius', 'Pisces', 'Aries']);
  assert.ok(p.phases[0].returns.length >= 1, 'Aquarius phase includes the 2022 retrograde return');
});

test('Moon in Taurus: Sade Sati begins within 3 years (Saturn into Aries, 3 Jun 2027)', () => {
  const r = S.analyze(A, sign('Taurus'), AS_OF);
  assert.equal(r.sadeSati.length, 1);
  assert.equal(r.sadeSati[0].status, 'upcoming');
  assert.equal(iso(r.sadeSati[0].start), '2027-06-03');
});

test('Moon in Capricorn: no Sade Sati (ended 2025); Kantaka Dhaiya upcoming from 3 Jun 2027', () => {
  const r = S.analyze(A, sign('Capricorn'), AS_OF);
  assert.equal(r.sadeSati.length, 0);
  assert.equal(r.dhaiya.length, 1);
  assert.equal(r.dhaiya[0].kind, 'kantaka');
  assert.equal(r.dhaiya[0].status, 'upcoming');
  assert.equal(iso(r.dhaiya[0].start), '2027-06-03');
  assert.equal(iso(r.dhaiya[0].end), '2030-04-17');
});

test('Moon in Leo: Ashtama Dhaiya is current (Saturn in Pisces, 8th from Leo)', () => {
  const r = S.analyze(A, sign('Leo'), AS_OF);
  assert.equal(r.sadeSati.length, 0);
  const a = r.dhaiya.find(d => d.kind === 'ashtama');
  assert.ok(a);
  assert.equal(a.status, 'current');
  assert.equal(iso(a.start), '2025-03-29');
  assert.equal(iso(a.end), '2028-02-23');
});

test('Moon in Cancer: nothing active or starting within 3 years, so nothing is shown', () => {
  const r = S.analyze(A, sign('Cancer'), AS_OF);
  assert.equal(r.sadeSati.length, 0);
  assert.equal(r.dhaiya.length, 0);
});

test('The 3-year window is respected: Moon in Gemini Sade Sati (Saturn into Taurus Aug 2029) shows; Cancer (2032+) does not', () => {
  assert.equal(S.analyze(A, sign('Gemini'), AS_OF).sadeSati[0]?.status, 'upcoming');
  assert.equal(S.analyze(A, sign('Gemini'), AS_OF, 2).sadeSati.length, 0);
});
