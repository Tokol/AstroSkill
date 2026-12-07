(function(root){
  'use strict';
  const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const day=v=>new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(v));
  const range=(start,end)=>`${day(start)} – ${day(end)}`;
  const label=p=>`${p.major} / ${p.minor}`;
  const paragraphs=items=>items.map(p=>`<p>${esc(p)}</p>`).join('');
  let state=null,report=null;
  function draw(asOf){
    const section=document.getElementById('unfolding-chapters'),{chart,details}=state;
    report=root.AntaraTiming.compose(chart,asOf);
    if(!report){section.innerHTML='<h2>Your unfolding chapters</h2><p>No period is available before birth. Choose a reading date on or after birth.</p>';return;}
    const {timing:t,period:p}=report,index=t.currentIndex;
    const slice=t.periods.slice(Math.max(0,index-2),index+3);
    const start=Math.max(Date.parse(chart.date),p.majorStart),until=p.majorEnd;
    const birthDay=chart.date.slice(0,10),asOfDay=asOf.toISOString().slice(0,10);
    const origin=details.isExample?'This is the illustrative example, not your personal birth chart. ':'';
    const birthNotice=details.accuracy==='exact'?'Birth time was entered as exact; small timing differences remain possible.':`Birth time was entered as approximate (±${details.accuracy} minutes). Period dates and natal connections may shift within that range.`;
    const now=Date.now(),mode=p.end<=now?'Past chapter':p.start>now?'Upcoming chapter':'Chapter active today';
    const others=t.periods.filter(q=>q.majorStart===p.majorStart);
    section.hidden=false;
    const link=document.getElementById('timing-link');if(link)link.hidden=false;
    section.innerHTML=`<div class="section-kicker">THE CHART ACROSS TIME</div><h2 id="unfolding-title">Your unfolding<br><em>chapters.</em></h2><p class="section-intro">The larger chapter, its immediate focus, and the natal connections that make this reading yours.</p><p class="timing-origin">${esc(origin)}${esc(birthNotice)}</p>
      <form class="timing-date-form"><label for="timing-date">Read the chart as of <span>(UTC date)</span></label><div><input id="timing-date" type="date" required min="${esc(birthDay)}" value="${esc(asOfDay)}"><button type="submit" class="outlined-button">Read this date</button></div><p class="form-help" id="timing-date-error" role="status" aria-live="polite"></p></form>
      <div class="timing-period-header"><div><span class="micro-label">MAHADASHA · THE LARGER CHAPTER</span><h3>${esc(p.major)}</h3><p>${esc(range(start,until))}${p.majorStart<Date.parse(chart.date)?' · already underway at birth':''}</p></div><div><span class="micro-label">ANTARDASHA · THE SELECTED FOCUS</span><h3>${esc(label(p))}</h3><p>${esc(range(p.start,p.end))}${p.fullStart<p.start?' · visible range begins at birth':''}</p></div></div><p class="timing-date-note">${esc(mode)} · Reading date ${esc(day(asOf))}. Boundary dates are displayed in UTC; a new period begins at its calculated boundary instant.</p>
      <div class="timing-neighbours"><h3>The surrounding chapters</h3><p>Choose a dated chapter to read its own combination. Dates describe period boundaries, not deadlines for life events.</p><div class="timing-chapter-list">${slice.map(q=>`<button type="button" class="timing-chapter${q===p?' selected':''}" data-period-start="${Math.ceil(q.start)}" aria-pressed="${q===p}"><span class="micro-label">${q===p?'SELECTED':q.end<=p.start?'EARLIER':'NEXT'}</span><strong>${esc(label(q))}</strong><span>${esc(range(q.start,q.end))}</span></button>`).join('')}</div></div>
      <article class="timing-reading"><span class="micro-label">HOW THESE TWO LAYERS MEET</span><h3>${esc(report.title)}</h3>${paragraphs(report.interpretation.slice(0,report.major===report.minor?2:3))}<div class="timing-expressions"><div><h4>What this could support</h4>${paragraphs(report.resources)}</div><div><h4>Where it may ask more of you</h4>${paragraphs(report.costs)}</div></div><h4>What gives you room to act</h4>${paragraphs(report.responses)}</article>
      <div class="timing-themes"><h3>The connected areas of life</h3><p>These are linked through the period planets’ placements, house responsibilities and immediate sign hosts. More connections do not mean a stronger prediction.</p><div>${report.themes.map(h=>`<details><summary>${esc(h.title)}</summary><p>${esc(h.reasons.join('; '))}.</p></details>`).join('')}</div></div>
      ${report.connections.length?`<div class="timing-connections"><h3>What else shapes this chapter</h3><p>Each influence appears once, with its different connections kept together.</p>${report.connections.map(c=>`<article><h4>${esc(c.voice.need.charAt(0).toUpperCase()+c.voice.need.slice(1))}</h4><p>${esc(c.paragraph)}</p></article>`).join('')}</div>`:''}
      <details class="timing-scene"><summary>A scene that brings the combination to life</summary>${paragraphs(report.scene)}<p class="gentle-note">An imagined illustration, not an account of your life.</p></details>
      <div class="timing-reflection"><h3>${p.end<=now?'Compare with your own experience':p.start>now?'Prepare for this possible emphasis':'Notice the pattern in your own life'}</h3><p>${esc(p.end<=now?report.memory:p.start>now?report.next:`${report.memory} For the situation you are actually facing, consider how to ${report.minor.planet.voice.answer}.`)}</p></div>
      ${t.future?`<aside class="timing-turn"><span class="micro-label">THE NEXT CALCULATED CHANGE</span><h3>${esc(day(p.end))} · ${esc(label(t.future))}</h3><p>${t.future.major!==p.major?'A new mahadasha begins here, changing the larger chapter as well as the immediate focus.':'The larger chapter continues; its antardasha changes.'} Select the next chapter above to see how its actual natal connections differ. An external event is not promised on this date.</p></aside>`:''}
      <details class="timing-schedule"><summary>All antardashas within this ${esc(p.major)} chapter</summary><div class="table-scroll"><table class="connection-table"><caption>${esc(p.major)} mahadasha · UTC dates</caption><thead><tr><th scope="col">Period</th><th scope="col">From</th><th scope="col">Until</th><th scope="col">Reading</th></tr></thead><tbody>${others.map(q=>`<tr><th scope="row">${esc(label(q))}</th><td>${esc(day(q.start))}</td><td>${esc(day(q.end))}</td><td><button type="button" class="text-button" data-period-start="${Math.ceil(q.start)}">Read ${esc(q.minor)}</button></td></tr>`).join('')}</tbody></table></div></details>
      <details class="timing-basis"><summary>Why this interpretation? Chart connections and calculation settings</summary><ul>${report.evidence.map(f=>`<li data-evidence-id="${esc(f.id)}">${esc(f.text)}</li>`).join('')}</ul><p>Natal Moon in ${esc(t.nakshatra)}. Starting lord ${esc(t.birthLord)}; balance at birth ${t.balanceYears.toFixed(4)} years. Vimshottari year: ${t.yearDays} days. Lahiri approximation, whole-sign houses, mean Rahu and opposite Ketu; classical sign-based aspects, excluding node aspects. Natural friendship is distinct from dignity; retrograde motion is not treated as an automatic weakness. Immediate dispositors are included; recursive chains and divisional charts are not.</p><p>Dates are calculated from the Moon’s nakshatra and elapsed portion at birth. The first visible period is clipped to birth where appropriate. Birth-time sensitivity for today’s twelve-house report remains in the birth-time check above; changing this timing date does not recalculate that separate check.</p><p>${esc(report.limits)}</p></details><p class="gentle-note">A dated symbolic map for reflection and preparation. Your lived experience remains the evidence for what has actually happened.</p>`;
    section.querySelector('.timing-date-form').addEventListener('submit',e=>{
      e.preventDefault();const input=section.querySelector('#timing-date'),date=new Date(`${input.value}T12:00:00Z`);
      const error=section.querySelector('#timing-date-error');
      if(!input.checkValidity()||!Number.isFinite(date.getTime())){error.textContent='Choose a valid date on or after birth.';return;}
      if(date.getTime()<Date.parse(chart.date))date.setTime(Date.parse(chart.date));
      if(!root.AntaraTiming.compose(chart,date)){error.textContent='That date is outside the available period schedule. Choose a closer reading date.';return;}
      draw(date);
    });
    section.querySelectorAll('[data-period-start]').forEach(button=>button.addEventListener('click',()=>{draw(new Date(Number(button.dataset.periodStart)));section.querySelector('#unfolding-title').setAttribute('tabindex','-1');section.querySelector('#unfolding-title').focus({preventScroll:true});}));
    root.AntaraTimingView.lastReport=report;
  }
  function render(chart,details){
    if(state?.chart===chart&&state?.details===details)return;
    state={chart,details};draw(new Date(details.asOf||Date.now()));
  }
  root.AntaraTimingView={render};
})(window);
