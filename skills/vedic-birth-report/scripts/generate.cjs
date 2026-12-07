#!/usr/bin/env node
'use strict';
/*
 * Generate a printed Vedic birth report.
 *
 *   node scripts/generate.cjs --input birth.json [--out ./reports] [--as-of YYYY-MM-DD] [--no-pdf]
 *
 * birth.json:
 *   { "name": "Asha Rai", "date": "1995-03-14", "time": "19:30",
 *     "place": { "name": "Pokhara, Nepal", "latitude": 28.2096, "longitude": 83.9856, "timezone": "Asia/Kathmandu" },
 *     "occurrence": "first" | "second"   // only when the local time happened twice (clock change)
 *   }
 *
 * stdout is one JSON line: { ok:true, html, pdf } or { ok:false, code, message, options? }.
 * The house readings and dasha text come unchanged from the antara engine in ../engine.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const G = require('./graphics.cjs');
const Saturn = require('./saturn.cjs');
const SaturnReading = require('./saturn-reading.cjs');

const SKILL = path.resolve(__dirname, '..');
const ENGINE = path.join(SKILL, 'engine');
const ENGINE_FILES = ['vendor/astronomy.browser.min.js','astro.js','personality.js','insights.js','influence-conditions.js','synthesis.js',
  'second-house.js','third-house.js','fourth-house.js','fifth-house.js','sixth-house.js','relationship-depth.js','seventh-house.js',
  'eighth-house.js','ninth-house.js','tenth-house.js','eleventh-house.js','twelfth-house.js','illustrations.js','character.js',
  'report-context.js','timing.js','timing-view.js','reading.js','app.js','birth-form.js'];
const NAKSHATRAS = ['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni',
  'Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana',
  'Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
const ORDINAL = ['','First','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth','Ninth','Tenth','Eleventh','Twelfth'];
const { esc } = G;

class InputError extends Error { constructor(code, message, extra = {}) { super(message); this.code = code; Object.assign(this, extra); } }
const done = obj => { process.stdout.write(JSON.stringify(obj) + '\n'); };

function parseArgs(argv) {
  const a = { out: process.cwd(), pdf: true };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--input') a.input = argv[++i];
    else if (k === '--out') a.out = argv[++i];
    else if (k === '--as-of') a.asOf = argv[++i];
    else if (k === '--no-pdf') a.pdf = false;
    else throw new InputError('BAD_ARGS', `Unknown argument ${k}`);
  }
  if (!a.input) throw new InputError('BAD_ARGS', 'Pass --input <birth.json>.');
  return a;
}

function validate(input) {
  const missing = ['date', 'time'].filter(k => !input[k]);
  const p = input.place || {};
  if (!p.name) missing.push('place.name');
  for (const k of ['latitude', 'longitude', 'timezone']) if (p[k] === undefined || p[k] === '') missing.push('place.' + k);
  if (missing.length) throw new InputError('MISSING', `Missing: ${missing.join(', ')}.`, { missing });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) throw new InputError('BAD_DATE', 'Date must be YYYY-MM-DD (Gregorian/AD).');
  if (!/^\d{2}:\d{2}$/.test(input.time)) throw new InputError('BAD_TIME', 'Time must be 24-hour HH:MM local clock time.');
  if (!Number.isFinite(+p.latitude) || !Number.isFinite(+p.longitude) || Math.abs(+p.latitude) > 89 || Math.abs(+p.longitude) > 180)
    throw new InputError('BAD_PLACE', 'Latitude must be within ±89° and longitude within ±180°.');
  try { new Intl.DateTimeFormat('en', { timeZone: p.timezone }).format(); }
  catch { throw new InputError('BAD_TIMEZONE', `Unknown IANA time zone "${p.timezone}".`); }
}

function loadEngine() {
  let JSDOM;
  try { ({ JSDOM } = require('jsdom')); }
  catch { throw new InputError('SETUP', `jsdom is not installed. Run: npm install --prefix "${SKILL}"`); }
  const dom = new JSDOM(fs.readFileSync(path.join(ENGINE, 'index.html'), 'utf8'), { url: 'https://antara.local', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  w.matchMedia = () => ({ matches: true });
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  w.HTMLDialogElement.prototype.close = function () { this.open = false; };
  for (const f of ENGINE_FILES) w.eval(fs.readFileSync(path.join(ENGINE, f), 'utf8'));
  return w;
}

/* ---------- turning the interactive DOM into print content ---------- */
function toPrint(w, node, { themeChips = false } = {}) {
  const doc = w.document;
  // Timeline: show all three panels, each labelled with its tab title.
  const tabs = node.querySelector('.timeline-tabs');
  if (tabs) {
    for (const tab of tabs.querySelectorAll('[role="tab"]')) {
      const panel = node.querySelector('#' + tab.getAttribute('aria-controls'));
      if (!panel) continue;
      panel.hidden = false;
      const label = doc.createElement('div'); label.className = 'panel-label';
      const sub = tab.querySelector('span')?.textContent.trim() || '';
      const head = tab.textContent.replace(sub, '').trim();
      label.textContent = [head, sub].filter(Boolean).join(' · ');
      panel.prepend(label);
    }
    tabs.remove();
  }
  // Clickable period buttons become plain cards.
  for (const b of node.querySelectorAll('button.timing-chapter')) {
    const div = doc.createElement('div'); div.className = b.className; div.append(...b.childNodes); b.replaceWith(div);
  }
  if (themeChips) for (const d of node.querySelectorAll('.timing-themes details')) {
    const chip = doc.createElement('span'); chip.className = 'chip'; chip.textContent = d.querySelector('summary')?.textContent.trim() || ''; d.replaceWith(chip);
  }
  // Expandables: closed ones are dropped; open ones are printed with their summary as a heading.
  for (const d of [...node.querySelectorAll('details')]) {
    if (!node.contains(d)) continue;
    if (!d.open) { d.remove(); continue; }
    const div = doc.createElement('div'); div.className = `open-block ${d.className}`.trim();
    const sum = d.querySelector(':scope > summary');
    if (sum) { const h = doc.createElement('h3'); h.className = 'open-block-title'; h.textContent = sum.textContent.trim(); sum.replaceWith(h); }
    div.append(...d.childNodes); d.replaceWith(div);
  }
  node.querySelectorAll('[hidden], form, button, nav, .section-nav, .hero-art, .quote-rule, input, select, script').forEach(el => el.remove());
  node.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
  node.querySelectorAll('[aria-controls],[aria-labelledby],[role],[tabindex],[data-evidence-id]').forEach(el => {
    ['aria-controls','aria-labelledby','role','tabindex','data-evidence-id'].forEach(a => el.removeAttribute(a));
  });
  return node;
}

/* Sentences that only make sense on the interactive page. */
function stripInteractiveSentences(html) {
  return html
    .replace(/Choose a dated chapter to read its own combination\.\s*/g, '')
    .replace(/Select the next chapter above to see how its actual natal connections differ\.\s*/g, '');
}

/* ---------- facts derived from the engine ---------- */
function nakshatraOf(lon) { const span = 360 / 27, i = Math.floor(lon / span); return { name: NAKSHATRAS[i], pada: Math.floor((lon - i * span) / (span / 4)) + 1 }; }

function planetRows(w, chart) {
  const A = w.AntaraAstro, S = w.AntaraSynthesis;
  return chart.planets.map(p => {
    const c = A.condition(chart, p), nk = nakshatraOf(p.longitude);
    const status = [c.dignity === 'exalted' ? 'Exalted' : c.dignity === 'debilitated' ? 'Debilitated' : c.ownSign ? 'Own sign' : '',
      p.retrograde && !['Rahu','Ketu'].includes(p.name) ? 'Retrograde' : '', c.combustion ? 'Combust' : ''].filter(Boolean).join(' · ');
    const rules = A.ruledHouses(chart, p.name);
    return { name: p.name, sign: p.sign, degree: G.dm(p.degree), house: p.house, nakshatra: `${nk.name} ${nk.pada}`,
             rules: rules.length ? rules.join(', ') : '—', status: status || '—' };
  });
}

function houseFacts(w, chart, h) {
  const A = w.AntaraAstro, S = w.AntaraSynthesis;
  const house = chart.houses[h - 1];
  const lordName = A.rulers[(chart.ascSign + h - 1) % 12];
  const lord = chart.planets.find(p => p.name === lordName);
  const aspecting = chart.planets.filter(p => A.aspectsHouse(p, h)).map(p => p.name);
  let condition = '';
  try { condition = S.conditionText({ ...lord, condition: A.condition(chart, lord) }); } catch { condition = ''; }
  if (!condition) { const c = A.condition(chart, lord); condition = c.dignity === 'exalted' ? 'exalted' : c.dignity === 'debilitated' ? 'debilitated' : c.ownSign ? 'in its own sign' : 'neutral dignity'; }
  return { house: h, sign: house.sign, occupants: house.planets.map(p => p.name), lord, condition, aspecting };
}

/* ---------- assembling the document ---------- */
function fontCss() {
  const dir = path.join(SKILL, 'assets', 'fonts');
  return fs.readFileSync(path.join(dir, 'fonts.css'), 'utf8').replace(/url\('([^']+)'\)/g, (_, f) =>
    `url(data:font/woff2;base64,${fs.readFileSync(path.join(dir, f)).toString('base64')})`);
}

function time12(t) { const [h, m] = t.split(':').map(Number); return `${(h % 12) || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; }

function buildReport(input, asOfDate) {
  validate(input);
  const w = loadEngine();
  const A = w.AntaraAstro;
  const place = { name: String(input.place.name), latitude: +input.place.latitude, longitude: +input.place.longitude, timezone: String(input.place.timezone) };
  const candidates = A.localTimeCandidates(input.date, input.time, place.timezone);
  if (!candidates.length) throw new InputError('NONEXISTENT_TIME', `${input.time} on ${input.date} did not exist in ${place.timezone}: clocks moved forward. Ask the person to check the birth record.`);
  let utc = candidates[0];
  if (candidates.length > 1) {
    const options = candidates.map((c, i) => ({ occurrence: i === 0 ? 'first' : 'second', utc: c.toISOString() }));
    const pick = input.occurrence === 'second' || input.occurrence === 1 ? 1 : input.occurrence === 'first' || input.occurrence === 0 ? 0 : null;
    if (pick === null) throw new InputError('AMBIGUOUS_TIME', `${input.time} happened twice on ${input.date} in ${place.timezone} (clocks went back). Ask which occurrence: before or after the change.`, { options });
    utc = candidates[pick];
  }
  const asOf = new w.Date(asOfDate.getTime());
  if (utc.getTime() > asOf.getTime()) throw new InputError('FUTURE', 'The birth date and time must be in the past.');

  const chart = A.calculate(utc, place.latitude, place.longitude);
  const name = typeof input.name === 'string' ? input.name.normalize('NFC').trim().replace(/\s+/g, ' ').slice(0, 80) : '';
  const details = { date: input.date, time: input.time, accuracy: 'exact', name, place, utc, asOf };
  details.context = w.AntaraReportContext.analyze(chart, details);
  w.AntaraReading.render(chart, details);
  const doc = w.document;

  // Dasha chapter (rendered by the engine at the reading date).
  const timingNode = toPrint(w, doc.getElementById('unfolding-chapters').cloneNode(true), { themeChips: true });
  timingNode.querySelectorAll('.timing-origin').forEach(el => el.remove());
  const timingHtml = stripInteractiveSentences(timingNode.innerHTML);

  // Twelve houses.
  const houses = [];
  for (let h = 1; h <= 12; h++) {
    w.AntaraReading.selectHouse(h);
    const hero = doc.querySelector('.hero-copy').cloneNode(true);
    const parts = ['story', 'balance', 'timeline'].map(id => toPrint(w, doc.getElementById(id).cloneNode(true)).outerHTML);
    toPrint(w, hero);
    houses.push({ h, hero: hero.innerHTML, body: stripInteractiveSentences(parts.join('\n')), facts: houseFacts(w, chart, h), row: details.context.rows[h - 1] });
  }

  // Dasha data for graphics.
  const timing = w.AntaraTiming.compose(chart, asOf).timing;
  const birthMs = Date.parse(chart.date), nowMs = asOf.getTime();
  const majors = [];
  for (const p of timing.periods) if (!majors.length || majors.at(-1).majorStart !== p.majorStart) majors.push({ major: p.major, majorStart: p.majorStart, start: Math.max(p.majorStart, birthMs), end: p.majorEnd });
  // One full 120-year Vimshottari cycle from birth.
  const cycleEnd = birthMs + 120 * 365.25 * 86400000;
  while (majors.length && majors.at(-1).start >= cycleEnd) majors.pop();
  if (majors.length) majors.at(-1).end = Math.min(majors.at(-1).end, cycleEnd);
  majors.forEach(m => { m.current = m.start <= nowMs && m.end > nowMs; });
  const cur = timing.periods[timing.currentIndex];
  const antars = timing.periods.filter(p => p.majorStart === cur.majorStart).map(p => ({ ...p, start: Math.max(p.start, birthMs) }));

  const sat = Saturn.analyze(require(path.join(ENGINE, 'vendor', 'astronomy.browser.min.js')), chart.planets.find(p => p.name === 'Moon').signIndex, new Date(nowMs), 3);
  const html = renderDocument({ w, chart, place, input, name, utc, nowMs, birthMs, houses, timingHtml, majors, antars, cur, timing, sat });
  w.close();
  return { html, name, chart };
}

function renderDocument(d) {
  const { w, chart, place, input, name, utc, nowMs, birthMs, houses, timingHtml, majors, antars, cur, timing, sat } = d;
  const moon = chart.planets.find(p => p.name === 'Moon'), sun = chart.planets.find(p => p.name === 'Sun');
  const moonNk = nakshatraOf(moon.longitude);
  const rows = planetRows(w, chart);
  const dateLong = new Intl.DateTimeFormat('en-GB', { dateStyle: 'full', timeZone: 'UTC' }).format(new Date(`${input.date}T12:00:00Z`));
  const counts = (keyFn, labels, colors) => labels.map((l, i) => ({ label: l, value: chart.planets.filter(p => keyFn(p.signIndex) === i).length, color: colors[i] }));
  const elements = counts(s => s % 4, ['Fire', 'Earth', 'Air', 'Water'], ['#a4513f', '#6b7a4f', '#7d8a99', '#3d5a73']);
  const modes = counts(s => s % 3, ['Movable', 'Fixed', 'Dual'], ['#a8862f', '#3d4a63', '#8c7a4d']);
  const occupied = chart.houses.map(h => ({ label: `H${h.number}`, value: h.planets.length }));
  const saturnHtml = SaturnReading.build({ chart, A: w.AntaraAstro, sat });
  const reportDate = G.day(nowMs);

  const houseHtml = houses.map(({ h, hero, body, facts, row }) => `
  <section class="chapter house">
    <div class="house-band"><span class="house-no">${String(h).padStart(2, '0')}</span><span>${ORDINAL[h].toUpperCase()} HOUSE</span><span class="band-sign">${esc(facts.sign)}</span></div>
    <div class="house-top">
      <div class="house-hero">${hero}</div>
      <aside class="house-figure">${G.northChart(chart, { size: 170, highlight: [h], ring: facts.lord.house !== h ? [facts.lord.house] : [], mini: true, title: `House ${h} highlighted` })}
        <dl class="facts">
          <dt>House sign</dt><dd>${esc(facts.sign)}</dd>
          <dt>House lord</dt><dd>${esc(facts.lord.name)} in ${esc(facts.lord.sign)}, house ${facts.lord.house}</dd>
          <dt>Lord’s condition</dt><dd>${esc(facts.condition)}</dd>
          <dt>Planets here</dt><dd>${facts.occupants.length ? esc(facts.occupants.join(', ')) : 'None'}</dd>
          <dt>Aspected by</dt><dd>${facts.aspecting.length ? esc(facts.aspecting.join(', ')) : 'None'}</dd>
        </dl>
        <p class="fig-key"><i class="k-fill"></i> this house <i class="k-ring"></i> lord’s house</p>
      </aside>
    </div>
    <div class="house-body">${body}</div>
  </section>`).join('\n');

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Vedic Birth Report${name ? ' · ' + esc(name) : ''}</title>
<style>${fontCss()}\n${fs.readFileSync(path.join(SKILL, 'assets', 'report.css'), 'utf8')}</style></head>
<body>
<section class="cover">
  <div class="cover-mark">✦</div>
  <div class="kicker">VEDIC BIRTH REPORT · JYOTISH</div>
  <h1>${name ? esc(name) : 'Birth Report'}</h1>
  <p class="cover-sub">A reading of the twelve houses, planetary periods and Saturn timing</p>
  <div class="cover-grid">
    <div class="cover-chart">${G.northChart(chart, { size: 330, title: 'Birth chart (Lagna)' })}<p class="caption">Lagna chart · North Indian style · sign numbers in each house</p></div>
    <dl class="birth-data">
      <dt>Date of birth</dt><dd>${esc(dateLong)}</dd>
      <dt>Time of birth</dt><dd>${time12(input.time)} <span class="muted">(${esc(input.time)} local clock)</span></dd>
      <dt>Place of birth</dt><dd>${esc(place.name)}</dd>
      <dt>Coordinates</dt><dd>${Math.abs(place.latitude).toFixed(4)}°${place.latitude >= 0 ? 'N' : 'S'}, ${Math.abs(place.longitude).toFixed(4)}°${place.longitude >= 0 ? 'E' : 'W'}</dd>
      <dt>Time zone</dt><dd>${esc(place.timezone)} · ${utc.toISOString().replace('T', ' ').slice(0, 16)} UTC</dd>
      <dt>Report date</dt><dd>${reportDate}</dd>
    </dl>
  </div>
  <div class="key-cards">
    <div><span>Ascendant (Lagna)</span><strong>${esc(chart.ascendantSign)}</strong><small>${G.dm(chart.ascendant)}</small></div>
    <div><span>Moon sign (Rashi)</span><strong>${esc(moon.sign)}</strong><small>${esc(moonNk.name)} nakshatra, pada ${moonNk.pada}</small></div>
    <div><span>Sun sign</span><strong>${esc(sun.sign)}</strong><small>sidereal</small></div>
    <div><span>Current dasha</span><strong>${esc(cur.major)} / ${esc(cur.minor)}</strong><small>until ${G.day(cur.end)}</small></div>
  </div>
</section>

<section class="chapter overview">
  <div class="chapter-head"><div class="kicker">THE CHART AT A GLANCE</div><h2>Planetary positions</h2></div>
  <table class="planets"><thead><tr><th>Planet</th><th>Sign</th><th>Degree</th><th>House</th><th>Nakshatra · pada</th><th>Rules houses</th><th>Condition</th></tr></thead>
  <tbody><tr><th>Ascendant</th><td>${esc(chart.ascendantSign)}</td><td>${G.dm(chart.ascendant)}</td><td>1</td><td>${(n => `${n.name} ${n.pada}`)(nakshatraOf(chart.ascendant))}</td><td>—</td><td>—</td></tr>
  ${rows.map(r => `<tr><th><i class="dot" style="background:${G.PLANET_COLOR[r.name]}"></i>${r.name}</th><td>${r.sign}</td><td>${r.degree}</td><td>${r.house}</td><td>${r.nakshatra}</td><td>${r.rules}</td><td>${r.status}</td></tr>`).join('')}</tbody></table>
  <div class="infographics">
    ${G.barGroup('Planets by element', elements)}
    ${G.barGroup('Planets by modality', modes)}
    ${G.barGroup('Planets per house', occupied.filter(o => o.value), { width: 300 })}
  </div>
  <div class="contents">
    <div class="kicker">THE TWELVE CHAPTERS</div>
    <ol>${houses.map(({ h, row, facts }) => `<li><span class="n">${String(h).padStart(2, '0')}</span><div><strong>${esc(row.title)}</strong><em>${esc(row.question)}</em><small>${esc(facts.sign)} · lord ${esc(facts.lord.name)} in house ${facts.lord.house}</small></div></li>`).join('')}</ol>
  </div>
</section>

${houseHtml}

<section class="chapter dasha">
  <div class="chapter-head"><div class="kicker">VIMSHOTTARI DASHA</div><h2>Your planetary periods</h2>
  <p class="lede">Natal Moon in ${esc(timing.nakshatra)} nakshatra · starting lord ${esc(timing.birthLord)} · balance at birth ${timing.balanceYears.toFixed(2)} years.</p></div>
  <div class="figure"><div class="fig-title">Mahadashas across the life cycle</div>${G.dashaTimeline(majors, birthMs, nowMs)}</div>
  <div class="figure"><div class="fig-title">Antardashas within the ${esc(cur.major)} mahadasha</div>${G.antardashaBar(antars, nowMs)}</div>
  <table class="planets compact"><thead><tr><th>Mahadasha</th><th>From</th><th>Until</th></tr></thead><tbody>
  ${majors.map(m => `<tr class="${m.current ? 'current' : ''}"><th><i class="dot" style="background:${G.PLANET_COLOR[m.major]}"></i>${m.major}</th><td>${G.day(m.start)}</td><td>${G.day(m.end)}</td></tr>`).join('')}</tbody></table>
  <div class="timing-print">${timingHtml}</div>
</section>

${saturnHtml}

<footer class="report-end">
  <p><strong>Calculation settings.</strong> Sidereal zodiac, Lahiri ayanamsa (approximation), whole-sign houses, mean Rahu with Ketu opposite; positions from Astronomy Engine. Vimshottari years of 365.25 days. Dates are shown in UTC.</p>
  <p>A symbolic lens for self-reflection and wellbeing. Astrology does not establish your past, diagnose your personality, or guarantee your future.</p>
</footer>
</body></html>`;
}

/* ---------- PDF ---------- */
function findChrome() {
  const c = [process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'].filter(Boolean);
  return c.find(p => { try { return fs.statSync(p).isFile(); } catch { return false; } });
}

async function makePdf(htmlPath, pdfPath) {
  const chrome = findChrome();
  if (chrome) {
    const profile = fs.mkdtempSync(path.join(require('os').tmpdir(), 'vbr-chrome-'));
    try { fs.rmSync(pdfPath, { force: true }); } catch {}
    try {
      execFileSync(chrome, ['--headless=new', '--disable-gpu', '--no-sandbox', `--user-data-dir=${profile}`, '--no-pdf-header-footer',
        '--run-all-compositor-stages-before-draw', '--virtual-time-budget=5000', `--print-to-pdf=${pdfPath}`, 'file://' + htmlPath], { stdio: 'ignore', timeout: 120000 });
    } catch { /* Chrome can exit non-zero after writing the file; check below. */ }
    finally { fs.rmSync(profile, { recursive: true, force: true }); }
    if (fs.existsSync(pdfPath) && fs.statSync(pdfPath).size > 1000) return pdfPath;
  }
  for (const mod of ['playwright', 'puppeteer']) {
    try {
      const lib = require(mod);
      const browser = mod === 'playwright' ? await lib.chromium.launch() : await lib.launch({ args: ['--no-sandbox'] });
      const page = await browser.newPage();
      await page.goto('file://' + htmlPath, { waitUntil: mod === 'playwright' ? 'load' : 'networkidle0' });
      await page.pdf({ path: pdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true });
      await browser.close();
      return pdfPath;
    } catch { /* try next */ }
  }
  return null;
}

async function main() {
  try {
    const args = parseArgs(process.argv.slice(2));
    const input = JSON.parse(fs.readFileSync(args.input, 'utf8'));
    const asOf = args.asOf ? new Date(`${args.asOf}T12:00:00Z`) : new Date();
    if (!Number.isFinite(asOf.getTime())) throw new InputError('BAD_ARGS', '--as-of must be YYYY-MM-DD.');
    const { html, name } = buildReport(input, asOf);
    fs.mkdirSync(args.out, { recursive: true });
    const slug = (name || 'birth').toLowerCase().normalize('NFKD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '') || 'birth';
    const htmlPath = path.resolve(args.out, `vedic-report-${slug}.html`);
    fs.writeFileSync(htmlPath, html);
    const pdfPath = args.pdf ? await makePdf(htmlPath, htmlPath.replace(/\.html$/, '.pdf')) : null;
    done({ ok: true, html: htmlPath, pdf: pdfPath, pdfNote: args.pdf && !pdfPath ? 'No Chrome/Chromium, Playwright or Puppeteer found; open the HTML in a browser and use Print → Save as PDF.' : undefined });
  } catch (e) {
    done({ ok: false, code: e.code || 'ERROR', message: e && e.message ? e.message : String(e), ...(e.options ? { options: e.options } : {}), ...(e.missing ? { missing: e.missing } : {}) });
    process.exitCode = 1;
  }
}

if (require.main === module) main();
module.exports = { buildReport, makePdf };
