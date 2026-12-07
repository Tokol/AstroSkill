# AstroSkill: Vedic Birth Report for Claude

A Claude skill that turns a name, date, time and place of birth into a long, print-ready **Vedic (Jyotish) birth report** (HTML, plus PDF where a Chromium browser is available).

Claude collects the birth details and asks follow-up questions whenever something is unclear: AM/PM, day/month order, which "Springfield", or a clock-change hour. It confirms the details with you, then generates the report:

- **Cover:** North Indian Lagna chart, birth data, Lagna, Moon sign and nakshatra, current dasha
- **Chart at a glance:** planet table (sign, degree, house, nakshatra-pada, rulership, dignity) and element / modality / house charts
- **Twelve house chapters:** each with a mini chart and key facts, followed by a reflective reading
- **Vimshottari dasha:** life-cycle timeline, current antardasha, period table and reading
- **Sade Sati and Dhaiya:** included **only** when active now or starting within the next 3 years

The readings are written as a symbolic lens for self-reflection and wellbeing, not as predictions.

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

1. Download the `vedic-birth-report.zip` from the [Releases](https://github.com/Tokol/AstroSkill/releases) page.
2. In claude.ai, go to **Settings → Capabilities → Skills → Upload skill** (code execution must be on).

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
node scripts/generate.cjs --input birth.json --out ./out
```

## Third-party licenses

- Astronomy Engine: MIT (`skills/vedic-birth-report/engine/vendor/ASTRONOMY-LICENSE.txt`)
- Cormorant Garamond, Source Serif 4, Inter: SIL Open Font License 1.1
