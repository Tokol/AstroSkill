'use strict';
/*
 * Sade Sati / Dhaiya written in the same reflective, wellbeing voice as the engine's house and dasha chapters.
 * The house and planet phrasing below mirrors `domains` and `voices` in engine/timing.js (they are not exported there);
 * keep the two in step if the engine wording changes.
 */
const G = require('./graphics.cjs');
const { esc } = G;

const DOMAINS = [null,
  { label:'identity and initiative', gift:'act from a position you can stand behind', cost:'treat every response as a verdict on your worth', response:'separate a decision about your direction from a judgement about your whole self' },
  { label:'values, resources and voice', gift:'give your priorities a practical shape', cost:'confuse having enough with proving that you are enough', response:'name what matters before agreeing to its cost' },
  { label:'expression, practice and courage', gift:'turn a small attempt into an ability', cost:'keep revising instead of participating', response:'choose a manageable attempt and let feedback concern the work' },
  { label:'home, care and belonging', gift:'build a dependable place to return to', cost:'make everyone comfortable while remaining unsettled yourself', response:'make your own need for quiet or care part of the arrangement' },
  { label:'creativity, learning and joy', gift:'develop something because it holds your interest', cost:'turn enjoyment into another performance to be assessed', response:'protect some time for exploration without demanding an impressive result' },
  { label:'routines, service and daily effort', gift:'make help and effort sustainable', cost:'accept a repeating burden because you can manage it once', response:'check what an ordinary week can actually hold' },
  { label:'partnerships and agreements', gift:'make an agreement in which both people retain a say', cost:'mistake agreement for the absence of an honest difference', response:'state your expectation and invite a specific answer' },
  { label:'change, inquiry and vulnerability', gift:'investigate carefully and revise an assumption', cost:'fill missing information with a frightening conclusion', response:'distinguish what is known, what needs checking and what can wait' },
  { label:'meaning, guidance and wider learning', gift:'connect a guiding principle with lived experience', cost:'borrow certainty from someone whose circumstances differ from yours', response:'test the advice against your actual values and responsibilities' },
  { label:'contribution and responsibility', gift:'make your contribution useful and visible', cost:'let being dependable become being permanently available', response:'agree on the responsibility together with its limits' },
  { label:'aspirations, community and receiving', gift:'participate in a circle that supports a meaningful goal', cost:'pursue an attractive goal without asking whether you still want it', response:'check both the shared aim and what participation asks of you' },
  { label:'rest, release and private meaning', gift:'make a pause restorative rather than something to earn', cost:'withdraw without explaining what needs to change', response:'give the pause a clear purpose and communicate any affected commitment' }
];
const SATURN = { need:'building something dependable', gift:'give a commitment structure and continuity', risk:'turn responsibility into a test that never ends', answer:'define what completion and sufficient effort would look like' };
const MOON = { need:'feeling settled enough to respond', gift:'notice what a situation and its people need', risk:'treat a passing feeling as a permanent instruction', answer:'allow the feeling to inform the decision without making it the only evidence' };

const SIGNS = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const ORD = ['', 'first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth'];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const join = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const houseOfSign = (chart, signName) => (SIGNS.indexOf(signName) - chart.ascSign + 12) % 12 + 1;

const PHASE = {
  rising: { kicker: 'THE OPENING PHASE · 12TH FROM THE MOON', lead: 'The period begins at the edge of your emotional life. Attention can turn to what you carry quietly, and to what you might be ready to set down before taking on anything new.' },
  peak: { kicker: 'THE CENTRAL PHASE · OVER THE NATAL MOON', lead: 'Saturn crosses the Moon itself. Feelings can ask to be taken seriously and given a dependable rhythm, rather than managed around or postponed.' },
  setting: { kicker: 'THE CLOSING PHASE · 2ND FROM THE MOON', lead: 'The cycle closes. What has been steadied can be put to everyday use, and what matters to you can be said plainly and given a practical shape.' }
};
const DHAIYA = {
  kantaka: { kicker: 'DHAIYA · SATURN FOURTH FROM THE MOON', title: 'Room to settle', intro: 'For about two and a half years, Saturn moves through the fourth sign from your natal Moon, a position traditionally linked with inner comfort and the places you return to. Here it can be read as a period for checking whether your foundations still hold what you need, and for giving your own need for rest and care a dependable place.' },
  ashtama: { kicker: 'DHAIYA · SATURN EIGHTH FROM THE MOON', title: 'Steadiness while things change', intro: 'For about two and a half years, Saturn moves through the eighth sign from your natal Moon, a position traditionally linked with change and with what is not yet clear. Here it can be read as a period for meeting uncertainty with patience: checking facts before drawing conclusions, and pacing what you take on.' }
};

function natalLinks(chart, A) {
  const moon = chart.planets.find(p => p.name === 'Moon');
  const sat = chart.planets.find(p => p.name === 'Saturn');
  const ruled = A.ruledHouses(chart, 'Saturn');
  return `In your chart, Saturn is in ${esc(sat.sign)} in the ${ORD[sat.house]} house and rules the ${join(ruled.map(h => ORD[h]))} (${esc(join(ruled.map(h => DOMAINS[h].label)))}). Your Moon is in ${esc(moon.sign)} in the ${ORD[moon.house]} house (${esc(DOMAINS[moon.house].label)}). These are the areas where the period may be most noticeable.`;
}

const status = (p, nowLabel) => p.status === 'current'
  ? `<span class="status now">Active now</span> · until ${G.day(p.end)}`
  : `<span class="status soon">Begins ${G.day(p.start)}</span> · until ${G.day(p.end)}`;

function focusBlock(house) {
  const d = DOMAINS[house];
  return `<p class="focus-area">In focus: <strong>${esc(d.label)}</strong> · your ${ORD[house]} house</p>
    <p><em>What this could support:</em> a chance to ${esc(d.gift)}.</p>
    <p><em>Where it may ask more of you:</em> the pull to ${esc(d.cost)}.</p>
    <p><em>What gives you room to act:</em> ${esc(d.response)}.</p>`;
}

function reflection(p, houses) {
  const areas = join([...new Set(houses.map(h => DOMAINS[h].label))]);
  if (p.status === 'current') return `<div class="timing-reflection"><h3>Notice the pattern in your own life</h3><p>When something in ${esc(areas)} feels heavier than usual, ask whether the weight comes from the task itself or from treating it as a test of your worth. For the situation you are actually facing, consider how to ${esc(SATURN.answer)}.</p></div>`;
  return `<div class="timing-reflection"><h3>Prepare for this possible emphasis</h3><p>The coming period may change what needs attention in ${esc(areas)}; it does not decide what happens. Prepare by considering what you would like to make more dependable, and how to ${esc(MOON.answer)}.</p></div>`;
}

const LIMITS = '<p class="fine">This is an authored symbolic reading of Saturn’s movement measured from your natal Moon. Dates locate calculated sidereal (Lahiri) sign changes and are shown in UTC; retrograde motion can carry Saturn back over a boundary for a few months. They do not establish events or guarantee outcomes.</p>';

function build({ chart, A, sat }) {
  if (!sat.sadeSati.length && !sat.dhaiya.length) return '';
  const now = sat.asOf;
  const moonIdx = SIGNS.indexOf(sat.moonSign);
  const phaseColor = sign => { const rel = (sign - moonIdx + 12) % 12; return rel === 11 ? '#9aa6b8' : rel === 0 ? '#3d4a63' : rel === 1 ? '#6d7c94' : '#a8862f'; };

  const sade = sat.sadeSati.map(p => {
    const houses = p.phases.map(ph => houseOfSign(chart, ph.sign));
    return `<article class="saturn-card">
      <div class="saturn-head"><div><div class="kicker">SADE SATI · A LONGER CHAPTER OF CONSOLIDATION</div><h3>Building steadiness around how you feel</h3></div><p class="saturn-status">${status(p)}</p></div>
      <p>For about seven and a half years, Saturn moves through the sign before your natal Moon, the Moon’s own sign and the sign after it. Saturn’s need is ${SATURN.need}; the Moon’s is ${MOON.need}. Read together, this period can be understood as a long invitation to give your emotional life a structure that supports you. It is not a sentence of hardship, and it does not ask you to carry everything at once.</p>
      <p>${natalLinks(chart, A)}</p>
      ${G.saturnBand(p, now, phaseColor)}
      <div class="legend"><span><i style="background:#9aa6b8"></i>Opening</span><span><i style="background:#3d4a63"></i>Central</span><span><i style="background:#6d7c94"></i>Closing</span><span><i style="background:#efe9db"></i>Saturn briefly outside (retrograde)</span></div>
      <div class="phase-grid">${p.phases.map((ph, i) => `<div class="phase${p.activePhase === ph.key ? ' active' : ''}">
        <div class="kicker">${PHASE[ph.key].kicker}${p.activePhase === ph.key ? ' · NOW' : ''}</div>
        <h4>Saturn in ${esc(ph.sign)}</h4><p class="dates">${G.day(ph.start)} – ${G.day(ph.end)}</p>
        <p>${PHASE[ph.key].lead}</p>${focusBlock(houses[i])}
        ${ph.returns.length ? '<p class="note">Saturn leaves and re-enters this sign during the phase, so its dates overlap with the next.</p>' : ''}</div>`).join('')}</div>
      <div class="timing-expressions"><div><h4>What this period could support</h4><p>The chance to ${esc(SATURN.gift)}, and to ${esc(MOON.gift)}.</p></div><div><h4>Where it may ask more of you</h4><p>The tendency to ${esc(SATURN.risk)}, or to ${esc(MOON.risk)}.</p></div></div>
      <h4>What gives you room to act</h4><p>${cap(SATURN.answer)}; ${esc(MOON.answer)}.</p>
      ${reflection(p, houses)}
    </article>`;
  }).join('');

  const dh = sat.dhaiya.map(p => {
    const t = DHAIYA[p.kind], house = houseOfSign(chart, p.sign);
    return `<article class="saturn-card">
      <div class="saturn-head"><div><div class="kicker">${t.kicker}</div><h3>${t.title}</h3></div><p class="saturn-status">${status(p)}</p></div>
      <p>${t.intro}</p>
      ${G.saturnBand(p, now, () => '#3d4a63')}
      <p class="dates-line"><strong>Saturn in ${esc(p.sign)}</strong> · ${G.day(p.start)} – ${G.day(p.end)}${p.intervals.length > 1 ? ' · with a retrograde exit and return' : ''}</p>
      ${focusBlock(house)}
      ${reflection(p, [house])}
    </article>`;
  }).join('');

  const title = [sat.sadeSati.length ? 'Sade Sati' : '', sat.dhaiya.length ? 'Dhaiya' : ''].filter(Boolean).join(' and ');
  return `<section class="chapter saturn-section">
    <div class="chapter-head"><div class="kicker">SATURN AND YOUR MOON</div><h2>${title}</h2>
    <p class="lede">A Saturn period measured from your Moon in ${esc(sat.moonSign)} is active now or begins within the next ${sat.windowYears} years. Saturn is in ${esc(sat.saturnSignNow)} on ${G.day(now)}. Read it as a lens on where steadiness, patience and care may be asked of you.</p></div>
    ${sade}${dh}${LIMITS}
  </section>`;
}

module.exports = { build, houseOfSign };
