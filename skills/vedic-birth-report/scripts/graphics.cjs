'use strict';
/* SVG builders for the printed report. Pure functions: data in, SVG markup out. */

const ABBR = { Sun:'Su', Moon:'Mo', Mars:'Ma', Mercury:'Me', Jupiter:'Ju', Venus:'Ve', Saturn:'Sa', Rahu:'Ra', Ketu:'Ke' };
const PLANET_COLOR = { Sun:'#b5832a', Moon:'#7d8a99', Mars:'#a4513f', Mercury:'#4f7a5a', Jupiter:'#c29a3c', Venus:'#9a6b86', Saturn:'#3d4a63', Rahu:'#5b5f6b', Ketu:'#8a7a66' };
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const dm = deg => { const m = Math.floor(((deg % 30) + 30) % 30 * 60); return `${Math.floor(m / 60)}°${String(m % 60).padStart(2, '0')}′`; };
const dayFmt = new Intl.DateTimeFormat('en-GB', { day:'numeric', month:'short', year:'numeric', timeZone:'UTC' });
const day = ms => dayFmt.format(new Date(ms));
const year = ms => new Date(ms).getUTCFullYear();

/* North Indian chart geometry on a 400×400 square. House 1 is the top diamond, counted anticlockwise. */
const N_POLY = {
  1:'200,0 300,100 200,200 100,100', 2:'0,0 200,0 100,100', 3:'0,0 100,100 0,200', 4:'0,200 100,100 200,200 100,300',
  5:'0,200 100,300 0,400', 6:'0,400 100,300 200,400', 7:'200,400 100,300 200,200 300,300', 8:'200,400 300,300 400,400',
  9:'400,400 300,300 400,200', 10:'400,200 300,300 200,200 300,100', 11:'400,200 300,100 400,0', 12:'400,0 300,100 200,0'
};
const N_SIGN = { 1:[200,180], 2:[100,86], 3:[86,100], 4:[180,200], 5:[86,300], 6:[100,318], 7:[200,224], 8:[300,318], 9:[316,300], 10:[222,200], 11:[316,100], 12:[300,86] };
const N_BODY = { 1:[200,92], 2:[100,34], 3:[38,100], 4:[100,192], 5:[38,300], 6:[100,362], 7:[200,292], 8:[300,362], 9:[362,300], 10:[300,192], 11:[362,100], 12:[300,34] };

function northChart(chart, { size = 400, highlight = [], ring = [], mini = false, title = '' } = {}) {
  const ink = '#2b3444', line = '#8c7a4d';
  const houses = chart.houses.map(h => {
    const signNo = (chart.ascSign + h.number - 1) % 12 + 1;
    const fill = highlight.includes(h.number) ? '#efe3c2' : ring.includes(h.number) ? '#f3eee2' : 'none';
    const [sx, sy] = N_SIGN[h.number], [bx, by] = N_BODY[h.number];
    const bodies = [...(h.number === 1 ? [{ label:'Asc', color:'#a8862f' }] : []),
      ...h.planets.map(p => ({ label: mini ? ABBR[p.name] : `${ABBR[p.name]} ${dm(p.degree)}${p.retrograde && !['Rahu','Ketu'].includes(p.name) ? ' ℞' : ''}`, color: PLANET_COLOR[p.name] }))];
    const fs = mini ? 15 : 11.5, lh = mini ? 16 : 13.5;
    const startY = by - ((bodies.length - 1) * lh) / 2;
    return `<polygon points="${N_POLY[h.number]}" fill="${fill}" stroke="none"/>` +
      (ring.includes(h.number) ? `<polygon points="${N_POLY[h.number]}" fill="none" stroke="#a8862f" stroke-width="3" stroke-dasharray="6 4"/>` : '') +
      `<text x="${sx}" y="${sy}" class="sg" text-anchor="middle" dominant-baseline="middle" font-size="${mini ? 15 : 12}" fill="#8c7a4d">${signNo}</text>` +
      bodies.map((b, i) => `<text x="${bx}" y="${startY + i * lh}" text-anchor="middle" dominant-baseline="middle" font-size="${fs}" font-weight="600" fill="${b.color}">${esc(b.label)}</text>`).join('');
  }).join('');
  return `<svg class="kundali${mini ? ' mini' : ''}" viewBox="-4 -4 408 408" width="${size}" height="${size}" role="img" aria-label="${esc(title || 'North Indian birth chart')}" font-family="Inter, system-ui, sans-serif">` +
    `<rect x="0" y="0" width="400" height="400" fill="#fffdf8"/>${houses}` +
    `<g fill="none" stroke="${line}" stroke-width="${mini ? 2.4 : 1.6}"><rect x="0" y="0" width="400" height="400" stroke="${ink}"/>` +
    `<line x1="0" y1="0" x2="400" y2="400"/><line x1="400" y1="0" x2="0" y2="400"/><polygon points="200,0 400,200 200,400 0,200"/></g></svg>`;
}

/* Horizontal labelled bars for counts (elements, modalities). */
function barGroup(title, rows, { width = 300 } = {}) {
  const max = Math.max(1, ...rows.map(r => r.value)), rowH = 26, labelW = 78, barW = width - labelW - 34;
  const h = rows.length * rowH + 26;
  return `<svg class="bars" viewBox="0 0 ${width} ${h}" width="${width}" height="${h}" role="img" aria-label="${esc(title)}" font-family="Inter, system-ui, sans-serif">` +
    `<text x="0" y="12" font-size="10.5" letter-spacing="1.4" fill="#8c7a4d" font-weight="600">${esc(title.toUpperCase())}</text>` +
    rows.map((r, i) => { const y = 24 + i * rowH, w = Math.max(2, (r.value / max) * barW);
      return `<text x="0" y="${y + 13}" font-size="12" fill="#2b3444">${esc(r.label)}</text>` +
        `<rect x="${labelW}" y="${y + 3}" width="${barW}" height="14" rx="2" fill="#efe9db"/>` +
        `<rect x="${labelW}" y="${y + 3}" width="${w}" height="14" rx="2" fill="${r.color || '#3d4a63'}"/>` +
        `<text x="${labelW + barW + 8}" y="${y + 14}" font-size="12" font-weight="600" fill="#2b3444">${r.value}</text>`; }).join('') + '</svg>';
}

/* Mahadasha life timeline + optional "today" marker. */
function dashaTimeline(mahadashas, birthMs, nowMs, { width = 720, label = n => n } = {}) {
  const start = birthMs, end = mahadashas.at(-1).end, span = end - start, x0 = 10, x1 = width - 10;
  const X = t => x0 + ((t - start) / span) * (x1 - x0);
  const ageTicks = []; for (let a = 0; ; a += 10) { const t = start + a * 365.25 * 86400000; if (t > end) break; ageTicks.push({ a, x: X(t) }); }
  const bars = mahadashas.map((m, i) => { const a = X(m.start), b = X(m.end), w = b - a;
    return `<rect x="${a}" y="34" width="${Math.max(1, w - 1.5)}" height="34" fill="${PLANET_COLOR[m.major]}" opacity="${m.current ? 1 : 0.78}"/>` +
      (w > String(label(m.major)).length * 6 + 10 ? `<text x="${a + w / 2}" y="56" text-anchor="middle" font-size="${w > 60 ? 11 : 9}" font-weight="600" fill="#fff">${esc(label(m.major))}</text>` : '') +
      (i > 0 && X(m.start) - X(mahadashas[i - 1].start) > 22 ? `<text x="${a + 2}" y="84" font-size="9" fill="#5d6573">${year(m.start)}</text>` : '') +
      (i === 0 ? `<text x="${a}" y="84" font-size="9" fill="#5d6573">Birth</text>` : ''); }).join('');
  const now = nowMs >= start && nowMs <= end ? `<line x1="${X(nowMs)}" x2="${X(nowMs)}" y1="22" y2="74" stroke="#b03a2e" stroke-width="2"/><text x="${X(nowMs)}" y="16" text-anchor="middle" font-size="10" font-weight="600" fill="#b03a2e">Today</text>` : '';
  return `<svg class="timeline-svg" viewBox="0 0 ${width} 118" width="100%" role="img" aria-label="Vimshottari mahadasha timeline" font-family="Inter, system-ui, sans-serif">${bars}${now}` +
    ageTicks.map((t, i) => `<line x1="${t.x}" x2="${t.x}" y1="94" y2="99" stroke="#8c7a4d"/><text x="${t.x}" y="111" text-anchor="${i === 0 ? 'start' : t.x > x1 - 20 ? 'end' : 'middle'}" font-size="9" fill="#8c7a4d">age ${t.a}</text>`).join('') +
    `<line x1="${x0}" x2="${x1}" y1="94" y2="94" stroke="#8c7a4d"/></svg>`;
}

/* Antardashas inside one mahadasha. */
function antardashaBar(periods, nowMs, { width = 720, label = n => ABBR[n] } = {}) {
  const start = periods[0].start, end = periods.at(-1).end, x0 = 10, x1 = width - 10, X = t => x0 + ((t - start) / (end - start)) * (x1 - x0);
  const bars = periods.map(p => { const a = X(p.start), w = X(p.end) - a, cur = p.start <= nowMs && p.end > nowMs;
    return `<rect x="${a}" y="26" width="${Math.max(1, w - 1.5)}" height="28" fill="${PLANET_COLOR[p.minor]}" opacity="${cur ? 1 : 0.55}"/>` +
      (w > String(label(p.minor)).length * 5.6 + 8 ? `<text x="${a + w / 2}" y="44" text-anchor="middle" font-size="${w > 62 ? 10 : 8}" font-weight="600" fill="#fff">${esc(label(p.minor))}</text>` : ''); }).join('');
  const now = nowMs >= start && nowMs <= end ? `<line x1="${X(nowMs)}" x2="${X(nowMs)}" y1="16" y2="60" stroke="#b03a2e" stroke-width="2"/><text x="${X(nowMs)}" y="11" text-anchor="middle" font-size="10" font-weight="600" fill="#b03a2e">Today</text>` : '';
  return `<svg class="timeline-svg" viewBox="0 0 ${width} 80" width="100%" role="img" aria-label="Antardasha timeline" font-family="Inter, system-ui, sans-serif">${bars}${now}` +
    `<text x="${x0}" y="74" font-size="9.5" fill="#5d6573">${day(start)}</text><text x="${x1}" y="74" text-anchor="end" font-size="9.5" fill="#5d6573">${day(end)}</text></svg>`;
}

/* Saturn transit band: coloured by phase sign, gaps (retrograde exits) left pale. */
function saturnBand(period, nowMs, phaseColors, { width = 720 } = {}) {
  const start = period.start, end = period.end, x0 = 10, x1 = width - 10, X = t => x0 + ((t - start) / (end - start)) * (x1 - x0);
  const segs = period.intervals.map(i => { const a = X(i.start), w = X(i.end) - a;
    return `<rect x="${a}" y="30" width="${Math.max(1, w)}" height="30" fill="${phaseColors(i.sign)}"/>`; }).join('');
  const years = []; for (let y = year(start) + 1; y <= year(end); y++) { const t = Date.UTC(y, 0, 1); if (t > start && t < end) years.push(t); }
  const now = nowMs >= start && nowMs <= end ? `<line x1="${X(nowMs)}" x2="${X(nowMs)}" y1="20" y2="66" stroke="#b03a2e" stroke-width="2"/><text x="${X(nowMs)}" y="14" text-anchor="middle" font-size="10" font-weight="600" fill="#b03a2e">Today</text>` : '';
  return `<svg class="timeline-svg" viewBox="0 0 ${width} 96" width="100%" role="img" aria-label="Saturn transit timeline" font-family="Inter, system-ui, sans-serif">` +
    `<rect x="${x0}" y="30" width="${x1 - x0}" height="30" fill="#efe9db"/>${segs}${now}` +
    years.map(t => `<line x1="${X(t)}" x2="${X(t)}" y1="62" y2="68" stroke="#8c7a4d"/><text x="${X(t)}" y="80" text-anchor="middle" font-size="9.5" fill="#8c7a4d">${year(t)}</text>`).join('') +
    `<text x="${x0}" y="94" font-size="9.5" fill="#5d6573">${day(start)}</text><text x="${x1}" y="94" text-anchor="end" font-size="9.5" fill="#5d6573">${day(end)}</text></svg>`;
}


const TONE_COLOR = { supportive: '#6b8f71', mixed: '#c9a85a', demanding: '#9a4a3c' };

/* Diverging bars: left = takes effort, right = flows more easily. Scores range -4..+4. */
function easeChart(rows, { width = 720 } = {}) {
  const rowH = 22, labelW = 170, top = 26, mid = labelW + (width - labelW - 20) / 2, half = (width - labelW - 20) / 2, h = top + rows.length * rowH + 8;
  return `<svg class="ease-svg" viewBox="0 0 ${width} ${h}" width="100%" role="img" aria-label="Where life flows and where it takes effort" font-family="Inter, system-ui, sans-serif">` +
    `<text x="${mid - 8}" y="14" text-anchor="end" font-size="10" fill="${TONE_COLOR.demanding}" font-weight="600">← TAKES EFFORT</text>` +
    `<text x="${mid + 8}" y="14" font-size="10" fill="${TONE_COLOR.supportive}" font-weight="600">FLOWS MORE EASILY →</text>` +
    rows.map((r, i) => { const y = top + i * rowH, w = Math.max(2, Math.abs(r.score) / 4 * half), x = r.score >= 0 ? mid : mid - w;
      const color = r.score >= 1.5 ? TONE_COLOR.supportive : r.score <= -1 ? TONE_COLOR.demanding : TONE_COLOR.mixed;
      return `<text x="0" y="${y + 14}" font-size="11.5" fill="#2b3444">${esc(r.label)}</text>` +
        `<rect x="${labelW}" y="${y + 4}" width="${width - labelW - 20}" height="14" fill="#f4f0e6"/>` +
        `<rect x="${x}" y="${y + 4}" width="${w}" height="14" fill="${color}"/>`; }).join('') +
    `<line x1="${mid}" x2="${mid}" y1="${top - 2}" y2="${h - 6}" stroke="#2b3444" stroke-width="1"/></svg>`;
}

/* Upcoming focus periods coloured by how they lean. */
function aheadBar(periods, nowMs, { width = 720, label = n => n } = {}) {
  const start = Math.min(nowMs, periods[0].start), end = periods.at(-1).end, x0 = 10, x1 = width - 10, X = t => x0 + ((Math.max(t, start) - start) / (end - start)) * (x1 - x0);
  const bars = periods.map(p => { const a = X(p.start), w = X(p.end) - a, name = label(p.minor);
    return `<rect x="${a}" y="26" width="${Math.max(1, w - 2)}" height="30" fill="${TONE_COLOR[p.tone]}"/>` +
      (w > name.length * 6.2 + 8 ? `<text x="${a + w / 2}" y="45" text-anchor="middle" font-size="10.5" font-weight="600" fill="#fff">${esc(name)}</text>` : '') +
      `<text x="${a + 1}" y="70" font-size="9" fill="#5d6573">${day(Math.max(p.start, start))}</text>`; }).join('');
  const now = `<line x1="${X(nowMs)}" x2="${X(nowMs)}" y1="16" y2="60" stroke="#1f2733" stroke-width="2"/><text x="${X(nowMs)}" y="11" text-anchor="middle" font-size="10" font-weight="600" fill="#1f2733">Today</text>`;
  return `<svg class="timeline-svg" viewBox="0 0 ${width} 80" width="100%" role="img" aria-label="The next three years" font-family="Inter, system-ui, sans-serif">${bars}${now}<text x="${x1}" y="70" text-anchor="end" font-size="9" fill="#5d6573">${day(end)}</text></svg>`;
}

module.exports = { easeChart, aheadBar, TONE_COLOR, northChart, barGroup, dashaTimeline, antardashaBar, saturnBand, ABBR, PLANET_COLOR, esc, dm, day };
