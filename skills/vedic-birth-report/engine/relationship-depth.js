/* Reader-facing relationship synthesis. Every claim is an authored symbolic possibility.
   Technical provenance stays separate from the prose; a natal chart cannot identify a future partner. */
(function(root){
  'use strict';
  const A=root.AntaraAstro||(typeof module!=='undefined'?require('./astro'):null);
  const S=root.AntaraSynthesis||(typeof module!=='undefined'?require('./synthesis'):null);
  const join=a=>a.length<2?(a[0]||''):a.length===2?`${a[0]} and ${a[1]}`:a.slice(0,-1).join(', ')+`, and ${a.at(-1)}`;
  const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
  const unique=a=>[...new Map(a.map(p=>[p.name,p])).values()];
  const profiles={
    Sun:{draw:'someone who has a clear sense of who they are',need:'being seen and respected',outward:'a clear preference and a willingness to be visible',gift:'offering wholehearted appreciation',cost:'making recognition a test of how much you matter',choice:'say what matters without deciding how the other person must respond',hook:'their confidence makes the next possibility feel easier to approach'},
    Moon:{draw:'someone who notices the feeling beneath your words',need:'responsive care and a dependable sense of contact',outward:'attention to the emotional atmosphere',gift:'making room for a feeling before trying to change it',cost:'taking a changed tone as an answer to a question you have not asked',choice:'ask what the feeling means and allow a separate answer',hook:'they remember a small detail and the conversation feels less anonymous'},
    Mars:{draw:'someone direct enough to make their interest clear',need:'honest desire and room to act',outward:'initiative and a clear expression of interest',gift:'bringing a wish into the open',cost:'pushing for an answer faster than the other person can freely give it',choice:'make a direct invitation and let the reply change your next step',hook:'they turn an appealing possibility into an invitation you can answer'},
    Mercury:{draw:'someone whose conversation changes what you thought you knew',need:'clear communication and continuing curiosity',outward:'questions, humour, and an interest in another point of view',gift:'making an assumption available for discussion',cost:'explaining the exchange so thoroughly that discovery has little room left',choice:'ask a genuine question and change the assumption the answer no longer supports',hook:'an unexpected reply makes you want to hear the next sentence'},
    Jupiter:{draw:'someone who opens a larger, meaningful possibility',need:'goodwill and a shared sense of meaning',outward:'encouragement and the ability to see a possibility',gift:'giving a shared hope room to develop',cost:'overlooking the actual person while becoming attached to a promising future',choice:'invite the other person to change the future you imagined',hook:'an ordinary conversation opens into something you could imagine building together'},
    Venus:{draw:'someone whose warmth makes it easier to be yourself',need:'affection, shared enjoyment, and reciprocity',outward:'warmth and a wish to make the exchange enjoyable',gift:'keeping affection present while expressing a separate preference',cost:'agreeing so readily that your actual preference becomes difficult to find',choice:'keep the warmth and include what you honestly want',hook:'an unforced moment of shared pleasure makes you want to stay a little longer'},
    Saturn:{draw:'someone whose interest becomes credible through consistency',need:'dependability and a promise with practical meaning',outward:'consistency and care expressed through what you keep doing',gift:'giving trust a dependable everyday form',cost:'carrying a promise after its terms have stopped including your voice',choice:'keep the meaningful commitment and discuss the term that needs to change',hook:'they do the small thing they said they would do, and you notice'},
    Rahu:{draw:'someone who makes an unfamiliar way of living feel possible',need:'discovery and freedom from familiar expectations',outward:'curiosity about people and possibilities outside a familiar circle',gift:'remaining open to a different way of relating',cost:'mistaking intensity or novelty for knowing the person well',choice:'compare the excitement with what each person is actually willing to offer',hook:'something unfamiliar makes the usual script feel less inevitable'},
    Ketu:{draw:'someone with whom closeness requires less performance',need:'simplicity and space for an unforced connection',outward:'restraint and a preference for gestures that feel meaningful',gift:'recognising the gesture that still has meaning',cost:'leaving the other person to guess whether quiet means comfort or withdrawal',choice:'name the contact you still want before taking space',hook:'neither of you has to fill every pause, and the quiet feels welcome'}
  };
  const appeal={
    Sun:'a partner who has a voice of their own',
    Moon:'feeling noticed and emotionally heard',
    Mars:'clear interest and someone willing to take initiative',
    Mercury:'curiosity, humour, and a conversation that keeps developing',
    Jupiter:'encouragement and the possibility of growing together',
    Venus:'warmth and affection that feel freely offered',
    Saturn:'consistency and promises that become visible in everyday actions',
    Rahu:'openness to unfamiliar people and ways of living',
    Ketu:'space, simplicity, and closeness with less performance'
  };
  const areas=[
    {where:'having a real say in your own life',gift:'including your own preference',cost:'making agreement a test of your identity'},
    {where:'what you value and can freely offer',gift:'discussing practical values alongside affection',cost:'letting a contribution become an unspoken claim'},
    {where:'ordinary conversation and the small ways you keep in touch',gift:'leaving room for a genuine reply',cost:'confusing frequent explanation with mutual understanding'},
    {where:'private comfort and a sense of belonging',gift:'allowing different ways of feeling at home',cost:'treating a separate need as a loss of belonging'},
    {where:'affection, play, and what you enjoy sharing',gift:'offering delight without directing the reaction',cost:'requiring the same enthusiasm in the same form'},
    {where:'the recurring differences of everyday life',gift:'discussing a difference while keeping affection audible',cost:'making correction the main language of closeness'},
    {where:'a commitment both people can help shape',gift:'leaving both people a real say in the terms',cost:'assuming commitment has settled every expectation'},
    {where:'trust and the vulnerability of relying on one another',gift:'making uncertainty discussable',cost:'testing trust with questions no answer could finally settle'},
    {where:'beliefs, learning, and the future you find meaningful',gift:'learning from a separate perspective',cost:'turning a difference of belief into a verdict on the bond'},
    {where:'public commitments and the place a relationship has among them',gift:'making room for private promises alongside visible ones',cost:'letting outside approval decide what partnership should look like'},
    {where:'friendship and the hopes you imagine sharing',gift:'letting both people shape a shared possibility',cost:'attending more closely to the imagined future than to the person'},
    {where:'privacy and the meaning of time apart',gift:'making space understandable and a return welcome',cost:'leaving silence to communicate a need you have not explained'}
  ];
  function associate(chart,p){return {...p,condition:A.condition(chart,p),ruledHouses:A.ruledHouses(chart,p.name)};}
  // Uses the same sign-based aspect convention as the existing house networks.
  // These indicators are read as individual planets, never substituted with their house's ruler.
  function planetNetwork(chart,name){
    const ruler=associate(chart,chart.planets.find(p=>p.name===name));
    const companions=chart.planets.filter(p=>p.name!==name&&p.signIndex===ruler.signIndex).map(p=>associate(chart,p)).sort((a,b)=>a.name.localeCompare(b.name));
    const aspects=chart.planets.filter(p=>p.name!==name&&A.aspectsHouse(p,ruler.house)).map(p=>({...associate(chart,p),targets:[name]}));
    const dispositor=associate(chart,chart.planets.find(p=>p.name===A.rulers[ruler.signIndex]));
    return {ruler,companions,aspects,occupants:[],dispositor,exchange:dispositor.name!==name&&A.rulers[dispositor.signIndex]===name};
  }
  function networks(chart){return {self:A.houseNetwork(chart,1),partnership:A.houseNetwork(chart,7),affection:planetNetwork(chart,'Venus'),comfort:planetNetwork(chart,'Moon'),desire:planetNetwork(chart,'Mars'),conversation:planetNetwork(chart,'Mercury')};}
  const members=n=>unique([n.ruler,...n.companions,...n.occupants,...n.aspects,n.dispositor]);
  const flags=p=>{const c=p.condition;return [c.ownSign,c.dignity,c.relationship,!!c.combustion,!!c.retrograde];};
  function signature(chart){return Object.entries(networks(chart)).map(([key,n])=>[key,n.exchange,members(n).map(p=>[p.name,p.signIndex,p.house,p.ruledHouses,flags(p)]),n.companions.map(p=>p.name),n.occupants.map(p=>p.name),n.aspects.map(p=>[p.name,p.targets])]);}
  function condition(p){
    const c=p.condition,support=[],cost=[],choice=[];
    if(c.ownSign){support.push('a familiar capacity you can draw on');cost.push('letting a familiar response become automatic');choice.push('keep what comes naturally while listening for what this person needs');}
    if(c.dignity==='exalted'){support.push('a capable way of expressing this need');cost.push('expecting a useful ability to make every exchange work');choice.push('use the ability without requiring a perfect result');}
    if(c.relationship==='friendly'){support.push('room to express the need cooperatively');cost.push('assuming an easy beginning settles the terms');choice.push('let ease make an honest difference easier to discuss');}
    if(c.dignity==='debilitated'){support.push('the possibility of finding a more workable form of expression');cost.push('treating difficulty expressing a need as proof that the need is wrong');choice.push('change the support or approach before asking yourself for greater endurance');}
    if(c.relationship==='enemy'){support.push('adaptability when your intention and the setting ask for different things');cost.push('adjusting so much that the original need becomes hard to hear');choice.push('change the form of the message while keeping its purpose clear');}
    if(c.combustion){support.push('separating an honest need from the pressure to make an impression');cost.push('sounding certain while the quieter need underneath goes unheard');choice.push('allow the less polished answer to have a place in the exchange');}
    if(c.retrograde){support.push('reconsidering an earlier response with greater care');cost.push('reopening an old question without changing how you approach it');choice.push('let a return to the subject produce one actual revision');}
    if(!support.length){support.push('attention to the actual need and the answer it receives');cost.push('looking for a fixed verdict before the exchange has given you enough information');choice.push('judge the response through what actually happens');}
    return {support:join(support),cost:join(cost),choice:join(choice)};
  }
  function basis(n,label){
    return members(n).map(p=>({id:`relationship-depth:${label}:${p.name}`,type:'relationship basis',text:`${label}: ${p.name} in ${p.sign}, house ${p.house}; ${S.roleLabel(p)}; ${S.conditionText(p)}. ${p.name===n.ruler.name?'Focus of this lens.':''}${n.companions.some(q=>q.name===p.name)?' Same-sign companion.':''}${n.occupants.some(q=>q.name===p.name)?' Direct house occupant.':''}${n.aspects.some(q=>q.name===p.name)?` Aspects ${join(n.aspects.find(q=>q.name===p.name).targets)}.`:''}${p.name===n.dispositor.name?' Immediate sign host.':''}${n.exchange?' The focus and sign host exchange signs.':''}`}));
  }
  function plainThread(p){const v=profiles[p.name],a=areas[p.house-1],c=condition(p);return {name:p.name,paragraph:`A need for ${v.need} connects this reading with ${a.where}. It can support ${v.gift}; a difficult turn would be ${v.cost}. The setting offers a question about ${c.support}.`,resource:`There is room for ${a.gift}, with ${c.support}.`,cost:`Watch for ${a.cost}, alongside ${c.cost}.`,choice:`You can ${v.choice}; also ${c.choice}.`};}
  const short={Sun:'recognition',Moon:'care',Mars:'initiative',Mercury:'conversation',Jupiter:'shared meaning',Venus:'affection',Saturn:'commitment',Rahu:'discovery',Ketu:'space'};
  // Each pair expresses an interaction, rather than two adjacent personality labels.
  const pairStories=Object.fromEntries([
    ['Sun|Moon','Being seen can make a feeling easier to express, while attentive care gives recognition a human scale.','A wish to be appreciated could overshadow a quieter need for reassurance.','Say what you want recognised, then ask what the moment feels like to the other person.'],
    ['Sun|Mars','A clear preference can become an invitation someone can actually answer.','Certainty about what you want could become a decision made for both people.','Make the invitation clear and leave the next step open until the answer arrives.'],
    ['Sun|Mercury','A distinct voice can give a curious conversation direction without deciding its outcome.','Explaining your view could turn into defending your right to be heard.','Put your view into one clear sentence and ask the question it leaves open.'],
    ['Sun|Jupiter','A personal conviction can give a shared hope direction, while another perspective keeps it open to learning.','The future could become organised around whose vision deserves to lead.','Describe the possibility and ask what the other person would change about it.'],
    ['Sun|Venus','Being appreciated and feeling close can support each other when affection includes a separate preference.','Approval could become the price of keeping the exchange warm.','Keep the affectionate gesture and say the preference it does not yet include.'],
    ['Sun|Saturn','Recognition can acquire substance through a promise that is actually kept.','Being dependable could become a performance that leaves no room to need help.','Keep one meaningful promise and name the support that makes it possible.'],
    ['Sun|Rahu','A confident personal voice can make an unfamiliar possibility easier to explore.','An exciting connection could become a demand to feel exceptional.','Ask what is interesting about the actual exchange once impressing each other can stop.'],
    ['Sun|Ketu','A clear self can remain present without requiring a constant display of importance.','Quiet could be mistaken for a lack of appreciation.','Say what matters to you before allowing the conversation to become quieter.'],
    ['Moon|Mars','An honest wish can become easier to answer when the feeling around it is heard.','Action could arrive before the feeling has had time to become clear.','Name the wish, ask about the hesitation, and let the answer set the pace.'],
    ['Moon|Mercury','Putting a feeling into words can turn guessing into a conversation.','Explaining the feeling could take the place of allowing it to be felt.','Ask what the feeling means before offering an explanation for it.'],
    ['Moon|Jupiter','Encouragement can give a changing feeling a larger, more hopeful context.','Reassurance could become a lesson when someone needs to be heard.','Hear the feeling first, then ask whether a wider perspective would help.'],
    ['Moon|Venus','Affection can feel more personal when a pleasant gesture responds to an actual emotional need.','Keeping things pleasant could conceal a feeling that needs a less polished reply.','Enjoy the warmth and ask which kind of care would feel welcome now.'],
    ['Moon|Saturn','Repeated care can make a promise feel emotionally credible.','Reliability could become duty while a need for reassurance stays unspoken.','Keep the familiar gesture and say what reassurance would mean today.'],
    ['Moon|Rahu','Emotional curiosity can make room for a different kind of closeness.','A change of feeling could trigger a search for a more intense connection.','Ask what has changed before deciding that the whole connection must change.'],
    ['Moon|Ketu','A quiet connection can include care without requiring constant emotional display.','Silence could leave a need for reassurance unanswered.','Explain the quiet and name the contact you still welcome.'],
    ['Mars|Mercury','Directness can make a question useful, while curiosity gives action a chance to learn.','A conversation could become an argument conducted at the speed of an impulse.','Ask the specific question and wait for an answer before taking the next step.'],
    ['Mars|Jupiter','An appealing shared purpose can become a concrete invitation.','Enthusiasm could produce a promise before its meaning has been discussed.','Turn the hope into one offer the other person can freely accept or revise.'],
    ['Mars|Venus','Desire can make affection unmistakable, while warmth leaves room for a freely given answer.','Wanting a response could turn an invitation into pressure, or warmth into an automatic yes.','Make your interest clear and leave enough space for an honest preference.'],
    ['Mars|Saturn','Initiative can begin something that consistency gives time to develop.','One wish could demand a quick answer while another requires proof over time.','Agree on one next step and let trust develop through what follows.'],
    ['Mars|Rahu','An unfamiliar possibility can give a direct wish somewhere new to go.','The chase could become more compelling than knowing the person.','Try one freely agreed possibility and notice how it actually feels afterward.'],
    ['Mars|Ketu','A clear desire can coexist with the freedom to leave an empty performance behind.','Acting quickly and stepping away quickly could leave the meaning of the exchange unclear.','Name what you still want before deciding what you no longer want to continue.'],
    ['Mercury|Jupiter','A meaningful shared possibility can become clearer through questions that welcome a different answer.','Conversation could become persuasion rather than discovery.','Ask the question whose answer could change the possibility you imagined.'],
    ['Mercury|Venus','Warmth can make an honest question easier to ask and a difference easier to hear.','Agreeable conversation could conceal a preference neither person has checked.','Ask the clear question kindly and leave the answer free to be inconvenient.'],
    ['Mercury|Saturn','Clear terms can turn a reassuring promise into something both people understand.','The search for certainty could keep a useful conversation open long after enough is known.','Agree what the promise means now and which part can be reviewed later.'],
    ['Mercury|Rahu','Curiosity can make an unfamiliar way of relating understandable enough to explore.','Another explanation could keep a fascinating possibility alive without checking its reality.','Ask what the new possibility would mean in one ordinary exchange.'],
    ['Mercury|Ketu','An honest sentence can preserve the meaning of a connection that needs less performance.','Silence could replace the explanation the other person still needs.','Say the part that matters before leaving the unnecessary argument behind.'],
    ['Jupiter|Venus','Shared enjoyment can give a larger hope a warm, ordinary form.','A beautiful imagined future could make present differences easy to overlook.','Enjoy what is actually shared and ask which part of the future remains an assumption.'],
    ['Jupiter|Saturn','A shared hope can become credible through a promise that can be sustained.','Protecting the promise could leave too little room for the hope to change.','Keep one commitment and reconsider the part of the vision it is meant to serve.'],
    ['Jupiter|Rahu','A different experience can widen what a meaningful relationship could look like.','The promise of transformation could outrun what either person actually offers.','Compare the larger possibility with one ordinary choice you can both make.'],
    ['Jupiter|Ketu','A connection can keep its meaning while releasing expectations that no longer fit.','An ideal could be dismissed before its useful part has been understood.','Name the meaning worth keeping and let the unnecessary performance fall away.'],
    ['Venus|Saturn','Affection can become more trustworthy when warmth has a consistent everyday form.','Keeping the bond dependable could turn affection into an obligation.','Keep the gesture you both enjoy and discuss the expectation it should not have to carry.'],
    ['Venus|Rahu','Warmth can make an unfamiliar attraction feel welcome enough to explore.','Intensity could become the measure of whether affection still counts.','Notice which small pleasure remains enjoyable when nothing exceptional is happening.'],
    ['Venus|Ketu','Affection can remain meaningful without requiring a prescribed display of closeness.','A quieter style could make warmth harder to recognise.','Offer one gesture you mean and explain the space you also want.'],
    ['Saturn|Rahu','A clear commitment can give an unfamiliar arrangement enough continuity to be explored.','Freedom and reliability could become competing tests neither person can satisfy.','Agree what can be relied on and where a different choice remains welcome.'],
    ['Saturn|Ketu','A meaningful promise can survive the removal of an empty duty.','Stepping back could feel like abandoning the whole bond when only one term needs changing.','Name the promise you still choose and the term you need to release.'],
    ['Rahu|Ketu','Exploration and simplicity can help distinguish an interesting possibility from an empty performance.','Moving toward novelty and away from expectations could leave little time to know what is meaningful.','Choose one experience to explore and say what would make returning to it worthwhile.']
  ].map(([key,meaning,risk,response])=>[key.split('|').sort().join('|'),{meaning,risk,response}]));
  const activeFlags=p=>{const c=p.condition;return [...(c.ownSign?['own']:[]),...(c.dignity==='exalted'?['exalted']:[]),...(c.relationship==='friendly'?['friendly']:[]),...(c.dignity==='debilitated'?['debilitated']:[]),...(c.relationship==='enemy'?['enemy']:[]),...(c.combustion?['combust']:[]),...(c.retrograde?['retrograde']:[])];};
  const pressure=p=>activeFlags(p).some(f=>['enemy','debilitated','combust'].includes(f));
  function pairReading(a,b){
    if(a.name===b.name)return {meaning:`The same need for ${profiles[a.name].need} connects more than one part of this exchange. One honest response can serve both roles.`,risk:'A familiar response could become the only acceptable answer when the same need appears in several parts of the relationship.',response:profiles[a.name].choice,names:[a.name],conditions:condition(a).choice};
    const pair=pairStories[[a.name,b.name].sort().join('|')];
    if(!pair)return {meaning:`${profiles[a.name].need} and ${profiles[b.name].need} can share an exchange without requiring the same response.`,risk:'A familiar need could leave too little room for another answer.',response:profiles[a.name].choice};
    const conditions=[a,b].map(p=>`${short[p.name]}: ${condition(p).choice}`).join('; ');
    return {...pair,conditions,names:[a.name,b.name]};
  }
  function interactions(list){
    const result=new Map();
    for(const n of list){const cluster=[n.ruler,...n.companions];for(let i=0;i<cluster.length;i++)for(let j=i+1;j<cluster.length;j++){
      const a=cluster[i],b=cluster[j],key=[a.name,b.name].sort().join('|');
      if(!result.has(key))result.set(key,{...pairReading(a,b),key,setting:areas[a.house-1].where});
    }}
    return [...result.values()];
  }
  function dependency(n){
    const p=n.dispositor,r=n.ruler,c=condition(p),same=p.name===r.name,a=areas[p.house-1];
    return {name:p.name,focus:r.name,paragraph:same?`For ${short[r.name]}, you can begin with a familiar way of responding, then adapt it to the person in front of you.`:`Your ${short[r.name]} depends partly on ${short[p.name]}, especially around ${a.where}. A useful support is ${a.gift}; a possible strain is ${a.cost}.`,resource:`${short[r.name]} can draw on ${a.gift}`,cost:`${short[r.name]} can become caught in ${a.cost}`,condition:c};
  }
  function geometry(n){
    return [n.exchange?`Two needs support each other in both directions: ${short[n.ruler.name]} depends on ${short[n.dispositor.name]}, while ${short[n.dispositor.name]} also asks for ${short[n.ruler.name]}. Neither has to carry the whole exchange alone.`:'',n.rulerAspectsHouse?`What you learn about ${areas[n.ruler.house-1].where} can return to ${n.targetHouse===1?'the way you express yourself':'the way you make a shared agreement'}, rather than remaining a separate concern.`:''].filter(Boolean);
  }
  function roles(p){const hs=p.ruledHouses.filter(h=>h!==7&&h!==p.house);return hs.length?`The same need also touches ${join(hs.map(h=>areas[h-1].where))}.`:'';}
  function synthesize(list,lens){
    const ps=unique(list.flatMap(members)),groups=new Map();
    for(const p of ps)for(const flag of activeFlags(p).length?activeFlags(p):['neutral']){if(!groups.has(flag))groups.set(flag,[]);groups.get(flag).push(short[p.name]);}
    const wording={
      own:['refine a familiar strength','respond on habit alone'],
      exalted:['use ability with judgment','expect a flawless response'],
      friendly:['welcome ease and an honest difference','assume ease means agreement'],
      debilitated:['find a more workable expression','judge the need instead of supporting it'],
      enemy:['adapt without losing the point','adapt until the need disappears'],
      combust:['let the quieter need be heard','hide the need behind a confident answer'],
      retrograde:['reconsider with an actual revision','reopen a question without changing the approach'],
      neutral:['learn from the actual reply','settle the meaning before hearing the answer']
    };
    const items=[...groups].sort(([a],[b])=>a.localeCompare(b));
    const support=items.map(([flag,owners])=>`${join(owners)} can ${wording[flag][0]}`).join('; ');
    const cost=items.map(([flag,owners])=>`${join(owners)} may ${wording[flag][1]}`).join('; ');
    return {support,cost,threads:ps.map(p=>{const t=plainThread(p);return {...t,paragraph:`${t.paragraph} ${roles(p)}`.trim()};}),interactions:interactions(list)};
  }

  function periodReading(period,chart,n,mode){
    if(!period)return null;
    const direct=period.connections.filter(c=>c.connected),names=[...new Set(direct.map(c=>c.name))];
    if(!names.length)return {...period,basis:period.body,body:'These dates have no direct relationship connection in the factors used here. They do not justify a specific story about a meeting, marriage, separation, or another person’s choices.'};
    const planets=names.map(name=>associate(chart,chart.planets.find(p=>p.name===name)));
    const opening=mode==='past'?'Compare these dates with what you actually remember.':mode==='present'?'For the current period, a question worth examining is how this need appears in ordinary exchanges.':'For the next period, consider a possible choice without assuming an event will follow.';
    const contributions=planets.map(p=>{
      const route=p.name===n.ruler.name?'the way a shared agreement is shaped':n.companions.some(q=>q.name===p.name)?'another need inside the same relationship decision':n.occupants.some(q=>q.name===p.name)?'what you bring directly into a close exchange':n.dispositor.name===p.name?'the support that helps closeness take a workable form':'a concern from another part of life that can enter the relationship';
      return `The focus on ${short[p.name]} concerns ${route}, especially through ${areas[p.house-1].where}. A useful response is to ${profiles[p.name].choice}; ${condition(p).choice}.`;
    });
    const combined=planets.length>1?pairReading(planets[0],planets[1]):null;
    return {...period,basis:period.body,body:`${opening} ${contributions.join(' ')} ${combined?`${combined.meaning} ${combined.response} `:''}These dates do not predict an event or another person's choices.`};
  }
  function compose(chart,report){
    const ns=networks(chart),n=ns.partnership,lord=n.ruler,v=profiles[lord.name],a=areas[lord.house-1];
    const cluster=[lord,...n.companions].sort((x,y)=>x.name===lord.name?-1:y.name===lord.name?1:x.name.localeCompare(y.name));
    const partnerTraits=join(cluster.map(p=>profiles[p.name].need));
    const tension=`How can ${partnerTraits} have a place in a connection both people can shape?`;
    const evidenceFor=keys=>keys.flatMap(key=>basis(ns[key],key));
    const build=(id,title,keys,paragraphs,resource,cost,choice)=>{
      const mix=synthesize(keys.map(k=>ns[k]));
      return {id,title,keys,paragraphs,resource,cost,choice,evidence:evidenceFor(keys),expanded:mix.threads};
    };
    const attraction=unique([lord,...n.companions,ns.affection.ruler,ns.desire.ruler]);
    const outward=unique([ns.self.ruler,...ns.self.companions,ns.affection.ruler,ns.conversation.ruler]);
    const valued=unique([lord,...n.companions,ns.comfort.ruler,ns.affection.ruler]);
    const cards=[
      build('who-draws-you','Who may draw your attention',['partnership','affection','desire'],[
        `You may notice ${join(attraction.map(p=>profiles[p.name].draw))}. These qualities need not arrive in one person or in equal measure. What makes them compelling here is their connection with ${a.where}.`,
        `The first pull and the way you feel after spending time together can tell different stories. ${profiles[ns.desire.ruler.name].hook.charAt(0).toUpperCase()+profiles[ns.desire.ruler.name].hook.slice(1)}; enjoying that beginning still leaves room to discover how the person handles a separate answer.`
      ],`A constructive possibility is ${v.gift}, with room for ${areas[ns.affection.ruler.house-1].gift}.`,`After an appealing beginning, a possible difficulty is ${v.cost}. Desire may also turn into ${profiles[ns.desire.ruler.name].cost}.`,`Notice whether you can ${v.choice} after the first excitement.`),
      build('what-others-may-notice','What may draw someone toward you',['self','affection','conversation'],[
        `You may bring ${join(outward.map(p=>profiles[p.name].outward))} into an encounter. This can become especially visible through ${areas[ns.self.ruler.house-1].where}. This may appeal to someone who values ${join(outward.map(p=>appeal[p.name]))}.`,
        `That describes a possible impression you offer. The people who actually feel interested, and the reasons for their interest, can only be discovered through their words and actions.`
      ],`Your presence can make room for ${profiles[ns.self.ruler.name].gift} and ${profiles[ns.conversation.ruler.name].gift}.`,`The same invitation can become ${profiles[ns.self.ruler.name].cost}, or ${profiles[ns.conversation.ruler.name].cost}.`,`Let interest be answered rather than assumed: ${profiles[ns.conversation.ruler.name].choice}.`),
      build('qualities-you-value','The qualities you may seek in a life partner',['partnership','comfort','affection'],[
        `Beyond the initial pull, the qualities worth exploring are ${join(valued.map(p=>profiles[p.name].need))}. In everyday life, that means attending to ${a.where} as well as ${areas[ns.comfort.ruler.house-1].where}.`,
        `A partner could express the appealing quality in many ways. The meaningful distinction is whether it leaves room for your participation: confidence can welcome an answer, care can include a separate feeling, and commitment can remain open to discussion. This is a portrait of possible preferences, rather than a description of a future person.`
      ],`There is room for ${v.gift} alongside ${profiles[ns.comfort.ruler.name].gift}.`,`A quality you value can become difficult when it invites ${v.cost}, or when the need for comfort becomes ${profiles[ns.comfort.ruler.name].cost}.`,`Compare what draws you in with whether you can ${v.choice} once you know each other better.`),
      build('what-can-last','What helps closeness last',['partnership','self','affection','comfort','desire','conversation'],[
        `A promising connection has something to grow around when ${partnerTraits} can coexist with ${profiles[ns.self.ruler.name].need}. The everyday form matters: ${areas[ns.affection.ruler.house-1].gift}, ${areas[ns.comfort.ruler.house-1].gift}, and ${areas[ns.conversation.ruler.house-1].gift}.`,
        `One useful distinction is between feeling wanted and being able to participate. Look at whether both people can ask, refuse, receive, reconsider, and repair an ordinary misunderstanding without having to erase themselves.`
      ],`A lasting possibility can draw on ${v.gift}, ${profiles[ns.affection.ruler.name].gift}, and ${profiles[ns.conversation.ruler.name].gift}.`,`The pattern can narrow into ${v.cost}, especially through ${a.cost}. No amount of initial attraction settles an expectation that remains unspoken.`,`You can ${v.choice}, while keeping the other person's answer free to be different.`)
    ];
    for(const card of cards){
      const list=card.keys.map(k=>ns[k]),mix=synthesize(list),roots=unique(list.map(x=>x.ruler));
      const anchor=list[0],combined=anchor.companions.length?pairReading(anchor.ruler,anchor.companions[0]):roots.length>1?pairReading(roots[0],roots[1]):null;
      card.leadInteraction=combined;
      const dependencies=[...new Map(list.map(x=>{const d=dependency(x);return [`${d.focus}:${d.name}`,d];})).values()];
      card.interactions=mix.interactions;
      card.paragraphs.splice(1,0,combined?combined.meaning:`An appealing quality becomes more personal through ${areas[roots[0].house-1].where}.`);
      card.paragraphs.push(dependencies.map(d=>d.paragraph).join(' '));
      card.resource=`${combined?combined.meaning:''} ${cap(mix.support)}. ${cap(dependencies[0].resource)}.`.trim();
      card.cost=`${combined?combined.risk:''} ${cap(mix.cost)}. ${cap(dependencies[0].cost)}.`.trim();
      card.choice=combined?combined.response:card.choice;
      card.expanded=[...mix.threads,...mix.interactions.map(pair=>({name:`pair:${pair.key}`,paragraph:`${pair.meaning} This meets in ${pair.setting}. ${pair.conditions}.`,resource:pair.meaning,cost:pair.risk,choice:pair.response})),...dependencies.map(d=>({name:`dependency:${d.focus}:${d.name}`,paragraph:d.paragraph,resource:`${d.resource}; ${d.condition.support}.`,cost:`${d.cost}; ${d.condition.cost}.`,choice:d.condition.choice}))];
      card.paragraphs.push(...geometry(list[0]));
    }
    const partnerMix=synthesize([n],'who-draws-you'),exchangeMix=synthesize([n],'qualities-you-value'),differenceMix=synthesize([n],'what-can-last'),self=profiles[ns.self.ruler.name],affection=profiles[ns.affection.ruler.name],comfort=profiles[ns.comfort.ruler.name],communication=profiles[ns.conversation.ruler.name];
    const ids=report.insights.map(i=>i.id);
    const core=[
      {id:ids[0],title:'Meeting another person',paragraphs:[`A close encounter can bring together ${partnerTraits}. Through ${a.where}, the question is how to remain present yourself while discovering who the other person actually is.`,`Your own way of taking part involves ${self.need}, particularly through ${areas[ns.self.ruler.house-1].where}. A difference between these needs can become a conversation rather than a demand that one person disappear.`,...cluster.map(p=>`For ${profiles[p.name].need}, ${condition(p).choice}.`),`Other parts of the pattern involve ${join(members(n).filter(p=>!cluster.some(q=>q.name===p.name)).map(p=>`${profiles[p.name].need} through ${areas[p.house-1].where}`))||'no separate contributing theme in the connections represented here'}.`],resource:`A strength to draw on is ${join(cluster.map(p=>profiles[p.name].gift))}. ${partnerMix.support.charAt(0).toUpperCase()+partnerMix.support.slice(1)} can help.`,cost:`The difficulty can begin with ${join(cluster.map(p=>profiles[p.name].cost))}, or ${partnerMix.cost}.`,example:`Think of ${report.portrait.paragraphs.find(p=>p.startsWith('Think of '))?.slice(9)||'a conversation whose next sentence neither person can write alone.'}`},
      {id:ids[1],title:'Giving, receiving, and expectations',paragraphs:[`Care can mean ${affection.need}, while feeling comfortable enough to receive it involves ${comfort.need}. The two may overlap without being identical. Notice the difference between the gesture you enjoy offering and the response that actually helps you feel met.`,`In ${a.where}, ${join(cluster.map(p=>profiles[p.name].choice))}. A generous gesture becomes mutual when its meaning can be discussed and the other person can accept it, decline it, or ask for something different.`],resource:`There is room for ${affection.gift} and ${comfort.gift}, with ${exchangeMix.support}.`,cost:`An unspoken expectation can invite ${affection.cost} or ${comfort.cost}. Also notice ${exchangeMix.cost}.`,example:'A thoughtful offer leaves the recipient a choice. That freedom is part of what makes the gesture meaningful.'},
      {id:ids[2],title:'Working through differences',paragraphs:[`When a difference matters, your constructive possibilities include ${join(cluster.map(p=>profiles[p.name].gift))}. A useful conversational response is to ${communication.choice}.`,`Through ${a.where}, notice whether both people can still influence what happens next. A pause, a clearer request, a different arrangement, or a decision to stop may each be appropriate to the actual circumstances.`],resource:`You can ${join(cluster.map(p=>profiles[p.name].choice))}, supported by ${differenceMix.support}.`,cost:`The exchange can become narrower through ${join(cluster.map(p=>profiles[p.name].cost))}. The further risk is ${differenceMix.cost}.`,example:'In a duet, a pause can make the next phrase possible. Playing louder cannot tell you what the other person was trying to contribute.'}
    ];
    const mainPair=cluster.length>1?pairReading(lord,cluster[1]):ns.self.ruler.name!==lord.name?pairReading(lord,ns.self.ruler):null;
    const carePair=pairReading(ns.affection.ruler,ns.comfort.ruler);
    const conversationPair=pairReading(lord,ns.conversation.ruler);
    const coreLists=[[n,ns.self],[n,ns.affection,ns.comfort],[n,ns.conversation]];
    core[0].paragraphs.splice(1,0,...(mainPair?[mainPair.meaning]:[]));
    core[0].paragraphs.push(dependency(n).paragraph,...geometry(n));
    core[1].paragraphs[0]=`The care you enjoy offering takes shape through ${areas[ns.affection.ruler.house-1].where}; feeling cared for also involves ${areas[ns.comfort.ruler.house-1].where}. ${carePair.meaning} ${condition(ns.affection.ruler).choice.charAt(0).toUpperCase()+condition(ns.affection.ruler).choice.slice(1)}, while you ${condition(ns.comfort.ruler).choice}.`;
    core[2].paragraphs.splice(1,0,conversationPair.meaning);
    [mainPair,carePair,conversationPair].forEach((pair,i)=>{const mix=synthesize(coreLists[i]);core[i].resource=`${pair?pair.meaning:''} ${cap(mix.support)}.`;core[i].cost=`${pair?pair.risk:''} ${cap(mix.cost)}.`;core[i].example=pair?pair.response:core[i].example;});
    const plainInsights=core.map((i,index)=>({...i,interpretation:i.paragraphs.join(' '),evidence:[...report.insights[index].evidence,...evidenceFor(Object.keys(ns))],limits:report.insights[index].limits,expanded:{paragraphs:partnerMix.threads.map(t=>`${t.paragraph} ${t.choice}`),resource:i.resource,cost:i.cost}}));
    const panels=Object.fromEntries(['past','present','future'].map(mode=>{
      const original=report.panels[mode],paragraphs=mode==='past'?[`Compare this possibility with your own memories: was there room for ${partnerTraits}, and could you express ${self.need} without having to secure agreement first?`,`Your history might include ease, support, changing preferences, disappointment, or learning through ordinary relationships. A chart cannot recover those events. You decide which parts, if any, resemble your experience.`]:mode==='present'?[`Consider an ordinary exchange involving ${a.where}. What has actually been offered, asked, heard, and agreed?`,`There is a choice to ${v.choice}. At the same time, a need for ${comfort.need} may deserve a clear request, rather than an expectation that it will be guessed.`]:[`One constructive direction would be ${v.gift}, while making room for ${self.need}. That can include ${areas[ns.conversation.ruler.house-1].gift}.`,`The difficult possibility is ${v.cost}, particularly if ${a.cost} becomes habitual. These are possibilities for reflection, not predictions of a future partner or an event.`];
      return [mode,{...original,paragraphs,intro:paragraphs.join(' '),threads:original.threads,period:periodReading(original.period,chart,n,mode)}];
    }));
    const all=unique(Object.values(ns).flatMap(members));
    const calm=!all.some(pressure);
    const scene=report.portrait.paragraphs.find(p=>p.startsWith('The situation is ordinary:'))||`You are deciding what a shared plan would mean for each of you.`;
    const turns=cluster.slice(1).map(p=>{const pair=pairReading(lord,p);return `${calm?pair.meaning:pair.risk} ${pair.response} For ${short[p.name]}, ${condition(p).choice}. ${roles(p)}`;});
    const seen=new Set(cluster.map(p=>p.name));
    const secondary=all.filter(p=>!seen.has(p.name));
    const continuation=secondary.map(p=>{
      const a=areas[p.house-1];
      const opening={
        Sun:`You give your own answer a place in a decision about ${a.where}.`,
        Moon:`You attend to the feeling around ${a.where} before deciding what it means.`,
        Mars:`For ${a.where}, a next step is possible, and the reply can still change it.`,
        Mercury:`You ask the unanswered question about ${a.where} instead of supplying the answer.`,
        Jupiter:`A possibility involving ${a.where} remains interesting and open to revision.`,
        Venus:`You keep warmth in the conversation about ${a.where} while naming a separate preference.`,
        Saturn:`You ask what can actually be relied on around ${a.where}.`,
        Rahu:`An unfamiliar possibility involving ${a.where} meets an ordinary question about what you both want.`,
        Ketu:`You explain what quiet would mean for ${a.where}, leaving the other person something understandable to answer.`
      }[p.name];
      return `${opening} ${cap(condition(p).choice)}.`;

    });
    const portrait={...report.portrait,tone:calm?'gentle':'reflective',paragraphs:[
      `It can begin quietly: ${v.hook}. ${scene}`,
      mainPair?`${mainPair.meaning} ${calm?'Both people have room to remain interested.':mainPair.risk}`:`A need for ${v.need} has a place beside what the other person actually wants.`,
      ...turns,
      `For ${short[lord.name]}, ${condition(lord).choice}. ${dependency(n).paragraph} ${roles(lord)}`,
      ...geometry(n),...continuation,
      `Think of ${report.portrait.paragraphs.find(p=>p.startsWith('Think of '))?.slice(9)||'a conversation whose next sentence neither person can write alone.'}`,
      mainPair?mainPair.response:`You ${v.choice}.`,
      calm?'The plan can remain ordinary and enjoyable. Both people have helped give it its shape.':'The answer may differ from the one you first imagined. What follows now includes more of what each person actually meant.'
    ].filter(Boolean),question:tension,mirror:{gift:`${mainPair?mainPair.meaning:profiles[lord.name].gift} ${cap(synthesize([n]).support)}.`,flaw:`${mainPair?mainPair.risk:profiles[lord.name].cost} ${cap(synthesize([n]).cost)}.`,shift:mainPair?mainPair.response:profiles[lord.name].choice}};
    const evidence=evidenceFor(Object.keys(ns));
    return {networks:ns,signature:signature(chart),cards,evidence,
      reader:{title:report.title,summary:`This reading explores the pull toward ${partnerTraits}, alongside your own need for ${self.need}. The distinction to keep in view is between an appealing beginning and a connection you can both help shape.`,insights:plainInsights,portrait,quote:tension,centralTension:{title:'The connection you can both help shape',body:tension},bridge:{title:'Being yourself while making room for someone else',paragraphs:[`The earlier chapters explore your own way of taking part, including ${self.need}. Closeness brings a further question about ${partnerTraits}. Neither need has to settle the whole exchange.`,`These parts of your life ${ns.self.ruler.name===lord.name?'share a common underlying theme':ns.self.ruler.signIndex===lord.signIndex?'meet in the same everyday setting':'can have different settings and priorities'}. Their useful meeting point is ${areas[ns.self.ruler.house-1].gift}, alongside ${a.gift}.`],evidence},panels}}
  }
  root.AntaraRelationshipDepth={compose,networks,planetNetwork,signature,condition,profiles,areas,pairReading,dependency,geometry,periodReading};
  if(typeof module!=='undefined')module.exports=root.AntaraRelationshipDepth;
})(typeof window!=='undefined'?window:globalThis);
