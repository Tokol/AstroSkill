'use strict';
/*
 * Saturn transit periods measured from the natal Moon sign (sidereal, Lahiri).
 *   Sade Sati : Saturn in the 12th, 1st and 2nd sign from the Moon (~7.5 years).
 *   Dhaiya    : Saturn in the 4th (Kantaka) or 8th (Ashtama) sign from the Moon (~2.5 years).
 * A period is reported only when it is active on `asOf` or begins within `windowYears` after it.
 * Uses the same ayanamsa formula as engine/astro.js so signs agree with the rest of the report.
 */
const DAY = 86400000;
const YEAR = 365.25 * DAY;
const SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const norm = v => ((v % 360) + 360) % 360;

function saturnSidereal(A, date) {
  const time = A.MakeTime(date);
  const T = time.tt / 36525;
  const mean = 23.8570923537 + (5028.796195*T + 1.1054348*T*T + 0.00007964*T*T*T - 0.000023857*T**4) / 3600;
  const trueAyan = mean + A.e_tilt(time).dpsi / 3600;
  return norm(A.Ecliptic(A.GeoVector('Saturn', time, true)).elon - trueAyan);
}
const signAt = (A, ms) => Math.floor(saturnSidereal(A, new Date(ms)) / 30);

/** Sign-occupancy intervals of Saturn between two instants, boundaries refined to ~1 minute. */
function saturnIntervals(A, fromMs, toMs) {
  const step = 4 * DAY, out = [];
  let start = fromMs, sign = signAt(A, fromMs), prev = fromMs;
  for (let t = fromMs + step; t <= toMs + step; t += step) {
    const s = signAt(A, t);
    if (s !== sign) {
      let lo = prev, hi = t;
      while (hi - lo > 60000) { const mid = (lo + hi) / 2; if (signAt(A, mid) === sign) lo = mid; else hi = mid; }
      out.push({ sign, start, end: hi });
      start = hi; sign = s;
    }
    prev = t;
  }
  out.push({ sign, start, end: toMs + step });
  return out;
}

/** Group intervals whose sign is in `set` into episodes; brief retrograde exits (< maxGap) stay in one episode. */
function episodes(intervals, set, maxGap = 400 * DAY) {
  const hits = intervals.filter(i => set.includes(i.sign));
  const groups = [];
  for (const i of hits) {
    const g = groups.at(-1);
    if (g && i.start - g.at(-1).end <= maxGap) g.push(i); else groups.push([i]);
  }
  return groups.map(g => ({ start: g[0].start, end: g.at(-1).end, intervals: g }));
}

const relevant = (ep, now, windowMs) => ep.end > now && ep.start <= now + windowMs;
const statusOf = (ep, now) => (ep.start <= now ? 'current' : 'upcoming');

function analyze(A, moonSignIndex, asOf, windowYears = 3) {
  const now = asOf.getTime(), windowMs = windowYears * YEAR;
  const intervals = saturnIntervals(A, now - 12 * YEAR, now + windowMs + 12 * YEAR);
  const m = moonSignIndex;
  const twelfth = (m + 11) % 12, second = (m + 1) % 12, fourth = (m + 3) % 12, eighth = (m + 7) % 12;
  const currentSign = signAt(A, now);

  const sadeSati = episodes(intervals, [twelfth, m, second])
    .filter(ep => relevant(ep, now, windowMs))
    // An episode must actually pass through the Moon sign to be a full Sade Sati cycle at the edges of the scan.
    .map(ep => {
      const phase = (sign, key, label) => {
        const own = ep.intervals.filter(i => i.sign === sign);
        return own.length ? { key, label, sign: SIGNS[sign], start: own[0].start, end: own.at(-1).end,
          returns: own.length > 1 ? own.slice(1).map(i => ({ start: i.start, end: i.end })) : [] } : null;
      };
      const phases = [phase(twelfth, 'rising', 'Rising phase · 12th from the Moon'),
                      phase(m, 'peak', 'Peak phase · over the natal Moon'),
                      phase(second, 'setting', 'Setting phase · 2nd from the Moon')].filter(Boolean);
      const active = phases.find(p => ep.intervals.some(i => i.sign === SIGNS.indexOf(p.sign) && i.start <= now && i.end > now));
      return { type: 'sade-sati', status: statusOf(ep, now), start: ep.start, end: ep.end, phases,
               activePhase: active ? active.key : null, intervals: ep.intervals };
    });

  const dhaiya = [[fourth, 'kantaka', '4th from the Moon (Kantaka Shani)'], [eighth, 'ashtama', '8th from the Moon (Ashtama Shani)']]
    .flatMap(([sign, key, label]) => episodes(intervals, [sign])
      .filter(ep => relevant(ep, now, windowMs))
      .map(ep => ({ type: 'dhaiya', kind: key, label, sign: SIGNS[sign], status: statusOf(ep, now),
                    start: ep.start, end: ep.end, intervals: ep.intervals,
                    activeNow: ep.intervals.some(i => i.start <= now && i.end > now) })))
    .sort((a, b) => a.start - b.start);

  return { asOf: now, windowYears, moonSign: SIGNS[m], saturnSignNow: SIGNS[currentSign], sadeSati, dhaiya, intervals };
}

module.exports = { analyze, saturnIntervals, saturnSidereal, SIGNS };
