---
name: vedic-birth-report
description: Generate a printed Vedic (Jyotish) birth reading as HTML and PDF from a person's name, date, time and place of birth, written in plain, honest, session-style language with no astrology jargon, including self-sabotage patterns and blind spots. It covers twelve life areas, the current life chapter (Vimshottari dasha), and Sade Sati / Dhaiya when relevant, with a birth chart and a technical appendix. Use when someone asks for a kundali, janma kundali, birth chart report, Vedic astrology reading, horoscope report, dasha, or Sade Sati check from birth details.
---

# Vedic Birth Report

This skill produces a print-ready reading of about 30 pages (HTML always, plus a PDF when a Chromium browser is available). The bundled `engine/` does all the calculation and decides the meaning. **You write it up** as a plain-language session, following `references/writing-guide.md`, and a script checks your text and lays out the report.

## 1. Collect the birth details

You need four things: **name**, **date of birth**, **time of birth** and **place of birth**. Ask for whatever is missing, all in one message. Never guess a value.

Ask a follow-up question whenever a value is ambiguous:

**Time**
- Without AM/PM and the hour is 1–12 (e.g. "7:30") → ask: "Is that 7:30 in the morning (AM) or evening (PM)?"
- "12 AM" / "12 PM" / "midnight" / "noon" → confirm: 12:00 AM = 00:00 (midnight, start of the day); 12:00 PM = 12:00 (noon). Midnight births: confirm which date (the night of the 14th or 15th?).
- Vague ("morning", "around 7", "after sunset") → ask for the exact clock time from a birth certificate or family record. Explain that the rising sign changes about every two hours and decides every house chapter. Proceed with an estimate only if the person says they have nothing better, and tell them the house readings may not match their real chart.
- Always use the **local clock time at the birthplace** at the time of birth. Don't convert it to another time zone.

**Date**
- Numeric with both parts ≤ 12 (e.g. "03/04/1995") → ask: "Is that 3 April or 4 March?"
- Two-digit year ("95") → confirm the century.
- Dates must be **Gregorian (AD)**. If a date looks like another calendar (for example a year in the future, or a non-Gregorian month name), ask for the AD date. **Never convert between calendars yourself.**
- Future dates are invalid.

**Place**
- Only a country or a region ("Brazil", "Texas") → ask for the city, town or village.
- Run the lookup: `node <skill>/scripts/find-place.cjs "Place, Country"`.
  - Several plausible results (e.g. many "Springfield"s in the United States, or "San José" in several countries) → list them briefly and ask which one.
  - One clear result → use it.
  - No result, or the lookup is unavailable (offline sandbox) → ask for the nearest larger town, or use coordinates you are confident of, and get the person to confirm them. The time zone must be an IANA name such as `Europe/London`, `Asia/Kolkata` or `America/New_York`, never a fixed offset.

**Confirm before generating.** Show one summary and wait for a "yes":

> **Maria Lopez** · 14 March 1995 · 7:30 PM (19:30 local time) · Lisbon, Lisbon District, Portugal (38.7251°N, 9.1498°W, Europe/Lisbon). Shall I create the report?

## 2. Set up (first run only)

The generator needs Node 18+ and `jsdom`. If `<skill>/node_modules/jsdom` is missing, run:

```bash
npm install --omit=dev --prefix <skill>
```

## 3. Prepare

Write the details to `birth.json` in a working directory. Use a 24-hour `HH:MM` time and an AD `YYYY-MM-DD` date:

```json
{ "name": "Maria Lopez", "date": "1995-03-14", "time": "19:30",
  "place": { "name": "Lisbon, Lisbon District, Portugal", "latitude": 38.72509, "longitude": -9.1498, "timezone": "Europe/Lisbon" } }
```

```bash
node <skill>/scripts/prepare.cjs --input birth.json --work ./work
```

| Result | What to do |
|---|---|
| `ok: true` | Go to step 4. `write` lists the files you must create. |
| `AMBIGUOUS_TIME` | The clock went back that night, so the time happened twice. Ask whether the birth was before or after the clock change, add `"occurrence": "first"` or `"second"`, and run again. |
| `NONEXISTENT_TIME` | The clock jumped forward, so that time never existed. Ask them to check the birth record. |
| `MISSING`, `BAD_DATE`, `BAD_TIME`, `BAD_PLACE`, `BAD_TIMEZONE`, `FUTURE` | Fix the input or ask the person, then run again. |
| `SETUP` | Run the install command from step 2. |

`--as-of YYYY-MM-DD` changes the "today" used for the current life chapter and the Saturn window (default: today).

## 4. Write the reading

Read `references/writing-guide.md` first, then `work/brief/key.md`. Then go through `work/brief/TODO.md` **one file at a time**:

1. Read `work/brief/house-01.md`, then write `work/reading/house-01.json`.
2. Repeat for houses 2–12, then `life-chapters`, then `saturn` (only if listed), then read `work/brief/overview.md` and write `overview` last.

The tone is **honest and direct**, not flattering. Each house brief says how hard that area is; match your honesty to it. Every area needs a self-sabotage loop and "what others may experience". Never use labels ("toxic", "narcissist"), diagnoses or catastrophic predictions. The renderer refuses them.

The notes in `work/brief/` contain astrology terms. They are your **source of meaning, not your wording**. Translate them into everyday life language, give reasons, and don't invent anything that isn't in the brief.

## 5. Render

```bash
node <skill>/scripts/render.cjs --work ./work --out <output-dir>
```

- `ok: true` → done. Give the person the `html` and `pdf` paths. If `pdf` is null, tell them to open the HTML in a browser and use Print → Save as PDF.
- `NEEDS_FIXES` → `problems` lists each file, field and issue (jargon word, missing field, bad JSON). Fix exactly those, then render again. Repeat until it succeeds.

## 6. Hand over

Reply briefly with:
- the file paths,
- two or three of the overview themes, in plain words,
- whether a Sade Sati or Dhaiya section is included,
- a reminder that the reading is for reflection, not prediction.

Don't paste the whole reading into the chat.

## What's in the report

1. **Cover:** name, birth details, birth chart, four key themes.
2. **At a glance:** who this person is, 4–6 themes, **three self-sabotage patterns**, **blind spots**, a **life-balance chart** (where life flows and where it takes effort), and the twelve life areas in one line each. A **birth-time warning** appears if the rising sign changes within 15 minutes of the given time.
3. **Twelve life areas:** each marked *flows more easily*, *mixed* or *takes real effort*. Each has a headline, the core pattern, *why this shows up for you*, where it helps and where it costs, **how you get in your own way** (trigger → habit → cost → payoff → warning sign), **what others may experience**, looking back / right now / going forward, things to try, and a question.
4. **Life chapters (Vimshottari dasha):** a life timeline with personal chapter names, what the current chapter tests and how you could make it harder, **the next three years** focus by focus (each marked supportive, mixed or demanding), and **every chapter so far**, explained.
5. **Sade Sati / Dhaiya (conditional):** included **only if active now or starting within the next 3 years**, with what it tests and how you could make it harder.
6. **Appendix for astrologers:** chart, planet table, house table and dasha dates.

The difficulty levels and period leanings use simple, transparent classical rules (`scripts/lib.cjs`: `houseEase`, `periodTone`). They describe emphasis, never events.

Settings: sidereal zodiac, Lahiri ayanamsa (an approximation; see `tests/`), whole-sign houses, mean Rahu. Dates in the report are UTC.
