/* Natal Vimshottari synthesis. Rule-authored interpretations, not event forecasts. */
(function(root){
  'use strict';
  const A=root.AntaraAstro||(typeof require==='function'?require('./astro.js'):null);
  const domains=[null,
    {label:'identity and initiative',scene:'choosing how to introduce yourself',gift:'act from a position you can stand behind',cost:'treat every response as a verdict on your worth',response:'separate a decision about your direction from a judgement about your whole self'},
    {label:'values, resources and voice',scene:'deciding what is worth your time and resources',gift:'give your priorities a practical shape',cost:'confuse having enough with proving that you are enough',response:'name what matters before agreeing to its cost'},
    {label:'expression, practice and courage',scene:'sharing an idea before it feels completely ready',gift:'turn a small attempt into an ability',cost:'keep revising instead of participating',response:'choose a manageable attempt and let feedback concern the work'},
    {label:'home, care and belonging',scene:'making room for your own needs in a shared day',gift:'build a dependable place to return to',cost:'make everyone comfortable while remaining unsettled yourself',response:'make your own need for quiet or care part of the arrangement'},
    {label:'creativity, learning and joy',scene:'returning to something you enjoy without an audience',gift:'develop something because it holds your interest',cost:'turn enjoyment into another performance to be assessed',response:'protect some time for exploration without demanding an impressive result'},
    {label:'routines, service and daily effort',scene:'looking at a week that has become too full',gift:'make help and effort sustainable',cost:'accept a repeating burden because you can manage it once',response:'check what an ordinary week can actually hold'},
    {label:'partnerships and agreements',scene:'discussing a plan that affects two people',gift:'make an agreement in which both people retain a say',cost:'mistake agreement for the absence of an honest difference',response:'state your expectation and invite a specific answer'},
    {label:'change, inquiry and vulnerability',scene:'finding that an old explanation no longer answers the question',gift:'investigate carefully and revise an assumption',cost:'fill missing information with a frightening conclusion',response:'distinguish what is known, what needs checking and what can wait'},
    {label:'meaning, guidance and wider learning',scene:'considering advice that challenges a familiar belief',gift:'connect a guiding principle with lived experience',cost:'borrow certainty from someone whose circumstances differ from yours',response:'test the advice against your actual values and responsibilities'},
    {label:'contribution and responsibility',scene:'being asked to take responsibility for an outcome',gift:'make your contribution useful and visible',cost:'let being dependable become being permanently available',response:'agree on the responsibility together with its limits'},
    {label:'aspirations, community and receiving',scene:'being invited into a promising shared undertaking',gift:'participate in a circle that supports a meaningful goal',cost:'pursue an attractive goal without asking whether you still want it',response:'check both the shared aim and what participation asks of you'},
    {label:'rest, release and private meaning',scene:'deciding what does not need to follow you into the next week',gift:'make a pause restorative rather than something to earn',cost:'withdraw without explaining what needs to change',response:'give the pause a clear purpose and communicate any affected commitment'}
  ];
  const voices={
    Sun:{need:'having a direction you can stand behind',gift:'take ownership without needing every decision to win approval',risk:'defend a role after it has stopped fitting',answer:'choose what deserves your authority rather than defending every demand on it'},
    Moon:{need:'feeling settled enough to respond',gift:'notice what a situation and its people need',risk:'treat a passing feeling as a permanent instruction',answer:'allow the feeling to inform the decision without making it the only evidence'},
    Mars:{need:'making a clear move',gift:'act on a problem rather than circle it',risk:'push for a result before the terms are understood',answer:'make the next move clear and proportionate to the actual problem'},
    Mercury:{need:'understanding and putting things into words',gift:'turn an unclear situation into a useful conversation',risk:'keep analysing when a workable answer is already available',answer:'ask the question whose answer would actually change your decision'},
    Jupiter:{need:'finding a larger purpose',gift:'connect an immediate choice with something worth developing',risk:'promise more than everyday circumstances can sustain',answer:'give the larger intention a realistic first commitment'},
    Venus:{need:'finding mutual value and enjoyment',gift:'make room for appreciation and an exchange that feels fair',risk:'preserve a pleasant appearance at the cost of an honest preference',answer:'say what makes the arrangement worthwhile, including what you need in return'},
    Saturn:{need:'building something dependable',gift:'give a commitment structure and continuity',risk:'turn responsibility into a test that never ends',answer:'define what completion and sufficient effort would look like'},
    Rahu:{need:'exploring something unfamiliar or compelling',gift:'question a limit that no longer serves a useful purpose',risk:'mistake intensity or novelty for a good fit',answer:'check the ordinary consequences before making the exciting commitment'},
    Ketu:{need:'separating what matters from what has become empty',gift:'release a role or expectation that no longer carries meaning',risk:'disengage before explaining what has changed',answer:'name what is finished and what still deserves your participation'}
  };
  const join=items=>items.length<2?(items[0]||''):items.slice(0,-1).join(', ')+' and '+items.at(-1);
  const theme=h=>domains[h].label;
  function conditionReading(c){
    const support=[],cost=[],response=[];
    if(c.dignity==='exalted'){support.push('this capacity may be readily available');cost.push('its effectiveness can tempt you to overuse it');response.push('use the capacity where it fits rather than everywhere');}
    else if(c.ownSign){support.push('this need has a familiar way of expressing itself');cost.push('familiarity can become resistance to another approach');response.push('keep the dependable method open to useful revision');}
    else if(c.dignity==='debilitated'){support.push('a deliberate method can help this need find a workable expression');cost.push('the first approach may not fit the situation');response.push('reduce the scale and find an approach you can sustain');}
    else if(c.relationship==='friendly'){support.push('the surrounding priorities can give this need room');cost.push('ease can encourage assumptions that have not been discussed');response.push('confirm the terms even when the fit feels natural');}
    else if(c.relationship==='enemy'){support.push('negotiating different priorities can develop flexibility');cost.push('getting this need met can compete with the surrounding expectations');response.push('name the competing needs before choosing the compromise');}
    else {support.push('the expression depends on how the surrounding demands are handled');cost.push('there is no special sign-based reason to assume either ease or difficulty');response.push('judge the fit from the actual situation');}
    if(['exalted','debilitated'].includes(c.dignity)&&c.relationship==='enemy'){support.push('working with different surrounding priorities can develop flexibility');cost.push('the surrounding expectations may pull against this need');response.push('negotiate those expectations rather than relying on capacity alone');}
    if(['exalted','debilitated'].includes(c.dignity)&&c.relationship==='friendly'){support.push('the surrounding priorities can offer room to develop it');response.push('use that support without assuming the whole situation is effortless');}
    if(c.combustion){support.push('a clear independent preference can protect this capacity');cost.push('a louder agenda can crowd out its own voice');response.push('give this preference space before agreeing to the dominant plan');}
    if(c.retrograde){support.push('revisiting a method may make it more deliberate');cost.push('reconsideration can become repeated postponement');response.push('decide what new information would justify another revision');}
    return {support:join(support),cost:join(cost),response:join(response)};
  }
  function actor(chart,planet){
    const condition=A.condition(chart,planet),houses=A.ruledHouses(chart,planet.name),v=voices[planet.name];
    return {...planet,condition,ruledHouses:houses,voice:v,reading:conditionReading(condition)};
  }
  function network(chart,name){
    const p=actor(chart,chart.planets.find(p=>p.name===name));
    const host=actor(chart,chart.planets.find(q=>q.name===A.rulers[p.signIndex]));
    const links=[];
    for(const q of chart.planets){
      if(q.name===name)continue;
      const routes=[];
      if(q.signIndex===p.signIndex)routes.push({kind:'companion',target:name,separation:Math.abs(A.norm(q.longitude-p.longitude+180)-180)});
      if(p.ruledHouses.includes(q.house))routes.push({kind:'occupant',target:`house ${q.house}`});
      if(A.aspectsHouse(q,p.house))routes.push({kind:'aspect',target:name});
      for(const h of p.ruledHouses)if(A.aspectsHouse(q,h))routes.push({kind:'aspect',target:`house ${h}`});
      if(q.name===host.name)routes.push({kind:'dispositor',target:name});
      if(routes.length)links.push({...actor(chart,q),routes});
    }
    return {planet:p,host,links,aspectedHouses:Array.from({length:12},(_,i)=>i+1).filter(h=>A.aspectsHouse(p,h)),exchange:host.name!==name&&A.rulers[host.signIndex]===name};
  }
  function pairReading(a,b){
    const same=a.planet.name===b.planet.name;
    const shared=a.planet.signIndex===b.planet.signIndex;
    const forward=A.aspectsHouse(a.planet,b.planet.house),back=A.aspectsHouse(b.planet,a.planet.house);
    const hosts=a.host.name===b.host.name;
    const relation=same?'same planet':shared?'same sign':a.exchange&&a.host.name===b.planet.name?'exchange':forward&&back?'mutual aspect':forward||back?'one-way aspect':hosts?'shared dispositor':'separate natal routes';
    const mechanisms={
      'same planet':'The smaller chapter reinforces the larger one. That gives the central need continuity, while making it useful to notice when a familiar response has become your only response.',
      'same sign':'These two needs share the same setting. A single situation may bring both into play, so satisfying one while overlooking the other may leave the matter feeling unfinished.',
      exchange:'Each need depends on circumstances managed by the other. Progress may come through a negotiated adjustment rather than waiting for one side to become completely settled first.',
      'mutual aspect':'There is a two-way connection: an adjustment on one side can change what is possible on the other. That supports coordination, but can also keep a disagreement circulating.',
      'one-way aspect':`The connection has a direction: ${forward?'the longer-running priority reaches into the immediate focus':'the immediate focus reaches back into the longer-running priority'}. A change on that side can affect the other without receiving an equivalent response.`,
      'shared dispositor':'Both needs depend on the same underlying circumstances. It may be more useful to improve that shared foundation than to treat the two questions as unrelated.',
      'separate natal routes':'There is no direct same-sign or classical aspect connection between the two period planets in this model. Their themes can run alongside one another; the reading should not turn them into one inevitable event.'
    };
    return {relation,body:mechanisms[relation]};
  }
  function rootReading(n,label){
    const p=n.planet,v=p.voice,d=domains[p.house],roles=p.ruledHouses.map(theme);
    const opening=`${label}, the emphasis is on ${v.need}, particularly through ${d.label}. ${roles.length?`This connects ${join(roles)} with ${d.label}.`:'This lunar-node period is read through its placement, associations and sign host; no independent house ownership is assigned.'}`;
    const dependency=(n.aspectedHouses.length?` Its wider reach also connects ${join(n.aspectedHouses.map(theme))} with this chapter.`:'')+(n.exchange?` There is a reciprocal dependence with ${theme(n.host.house)}: progress on either side may require an adjustment on the other, rather than waiting for one concern to be completely settled first.`:'');
    return {title:d.label,paragraph:`${opening}${dependency} A constructive expression would be to ${d.gift}; a difficult one would be to ${d.cost}.`,support:`In ${d.label}, you may be able to ${v.gift}; ${p.reading.support}.`,cost:`In ${d.label}, watch the tendency to ${v.risk}; ${p.reading.cost}.`,response:`For ${d.label}, ${v.answer}; ${p.reading.response}${n.exchange?`; make the adjustment alongside the connected concern about ${theme(n.host.house)}`:''}.`};
  }
  function compose(chart,asOf=new Date()){
    const timing=A.vimshottari(chart,asOf);
    if(!timing)return null;
    const period=timing.present,major=network(chart,period.major),minor=period.major===period.minor?major:network(chart,period.minor),roots=major===minor?[major]:[major,minor];
    const pair=pairReading(major,minor),main=rootReading(major,'Across the larger chapter'),focus=rootReading(minor,'Within the current focus');
    // Merge routes by actor, retaining their target. A host/companion/aspect is one influence, not three votes.
    const actors=new Map(),evidence=[];
    const fact=(id,text)=>{if(!evidence.some(f=>f.id===id))evidence.push({id,text});return id;};
    for(const n of roots){
      const p=n.planet;
      fact(`period-${p.name}`,`${p.name}: ${p.sign}, house ${p.house}; rules ${p.ruledHouses.length?p.ruledHouses.join(', '):'no houses (lunar node)'}.`);
      fact(`condition-${p.name}`,`${p.name}: ${p.condition.dignity}; natural relation to sign host ${p.condition.relationship}; combustion ${p.condition.combustion?'yes':'no'}; retrograde ${p.condition.retrograde?'yes':'no'}.`);
      fact(`host-${p.name}`,`${p.name} is hosted by ${n.host.name} in ${n.host.sign}, house ${n.host.house}; ${n.exchange?'mutual sign exchange':'no mutual sign exchange'}.`);
      if(n.aspectedHouses.length)fact(`outgoing-${p.name}`,`${p.name} casts classical sign-based aspects to houses ${n.aspectedHouses.join(', ')}.`);
      for(const q of n.links){
        if(!actors.has(q.name))actors.set(q.name,{...q,routes:[]});
        const entry=actors.get(q.name);
        for(const route of q.routes){
          const full={...route,periodPlanet:p.name};
          if(!entry.routes.some(r=>r.kind===full.kind&&r.target===full.target&&r.periodPlanet===full.periodPlanet))entry.routes.push(full);
        }
      }
    }
    const roleLabel=name=>name===period.major&&name===period.minor?'both layers':name===period.major?'the longer chapter':'the current focus';
    const connections=[...actors.values()].sort((a,b)=>a.name.localeCompare(b.name)).map(p=>{
      const parts=[],comp=p.routes.filter(r=>r.kind==='companion'),aspect=p.routes.filter(r=>r.kind==='aspect'),host=p.routes.filter(r=>r.kind==='dispositor');
      if(comp.length)parts.push(`shares the setting of ${join([...new Set(comp.map(r=>roleLabel(r.periodPlanet)))])}`);
      const occupied=p.routes.filter(r=>r.kind==='occupant');
      if(occupied.length)parts.push(`gives ${join([...new Set(occupied.map(r=>theme(Number(r.target.slice(6)))))])} a direct presence within the period’s responsibilities`);
      if(aspect.length){const target=aspect.map(r=>r.target.startsWith('house ')?theme(Number(r.target.slice(6))):roleLabel(r.periodPlanet));parts.push(`adds a separate connection to ${join([...new Set(target)])}`);}
      if(host.length)parts.push(`provides the underlying circumstances for ${join([...new Set(host.map(r=>roleLabel(r.periodPlanet)))])}`);
      const roles=p.ruledHouses.length?` Its other responsibilities connect ${join(p.ruledHouses.map(theme))} with ${theme(p.house)}.`:'';
      const paragraph=`An emphasis on ${p.voice.need} ${join(parts)}. It operates through ${theme(p.house)}.${roles} It can help you ${p.voice.gift}, while the risk is to ${p.voice.risk}. In this setting, ${p.reading.support}; the difficulty is that ${p.reading.cost}. A useful response is to ${p.reading.response}.`;
      const ids=[fact(`source-${p.name}`,`${p.name}: ${p.sign}, house ${p.house}; rules ${p.ruledHouses.join(', ')||'none'}; ${p.condition.dignity}, natural host relation ${p.condition.relationship}, combustion ${p.condition.combustion}, retrograde ${p.condition.retrograde}.`)];
      p.routes.forEach(r=>ids.push(fact(`${r.periodPlanet}-${p.name}-${r.kind}-${r.target}`,`${p.name} → ${r.target}: ${r.kind}${r.separation===undefined?'':`; same-sign separation ${r.separation.toFixed(2)}° (not necessarily close conjunction)`}. Connection belongs to ${r.periodPlanet}.`)));
      return {...p,paragraph,evidenceIds:ids};
    });
    // Priorities are relevance counts, not strength scores or likelihoods.
    const houses=new Map();
    const add=(h,reason)=>{if(!houses.has(h))houses.set(h,new Set());houses.get(h).add(reason);};
    roots.forEach(n=>{add(n.planet.house,`${n.planet.name} placed here`);n.planet.ruledHouses.forEach(h=>add(h,`${n.planet.name} rules this house`));n.aspectedHouses.forEach(h=>add(h,`${n.planet.name} aspects this house`));add(n.host.house,`${n.host.name} hosts ${n.planet.name}`);});
    const themes=[...houses].map(([house,reasons])=>({house,title:theme(house),reasons:[...reasons]})).sort((a,b)=>b.reasons.length-a.reasons.length||a.house-b.house);
    const d=domains[minor.planet.house],m=domains[major.planet.house];
    const scene=[`Imagine ${d.scene}. The immediate question is ${minor.planet.voice.need}, but the longer-running concern about ${m.label} remains in the room.`,pair.body,
      ...roots.map(n=>`The situation around ${theme(n.planet.house)}${n.planet.ruledHouses.length?` also carries responsibilities for ${join(n.planet.ruledHouses.map(theme))}`:` asks for ${n.planet.voice.need}`}. Here, ${n.planet.reading.support}; the difficulty is that ${n.planet.reading.cost}.${n.exchange?` This concern and ${theme(n.host.house)} need an adjustment together; waiting for either side to resolve itself first could keep the scene stuck.`:''}`),
      ...connections.map(p=>`Another part of the scene asks for ${p.voice.need}, through ${theme(p.house)}. The helpful version is to ${p.voice.gift}; the difficult version is to ${p.voice.risk}. Here, ${p.reading.support}, while ${p.reading.cost}.`),
      `The turning point is not a promised outside event. It is the choice to ${d.response}${d===m?'':`, while remembering to ${m.response}`}.${connections.length?` A workable resolution also needs room for ${join(connections.map(p=>p.voice.need))}; satisfying only the loudest demand would leave part of this combination unanswered.`:''}`];
    const interpretation=[main.paragraph,...(major===minor?[]:[focus.paragraph]),pair.body,...connections.map(p=>p.paragraph)];
    return {timing,period,major,minor,pair,themes,connections,evidence,interpretation,scene,
      title:`${theme(major.planet.house).charAt(0).toUpperCase()+theme(major.planet.house).slice(1)}${major.planet.house===minor.planet.house?'':` meets ${theme(minor.planet.house)}`}`,
      resources:[main.support,...(major===minor?[]:[focus.support])],costs:[main.cost,...(major===minor?[]:[focus.cost])],responses:[main.response,...(major===minor?[]:[focus.response])],
      memory:`When you compare this period with your own memories, look for situations involving ${join([...new Set([theme(major.planet.house),theme(minor.planet.house)])])}. Was there room to ${d.gift}, or did you feel pulled to ${d.cost}? The chart does not establish which experience occurred.`,
      next:`The next focus may change what needs attention; it does not erase the existing circumstances. Prepare by considering how to ${d.response}.`,
      limits:'This is an authored symbolic reading of natal connections. Dates locate calculated periods; they do not establish past events or guarantee future outcomes. No transits, Sade Sati, divisional charts or numerical strength assessment are included in this section yet.'};
  }
  root.AntaraTiming={compose,network,pairReading,conditionReading};
  if(typeof module!=='undefined')module.exports=root.AntaraTiming;
})(typeof window!=='undefined'?window:globalThis);
