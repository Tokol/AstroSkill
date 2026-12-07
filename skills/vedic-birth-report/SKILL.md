---
name: vedic-birth-report
description: Generate a printed Vedic (Jyotish) birth report as HTML and PDF from a person's name, date, time and place of birth. It includes a North Indian birth chart, a planet table, infographics, readings for all twelve houses, the Vimshottari dasha, and Sade Sati / Dhaiya when relevant. Use when someone asks for a kundali, janma kundali, birth chart report, Vedic astrology reading, horoscope report, dasha, or Sade Sati check from birth details.
---

# Vedic Birth Report

This skill produces a long, print-ready report (HTML always, plus a PDF when a Chromium browser is available). The calculations and all the reading text come from the bundled `engine/`. **Do not rewrite, summarise or add to the house or dasha text.** Your job is to collect correct birth details, run the script and hand over the files.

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

## 3. Generate

Write the details to a JSON file in a working directory. Use a 24-hour `HH:MM` time and an AD `YYYY-MM-DD` date:

```json
{ "name": "Maria Lopez", "date": "1995-03-14", "time": "19:30",
  "place": { "name": "Lisbon, Lisbon District, Portugal", "latitude": 38.72509, "longitude": -9.1498, "timezone": "Europe/Lisbon" } }
```

```bash
node <skill>/scripts/generate.cjs --input birth.json --out <output-dir>
```

It takes about 10–30 seconds and prints one JSON line.

| Result | What to do |
|---|---|
| `ok: true` | Give the person the `html` and `pdf` paths. If `pdf` is null, say so and tell them to open the HTML in a browser and choose Print → Save as PDF. |
| `AMBIGUOUS_TIME` | The clock went back that night, so the time happened twice. Ask whether the birth was before or after the clock change, then add `"occurrence": "first"` or `"second"` and run again. |
| `NONEXISTENT_TIME` | The clock jumped forward, so that time never existed. Ask them to check the birth record. |
| `MISSING`, `BAD_DATE`, `BAD_TIME`, `BAD_PLACE`, `BAD_TIMEZONE`, `FUTURE` | Fix the input or ask the person, then run again. |
| `SETUP` | Run the install command from step 2. |

`--as-of YYYY-MM-DD` changes the "today" used for the current dasha and the Saturn window (default: today). `--no-pdf` skips the PDF.

## 4. Hand over

Reply briefly with:
- the file paths,
- a few key facts read from the report: ascendant (Lagna), Moon sign and nakshatra, current mahadasha / antardasha, and whether a Sade Sati or Dhaiya section is included,
- a reminder that the report is symbolic and for reflection, not a prediction.

Don't paste or paraphrase the house readings in chat, and don't add your own predictions.

## What's in the report

1. **Cover:** name, birth data, North Indian Lagna chart, key cards (Lagna, Rashi, Sun sign, current dasha).
2. **Chart at a glance:** planet table (sign, degree, house, nakshatra-pada, houses ruled, dignity / retrograde / combust) and charts of planets by element, modality and house.
3. **Contents:** the twelve chapter titles.
4. **Houses 1–12:** each with a mini chart highlighting the house and its lord, a key-facts panel, and the engine's reading exactly as the app shows it. The app's click-to-open sections are left out.
5. **Vimshottari dasha:** a life-cycle mahadasha timeline, the current antardasha bar, a mahadasha table and the engine's dasha reading.
6. **Saturn timing (conditional):** Sade Sati (Saturn in the 12th, 1st or 2nd sign from the natal Moon) and Dhaiya (4th or 8th from the Moon) appear **only if active now or starting within the next 3 years**. Otherwise this section is left out entirely.

Settings: sidereal zodiac, Lahiri ayanamsa (an approximation; see `tests/`), whole-sign houses, mean Rahu. Dates in the report are UTC.
