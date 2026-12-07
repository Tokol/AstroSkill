'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const A = require(path.join(__dirname, '../engine/vendor/astronomy.browser.min.js'));
const Astro = require('../engine/astro.js');
const { buildReport } = require('../scripts/generate.cjs');

const AS_OF = new Date('2026-12-07T12:00:00Z');
const KTM = { name: 'Kathmandu, Nepal', latitude: 27.7172, longitude: 85.324, timezone: 'Asia/Kathmandu' };
const base = { name: 'Asha Rai', date: '1990-05-15', time: '14:30', place: KTM };
const text = html => new JSDOM(html).window.document;
const norm = s => s.replace(/\s+/g, ' ').trim();

test('report has a cover, 12 house chapters, the dasha chapter and no expandable sections', () => {
  const { html } = buildReport(base, AS_OF);
  const doc = text(html);
  assert.equal(doc.querySelectorAll('section.house').length, 12);
  assert.equal(doc.querySelectorAll('details, summary, button, form, input').length, 0);
  assert.ok(doc.querySelector('.cover svg.kundali'));
  assert.equal(doc.querySelectorAll('section.house svg.kundali.mini').length, 12);
  assert.match(doc.querySelector('.dasha').textContent, /Rahu \/ Moon/);
  assert.match(doc.querySelector('.cover').textContent, /2:30 PM/);
  assert.doesNotMatch(html, /Read the full supporting interpretation|Why this interpretation\?|Explore the chart connections/);
});

test('house text is exactly what the app shows (overview and central question, houses 1, 4, 7, 12)', () => {
  const { html } = buildReport(base, AS_OF);
  const doc = text(html);
  // Render the same chart in the app itself.
  const fs = require('node:fs');
  const ENGINE = path.join(__dirname, '../engine');
  const dom = new JSDOM(fs.readFileSync(path.join(ENGINE, 'index.html'), 'utf8'), { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://x.test' });
  const w = dom.window; w.matchMedia = () => ({ matches: true }); w.HTMLElement.prototype.scrollIntoView = () => {};
  for (const f of ['vendor/astronomy.browser.min.js','astro.js','personality.js','insights.js','influence-conditions.js','synthesis.js','second-house.js','third-house.js','fourth-house.js','fifth-house.js','sixth-house.js','relationship-depth.js','seventh-house.js','eighth-house.js','ninth-house.js','tenth-house.js','eleventh-house.js','twelfth-house.js','illustrations.js','character.js','report-context.js','timing.js','timing-view.js','reading.js','app.js','birth-form.js'])
    w.eval(fs.readFileSync(path.join(ENGINE, f), 'utf8'));
  const utc = new w.Date('1990-05-15T08:45:00Z');
  const chart = w.AntaraAstro.calculate(utc, KTM.latitude, KTM.longitude);
  w.AntaraReading.render(chart, { date: base.date, time: base.time, accuracy: 'exact', name: base.name, place: KTM, utc, asOf: new w.Date(AS_OF.getTime()) });
  for (const h of [1, 4, 7, 12]) {
    w.AntaraReading.selectHouse(h);
    const appTension = norm(w.document.getElementById('central-tension').textContent);
    const appOverview = norm(w.document.querySelector('.personality-definition').textContent);
    const reportHouse = doc.querySelectorAll('section.house')[h - 1];
    assert.ok(norm(reportHouse.textContent).includes(appTension), `house ${h} central tension`);
    assert.ok(norm(reportHouse.textContent).includes(appOverview), `house ${h} overview`);
  }
  w.close();
});

test('ambiguous local time (clock change) asks for first or second occurrence', () => {
  const ny = { name: 'New York, USA', latitude: 40.7128, longitude: -74.006, timezone: 'America/New_York' };
  assert.throws(() => buildReport({ ...base, date: '2024-11-03', time: '01:30', place: ny }, AS_OF), e => e.code === 'AMBIGUOUS_TIME' && e.options.length === 2);
  const { html } = buildReport({ ...base, date: '2024-11-03', time: '01:30', place: ny, occurrence: 'second' }, AS_OF);
  assert.match(html, /2024-11-03 06:30 UTC/);
  assert.throws(() => buildReport({ ...base, date: '2024-03-10', time: '02:30', place: ny }, AS_OF), e => e.code === 'NONEXISTENT_TIME');
});

test('missing or malformed details are rejected with a clear code', () => {
  assert.throws(() => buildReport({ ...base, time: '' }, AS_OF), e => e.code === 'MISSING' && e.missing.includes('time'));
  assert.throws(() => buildReport({ ...base, time: '2:30 PM' }, AS_OF), e => e.code === 'BAD_TIME');
  assert.throws(() => buildReport({ ...base, date: '15/05/1990' }, AS_OF), e => e.code === 'BAD_DATE');
  assert.throws(() => buildReport({ ...base, place: { ...KTM, timezone: 'Nepal' } }, AS_OF), e => e.code === 'BAD_TIMEZONE');
  assert.throws(() => buildReport({ ...base, date: '2030-01-01' }, AS_OF), e => e.code === 'FUTURE');
});

test('Saturn section appears only when relevant', () => {
  // Capricorn Moon (base chart): Kantaka Dhaiya from Jun 2027 → section shown, Sade Sati absent.
  const shown = text(buildReport(base, AS_OF).html).querySelector('.saturn-section');
  assert.ok(shown);
  assert.match(shown.querySelector('h2').textContent, /^Dhaiya/);
  assert.match(shown.textContent, /Room to settle/);
  assert.match(shown.textContent, /your fourth house|your \w+ house/);
  // Find a birth with the Moon in Cancer → nothing active or due within 3 years → no section.
  let t = Date.UTC(2000, 0, 1, 6);
  while (Astro.calculate(new Date(t), KTM.latitude, KTM.longitude, A).planets.find(p => p.name === 'Moon').sign !== 'Cancer') t += 6 * 3600000;
  t += 12 * 3600000;
  const d = new Date(t + (5 * 60 + 45) * 60000); // Kathmandu local
  const input = { ...base, date: d.toISOString().slice(0, 10), time: d.toISOString().slice(11, 16) };
  assert.equal(text(buildReport(input, AS_OF).html).querySelector('.saturn-section'), null);
});
