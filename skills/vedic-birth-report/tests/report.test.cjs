'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { JSDOM } = require('jsdom');
const { check } = require('../scripts/render.cjs');

const ROOT = path.join(__dirname, '..');
const FIX = path.join(__dirname, 'fixtures', 'asha');
const run = (script, args) => {
  try { return JSON.parse(execFileSync(process.execPath, [path.join(ROOT, 'scripts', script), ...args], { encoding: 'utf8' })); }
  catch (e) { return JSON.parse(e.stdout); }
};
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'vbr-test-'));
const writeInput = (dir, obj) => { const f = path.join(dir, 'birth.json'); fs.writeFileSync(f, JSON.stringify(obj)); return f; };
const base = JSON.parse(fs.readFileSync(path.join(FIX, 'birth.json'), 'utf8'));

test('prepare writes source notes for 12 life areas, life chapters, Saturn (when relevant) and a TODO list', () => {
  const work = tmp();
  const r = run('prepare.cjs', ['--input', path.join(FIX, 'birth.json'), '--work', work, '--as-of', '2026-12-07']);
  assert.equal(r.ok, true, JSON.stringify(r));
  for (let h = 1; h <= 12; h++) assert.ok(fs.existsSync(path.join(work, 'brief', `house-${String(h).padStart(2, '0')}.md`)));
  assert.ok(fs.existsSync(path.join(work, 'brief', 'key.md')));
  assert.ok(fs.existsSync(path.join(work, 'brief', 'life-chapters.md')));
  assert.equal(r.saturnShown, true); // Capricorn Moon: Dhaiya from June 2027
  assert.ok(r.write.includes('reading/saturn.json'));
  const h1 = fs.readFileSync(path.join(work, 'brief', 'house-01.md'), 'utf8');
  assert.match(h1, /## Plain facts/);
  assert.match(h1, /change and trust/);
  const data = JSON.parse(fs.readFileSync(path.join(work, 'data.json'), 'utf8'));
  assert.equal(data.houses.length, 12);
  assert.equal(data.dasha.current.major, 'Rahu');
});

test('render builds a plain-language report: cover, overview, 12 areas, life chapters, Saturn, appendix', () => {
  const work = tmp(), out = tmp();
  run('prepare.cjs', ['--input', path.join(FIX, 'birth.json'), '--work', work, '--as-of', '2026-12-07']);
  fs.cpSync(path.join(FIX, 'reading'), path.join(work, 'reading'), { recursive: true });
  const r = run('render.cjs', ['--work', work, '--out', out, '--no-pdf']);
  assert.equal(r.ok, true, JSON.stringify(r));
  const doc = new JSDOM(fs.readFileSync(r.html, 'utf8')).window.document;
  assert.equal(doc.querySelectorAll('section.house').length, 12);
  assert.ok(doc.querySelector('.cover svg.kundali'));
  assert.ok(doc.querySelector('.saturn-section'));
  assert.ok(doc.querySelector('.appendix table.planets'));
  assert.equal(doc.querySelectorAll('section.house .loop-steps .step').length, 60);   // 5 steps × 12 areas
  assert.equal(doc.querySelectorAll('section.house .others').length, 12);
  assert.equal(doc.querySelectorAll('.sab-cards > div').length, 3);
  assert.ok(doc.querySelector('.balance-fig svg'));
  assert.equal(doc.querySelectorAll('.ahead-card').length, 3);
  assert.equal(doc.querySelectorAll('.chapters .chap').length, 5);
  assert.equal(doc.querySelector('.bt-warning'), null);
  // Outside the appendix and charts, no planet or sign names.
  const body = [...doc.querySelectorAll('section.house, .overview-page, .life p, .life li, .life .headline')].map(e => e.textContent).join(' ');
  assert.doesNotMatch(body, /\b(Mercury|Jupiter|Venus|Rahu|Ketu|Aries|Capricorn|Pisces|ascendant|nakshatra)\b/);
  assert.doesNotMatch(doc.querySelector('.life svg').textContent, /\b(Rahu|Jupiter|Saturn)\b/);
});

test('render refuses jargon and missing fields, and says exactly where', () => {
  const good = JSON.parse(fs.readFileSync(path.join(FIX, 'reading', 'house-01.json'), 'utf8'));
  assert.deepEqual(check('house-01.json', 'house', good), []);
  const bad = { ...good, why: ['Mercury, your ascendant lord, sits in the 8th house at 14°.'], question: '' };
  const problems = check('house-01.json', 'house', bad);
  const issues = problems.map(p => `${p.field}: ${p.issue}`).join('\n');
  assert.match(issues, /why\[0\]: contains the planet name "Mercury"/);
  assert.match(issues, /why\[0\]: contains astrology jargon/);
  assert.match(issues, /question: must be a non-empty string/);
  const sat = { headline: 'Saturn slows things down', intro: ['Sade Sati with Saturn near your Moon.'], phases: { 'dhaiya-0': 'x' }, tests: 'Patience.', sabotage: ['Rushing'], helps: ['rest'] };
  assert.equal(check('saturn.json', 'saturn', sat, { ids: ['dhaiya-0'] }).length, 0);
  assert.ok(check('saturn.json', 'saturn', { ...sat, intro: ['Saturn and Jupiter'], phases: {} }, { ids: ['dhaiya-0'] }).length >= 2);
  // Honest, never cruel: labels, diagnoses and catastrophes are refused.
  const harsh = check('house-01.json', 'house', { ...good, others: 'Honestly, you can be toxic and a bit of a narcissist.' });
  assert.match(harsh.map(p => p.issue).join(' '), /toxic/);
  // The hard side must get at least as much room as the strengths, and the loop must be complete.
  const soft = check('house-01.json', 'house', { ...good, challenges: ['One.'], sabotage: { ...good.sabotage, payoff: '' } }).map(p => p.field);
  assert.ok(soft.includes('challenges') && soft.includes('sabotage.payoff'));
});

test('render reports missing reading files instead of building a partial report', () => {
  const work = tmp();
  run('prepare.cjs', ['--input', path.join(FIX, 'birth.json'), '--work', work, '--as-of', '2026-12-07']);
  const r = run('render.cjs', ['--work', work, '--no-pdf']);
  assert.equal(r.code, 'NEEDS_FIXES');
  assert.ok(r.problems.some(p => p.file === 'reading/house-01.json' && /missing/.test(p.issue)));
});

test('unclear or invalid birth details stop prepare with a clear code', () => {
  const dir = tmp();
  const ny = { name: 'New York, USA', latitude: 40.7128, longitude: -74.006, timezone: 'America/New_York' };
  const go = obj => run('prepare.cjs', ['--input', writeInput(dir, obj), '--work', path.join(dir, 'w'), '--as-of', '2026-12-07']);
  const amb = go({ ...base, date: '2024-11-03', time: '01:30', place: ny });
  assert.equal(amb.code, 'AMBIGUOUS_TIME'); assert.equal(amb.options.length, 2);
  assert.equal(go({ ...base, date: '2024-11-03', time: '01:30', place: ny, occurrence: 'second' }).ok, true);
  assert.equal(go({ ...base, date: '2024-03-10', time: '02:30', place: ny }).code, 'NONEXISTENT_TIME');
  assert.equal(go({ ...base, time: '2:30 PM' }).code, 'BAD_TIME');
  assert.equal(go({ ...base, date: '15/05/1990' }).code, 'BAD_DATE');
  assert.equal(go({ ...base, place: { ...base.place, timezone: 'Nepal' } }).code, 'BAD_TIMEZONE');
  assert.equal(go({ ...base, date: '2030-01-01' }).code, 'FUTURE');
  assert.deepEqual(go({ ...base, time: '' }).missing, ['time']);
});

test('difficulty levels, period leanings and birth-time warnings come from the chart', () => {
  const work = tmp(), out = tmp();
  const r = run('prepare.cjs', ['--input', path.join(FIX, 'birth.json'), '--work', work, '--as-of', '2026-12-07']);
  assert.equal(r.ok, true);
  const data = JSON.parse(fs.readFileSync(path.join(work, 'data.json'), 'utf8'));
  assert.equal(data.houses[0].ease.level, 'takes real effort');      // identity: driver pulled into a demanding area
  assert.equal(data.houses[5].ease.level, 'flows more easily');      // daily life: strong, well-placed driver
  assert.deepEqual(data.dasha.ahead.map(a => a.tone), ['mixed', 'demanding', 'supportive']);
  assert.deepEqual(data.dasha.told, ['maha-0', 'maha-1', 'maha-2', 'maha-3', 'maha-4']);
  assert.match(fs.readFileSync(path.join(work, 'brief', 'house-01.md'), 'utf8'), /genuine struggle area/);
  // 14:10 is about three minutes after the rising sign changed, so the report warns.
  const dir = tmp();
  const w2 = path.join(dir, 'w');
  const r2 = run('prepare.cjs', ['--input', writeInput(dir, { ...base, time: '14:10' }), '--work', w2, '--as-of', '2026-12-07']);
  assert.equal(r2.ok, true);
  const d2 = JSON.parse(fs.readFileSync(path.join(w2, 'data.json'), 'utf8'));
  assert.ok(d2.birthTime.earlier && d2.birthTime.earlier.minutes <= 15, JSON.stringify(d2.birthTime));
  fs.cpSync(path.join(FIX, 'reading'), path.join(w2, 'reading'), { recursive: true });
  const ids = JSON.parse(fs.readFileSync(path.join(w2, 'data.json'), 'utf8')).dasha;
  const life = JSON.parse(fs.readFileSync(path.join(w2, 'reading', 'life-chapters.json'), 'utf8'));
  for (const id of ids.told) life.chapters[id] = life.chapters[id] || 'A chapter.';
  for (const a of ids.ahead) life.ahead[a.id] = life.ahead[a.id] || 'A focus.';
  fs.writeFileSync(path.join(w2, 'reading', 'life-chapters.json'), JSON.stringify(life));
  if (!d2.saturn.ids.length) fs.rmSync(path.join(w2, 'reading', 'saturn.json'), { force: true });
  const html = run('render.cjs', ['--work', w2, '--out', out, '--no-pdf']);
  assert.equal(html.ok, true, JSON.stringify(html));
  assert.match(fs.readFileSync(html.html, 'utf8'), /Check your birth time/);
});
