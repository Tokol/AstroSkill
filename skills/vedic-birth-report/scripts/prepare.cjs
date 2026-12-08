#!/usr/bin/env node
'use strict';
/*
 * Step 1 of 2. Calculate the chart and write source notes for the writer.
 *
 *   node scripts/prepare.cjs --input birth.json --work ./work [--as-of YYYY-MM-DD]
 *
 * Writes:
 *   work/data.json          everything render.cjs needs (chart, periods, Saturn timing)
 *   work/brief/key.md       plain-language key for translating astrology into life terms
 *   work/brief/house-01.md … house-12.md   engine reading + plain facts for each life area
 *   work/brief/life-chapters.md            current planetary period (dasha)
 *   work/brief/saturn.md    only when Sade Sati / Dhaiya is active or starts within 3 years
 *   work/brief/TODO.md      the list of files the writer must create in work/reading/
 */
const fs = require('fs');
const path = require('path');
const L = require('./lib.cjs');
const Saturn = require('./saturn.cjs');

const YEAR = 365.25 * 86400000;
const day = ms => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(ms));
const join = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);

function parseArgs(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k === '--input') a.input = argv[++i];
    else if (k === '--work') a.work = argv[++i];
    else if (k === '--as-of') a.asOf = argv[++i];
    else throw new L.InputError('BAD_ARGS', `Unknown argument ${k}`);
  }
  if (!a.input || !a.work) throw new L.InputError('BAD_ARGS', 'Usage: prepare.cjs --input birth.json --work <dir> [--as-of YYYY-MM-DD]');
  return a;
}

function resolveUtc(A, input, place) {
  const candidates = A.localTimeCandidates(input.date, input.time, place.timezone);
  if (!candidates.length) throw new L.InputError('NONEXISTENT_TIME', `${input.time} on ${input.date} did not exist in ${place.timezone}: clocks moved forward. Ask the person to check the birth record.`);
  if (candidates.length === 1) return candidates[0];
  const pick = input.occurrence === 'second' || input.occurrence === 1 ? 1 : input.occurrence === 'first' || input.occurrence === 0 ? 0 : null;
  if (pick === null) throw new L.InputError('AMBIGUOUS_TIME', `${input.time} happened twice on ${input.date} in ${place.timezone} (clocks went back). Ask whether the birth was before or after the change.`,
    { options: candidates.map((c, i) => ({ occurrence: i ? 'second' : 'first', utc: c.toISOString() })) });
  return candidates[pick];
}

/* Plain explanation of why a life area reads the way it does, with no astrology words. */
function plainFacts(chart, facts, A) {
  const area = L.AREAS[facts.house];
  const lord = chart.planets.find(p => p.name === facts.lord.name);
  const c = A.condition(chart, lord);
  const cond = [c.dignity === 'exalted' ? L.CONDITION_PLAIN.exalted : c.dignity === 'debilitated' ? L.CONDITION_PLAIN.debilitated : c.ownSign ? L.CONDITION_PLAIN['own sign'] : '',
    lord.retrograde && !['Rahu','Ketu'].includes(lord.name) ? L.CONDITION_PLAIN.retrograde : '', c.combustion ? L.CONDITION_PLAIN.combust : ''].filter(Boolean);
  const lines = [
    `- This life area: **${area.name}** (${area.label}).`,
    `- Its overall style: ${L.SIGN_STYLE[facts.sign]}.`,
    facts.lord.house === facts.house
      ? `- What drives this area stays inside it: it is self-contained and strongly expressed.`
      : `- What drives this area lives in the area of **${L.AREAS[facts.lord.house].name.toLowerCase()}** (${L.AREAS[facts.lord.house].label}). So this part of life is tied up with that one: what happens there shapes how this area works. The driving need is ${L.QUALITIES[lord.name].need}, and its style there is ${L.SIGN_STYLE[lord.sign]}.`,
    cond.length ? `- How easily that drive works: it ${join(cond)}.` : '',
    facts.occupants.length ? `- Strong influences living directly in this area: ${facts.occupants.map(n => L.QUALITIES[n].need).join('; ')}.` : `- Nothing lives directly in this area, so it is shaped mainly by the drive described above.`,
    facts.aspectedBy.length ? `- Other pressures reaching into it: ${facts.aspectedBy.map(n => L.QUALITIES[n].need).join('; ')}.` : ''
  ];
  return lines.filter(Boolean).join('\n');
}

function keyMarkdown() {
  return `# Translation key

The engine notes use astrology terms. Use this key to translate them into everyday life language. **Never copy the astrology terms into the reading.**

## Life areas (the "houses")
${L.AREAS.slice(1).map((a, i) => `- house ${i + 1} → **${a.name}**: ${a.label}`).join('\n')}

## Drives (the "planets")
${Object.entries(L.QUALITIES).map(([k, v]) => `- ${k} → the need for ${v.need}. At its best: ${v.gift}. Under pressure: ${v.risk}.`).join('\n')}

## Styles (the "signs")
${Object.entries(L.SIGN_STYLE).map(([k, v]) => `- ${k} → ${v}`).join('\n')}

## Conditions
- exalted → ${L.CONDITION_PLAIN.exalted}
- debilitated → ${L.CONDITION_PLAIN.debilitated}
- own sign → ${L.CONDITION_PLAIN['own sign']}
- retrograde → ${L.CONDITION_PLAIN.retrograde}
- combust / close to the Sun → ${L.CONDITION_PLAIN.combust}
- friendly sign → ${L.CONDITION_PLAIN.friendly}; enemy / inimical sign → ${L.CONDITION_PLAIN.enemy}; neutral → no special ease or difficulty
- "lord", "dispositor", "sign host" → the part of life that drives or hosts this one
- "aspect" → another drive pressing on this area
`;
}

function main() {
  try {
    const args = parseArgs(process.argv.slice(2));
    const input = JSON.parse(fs.readFileSync(args.input, 'utf8'));
    L.validate(input);
    const asOfDate = args.asOf ? new Date(`${args.asOf}T12:00:00Z`) : new Date();
    if (!Number.isFinite(asOfDate.getTime())) throw new L.InputError('BAD_ARGS', '--as-of must be YYYY-MM-DD.');

    const w = L.loadEngine(), A = w.AntaraAstro;
    const place = { name: String(input.place.name), latitude: +input.place.latitude, longitude: +input.place.longitude, timezone: String(input.place.timezone) };
    const utc = resolveUtc(A, input, place);
    const asOf = new w.Date(asOfDate.getTime());
    if (utc.getTime() > asOf.getTime()) throw new L.InputError('FUTURE', 'The birth date and time must be in the past.');
    const chart = A.calculate(utc, place.latitude, place.longitude);
    const name = typeof input.name === 'string' ? input.name.normalize('NFC').trim().replace(/\s+/g, ' ').slice(0, 80) : '';
    const details = { date: input.date, time: input.time, accuracy: 'exact', name, place, utc, asOf };
    details.context = w.AntaraReportContext.analyze(chart, details);
    w.AntaraReading.render(chart, details);
    const doc = w.document;

    const work = path.resolve(args.work), brief = path.join(work, 'brief');
    fs.mkdirSync(brief, { recursive: true });
    fs.mkdirSync(path.join(work, 'reading'), { recursive: true });
    fs.writeFileSync(path.join(brief, 'key.md'), keyMarkdown());

    // Houses.
    const houses = [];
    for (let h = 1; h <= 12; h++) {
      w.AntaraReading.selectHouse(h);
      const facts = L.houseFacts(w, chart, h);
      const parts = ['story', 'balance', 'timeline'].map(id => L.toMarkdown(L.toPrint(w, doc.getElementById(id).cloneNode(true)))).join('\n\n');
      const row = details.context.rows[h - 1];
      const ease = L.houseEase(w, chart, h);
      houses.push({ facts, ease, engineTitle: row.title, engineQuestion: row.question });
      const honesty = `## How hard this area is (set your honesty to match)\n- Level: **${ease.level}** (score ${ease.score} on a scale from -4 to +4).\n- Easier because: ${ease.plus.length ? ease.plus.join('; ') : 'nothing special'}.\n- Harder because: ${ease.minus.length ? ease.minus.join('; ') : 'nothing special'}.\n- ${ease.level === 'takes real effort' ? 'This is a genuine struggle area. Be plainly honest about the difficulty and the self-sabotage here.' : ease.level === 'flows more easily' ? 'This area comes relatively easily. The honest risk is overuse, complacency or taking it for granted; say so.' : 'Mixed: name the real friction as clearly as the strength.'}`;
      fs.writeFileSync(path.join(brief, `house-${String(h).padStart(2, '0')}.md`),
        `# Life area ${h}: ${L.AREAS[h].name}\n\nWrite: reading/house-${String(h).padStart(2, '0')}.json\n\n## Plain facts (use these for the "why")\n${plainFacts(chart, facts, A)}\n\n${honesty}\n\n## Engine reading (source of meaning; translate, condense, don't copy jargon)\nChapter: ${row.title}. Central question: ${row.question}\n\n${parts}\n`);
    }

    // Life chapters (Vimshottari dasha).
    const timing = w.AntaraTiming.compose(chart, asOf);
    const t = timing.timing, cur = t.periods[t.currentIndex], birthMs = Date.parse(chart.date), nowMs = asOf.getTime();
    const majors = [];
    for (const p of t.periods) if (!majors.length || majors.at(-1).majorStart !== p.majorStart) majors.push({ major: p.major, majorStart: p.majorStart, start: Math.max(p.majorStart, birthMs), end: p.majorEnd });
    const cycleEnd = birthMs + 120 * YEAR;
    while (majors.length && majors.at(-1).start >= cycleEnd) majors.pop();
    majors.at(-1).end = Math.min(majors.at(-1).end, cycleEnd);
    const placeOf = n => chart.planets.find(p => p.name === n);
    const personal = n => `${L.CHAPTER_NAME[n]} (lived through ${L.AREAS[placeOf(n).house].name.toLowerCase()})`;
    majors.forEach((m, i) => { m.current = m.start <= nowMs && m.end > nowMs; m.id = `maha-${i}`; m.state = m.end <= nowMs ? 'past' : m.current ? 'current' : 'future';
      m.personal = personal(m.major); m.area = L.AREAS[placeOf(m.major).house].name; m.rules = A.ruledHouses(chart, m.major).map(h => L.AREAS[h].name); });
    const curIdx = majors.findIndex(m => m.current);
    const told = majors.slice(0, curIdx + 2);   // every past chapter, the current one and the next
    const ahead = t.periods.filter(p => p.end > nowMs && p.start < nowMs + 3 * YEAR).map((p, k) => {
      const tone = L.periodTone(w, chart, p.major, p.minor);
      return { id: `sub-${k}`, major: p.major, minor: p.minor, start: Math.max(p.start, birthMs), end: p.end, now: p.start <= nowMs, tone: tone.tone, why: tone.why,
               personal: `${L.CHAPTER_NAME[p.minor]} within ${L.CHAPTER_NAME[p.major]}`, area: L.AREAS[placeOf(p.minor).house].name };
    });
    const antars = t.periods.filter(p => p.majorStart === cur.majorStart).map(p => ({ major: p.major, minor: p.minor, start: Math.max(p.start, birthMs), end: p.end }));
    const next = t.periods[t.currentIndex + 1];
    const timingNode = L.toPrint(w, doc.getElementById('unfolding-chapters').cloneNode(true));
    timingNode.querySelectorAll('.timing-origin,.timing-date-form,.timing-neighbours').forEach(el => el.remove());
    fs.writeFileSync(path.join(brief, 'life-chapters.md'), `# Life chapters (planetary periods)

Write: reading/life-chapters.json

## Plain facts
- Plain chapter names used in the report's charts: ${Object.values(L.CHAPTER_NAME).join(', ')}. You may refer to them (e.g. "your ${L.CHAPTER_NAME[cur.major]} chapter").
- The long chapter now: **${L.CHAPTER_NAME[cur.major]}**, the need for **${L.QUALITIES[cur.major].need}**, from ${day(Math.max(cur.majorStart, birthMs))} to ${day(cur.majorEnd)}.
- The current focus inside it: **${L.CHAPTER_NAME[cur.minor]}**, the need for **${L.QUALITIES[cur.minor].need}**, from ${day(cur.start)} to ${day(cur.end)}.
- Next shift: ${next ? `${day(cur.end)}, when the focus becomes **${L.CHAPTER_NAME[next.minor]}** (the need for ${L.QUALITIES[next.minor].need})${next.major !== cur.major ? ` and a new long chapter begins: **${L.CHAPTER_NAME[next.major]}** (the need for ${L.QUALITIES[next.major].need})` : ''}` : 'none calculated'}.
- Life areas this chapter touches: see the engine notes below (translate house names with key.md).

## Every chapter so far, the current one and the next → fill \`chapters\` (2–3 sentences each, past tense for past chapters)
${told.map(m => `- id \`${m.id}\` · **${m.personal}** · ${day(m.start)} – ${day(m.end)} · ${m.state.toUpperCase()}. Need: ${L.QUALITIES[m.major].need}. Plays out mainly in ${m.area.toLowerCase()} (${L.AREAS[placeOf(m.major).house].label})${m.rules.length ? `; also tied to ${m.rules.map(r => r.toLowerCase()).join(' and ')}` : ''}. At best: ${L.QUALITIES[m.major].gift}. Under pressure: ${L.QUALITIES[m.major].risk}.`).join('\n')}

## The next three years, focus by focus → fill \`ahead\` (one honest paragraph each: what it emphasises, what it tests, how you could make it harder for yourself)
${ahead.map(a => `- id \`${a.id}\` · **${a.personal}** · ${day(a.start)} – ${day(a.end)}${a.now ? ' (NOW)' : ''} · leans **${a.tone}** (${a.why.join('; ') || 'no strong signal either way'}). Focus need: ${L.QUALITIES[a.minor].need}, mainly in ${a.area.toLowerCase()}. Under pressure: ${L.QUALITIES[a.minor].risk}.`).join('\n')}

## Engine reading
${L.toMarkdown(timingNode)}
`);

    // Saturn timing.
    const Astro = require(path.join(L.ENGINE, 'vendor', 'astronomy.browser.min.js'));
    const moon = chart.planets.find(p => p.name === 'Moon');
    const sat = Saturn.analyze(Astro, moon.signIndex, new Date(nowMs), 3);
    const houseOf = sign => (L.SIGNS.indexOf(sign) - chart.ascSign + 12) % 12 + 1;
    const saturnIds = [];
    if (sat.sadeSati.length || sat.dhaiya.length) {
      const lines = [];
      sat.sadeSati.forEach((p, i) => {
        lines.push(`## Sade Sati (${p.status === 'current' ? 'happening now' : 'starting soon'}): ${day(p.start)} to ${day(p.end)}`,
          'About seven and a half years in which steadiness, patience and responsibility press on the emotional life. Overall theme: building something dependable around how you feel.');
        p.phases.forEach(ph => { const id = `sade-${i}-${ph.key}`; saturnIds.push(id); const a = L.AREAS[houseOf(ph.sign)];
          lines.push(`- id \`${id}\`: ${ph.key === 'rising' ? 'opening' : ph.key === 'peak' ? 'central' : 'closing'} phase, ${day(ph.start)} to ${day(ph.end)}${p.activePhase === ph.key ? ' (NOW)' : ''}. Life area in focus: **${a.name}** (${a.label}). At best: ${a.gift}. Pitfall: ${a.cost}. Helps: ${a.response}.`); });
      });
      sat.dhaiya.forEach((p, i) => {
        const id = `dhaiya-${i}`; saturnIds.push(id); const a = L.AREAS[houseOf(p.sign)];
        lines.push(`## Dhaiya (${p.status === 'current' ? 'happening now' : 'starting soon'}): ${day(p.start)} to ${day(p.end)}`,
          `- id \`${id}\`: about two and a half years. Theme: ${p.kind === 'kantaka' ? 'inner comfort and the places you return to; checking whether your foundations still hold what you need' : 'meeting change and uncertainty with patience; checking facts before conclusions and pacing what you take on'}. Life area in focus: **${a.name}** (${a.label}). At best: ${a.gift}. Pitfall: ${a.cost}. Helps: ${a.response}.`);
      });
      const sp = chart.planets.find(p => p.name === 'Saturn');
      lines.push('', `Personal context: steadiness and responsibility are rooted, for this person, in the area of ${L.AREAS[sp.house].name.toLowerCase()}; feelings and emotional security are rooted in the area of ${L.AREAS[moon.house].name.toLowerCase()}.`);
      fs.writeFileSync(path.join(brief, 'saturn.md'), `# Saturn timing\n\nWrite: reading/saturn.json. The words "Sade Sati", "Dhaiya" and "Saturn" are allowed here.\nPhase ids to fill in "phases": ${saturnIds.map(i => '`' + i + '`').join(', ')}. Also fill "tests" (what this period will genuinely test) and "sabotage" (how this person could make it harder for themselves, from the pitfalls below).\n\n${lines.join('\n')}\n`);
    } else fs.rmSync(path.join(brief, 'saturn.md'), { force: true });

    // Birth-time sensitivity and the overview brief.
    const bt = L.birthTimeSensitivity(w, utc, place.latitude, place.longitude);
    const btNote = [bt.earlier && bt.earlier.minutes <= 15 ? `${bt.earlier.minutes} minutes earlier the rising sign would be ${bt.earlier.sign}` : '', bt.later && bt.later.minutes <= 15 ? `${bt.later.minutes} minutes later it would be ${bt.later.sign}` : ''].filter(Boolean);
    fs.writeFileSync(path.join(brief, 'overview.md'), `# Overview (write last)\n\nWrite: reading/overview.json, after all other files. Draw only on what you already wrote.\n\n## How each life area leans\n${houses.map((x, i) => `- ${L.AREAS[i + 1].name}: ${x.ease.level} (${x.ease.score})`).join('\n')}\n\nThe three self-sabotage patterns should come from the areas that take the most effort, or from a pattern that repeats across several areas. Choose the symbol (the gift) and the story to learn from (the warning) to mirror the first, central pattern. Follow the rules for figures in the writing guide.\n\n## Birth time\n${btNote.length ? `SENSITIVE: ${btNote.join('; ')}. The report shows a warning box automatically; you don't need to mention it.` : 'Not close to a change of rising sign (more than 15 minutes either way).'}\n`);

    const todo = [...houses.map((_, i) => `reading/house-${String(i + 1).padStart(2, '0')}.json`), 'reading/life-chapters.json', ...(saturnIds.length ? ['reading/saturn.json'] : []), 'reading/overview.json'];
    fs.writeFileSync(path.join(brief, 'TODO.md'), `# Files to write\n\nFollow references/writing-guide.md. Write them in this order (overview last):\n\n${todo.map(f => `- [ ] ${f}`).join('\n')}\n`);

    const data = {
      version: 2, input: { ...input, name }, place, utc: utc.toISOString(), asOf: nowMs, birthMs,
      chart: { date: chart.date, ascendant: chart.ascendant, ascSign: chart.ascSign, ascendantSign: chart.ascendantSign,
        planets: chart.planets.map(p => ({ name: p.name, longitude: p.longitude, sign: p.sign, signIndex: p.signIndex, degree: p.degree, house: p.house, retrograde: p.retrograde })),
        houses: chart.houses.map(h => ({ number: h.number, sign: h.sign, planets: h.planets.map(p => ({ name: p.name, degree: p.degree, retrograde: p.retrograde })) })) },
      planetRows: L.planetRows(w, chart), houses,
      moonNakshatra: L.nakshatraOf(moon.longitude), ascNakshatra: L.nakshatraOf(chart.ascendant),
      birthTime: bt,
      dasha: { nakshatra: t.nakshatra, birthLord: t.birthLord, balanceYears: t.balanceYears, majors, antars, told: told.map(m => m.id), ahead,
               current: { major: cur.major, minor: cur.minor, start: cur.start, end: cur.end, majorStart: cur.majorStart, majorEnd: cur.majorEnd },
               next: next ? { major: next.major, minor: next.minor, start: next.start } : null },
      saturn: { ...sat, intervals: undefined, ids: saturnIds }
    };
    fs.writeFileSync(path.join(work, 'data.json'), JSON.stringify(data));
    w.close();
    L.emit({ ok: true, work, brief: fs.readdirSync(brief).map(f => path.join('brief', f)), write: todo, saturnShown: saturnIds.length > 0 });
  } catch (e) { L.fail(e); }
}

if (require.main === module) main();
module.exports = { plainFacts };
