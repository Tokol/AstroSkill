#!/usr/bin/env node
'use strict';
/*
 * Look up a birthplace: coordinates and IANA time zone.
 *   node scripts/find-place.cjs "Lisbon, Portugal"
 * Prints JSON: { ok:true, results:[{ name, latitude, longitude, timezone, population }] } or { ok:false, message }.
 * Uses the free Open-Meteo geocoding API (only the place text is sent).
 */
async function main() {
  const query = process.argv.slice(2).join(' ').trim();
  if (query.length < 2) { console.log(JSON.stringify({ ok: false, message: 'Pass a place name, e.g. "Lisbon, Portugal".' })); return; }
  // Open-Meteo matches on the city name; use the part before the first comma and filter by the rest.
  const [city, ...rest] = query.split(',').map(s => s.trim()).filter(Boolean);
  const hint = rest.join(' ').toLowerCase();
  const url = `https://geocoding-api.open-meteo.com/v1/search?${new URLSearchParams({ name: city, count: '10', language: 'en', format: 'json' })}`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(12000), headers: { 'User-Agent': 'vedic-birth-report-skill' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    let results = (data.results || []).filter(r => r.timezone && Number.isFinite(r.latitude) && Number.isFinite(r.longitude)).map(r => ({
      name: [r.name, r.admin1, r.country].filter((v, i, a) => v && a.indexOf(v) === i).join(', '),
      latitude: r.latitude, longitude: r.longitude, timezone: r.timezone, population: r.population || null
    }));
    if (hint) {
      const matching = results.filter(r => hint.split(/\s+/).every(word => r.name.toLowerCase().includes(word)));
      if (matching.length) results = matching;
    }
    console.log(JSON.stringify({ ok: true, query, results }));
  } catch (e) {
    console.log(JSON.stringify({ ok: false, message: `Place search unavailable (${e.message}). Use known coordinates and IANA time zone, and confirm them with the person.` }));
  }
}
main();
