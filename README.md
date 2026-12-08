# AstroSkill: Vedic Birth Report for Claude

A Claude skill that turns a name, date, time and place of birth into a print-ready **Vedic (Jyotish) birth reading** of about 30 pages (HTML, plus PDF where a Chromium browser is available). It's written like a real one-to-one session: plain, honest language with reasons, including where you get in your own way, and no astrology jargon.

Claude collects the birth details and asks follow-up questions whenever something is unclear: AM/PM, day/month order, which "Springfield", or a clock-change hour. It confirms the details with you, then generates the report:

- **Cover:** birth chart, birth details and key themes
- **At a glance:** who you are in a nutshell, your three self-sabotage patterns, blind spots, and a chart of where life flows and where it takes effort
- **Twelve life areas:** the core pattern, *why it shows up for you*, strengths and costs, **how you get in your own way**, what others may experience, past, present and future, and what to try
- **Life chapters (Vimshottari dasha):** personal chapter names, every chapter so far explained, and the next three years focus by focus, each marked supportive, mixed or demanding
- **Sade Sati and Dhaiya:** included **only** when active now or starting within the next 3 years
- **Appendix for astrologers:** planet table, house table and dasha dates

The engine does the calculation and decides the meaning. Claude writes it up in everyday language following `references/writing-guide.md`, and a checker rejects any astrology jargon before the report is built.

The readings are written as a symbolic lens for self-reflection and wellbeing, not as predictions.

📄 **See an example:** [examples/sample-reading.pdf](examples/sample-reading.pdf). It's for a fictional person, Asha Rai, born 15 May 1990, 2:30 PM, Kathmandu.

## Install

### Claude Code: as a plugin

```
/plugin marketplace add Tokol/AstroSkill
/plugin install vedic-birth-report@astroskill
```

### Claude Code: manual install

```bash
git clone https://github.com/Tokol/AstroSkill.git
cp -R AstroSkill/skills/vedic-birth-report ~/.claude/skills/
npm install --omit=dev --prefix ~/.claude/skills/vedic-birth-report
```

### claude.ai

1. Download `vedic-birth-report.skill` from the [latest release](https://github.com/Tokol/AstroSkill/releases/latest).
2. In claude.ai, go to **Settings → Capabilities → Skills → Upload skill** (code execution must be on). To update an installed version, use **Upload a new version** on the skill and pick the same `.skill` file. If your upload form only accepts `.zip`, use `vedic-birth-report.zip` from the same release.

claude.ai has no browser for PDF conversion, so open the HTML report and use **Print → Save as PDF**.

## Use

Ask Claude in plain language:

> Make a Vedic birth report for Maria Lopez, born 14 March 1995 at 7:30 PM in Lisbon, Portugal.

Or just say *"make my birth chart report"* and Claude will ask for the details.

## Requirements

- Node.js 18+ (dependencies install on first run: `jsdom`)
- For PDF output: Google Chrome, Chromium, Edge or Brave, or Playwright / Puppeteer

## Calculation settings

Sidereal zodiac, Lahiri ayanamsa (approximation), whole-sign houses, mean Rahu with Ketu opposite, positions from [Astronomy Engine](https://github.com/cosinekitty/astronomy). Vimshottari years of 365.25 days. Saturn sign-change dates are tested against Swiss Ephemeris (1990–2045, all within 2.3 hours). Dates are AD (Gregorian) and are shown in UTC.

## Development

```bash
cd skills/vedic-birth-report
npm install
npm test
node scripts/prepare.cjs --input birth.json --work ./work   # then write work/reading/*.json
node scripts/render.cjs --work ./work --out ./out
```

## Third-party licenses

- Astronomy Engine: MIT (`skills/vedic-birth-report/engine/vendor/ASTRONOMY-LICENSE.txt`)
- Cormorant Garamond, Source Serif 4, Inter: SIL Open Font License 1.1
