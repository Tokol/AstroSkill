#!/usr/bin/env node
'use strict';
/*
 * Step 2 of 2. Check the written reading and build the report.
 *
 *   node scripts/render.cjs --work ./work --out ./reports [--no-pdf]
 *
 * Reads work/data.json (from prepare.cjs) and work/reading/*.json (written by Claude).
 * If any reading text breaks the rules in references/writing-guide.md it prints
 * { ok:false, code:"NEEDS_FIXES", problems:[{file, field, issue}] } and builds nothing.
 */
const fs = require('fs');
const path = require('path');
const L = require('./lib.cjs');
const G = require('./graphics.cjs');
const { esc } = G;

const PLANETS = /\b(Sun|Moon|Mars|Mercury|Jupiter|Venus|Saturn|Rahu|Ketu)\b/;
const PLANETS_SATURN_OK = /\b(Sun|Mars|Mercury|Jupiter|Venus|Rahu|Ketu)\b/;
const SIGNS = new RegExp(`\\b(${L.SIGNS.join('|')})\\b`);
const TERMS = /(°|\bplanet(s|ary)?\b|\blords?\b|\bascendant\b|\blagna\b|\bdispositor\b|\baspect(ed|ing|s)?\b|\bretrograde\b|\bexalt\w*|\bdebilitat\w*|\bcombust\w*|\bnakshatra\w*|\b(maha|antar)?dashas?\b|\btransit\w*|\bconjunct\w*|\bnatal\b|\bzodiac\w*|\bsidereal\b|\byogas?\b|\bhouse\s+\d+|\b\d+\s*(st|nd|rd|th)[\s-]+house|\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth)[\s-]+house|symbolic hypothes\w*|chart does not establish|represented here|chart basis|interpretive limits)/i;

const LABELS = /\b(evil|toxic|narcissis\w*|psychopath\w*|sociopath\w*|manipulative person|bad person|depress(ion|ive)|anxiety disorder|disorder|ADHD|bipolar|trauma\w*|cursed|doomed|divorce|death|die|dying|accident|illness|disease|cancer)\b/i;

const SCHEMA = {
  house: { title: 's', headline: 's', opening: 'a', why: 'a', strengths: 'a', challenges: 'a', sabotage: 'o', others: 's', past: 's', present: 's', future: 's', try: 'a', question: 's' },
  'life-chapters': { headline: 's', now: 'a', tests: 's', supports: 'a', watch: 'a', helps: 'a', sabotage: 'a', chapters: 'o', ahead: 'o', next: 's' },
  saturn: { headline: 's', intro: 'a', phases: 'o', tests: 's', sabotage: 'a', helps: 'a' },
  overview: { opening: 'a', symbol: 'o', story: 'o', themes: 'a', sabotage: 'a', blindSpots: 'a', closing: 's' }
};

function parseArgs(argv) {
  const a = { pdf: true };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--work') a.work = argv[++i];
    else if (k === '--out') a.out = argv[++i];
    else if (k === '--no-pdf') a.pdf = false;
    else throw new L.InputError('BAD_ARGS', `Unknown argument ${k}`);
  }
  if (!a.work) throw new L.InputError('BAD_ARGS', 'Usage: render.cjs --work <dir> [--out <dir>] [--no-pdf]');
  a.out = a.out || process.cwd();
  return a;
}

/* Every string inside a value, with a field path. */
function strings(value, at) {
  if (typeof value === 'string') return [[at, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${at}[${i}]`));
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => strings(v, at ? `${at}.${k}` : k));
  return [];
}

function check(file, kind, obj, extra = {}) {
  const problems = [];
  const add = (field, issue) => problems.push({ file, field, issue });
  for (const [k, t] of Object.entries(SCHEMA[kind])) {
    const v = obj[k];
    if (t === 's' && (typeof v !== 'string' || !v.trim())) add(k, 'must be a non-empty string');
    if (t === 'a' && (!Array.isArray(v) || !v.length)) add(k, 'must be a non-empty array');
    if (t === 'o' && (!v || typeof v !== 'object' || Array.isArray(v))) add(k, 'must be an object');
  }
  if (kind === 'overview') for (const key of ['themes', 'sabotage']) if (Array.isArray(obj[key])) obj[key].forEach((th, i) => { if (!th || !th.title || !th.text) add(`${key}[${i}]`, 'needs "title" and "text"'); });
  if (kind === 'overview' && obj.symbol && typeof obj.symbol === 'object') for (const k of ['name', 'text']) if (typeof obj.symbol[k] !== 'string' || !obj.symbol[k].trim()) add(`symbol.${k}`, 'must be a non-empty string');
  if (kind === 'overview' && obj.story && typeof obj.story === 'object') for (const k of ['figure', 'when', 'story', 'lesson']) if (typeof obj.story[k] !== 'string' || !obj.story[k].trim()) add(`story.${k}`, 'must be a non-empty string');
  if (kind === 'overview' && Array.isArray(obj.sabotage) && obj.sabotage.length !== 3) add('sabotage', 'must list exactly 3 patterns');
  if (kind === 'house' && obj.sabotage && typeof obj.sabotage === 'object') for (const k of ['trigger', 'pattern', 'cost', 'payoff', 'warning']) if (typeof obj.sabotage[k] !== 'string' || !obj.sabotage[k].trim()) add(`sabotage.${k}`, 'must be a non-empty string');
  if (kind === 'house' && Array.isArray(obj.strengths) && Array.isArray(obj.challenges) && obj.challenges.length < obj.strengths.length) add('challenges', 'give at least as many challenges as strengths');
  if (kind === 'life-chapters') for (const [key, ids] of [['chapters', extra.chapterIds || []], ['ahead', extra.aheadIds || []]]) for (const id of ids) if (!obj[key] || typeof obj[key][id] !== 'string' || !obj[key][id].trim()) add(`${key}.${id}`, 'missing paragraph for this id');
  if (kind === 'saturn' && obj.phases && extra.ids) for (const id of extra.ids) if (!obj.phases[id]) add(`phases.${id}`, 'missing paragraph for this phase id');
  if (typeof obj.headline === 'string' && obj.headline.split(/\s+/).length > 30) add('headline', 'too long (keep it under 25 words)');
  for (const [field, s] of strings(obj, '')) {
    const p = (kind === 'saturn' ? PLANETS_SATURN_OK : PLANETS).exec(s);
    if (p) add(field, `contains the planet name "${p[1]}" — describe it in life terms instead`);
    const z = SIGNS.exec(s);
    if (z) add(field, `contains the sign name "${z[1]}" — describe the quality instead`);
    const t = TERMS.exec(s);
    if (t) add(field, `contains astrology jargon "${t[0]}" — say it in everyday words`);
    if (/<[a-z][^>]*>|\*\*/.test(s)) add(field, 'contains HTML or markdown — use plain text');
    const lb = LABELS.exec(s);
    if (lb) add(field, `contains "${lb[0]}" — describe behaviour without labels, diagnoses or catastrophes (see "Honest, never cruel")`);
  }
  return problems;
}

function loadReading(work, data) {
  const dir = path.join(work, 'reading');
  const problems = [], reading = { houses: [] };
  const load = (name, kind, extra) => {
    const f = path.join(dir, name);
    if (!fs.existsSync(f)) { problems.push({ file: `reading/${name}`, field: '', issue: 'file is missing' }); return null; }
    let obj;
    try { obj = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { problems.push({ file: `reading/${name}`, field: '', issue: `invalid JSON: ${e.message}` }); return null; }
    problems.push(...check(`reading/${name}`, kind, obj, extra));
    return obj;
  };
  for (let h = 1; h <= 12; h++) reading.houses.push(load(`house-${String(h).padStart(2, '0')}.json`, 'house'));
  reading.life = load('life-chapters.json', 'life-chapters', { chapterIds: data.dasha.told, aheadIds: data.dasha.ahead.map(a => a.id) });
  if (data.saturn.ids.length) reading.saturn = load('saturn.json', 'saturn', { ids: data.saturn.ids });
  reading.overview = load('overview.json', 'overview');
  return { reading, problems };
}

/* ---------- HTML ---------- */
const paras = a => (Array.isArray(a) ? a : [a]).map(t => `<p>${esc(t)}</p>`).join('');
const list = a => `<ul>${a.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
const day = G.day;

function houseHtml(h, r, data) {
  const ex = r.extra && r.extra.heading && Array.isArray(r.extra.paragraphs) ? `<div class="extra"><h3>${esc(r.extra.heading)}</h3>${paras(r.extra.paragraphs)}</div>` : '';
  return `<section class="chapter house">
    <div class="house-band"><span class="house-no">${String(h).padStart(2, '0')}</span><span>${esc(L.AREAS[h].name.toUpperCase())}</span><span class="ease-tag ${data.houses[h - 1].ease.level.replace(/\s+/g, '-')}">${esc(data.houses[h - 1].ease.level)}</span></div>
    <h1 class="h-title">${esc(r.title)}</h1>
    <p class="headline">${esc(r.headline)}</p>
    <div class="opening">${paras(r.opening)}</div>
    <div class="why"><div class="kicker">WHY THIS SHOWS UP FOR YOU</div>${paras(r.why)}</div>
    <div class="two-col"><div class="col strong"><div class="kicker">WHERE IT HELPS YOU</div>${list(r.strengths)}</div><div class="col hard"><div class="kicker">WHERE IT CAN COST YOU</div>${list(r.challenges)}</div></div>
    <div class="loop"><div class="kicker">HOW YOU GET IN YOUR OWN WAY</div>
      <ol class="loop-steps">${[['When', r.sabotage.trigger], ['You', r.sabotage.pattern], ['It costs you', r.sabotage.cost], ['You keep doing it because', r.sabotage.payoff], ['Catch it early', r.sabotage.warning]].map(([k, v], i) => `<li class="step s${i}"><span>${k}</span><p>${esc(v)}</p></li>`).join('')}</ol></div>
    <div class="others"><div class="kicker">WHAT OTHERS MAY EXPERIENCE</div><p>${esc(r.others)}</p></div>
    ${ex}
    <div class="arc"><div><div class="kicker">LOOKING BACK</div><p>${esc(r.past)}</p></div><div><div class="kicker">RIGHT NOW</div><p>${esc(r.present)}</p></div><div><div class="kicker">GOING FORWARD</div><p>${esc(r.future)}</p></div></div>
    <div class="try"><div class="kicker">TRY THIS</div>${list(r.try)}</div>
    <blockquote class="question">${esc(r.question)}</blockquote>
  </section>`;
}

function saturnHtml(data, r) {
  const sat = data.saturn;
  if (!r || !sat.ids.length) return '';
  const now = data.asOf, moonIdx = L.SIGNS.indexOf(sat.moonSign);
  const color = sign => { const rel = (sign - moonIdx + 12) % 12; return rel === 11 ? '#9aa6b8' : rel === 0 ? '#3d4a63' : rel === 1 ? '#6d7c94' : '#3d4a63'; };
  const status = p => p.status === 'current' ? `<span class="status now">Happening now</span> · until ${day(p.end)}` : `<span class="status soon">Begins ${day(p.start)}</span> · until ${day(p.end)}`;
  const blocks = [
    ...sat.sadeSati.map((p, i) => `<article class="saturn-card"><div class="saturn-head"><div><div class="kicker">SADE SATI · ABOUT 7½ YEARS</div></div><p class="saturn-status">${status(p)}</p></div>
      ${G.saturnBand(p, now, color)}
      <div class="legend"><span><i style="background:#9aa6b8"></i>Opening</span><span><i style="background:#3d4a63"></i>Central</span><span><i style="background:#6d7c94"></i>Closing</span><span><i style="background:#efe9db"></i>Brief pause</span></div>
      <div class="phase-grid">${p.phases.map(ph => { const id = `sade-${i}-${ph.key}`; return `<div class="phase${p.activePhase === ph.key ? ' active' : ''}"><div class="kicker">${ph.key === 'rising' ? 'OPENING' : ph.key === 'peak' ? 'CENTRAL' : 'CLOSING'}${p.activePhase === ph.key ? ' · NOW' : ''}</div><p class="dates">${day(ph.start)} – ${day(ph.end)}</p><p>${esc(r.phases[id] || '')}</p></div>`; }).join('')}</div></article>`),
    ...sat.dhaiya.map((p, i) => `<article class="saturn-card"><div class="saturn-head"><div><div class="kicker">DHAIYA · ABOUT 2½ YEARS</div></div><p class="saturn-status">${status(p)}</p></div>
      ${G.saturnBand(p, now, () => '#3d4a63')}<p>${esc(r.phases[`dhaiya-${i}`] || '')}</p></article>`)
  ];
  return `<section class="chapter saturn-section"><div class="chapter-head"><div class="kicker">A SLOWER, STEADYING PERIOD</div><h2>${[sat.sadeSati.length ? 'Sade Sati' : '', sat.dhaiya.length ? 'Dhaiya' : ''].filter(Boolean).join(' and ')}</h2>
    <p class="headline">${esc(r.headline)}</p></div>${paras(r.intro)}${blocks.join('')}
    <div class="tests"><div class="kicker">WHAT THIS PERIOD WILL TEST</div><p>${esc(r.tests)}</p></div>
    <div class="two-col"><div class="col hard"><div class="kicker">HOW YOU COULD MAKE IT HARDER</div>${list(r.sabotage)}</div><div class="col strong"><div class="kicker">WHAT HELPS</div>${list(r.helps)}</div></div></section>`;
}

function btWarning(data) {
  const b = data.birthTime || {}, parts = [b.earlier && b.earlier.minutes <= 15 ? `${b.earlier.minutes} minutes earlier` : '', b.later && b.later.minutes <= 15 ? `${b.later.minutes} minutes later` : ''].filter(Boolean);
  if (!parts.length) return '';
  return `<div class="bt-warning"><strong>Check your birth time.</strong> If you were born ${parts.join(' or ')} than the time given, the foundation of this chart changes and the twelve life areas would read differently. If your recorded time is approximate, read the life areas as possibilities to test against your experience.</div>`;
}

function document(data, reading) {
  const { chart, place, input } = data;
  const name = input.name;
  const plainChapter = p => L.QUALITIES[p].need;
  const dateLong = new Intl.DateTimeFormat('en-GB', { dateStyle: 'full', timeZone: 'UTC' }).format(new Date(`${input.date}T12:00:00Z`));
  const counts = (keyFn, labels, colors) => labels.map((l, i) => ({ label: l, value: chart.planets.filter(p => keyFn(p.signIndex) === i).length, color: colors[i] }));
  const cur = data.dasha.current, moon = chart.planets.find(p => p.name === 'Moon');
  const majors = data.dasha.majors, antars = data.dasha.antars, ahead = data.dasha.ahead, told = majors.filter(m => data.dasha.told.includes(m.id));
  const areaOf = n => L.AREAS[chart.planets.find(p => p.name === n).house].name.toLowerCase();
  const ov = reading.overview, life = reading.life;

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Birth Reading${name ? ' · ' + esc(name) : ''}</title>
<style>${L.fontCss()}\n${fs.readFileSync(path.join(L.SKILL, 'assets', 'report.css'), 'utf8')}</style></head>
<body>
<section class="cover">
  <div class="cover-mark">✦</div>
  <div class="kicker">VEDIC BIRTH READING</div>
  <h1>${name ? esc(name) : 'Your Birth Reading'}</h1>
  <p class="cover-sub">Twelve areas of your life, the chapter you're in now, and what helps</p>
  <div class="cover-grid">
    <div class="cover-chart">${G.northChart(chart, { size: 320, title: 'Birth chart' })}<p class="caption">Your birth chart</p></div>
    <dl class="birth-data">
      <dt>Born</dt><dd>${esc(dateLong)}</dd>
      <dt>Time</dt><dd>${L.time12(input.time)} <span class="muted">local time</span></dd>
      <dt>Place</dt><dd>${esc(place.name)}</dd>
      <dt>Prepared</dt><dd>${day(data.asOf)}</dd>
    </dl>
  </div>
  <div class="glance-cards">${ov.themes.slice(0, 4).map(t => `<div><strong>${esc(t.title)}</strong></div>`).join('')}</div>
</section>

<section class="chapter overview-page">
  <div class="chapter-head"><div class="kicker">YOUR READING AT A GLANCE</div><h2>Who you are, in a nutshell</h2></div>
  ${paras(ov.opening)}
  <div class="emblems">
    <div class="symbol"><div class="kicker">YOUR SYMBOL</div><h3>${esc(ov.symbol.name)}</h3><p>${esc(ov.symbol.text)}</p></div>
    <div class="story"><div class="kicker">A STORY TO LEARN FROM</div><h3>${esc(ov.story.figure)} <small>${esc(ov.story.when)}</small></h3><p>${esc(ov.story.story)}</p><p class="lesson"><strong>The lesson for you:</strong> ${esc(ov.story.lesson)}</p></div>
  </div>
  <div class="themes">${ov.themes.map(t => `<div class="theme"><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></div>`).join('')}</div>
  ${btWarning(data)}
  <div class="sabotage-top"><div class="kicker">WHERE YOU GET IN YOUR OWN WAY</div>
    <div class="sab-cards">${ov.sabotage.map((t, i) => `<div><span class="n">${i + 1}</span><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></div>`).join('')}</div>
    <div class="blind"><div class="kicker">YOUR BLIND SPOTS</div>${list(ov.blindSpots)}</div></div>
  <div class="figure balance-fig"><div class="fig-title">Where life flows and where it takes effort</div>${G.easeChart(data.houses.map((x, i) => ({ label: L.AREAS[i + 1].name, score: x.ease.score })))}<p class="fine">Based on how strong or strained each area is in your chart. It shows tendency, not fate: effortful areas often become your greatest strengths with work.</p></div>
  <div class="kicker contents-k">THE TWELVE AREAS OF YOUR LIFE</div>
  <ol class="areas">${reading.houses.map((r, i) => `<li><span class="n">${String(i + 1).padStart(2, '0')}</span><div><strong>${esc(r.title)}</strong><em>${esc(r.headline)}</em></div></li>`).join('')}</ol>
  <p class="closing">${esc(ov.closing)}</p>
</section>

${reading.houses.map((r, i) => houseHtml(i + 1, r, data)).join('\n')}

<section class="chapter life">
  <div class="chapter-head"><div class="kicker">THE CHAPTER OF LIFE YOU'RE IN</div><h2>Your life chapters</h2><p class="headline">${esc(life.headline)}</p></div>
  <div class="figure"><div class="fig-title">Your life in chapters · each colour is one long chapter</div>${G.dashaTimeline(majors, data.birthMs, data.asOf, { label: n => L.CHAPTER_NAME[n] })}</div>
  <div class="now-cards"><div><span>The long chapter</span><strong>${esc(L.CHAPTER_NAME[cur.major])}</strong><em>lived through ${esc(areaOf(cur.major))}</em><small>${day(Math.max(cur.majorStart, data.birthMs))} – ${day(cur.majorEnd)}</small></div>
    <div><span>The current focus</span><strong>${esc(L.CHAPTER_NAME[cur.minor])}</strong><em>lived through ${esc(areaOf(cur.minor))}</em><small>${day(cur.start)} – ${day(cur.end)}</small></div></div>
  ${paras(life.now)}
  <div class="tests"><div class="kicker">WHAT THIS CHAPTER WILL TEST</div><p>${esc(life.tests)}</p></div>
  <div class="three-col"><div><div class="kicker">WHAT IT SUPPORTS</div>${list(life.supports)}</div><div><div class="kicker">WHAT TO WATCH</div>${list(life.watch)}</div><div><div class="kicker">WHAT HELPS</div>${list(life.helps)}</div></div>
  <div class="two-col"><div class="col hard"><div class="kicker">HOW YOU COULD MAKE THIS CHAPTER HARDER</div>${list(life.sabotage)}</div><div class="col strong next-col"><div class="kicker">THE NEXT SHIFT</div><p>${esc(life.next)}</p></div></div>

  <h3 class="sub-h">The next three years</h3>
  <div class="figure"><div class="fig-title">Each focus, and how it leans</div>${G.aheadBar(ahead, data.asOf, { label: n => L.CHAPTER_NAME[n] })}
    <div class="legend"><span><i style="background:${G.TONE_COLOR.supportive}"></i>Supportive</span><span><i style="background:${G.TONE_COLOR.mixed}"></i>Mixed</span><span><i style="background:${G.TONE_COLOR.demanding}"></i>Demanding</span></div></div>
  <div class="ahead">${ahead.map(a => `<article class="ahead-card ${a.tone}"><div class="ahead-head"><strong>${esc(L.CHAPTER_NAME[a.minor])}</strong><span class="tone ${a.tone}">${a.tone}${a.now ? ' · now' : ''}</span></div><p class="dates">${day(a.start)} – ${day(a.end)} · within ${esc(L.CHAPTER_NAME[a.major])}</p><p>${esc(life.ahead[a.id])}</p></article>`).join('')}</div>

  <h3 class="sub-h">Your chapters so far</h3>
  <div class="chapters">${told.map(m => `<article class="chap ${m.state}"><div class="chap-side"><i style="background:${G.PLANET_COLOR[m.major]}"></i><strong>${esc(L.CHAPTER_NAME[m.major])}</strong><small>${day(m.start)} – ${day(m.end)}</small><small class="st">${m.state === 'past' ? 'past' : m.state === 'current' ? 'now' : 'next'}</small></div><div><p class="chap-area">lived through ${esc(m.area.toLowerCase())}</p><p>${esc(life.chapters[m.id])}</p></div></article>`).join('')}</div>
</section>

${saturnHtml(data, reading.saturn)}

<section class="chapter appendix">
  <div class="chapter-head"><div class="kicker">APPENDIX · FOR ASTROLOGERS</div><h2>The technical details</h2><p class="lede">Everything above is written in plain language. These are the calculations it is based on.</p></div>
  <div class="appendix-top">${G.northChart(chart, { size: 250, title: 'Lagna chart' })}
    <dl class="facts"><dt>Lagna</dt><dd>${esc(chart.ascendantSign)} ${L.dm(chart.ascendant)} · ${esc(data.ascNakshatra.name)} ${data.ascNakshatra.pada}</dd>
    <dt>Moon (Rashi)</dt><dd>${esc(moon.sign)} · ${esc(data.moonNakshatra.name)} pada ${data.moonNakshatra.pada}</dd>
    <dt>Dasha now</dt><dd>${esc(cur.major)} / ${esc(cur.minor)} until ${day(cur.end)}</dd>
    <dt>Dasha balance</dt><dd>${esc(data.dasha.birthLord)} ${data.dasha.balanceYears.toFixed(2)} years at birth</dd>
    <dt>Birth (UTC)</dt><dd>${data.utc.replace('T', ' ').slice(0, 16)} · ${Math.abs(place.latitude).toFixed(4)}°${place.latitude >= 0 ? 'N' : 'S'}, ${Math.abs(place.longitude).toFixed(4)}°${place.longitude >= 0 ? 'E' : 'W'} · ${esc(place.timezone)}</dd></dl></div>
  <table class="planets"><thead><tr><th>Planet</th><th>Sign</th><th>Degree</th><th>House</th><th>Nakshatra · pada</th><th>Rules</th><th>Condition</th></tr></thead><tbody>
  ${data.planetRows.map(r => `<tr><th><i class="dot" style="background:${G.PLANET_COLOR[r.name]}"></i>${r.name}</th><td>${r.sign}</td><td>${r.degree}</td><td>${r.house}</td><td>${r.nakshatra}</td><td>${r.rules}</td><td>${r.status}</td></tr>`).join('')}</tbody></table>
  <table class="planets compact-wide"><thead><tr><th>House</th><th>Sign</th><th>Lord placed</th><th>Occupants</th><th>Aspected by</th></tr></thead><tbody>
  ${data.houses.map(({ facts: f }) => `<tr><th>${f.house}</th><td>${f.sign}</td><td>${f.lord.name} · ${f.lord.sign} · H${f.lord.house}</td><td>${f.occupants.join(', ') || '—'}</td><td>${f.aspectedBy.join(', ') || '—'}</td></tr>`).join('')}</tbody></table>
  <div class="infographics">${G.barGroup('Planets by element', counts(s => s % 4, ['Fire', 'Earth', 'Air', 'Water'], ['#a4513f', '#6b7a4f', '#7d8a99', '#3d5a73']))}${G.barGroup('Planets by modality', counts(s => s % 3, ['Movable', 'Fixed', 'Dual'], ['#a8862f', '#3d4a63', '#8c7a4d']))}</div>
  <table class="planets compact"><thead><tr><th>Mahadasha</th><th>From</th><th>Until</th></tr></thead><tbody>
  ${majors.map(m => `<tr class="${m.current ? 'current' : ''}"><th><i class="dot" style="background:${G.PLANET_COLOR[m.major]}"></i>${m.major}</th><td>${day(m.start)}</td><td>${day(m.end)}</td></tr>`).join('')}</tbody></table>
  <p class="fine">Sidereal zodiac, Lahiri ayanamsa (approximation), whole-sign houses, mean Rahu with Ketu opposite; positions from Astronomy Engine. Vimshottari years of 365.25 days. Sade Sati / Dhaiya are shown only when active or beginning within three years. Dates in UTC.</p>
</section>

<footer class="report-end"><p>This reading is a lens for self-reflection and wellbeing. Astrology describes tendencies and emphasis; it does not decide your past, diagnose your personality or guarantee your future. You write the story.</p></footer>
</body></html>`;
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

async function main() {
  try {
    const args = parseArgs(process.argv.slice(2));
    const work = path.resolve(args.work);
    const dataFile = path.join(work, 'data.json');
    if (!fs.existsSync(dataFile)) throw new L.InputError('NO_DATA', `${dataFile} not found. Run prepare.cjs first.`);
    const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    const { reading, problems } = loadReading(work, data);
    if (problems.length) throw new L.InputError('NEEDS_FIXES', `${problems.length} problem(s) in the reading files. Fix them and run render again.`, { problems: problems.slice(0, 60) });
    const html = document(data, reading);
    fs.mkdirSync(args.out, { recursive: true });
    const slug = (data.input.name || 'birth').toLowerCase().normalize('NFKD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '') || 'birth';
    const htmlPath = path.resolve(args.out, `birth-reading-${slug}.html`);
    fs.writeFileSync(htmlPath, html);
    const pdfPath = args.pdf ? await L.makePdf(htmlPath, htmlPath.replace(/\.html$/, '.pdf')) : null;
    L.emit({ ok: true, html: htmlPath, pdf: pdfPath, pdfNote: args.pdf && !pdfPath ? 'No Chrome/Chromium, Playwright or Puppeteer found; open the HTML in a browser and use Print → Save as PDF.' : undefined });
  } catch (e) { L.fail(e); }
}

if (require.main === module) main();
module.exports = { check, loadReading, document };
