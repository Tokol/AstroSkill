'use strict';
/* Shared helpers: input validation, the antara engine in jsdom, chart facts, plain-language glossary, PDF output. */
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');

const SKILL = path.resolve(__dirname, '..');
const ENGINE = path.join(SKILL, 'engine');
const ENGINE_FILES = ['vendor/astronomy.browser.min.js','astro.js','personality.js','insights.js','influence-conditions.js','synthesis.js',
  'second-house.js','third-house.js','fourth-house.js','fifth-house.js','sixth-house.js','relationship-depth.js','seventh-house.js',
  'eighth-house.js','ninth-house.js','tenth-house.js','eleventh-house.js','twelfth-house.js','illustrations.js','character.js',
  'report-context.js','timing.js','timing-view.js','reading.js','app.js','birth-form.js'];
const SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const NAKSHATRAS = ['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni',
  'Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana',
  'Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
const ORD = ['', 'first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth'];

/* ---------- plain-language key (mirrors engine/timing.js `domains` and `voices`) ---------- */
const AREAS = [null,
  { name:'Who you are', label:'identity, confidence and how you come across', gift:'act from a position you can stand behind', cost:'treat every response as a verdict on your worth', response:'separate a decision about your direction from a judgement about your whole self' },
  { name:'What you value', label:'money, security, family values and the way you speak', gift:'give your priorities a practical shape', cost:'confuse having enough with proving that you are enough', response:'name what matters before agreeing to its cost' },
  { name:'Courage and voice', label:'initiative, effort, skills, siblings and self-expression', gift:'turn a small attempt into an ability', cost:'keep revising instead of participating', response:'choose a manageable attempt and let feedback concern the work' },
  { name:'Home and belonging', label:'home, inner comfort, family roots and emotional security', gift:'build a dependable place to return to', cost:'make everyone comfortable while remaining unsettled yourself', response:'make your own need for quiet or care part of the arrangement' },
  { name:'Creativity and joy', label:'creativity, learning, romance, play and children', gift:'develop something because it holds your interest', cost:'turn enjoyment into another performance to be assessed', response:'protect some time for exploration without demanding an impressive result' },
  { name:'Daily life and wellbeing', label:'routines, work habits, service, stress and everyday health habits', gift:'make help and effort sustainable', cost:'accept a repeating burden because you can manage it once', response:'check what an ordinary week can actually hold' },
  { name:'Partnership', label:'close relationships, marriage, partners and agreements', gift:'make an agreement in which both people retain a say', cost:'mistake agreement for the absence of an honest difference', response:'state your expectation and invite a specific answer' },
  { name:'Change and trust', label:'change, trust, shared money, the unknown and vulnerability', gift:'investigate carefully and revise an assumption', cost:'fill missing information with a frightening conclusion', response:'distinguish what is known, what needs checking and what can wait' },
  { name:'Meaning and direction', label:'beliefs, teachers, higher learning, travel and life direction', gift:'connect a guiding principle with lived experience', cost:'borrow certainty from someone whose circumstances differ from yours', response:'test the advice against your actual values and responsibilities' },
  { name:'Work and purpose', label:'career, responsibility, reputation and contribution', gift:'make your contribution useful and visible', cost:'let being dependable become being permanently available', response:'agree on the responsibility together with its limits' },
  { name:'Hopes and community', label:'goals, friendships, networks and what you gain', gift:'participate in a circle that supports a meaningful goal', cost:'pursue an attractive goal without asking whether you still want it', response:'check both the shared aim and what participation asks of you' },
  { name:'Rest and release', label:'rest, solitude, letting go, spending and the inner life', gift:'make a pause restorative rather than something to earn', cost:'withdraw without explaining what needs to change', response:'give the pause a clear purpose and communicate any affected commitment' }
];
const QUALITIES = {
  Sun:{ need:'having a direction you can stand behind', gift:'take ownership without needing every decision to win approval', risk:'defend a role after it has stopped fitting' },
  Moon:{ need:'feeling settled enough to respond', gift:'notice what a situation and its people need', risk:'treat a passing feeling as a permanent instruction' },
  Mars:{ need:'making a clear move', gift:'act on a problem rather than circle it', risk:'push for a result before the terms are understood' },
  Mercury:{ need:'understanding and putting things into words', gift:'turn an unclear situation into a useful conversation', risk:'keep analysing when a workable answer is already available' },
  Jupiter:{ need:'finding a larger purpose', gift:'connect an immediate choice with something worth developing', risk:'promise more than everyday circumstances can sustain' },
  Venus:{ need:'finding mutual value and enjoyment', gift:'make room for appreciation and an exchange that feels fair', risk:'preserve a pleasant appearance at the cost of an honest preference' },
  Saturn:{ need:'building something dependable', gift:'give a commitment structure and continuity', risk:'turn responsibility into a test that never ends' },
  Rahu:{ need:'exploring something unfamiliar or compelling', gift:'question a limit that no longer serves a useful purpose', risk:'mistake intensity or novelty for a good fit' },
  Ketu:{ need:'separating what matters from what has become empty', gift:'release a role or expectation that no longer carries meaning', risk:'disengage before explaining what has changed' }
};
const CHAPTER_NAME = { Sun:'Direction', Moon:'Feeling', Mars:'Action', Mercury:'Learning', Jupiter:'Growth', Venus:'Connection', Saturn:'Building', Rahu:'Exploring', Ketu:'Letting go' };
const SIGN_STYLE = { Aries:'direct, quick to start, competitive', Taurus:'steady, practical, comfort-seeking', Gemini:'curious, talkative, adaptable',
  Cancer:'protective, caring, sensitive to mood', Leo:'warm, expressive, wants to be recognised', Virgo:'precise, helpful, self-critical',
  Libra:'fair-minded, relationship-focused, avoids conflict', Scorpio:'intense, private, all-or-nothing', Sagittarius:'exploring, principled, restless',
  Capricorn:'disciplined, ambitious, reserved', Aquarius:'independent, idealistic, detached', Pisces:'imaginative, compassionate, porous' };
const CONDITION_PLAIN = {
  exalted:'comes easily and strongly; the risk is overusing it', debilitated:'does not come naturally; it grows through a deliberate, practised approach',
  'own sign':'feels familiar and dependable; the risk is resisting a new approach', retrograde:'tends to revisit and reconsider; the risk is postponing',
  combust:'can be drowned out by a louder agenda; it needs deliberate space', friendly:'has a supportive setting', enemy:'has to negotiate with competing priorities'
};


/* ---------- honest balance: how easily each life area works, and how each period leans ----------
 * Simplified classical rules, kept deliberately transparent. They describe emphasis, never events.
 */
const BENEFIC = { Jupiter: 1, Venus: 1, Mercury: 0.5, Moon: 0.5 };
const MALEFIC = { Saturn: 1, Mars: 1, Rahu: 1, Ketu: 1, Sun: 0.5 };
const UPACHAYA = [3, 6, 10, 11];          // areas where testing influences tend to help over time
const DUSTHANA = [6, 8, 12];
const STRONG_PLACE = [1, 4, 5, 7, 9, 10];
const FRIENDS = { Sun:{ f:['Moon','Mars','Jupiter'], e:['Venus','Saturn'] }, Moon:{ f:['Sun','Mercury'], e:[] },
  Mars:{ f:['Sun','Moon','Jupiter'], e:['Mercury'] }, Mercury:{ f:['Sun','Venus'], e:['Moon'] },
  Jupiter:{ f:['Sun','Moon','Mars'], e:['Mercury','Venus'] }, Venus:{ f:['Mercury','Saturn'], e:['Sun','Moon'] },
  Saturn:{ f:['Mercury','Venus'], e:['Sun','Moon','Mars'] } };
const asGraha = n => n === 'Rahu' ? 'Saturn' : n === 'Ketu' ? 'Mars' : n;   // Rahu acts like Saturn, Ketu like Mars
const friendship = (a, b) => { a = asGraha(a); b = asGraha(b); if (a === b) return 1; return FRIENDS[a].f.includes(b) ? 1 : FRIENDS[a].e.includes(b) ? -1 : 0; };

function houseEase(w, chart, h) {
  const A = w.AntaraAstro;
  const lord = chart.planets.find(p => p.name === A.rulers[(chart.ascSign + h - 1) % 12]);
  const c = A.condition(chart, lord);
  let score = 0; const plus = [], minus = [];
  if (c.dignity === 'exalted') { score += 2; plus.push('the drive behind it is unusually strong'); }
  else if (c.ownSign) { score += 1; plus.push('the drive behind it is at home and dependable'); }
  else if (c.dignity === 'debilitated') { score -= 2; minus.push('the drive behind it is weak and has to be built deliberately'); }
  else if (c.relationship === 'enemy') { score -= 0.5; minus.push('the drive behind it works in an unfriendly setting'); }
  if (c.combustion) { score -= 1; minus.push('the drive behind it is drowned out by a louder agenda'); }
  if (DUSTHANA.includes(lord.house) && !DUSTHANA.includes(h)) { score -= 1; minus.push(`its drive is pulled into a demanding area (${AREAS[lord.house].name.toLowerCase()})`); }
  else if (STRONG_PLACE.includes(lord.house)) { score += 1; plus.push('its drive is well placed'); }
  for (const p of chart.houses[h - 1].planets) {
    if (BENEFIC[p.name]) { score += BENEFIC[p.name]; plus.push(`a supportive influence lives here (${QUALITIES[p.name].need})`); }
    else if (MALEFIC[p.name]) {
      if (UPACHAYA.includes(h)) { score += 0.5; plus.push(`a testing influence here builds strength over time (${QUALITIES[p.name].need})`); }
      else { score -= MALEFIC[p.name]; minus.push(`a testing influence lives here (${QUALITIES[p.name].need})`); }
    }
  }
  for (const p of chart.planets) {
    if (p.house === h || !A.aspectsHouse(p, h)) continue;
    if (p.name === 'Jupiter') { score += 1; plus.push('a generous, expanding influence reaches it'); }
    else if (p.name === 'Venus') { score += 0.5; plus.push('a warm, easing influence reaches it'); }
    else if (['Saturn', 'Mars'].includes(p.name) && !UPACHAYA.includes(h)) { score -= 1; minus.push(`a ${p.name === 'Saturn' ? 'heavy, delaying' : 'sharp, combative'} pressure reaches it`); }
  }
  score = Math.max(-4, Math.min(4, score));
  return { score, level: score >= 1.5 ? 'flows more easily' : score <= -1 ? 'takes real effort' : 'mixed', plus, minus };
}

function periodTone(w, chart, majorName, minorName) {
  const A = w.AntaraAstro;
  const major = chart.planets.find(p => p.name === majorName), minor = chart.planets.find(p => p.name === minorName);
  let score = 0; const why = [];
  const f = friendship(minorName, majorName) + friendship(majorName, minorName);
  if (f > 0) { score += f > 1 ? 1 : 0.5; why.push('the two influences cooperate'); }
  if (f < 0) { score -= f < -1 ? 1.5 : 1; why.push('the two influences pull against each other'); }
  const rel = (minor.signIndex - major.signIndex + 12) % 12 + 1;
  if (DUSTHANA.includes(rel)) { score -= 1; why.push('they sit in an awkward relationship to each other'); }
  else if ([1, 4, 5, 7, 9, 10].includes(rel)) { score += 1; why.push('they sit in a supportive relationship to each other'); }
  const c = A.condition(chart, minor);
  if (c.dignity === 'exalted' || c.ownSign) { score += 1; why.push('the focus influence is strong'); }
  if (c.dignity === 'debilitated') { score -= 1; why.push('the focus influence is weak'); }
  if (c.combustion) { score -= 0.5; why.push('the focus influence is overshadowed'); }
  if (DUSTHANA.includes(minor.house)) { score -= 0.5; why.push(`the focus falls on a demanding area (${AREAS[minor.house].name.toLowerCase()})`); }
  return { score, tone: score >= 1.5 ? 'supportive' : score <= -1 ? 'demanding' : 'mixed', why };
}

/* Minutes until the rising sign changes, earlier and later than the given birth instant. */
function birthTimeSensitivity(w, utc, lat, lon, limit = 30) {
  const A = w.AntaraAstro, base = A.calculate(utc, lat, lon).ascSign, find = dir => {
    for (let m = 1; m <= limit; m++) { const s = A.calculate(new w.Date(utc.getTime() + dir * m * 60000), lat, lon).ascSign; if (s !== base) return { minutes: m, sign: SIGNS[s] }; }
    return null;
  };
  return { earlier: find(-1), later: find(1) };
}

class InputError extends Error { constructor(code, message, extra = {}) { super(message); this.code = code; Object.assign(this, extra); } }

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
  catch { throw new InputError('SETUP', `jsdom is not installed. Run: npm install --omit=dev --prefix "${SKILL}"`); }
  const dom = new JSDOM(fs.readFileSync(path.join(ENGINE, 'index.html'), 'utf8'), { url: 'https://antara.local', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  w.matchMedia = () => ({ matches: true });
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  w.HTMLDialogElement.prototype.close = function () { this.open = false; };
  for (const f of ENGINE_FILES) w.eval(fs.readFileSync(path.join(ENGINE, f), 'utf8'));
  return w;
}

/* Interactive DOM → printable content: closed expandables dropped, open ones flattened, tabs shown as labelled panels. */
function toPrint(w, node) {
  const doc = w.document;
  const tabs = node.querySelector('.timeline-tabs');
  if (tabs) {
    for (const tab of tabs.querySelectorAll('[role="tab"]')) {
      const panel = node.querySelector('#' + tab.getAttribute('aria-controls'));
      if (!panel) continue;
      panel.hidden = false;
      const label = doc.createElement('div'); label.className = 'panel-label';
      const sub = tab.querySelector('span')?.textContent.trim() || '';
      label.textContent = [tab.textContent.replace(sub, '').trim(), sub].filter(Boolean).join(' · ');
      panel.prepend(label);
    }
    tabs.remove();
  }
  for (const d of [...node.querySelectorAll('details')]) {
    if (!node.contains(d)) continue;
    if (!d.open) { d.remove(); continue; }
    const div = doc.createElement('div'); div.className = `open-block ${d.className}`.trim();
    const sum = d.querySelector(':scope > summary');
    if (sum) { const h = doc.createElement('h3'); h.textContent = sum.textContent.trim(); sum.replaceWith(h); }
    div.append(...d.childNodes); d.replaceWith(div);
  }
  node.querySelectorAll('[hidden], form, button, nav, .hero-art, input, select, script').forEach(el => el.remove());
  return node;
}

/* Printable DOM → compact markdown used as source notes for the writer. */
function toMarkdown(node) {
  const out = [];
  const label = el => /(kicker|micro-label|panel-label|card-label|eyebrow)/.test(el.className || '');
  const walk = el => {
    for (const c of el.children) {
      const t = c.textContent.replace(/\s+/g, ' ').trim();
      if (!t) continue;
      if (/^H[1-4]$/.test(c.tagName)) out.push(`\n${'#'.repeat(Math.min(4, +c.tagName[1] + 1))} ${t}`);
      else if (label(c)) out.push(`\n[${t}]`);
      else if (['P', 'LI', 'BLOCKQUOTE'].includes(c.tagName) || (c.children.length === 0)) out.push(t);
      else walk(c);
    }
  };
  walk(node);
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

const nakshatraOf = lon => { const span = 360 / 27, i = Math.floor(lon / span); return { name: NAKSHATRAS[i], pada: Math.floor((lon - i * span) / (span / 4)) + 1 }; };
const dm = deg => { const m = Math.floor((((deg % 30) + 30) % 30) * 60); return `${Math.floor(m / 60)}°${String(m % 60).padStart(2, '0')}′`; };
const time12 = t => { const [h, m] = t.split(':').map(Number); return `${(h % 12) || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };

function planetRows(w, chart) {
  const A = w.AntaraAstro;
  return chart.planets.map(p => {
    const c = A.condition(chart, p), nk = nakshatraOf(p.longitude);
    const status = [c.dignity === 'exalted' ? 'Exalted' : c.dignity === 'debilitated' ? 'Debilitated' : c.ownSign ? 'Own sign' : '',
      p.retrograde && !['Rahu','Ketu'].includes(p.name) ? 'Retrograde' : '', c.combustion ? 'Combust' : ''].filter(Boolean).join(' · ');
    const rules = A.ruledHouses(chart, p.name);
    return { name: p.name, sign: p.sign, degree: dm(p.degree), house: p.house, nakshatra: `${nk.name} ${nk.pada}`, rules: rules.length ? rules.join(', ') : '—', status: status || '—' };
  });
}

function houseFacts(w, chart, h) {
  const A = w.AntaraAstro;
  const lordName = A.rulers[(chart.ascSign + h - 1) % 12];
  const lord = chart.planets.find(p => p.name === lordName);
  return { house: h, sign: chart.houses[h - 1].sign, occupants: chart.houses[h - 1].planets.map(p => p.name),
           lord: { name: lord.name, sign: lord.sign, house: lord.house }, aspectedBy: chart.planets.filter(p => A.aspectsHouse(p, h)).map(p => p.name) };
}

function fontCss() {
  const dir = path.join(SKILL, 'assets', 'fonts');
  return fs.readFileSync(path.join(dir, 'fonts.css'), 'utf8').replace(/url\('([^']+)'\)/g, (_, f) =>
    `url(data:font/woff2;base64,${fs.readFileSync(path.join(dir, f)).toString('base64')})`);
}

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
    const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'vbr-chrome-'));
    try { fs.rmSync(pdfPath, { force: true }); } catch {}
    try {
      execFileSync(chrome, ['--headless=new', '--disable-gpu', '--no-sandbox', `--user-data-dir=${profile}`, '--no-pdf-header-footer',
        '--run-all-compositor-stages-before-draw', '--virtual-time-budget=5000', `--print-to-pdf=${pdfPath}`, 'file://' + htmlPath], { stdio: 'ignore', timeout: 120000 });
    } catch { /* Chrome can exit non-zero after writing the file; checked below. */ }
    finally { fs.rmSync(profile, { recursive: true, force: true }); }
    if (fs.existsSync(pdfPath) && fs.statSync(pdfPath).size > 1000) return pdfPath;
  }
  for (const mod of ['playwright', 'puppeteer']) {
    try {
      const lib = require(mod);
      const browser = mod === 'playwright' ? await lib.chromium.launch() : await lib.launch({ args: ['--no-sandbox'] });
      const page = await browser.newPage();
      await page.goto('file://' + htmlPath, { waitUntil: 'load' });
      await page.pdf({ path: pdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true });
      await browser.close();
      return pdfPath;
    } catch { /* try next */ }
  }
  return null;
}

const emit = obj => process.stdout.write(JSON.stringify(obj) + '\n');
const fail = e => { emit({ ok: false, code: e.code || 'ERROR', message: e && e.message ? e.message : String(e), ...(e.options ? { options: e.options } : {}), ...(e.missing ? { missing: e.missing } : {}), ...(e.problems ? { problems: e.problems } : {}) }); process.exitCode = 1; };

module.exports = { houseEase, periodTone, birthTimeSensitivity, friendship, SKILL, ENGINE, SIGNS, ORD, AREAS, QUALITIES, CHAPTER_NAME, SIGN_STYLE, CONDITION_PLAIN, InputError, validate, loadEngine, toPrint, toMarkdown,
  nakshatraOf, dm, time12, planetRows, houseFacts, fontCss, makePdf, emit, fail };
