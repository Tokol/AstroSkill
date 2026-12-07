/* Shared, one-hop interpretation of external dispositors and incoming aspects.
   These authored meanings modify a reading; they are not numerical strength measures. */
(function(root){
  'use strict';
  const join=list=>list.length<2?(list[0]||''):list.length===2?`${list[0]} and ${list[1]}`:list.slice(0,-1).join('; ')+`; and ${list.at(-1)}`;
  const themes={
    1:{name:'identity',lenses:['expressing a sense of self','staying yourself inside an exchange','developing a response without making it your entire identity'],resource:'keeping a personal preference available while remaining responsive',cost:'asking a role or another person’s reaction to settle your whole worth'},
    2:{name:'values and security',lenses:['deciding what is enough','distinguishing a chosen value from an obligation','giving a need or limit a clear voice'],resource:'making an agreement that reflects what matters and what can be sustained',cost:'making approval or a practical arrangement the proof of personal worth'},
    3:{name:'courage and expression',lenses:['making a first attempt','allowing a view to be heard and answered','learning through effort that can be sustained'],resource:'making an attempt that remains open to feedback and revision',cost:'requiring an attempt to prove competence before it can teach you anything'},
    4:{name:'home and belonging',lenses:['finding private comfort','choosing how a familiar pattern is lived','giving and receiving sustainable care'],resource:'making private life possible to inhabit and rest within',cost:'requiring a perfect atmosphere before a private need can be expressed'},
    5:{name:'creativity, joy, and personal meaning',lenses:['giving a personal idea form','allowing enjoyment and an honest preference','supporting growth without controlling its outcome'],resource:'keeping an interest alive through appropriate support',cost:'requiring an enjoyable or developing possibility to prove your worth'},
    6:{name:'daily life, effort, and wellbeing',lenses:['keeping a workable rhythm','agreeing what your contribution can sustain','responding to a practical difficulty'],resource:'keeping effort useful and commitments understandable',cost:'making usefulness or endurance the only measure of your contribution'},
    7:{name:'partnership, reciprocity, and agreements',lenses:['meeting another person while remaining present yourself','making giving, receiving, and expectations mutual','working through a difference while both people retain a say'],resource:'keeping affection and separate participation available together',cost:'asking agreement or another person’s response to settle the whole meaning of the bond'},
    8:{name:'change, vulnerability, and hidden matters',lenses:['facing change and uncertainty','looking beneath the surface','rebuilding while retaining what matters'],resource:'finding a useful response while the whole picture remains unavailable',cost:'treating uncertainty as proof of a threatening explanation'},
    9:{name:'meaning, belief, and direction',lenses:['choosing a guiding principle','learning and receiving guidance','meeting a wider possibility with hope and judgment'],resource:'keeping meaning and learning connected to actual experience',cost:'asking a belief, teacher, or opportunity to settle every uncertainty'},
    10:{name:'work, responsibility, and public contribution',lenses:['making a useful contribution','carrying responsibility with appropriate authority','responding to recognition and evaluation'],resource:'giving a contribution a workable and answerable form',cost:'asking a public role or evaluation to settle personal worth'},
    11:{name:'aspirations, community, and receiving',lenses:['choosing a worthwhile hope','participating in a circle while keeping a separate voice','understanding and receiving a useful benefit'],resource:'letting shared possibility become mutual support and actual satisfaction',cost:'asking a gain or a place in a group to settle every unmet need'},
    12:{name:'rest, release, and the inner world',lenses:['choosing a usable private interval','carrying or releasing an unseen commitment','exploring meaning beyond recognition'],resource:'keeping a pause, a chosen commitment, and an ordinary return understandable',cost:'asking retreat, sacrifice, or an inner explanation to settle every difficulty'}
  };
  function conditionMeaning(p){
    const c=p.condition,flags=[];
    if(c.ownSign)flags.push('own-sign');if(c.dignity==='exalted')flags.push('exalted');
    if(c.dignity==='debilitated')flags.push('debilitated');if(c.relationship==='enemy')flags.push('inimical');
    if(c.relationship==='friendly')flags.push('friendly');if(c.combustion)flags.push('combust');if(c.retrograde)flags.push('retrograde');
    const support=flags.some(f=>['own-sign','exalted','friendly'].includes(f)),pressure=flags.some(f=>['debilitated','inimical','combust'].includes(f));
    const status=support&&pressure?'mixed':pressure?'demanding':support?'supportive':'neutral';
    const starts=[],expressions=[],developments=[];
    if(c.ownSign){starts.push('a familiar capacity is available to draw on');expressions.push('a familiar response can remain available without becoming the only acceptable answer');developments.push('an available capacity can be refined instead of assumed to need repair');}
    if(c.dignity==='exalted'){starts.push('the exaltation condition allows a reading of support for this need');expressions.push('an effective channel still needs judgment about what this exchange calls for');developments.push('a developed channel can still benefit from correction and restraint');}
    if(c.relationship==='friendly'){starts.push('the friendly sign setting suggests a cooperative channel for the need');expressions.push('support for expression can leave room for an honest difference');developments.push('a supportive setting can help an effort remain worthwhile after its first enthusiasm');}
    if(c.dignity==='debilitated'){starts.push('the debilitation condition invites attention to the setting and method that help the need find a usable expression');expressions.push('difficulty giving the need form need not invalidate the need itself');developments.push('a change in support or method may help more than repeating the same demand with greater force');}
    if(c.relationship==='enemy'){starts.push('the inimical sign-host relationship suggests that this need and its setting may require adaptation');expressions.push('adaptation can change the form of a message without making its purpose disappear');developments.push('adaptability is useful when it preserves the need instead of correcting it into silence');}
    if(c.combustion){starts.push('solar proximity adds a question about pressure to make the contribution unmistakable');expressions.push('the point being expressed may need separating from pressure to sound authoritative');developments.push('revision can need space away from the demand to display competence');}
    if(c.retrograde){starts.push('retrograde motion adds a possible lens of returning to a previous approach');expressions.push('a reconsidered answer can still be an answer you stand behind');developments.push('returning to an attempt is useful when the return changes the method rather than merely repeating a verdict');}
    if(!flags.length){starts.push('the neutral or unassigned condition does not decide whether this influence will feel easy or difficult');expressions.push('the need and the actual terms of the exchange matter more than a simple strength label');developments.push('the setting and response still need to be judged through actual experience');}
    const gift=status==='mixed'?'using the available support while making a real allowance for the pressure':status==='demanding'?'finding a form and setting that allow the need to be expressed':status==='supportive'?'using an available capacity with judgment about context':'responding to the need without treating the condition as a verdict';
    const risk=status==='mixed'?'assuming the supportive indication has removed the practical friction':status==='demanding'?'turning the friction in expression into a judgment of the person':status==='supportive'?'using a familiar or effective response automatically':'seeking a simple good-or-bad verdict where the condition supplies none';
    const key=c.dignity==='debilitated'?'debilitated':c.relationship==='enemy'?'inimical':c.dignity==='exalted'?'exalted':c.ownSign?'own':c.relationship==='friendly'?'friendly':'neutral';
    const brief={
      own:['a familiar capacity can be used without becoming automatic','a natural response can adapt to the listener','an available capacity can be refined without assuming a deficit'],
      exalted:['an available channel can support the need without guaranteeing a result','an effective expression still needs judgment about context','a developed channel can remain open to correction'],
      friendly:['a cooperative setting can help the need find expression','support can leave room for an honest difference','support can help sustain learning beyond initial enthusiasm'],
      debilitated:['changing the support or method may help more than applying greater force','difficulty expressing a need does not invalidate it','a workable method matters more than proving endurance'],
      inimical:['the need may require adaptation to a less familiar setting','a different form can preserve the purpose of the message','adaptability can preserve the need instead of correcting it into silence'],
      neutral:['the actual need and situation matter more than a strength label','the terms of the exchange deserve attention before a verdict','experience is needed to judge which response is useful']
    }[key].map((text,i)=>text+(c.combustion?['; solar proximity raises a question about pressure to appear certain','; pressure to sound authoritative may crowd the quieter point','; revision may need space away from displaying competence'][i]:'')+(c.retrograde?['; returning to an earlier approach is one possible lens','; reconsideration can produce a view you still stand behind','; a return is useful when it changes the approach'][i]:''));
    const conditionScene={own:'A familiar response is ready to hand. You use the part that fits without asking familiarity to decide the whole matter.',exalted:'A capable response is available. You let it be useful without requiring it to make every part of the arrangement flawless.',friendly:'The arrangement leaves room for cooperation. You accept that opening while keeping an honest preference in the exchange.',debilitated:'The first attempt shows where the method needs support. You change that support before treating the difficulty as a verdict on yourself.',inimical:'Your purpose and the situation’s demands do not quite meet. You translate the form of the response while keeping the purpose audible.',neutral:'The arrangement supplies no simple reassurance or warning. You attend to the actual need and the reply it receives.'}[key];
    const sceneReading=(status==='mixed'?'There is real support alongside a pressure that has not disappeared. ':'')+conditionScene+(c.combustion?' You notice the effort to sound certain and make room for the quieter need underneath it.':'');
    return {flags,status,lenses:[join(starts),join(expressions),join(developments)],brief,gift,risk,scene:sceneReading};
  }
  function build(report,{house,voices,houses,conditionText,roleLabel,includeOccupants=false,occupantScene}){
    const n=report.network,t=themes[house],entries=[],facts=report.relational.facts;
    const register=(id,type,text,data={})=>{if(!facts.some(f=>f.id===id))facts.push({id,type,text,...data});return id;};
    const add=(p,relation,targets=[])=>{
      let entry=entries.find(e=>e.planet.name===p.name);
      if(!entry){entry={planet:p,relations:[],targets:[],evidenceIds:[]};entries.push(entry);}
      if(!entry.relations.includes(relation))entry.relations.push(relation);
      entry.targets=[...new Set([...entry.targets,...targets])];
    };
    // The lord and same-sign companions already have condition interpretations.
    // A separate dispositor is added once even when it also casts an incoming aspect.
    if(n.dispositor.name!==n.ruler.name&&!n.companions.some(p=>p.name===n.dispositor.name))add(n.dispositor,'dispositor');
    if(includeOccupants)n.occupants.forEach(p=>add(p,'occupant'));
    n.incoming.forEach(p=>add(p,'aspect',p.targets));
    // Occupancy can coexist with an aspect or a dispositor route; retain one entry.
    if(includeOccupants)n.aspects.filter(p=>entries.some(e=>e.planet.name===p.name)).forEach(p=>add(p,'aspect',p.targets));
    for(const entry of entries){
      const p=entry.planet,area=houses[p.house-1].area||houses[p.house-1].name;
      entry.condition=conditionMeaning(p);entry.area=area;
      if(house===4)entry.condition.brief=entry.condition.brief.map(text=>text.replace('support can help sustain learning beyond initial enthusiasm','support can make ordinary care easier to sustain'));
      entry.evidenceIds.push(register(`role:${p.name}`,'rulership',`${p.name}: ${roleLabel(p)}.`,{planet:p.name,houses:p.ruledHouses}),register(`placement:${p.name}`,'placement',`${p.name} is in ${p.sign}, house ${p.house}, at ${p.degree.toFixed(2)}° within the sign.`,{planet:p.name,sign:p.sign,house:p.house}),register(`condition:${p.name}`,'condition',`${p.name}: ${conditionText(p)}.`,{planet:p.name}));
      if(entry.relations.includes('dispositor'))entry.evidenceIds.push(register(`dispositor:${n.ruler.name}:${p.name}`,'dispositor',`${p.name} rules ${n.ruler.sign}, where ${n.ruler.name} is placed; ${p.name} occupies ${p.sign}, house ${p.house}.`,{planet:p.name,house:p.house}));
      if(entry.relations.includes('aspect'))entry.evidenceIds.push(register(`relationship:${p.name}:aspect`,'relationship',`${p.name} has a classical sign-based aspect to ${join(entry.targets)}.`,{planet:p.name,kind:'aspect',targets:entry.targets}));
      const route=entry.relations.includes('occupant')?`${p.name} occupies house ${house}, bringing ${voices[p.name].need} directly into ${t.name}`:entry.relations.includes('dispositor')?`${p.name}, the dispositor in ${p.sign}, house ${p.house}, connects this reading with ${area}`:`${p.name}, in ${p.sign}, house ${p.house}, brings an influence from ${area}`;
      const relation=entry.relations.includes('aspect')?`${entry.relations.includes('dispositor')?'. It also':'. It'} aspects ${join(entry.targets)}.`:'.';
      entry.basis=`${route}${relation} ${p.name} is ${conditionText(p)}.`;
      entry.lenses=entry.condition.lenses.map((meaning,i)=>`${i===0?entry.basis:`For ${p.name}’s ${entry.relations.includes('occupant')?'direct house influence':entry.relations.includes('dispositor')?'dispositor route':'incoming influence'},`} ${i===0?'In this condition, ':''}${meaning}. In ${t.name}, this modifies ${t.lenses[i]}, through the need for ${voices[p.name].need}.`);
      const label=entry.relations.includes('occupant')?'direct house influence':entry.relations.includes('dispositor')?'dispositor':`incoming influence on ${join(entry.targets)}`;
      entry.brief=entry.condition.brief.map((meaning,i)=>`${i===0?`${p.name}, ${entry.relations.includes('occupant')?`an occupant of house ${house}`:entry.relations.includes('dispositor')?'the dispositor':`a planet aspecting ${join(entry.targets)}`}, is in ${p.sign}, house ${p.house}, and is ${conditionText(p)}.`:`For ${p.name}’s ${label},`} ${i===0?'For '+t.lenses[i]+', ':''}${meaning}.${entry.condition.status==='mixed'&&i===0?' Support and friction can coexist.':''}`);
      entry.inline=entry.condition.brief.map((meaning,i)=>i===0?`${p.name} is ${conditionText(p)}; ${meaning}.${entry.condition.status==='mixed'?' Support and friction can coexist.':''}`:`For ${p.name}, ${meaning}.`);
      entry.resources=t.lenses.map(lens=>`${p.name} can support ${lens} through ${entry.condition.gift}.`);
      entry.costs=t.lenses.map(lens=>`${entry.condition.risk.charAt(0).toUpperCase()+entry.condition.risk.slice(1)} can complicate ${lens} through ${p.name}’s influence.`);
      entry.past=`When ${area} was relevant, a comparison with actual memory is whether ${entry.condition.status==='supportive'?`available support helped make room for ${voices[p.name].need}`:entry.condition.status==='mixed'?`real support and practical friction both affected the expression of ${voices[p.name].need}`:entry.condition.status==='demanding'?`a different form or better support helped preserve the need for ${voices[p.name].need}`:`the circumstances shaped how ${voices[p.name].need} could be expressed`}. The chart does not establish that this was your experience.`;
      entry.resource=`${p.name}: ${entry.condition.gift}, in service of ${voices[p.name].gift}.`;
      entry.cost=`${p.name}: ${entry.condition.risk}; the possible overuse is ${voices[p.name].risk}.`;
      entry.scene=`${entry.relations.includes('occupant')?`${occupantScene?occupantScene(p):voices[p.name].turn||`Inside this same choice, ${storyMoves[house]?.[p.name]?.[0]||voices[p.name].need}.`}`:entry.relations.includes('dispositor')?`A detail involving ${area} changes what is available in the immediate decision.`:`A response from elsewhere brings a need for ${voices[p.name].need} into the moment.`} ${entry.condition.scene}${entry.condition.flags.includes('retrograde')?' You return to one earlier assumption and change the part that no longer helps.':''}`;
      entry.evidence=entry.evidenceIds.map(id=>facts.find(f=>f.id===id));
    }
    const evidence=[...new Map(entries.flatMap(e=>e.evidence).map(e=>[e.id,e])).values()];
    return {entries,evidence,scope:`Immediate dispositor and actual incoming aspects${includeOccupants?', with direct house occupants':''}; no recursive dispositor chain or numerical strength ranking.`,theme:t};
  }
  function apply(report,options){
    if(report.influenceConditions)return report;
    const modifiers=build(report,options);report.influenceConditions=modifiers;
    addOverlappingRoutes(report,options);
    if(!modifiers.entries.length)return report;
    for(let i=0;i<report.insights.length;i++){
      const insight=report.insights[i],entries=modifiers.entries;
      const paragraphs=[...(insight.paragraphs||[insight.interpretation])];
      for(const entry of entries){
        const matching=paragraphs.findIndex(p=>p.includes(entry.planet.name)&&/sign host|dispositor|incoming|aspect/i.test(p));
        const index=matching>=0?matching:paragraphs.length-1;
        paragraphs[index]+=' '+(matching>=0?entry.inline[i]:entry.brief[i]);
      }
      insight.paragraphs=paragraphs;
      insight.interpretation=paragraphs.join(' ');
      insight.resource+=` ${entries.map(e=>e.resources[i]).join(' ')}`;
      insight.cost+=` ${entries.map(e=>e.costs[i]).join(' ')}`;
      insight.evidence=[...new Map([...insight.evidence,...modifiers.evidence].map(e=>[e.id,e])).values()];
      const basis=insight.evidence.map(e=>e.text).join(' ');
      report.strengths[i]={...report.strengths[i],body:insight.resource,basis};report.challenges[i]={...report.challenges[i],body:insight.cost,basis};
    }
    // Keep the interpretation, light/shadow and explanations in agreement.
    report.relational.insights=report.insights;
    if(report.personality){report.personality.rows=report.insights.map(i=>({label:i.title,text:i.interpretation}));}
    for(const factor of report.factors){
      const entry=modifiers.entries.find(e=>e.planet.name===factor.name);if(!entry)continue;
      factor.narrative+=` ${entry.lenses[1]}`;factor.strength.body=entry.resource;factor.challenge.body=entry.cost;
    }
    for(const mode of ['past','present','future']){
      const panel=report.panels[mode],extra=modifiers.entries.map(e=>mode==='past'?e.past:mode==='present'?e.brief[1]:`${e.brief[2]} ${e.resources[2]}`).join(' ');
      panel.paragraphs=[...(panel.paragraphs||[panel.intro])];panel.paragraphs[panel.paragraphs.length-1]+=' '+extra;panel.intro=panel.paragraphs.join(' ');
    }
    report.story.push(...modifiers.entries.map(e=>e.lenses[0]));
    if(report.portrait)report.portrait=decoratePortrait(report.portrait,report);
    return report;
  }
  function addOverlappingRoutes(report,{house,voices}){
    const relationships=report.relational.relationships||[];
    report.overlappingRoutes=relationships.filter(r=>r.kind!=='aspect'&&r.kinds?.includes('aspect')).map(r=>({name:r.planet.name,targets:r.targets,evidenceIds:r.evidenceIds,
      text:`${r.planet.name} also aspects ${join(r.targets)} from this same placement. The need for ${voices[r.planet.name].need} therefore connects the shared setting with ${themes[house].name} directly: cooperation there can reinforce this capacity, while tension can be felt in both places. These are two routes for one planetary contribution, rather than two independent indications.`}));
    const insight=report.insights[1];
    insight.paragraphs=insight.paragraphs||[insight.interpretation];
    for(const route of report.overlappingRoutes){
      if(!insight.paragraphs.some(p=>p.includes(route.text)))insight.paragraphs.push(route.text);
      insight.evidence=[...new Map([...insight.evidence,...report.relational.facts.filter(f=>route.evidenceIds.includes(f.id))].map(f=>[f.id,f])).values()];
      const factor=report.factors.find(f=>f.name===route.name);if(factor&&!factor.narrative.includes(route.text)){factor.narrative+=' '+route.text;factor.evidence+=` Also aspects ${join(route.targets)}.`;}
    }
    insight.interpretation=insight.paragraphs.join(' ');
    return report;
  }
  // House-specific choices, expressed as short clauses so a crowded group remains readable.
  const storyMoves={
    1:{
      Sun:['recognition starts to matter beside the practical choice','keep a clear preference without having to direct the whole exchange'],
      Moon:['a change of mood nearly becomes your account of what another person needs','ask what the feeling means before changing your answer around it'],
      Mars:['acting immediately begins to feel like the only way to have a say','name the outcome before deciding whether speed will help'],
      Mercury:['another explanation appears before the first question has been answered','put one uncertain assumption into a question that can receive an answer'],
      Jupiter:['the reason for beginning grows into a promise larger than the next step','keep the purpose while making the commitment small enough to examine'],
      Venus:['a warm agreement would leave an honest preference outside it','say the honest thing kindly without removing the honest part'],
      Saturn:['one more standard begins deciding whether your contribution is allowed to count','give a useful commitment a boundary rather than a harsher test'],
      Rahu:['a more impressive possibility begins eclipsing the choice actually available','test one unfamiliar route without asking it to transform your whole life'],
      Ketu:['leaving would be easier than explaining which part no longer fits','release the empty role while keeping a living connection available']
    },
    2:{
      Sun:['a practical agreement begins to sound like a judgment about whose values count','keep one decision that reflects what you actually stand for'],
      Moon:['a familiar expectation makes a different preference feel disloyal','keep the comfort while asking whether the same arrangement still serves it'],
      Mars:['a limit on resources begins to feel like a loss of agency','name the choice you need to retain before refusing the whole exchange'],
      Mercury:['the terms multiply until deciding becomes harder than checking','put the essential term into one sentence and leave a secondary detail open'],
      Jupiter:['a generous intention grows beyond the resources available to keep it','make the promise smaller while keeping its generous purpose'],
      Venus:['an agreeable arrangement leaves out what would make it enjoyable for you','name one preference before treating agreement as proof of fairness'],
      Saturn:['keeping enough in reserve starts to postpone every use of what you have','keep a realistic limit and allow one worthwhile use of the resource'],
      Rahu:['the image of having more begins moving the meaning of enough','distinguish a useful possibility from the attraction of a larger promise'],
      Ketu:['simplifying the arrangement could also remove something still meaningful','name what you want to keep before releasing the unnecessary part']
    },
    3:{
      Sun:['offering a view begins to feel like having to establish your authority','say what you see while leaving the reply free to improve it'],
      Moon:['a hesitant reply nearly decides whether your own attempt was worthwhile','ask what the hesitation means before withdrawing the attempt'],
      Mars:['the next move is ready before the listener has answered','make one reversible attempt and allow the reply to change its next step'],
      Mercury:['another possible formulation delays the moment of saying anything','keep one usable version long enough to hear a real response'],
      Jupiter:['an inspiring explanation begins answering more than the question actually asked','keep the meaning and let one awkward detail revise the explanation'],
      Venus:['the wish to keep the conversation warm nearly edits out the point','offer the different preference while remaining in the conversation'],
      Saturn:['careful preparation begins requiring an impossible standard for a first attempt','keep a sound first version and leave an edge for feedback to improve'],
      Rahu:['an unfamiliar approach starts needing to prove that it is exceptional','try one different method without making it a test of your entire ability'],
      Ketu:['stepping back could leave a useful contribution unspoken','release the empty argument while saying the part that still matters']
    },
    4:{
      Sun:['a small private preference starts to sound like a question of authority','say which part needs your input without deciding the whole evening'],
      Moon:['a quieter mood nearly reorganises the whole private arrangement','ask what has changed before making everyone’s comfort your responsibility'],
      Mars:['the practical fix is ready before the feeling behind it has been heard','make one useful change and leave room for the reason it matters'],
      Mercury:['one unanswered detail keeps the evening running in your head','put the expectation into one sentence and let a secondary question wait'],
      Jupiter:['a generous welcome grows beyond the private time you meant to offer','keep the welcome and make the invitation possible to sustain'],
      Venus:['keeping the atmosphere pleasant nearly removes your own preference','name what you would enjoy while leaving room for a different taste'],
      Saturn:['an unfinished task begins deciding whether you are allowed to rest','keep the routine that helps and leave one harmless task for another time'],
      Rahu:['an imagined better home makes a usable familiar comfort harder to notice','try one unfamiliar arrangement without replacing what still helps'],
      Ketu:['stepping away would be easier than explaining what still feels like home','explain the part you no longer want to perform and keep a meaningful connection']
    },
    6:{
      Sun:['responsibility begins requiring a clearer account of who may decide','match the responsibility to a decision you are actually authorised to make'],
      Moon:['a change of pace nearly becomes your responsibility to compensate for','ask what has changed before taking over another person’s part'],
      Mars:['a practical fix is ready before the scope of the task has been agreed','take one useful step and stop before turning it into everyone else’s work'],
      Mercury:['another detail begins delaying the essential agreement','put the useful term into one sentence and leave a secondary question open'],
      Jupiter:['a worthwhile purpose makes the promise harder to limit','keep the purpose while making the offer possible to sustain'],
      Venus:['an agreeable answer would leave an unfair term untouched','name the term you would change while keeping the exchange open'],
      Saturn:['one unfinished task starts deciding whether your responsibility has an end','keep the necessary commitment and give the remainder an owner or another time'],
      Rahu:['a more impressive method begins eclipsing the usable present','test one bounded change before replacing the whole arrangement'],
      Ketu:['stepping back could leave a useful commitment unexplained','release unnecessary work while naming the part you still intend to keep']
    },
    7:{
  "Sun": [
    "you are ready to defend your place before checking whether it has actually been questioned",
    "say what matters to you, then ask what the other person wants the decision to make room for"
  ],
  "Moon": [
    "a quieter reply feels significant, though you do not yet know what it means",
    "ask about the hesitation and describe your own feeling without supplying the other person’s answer"
  ],
  "Mars": [
    "you know what you want and nearly mistake that clarity for a decision already made",
    "make a direct invitation, wait for the answer, and let that answer change the next step"
  ],
  "Mercury": [
    "you have an explanation ready and notice that it does not yet include a genuine question",
    "ask about the unclear phrase, hear the answer, and revise the assumption that no longer fits"
  ],
  "Jupiter": [
    "the future you describe sounds generous, but you have not asked whether it is the future the other person wants",
    "describe the possibility and invite the other person to change it, keeping the part you can both honestly support"
  ],
  "Venus": [
    "an agreeable answer comes easily, followed by the quieter knowledge that it is not your whole answer",
    "keep the warmth, name your preference, and look for a choice that both people can enjoy freely"
  ],
  "Saturn": [
    "the promise matters enough that changing one term initially feels like weakening the whole of it",
    "keep the commitment that still makes sense and ask which term needs revising so both people can continue to choose it"
  ],
  "Rahu": [
    "a striking possibility attracts your attention more strongly than the answer already being offered",
    "ask about the unfamiliar possibility and compare the excitement with what each person is freely willing to do"
  ],
  "Ketu": [
    "stepping away seems simpler than explaining which part of the exchange no longer feels meaningful",
    "say what no longer fits and name the contact you still want, giving the other person something real to answer"
  ]
}
  };
  function group(theme,house,actors){
    const companions=actors.slice(1).sort((a,b)=>a.name.localeCompare(b.name));
    if(!companions.length)return {...theme};
    return {...theme,turn:`${theme.turn} Inside that same choice, ${join(companions.map(p=>storyMoves[house][p.name][0]))}.`,response:`${theme.response} Alongside that, you ${join(companions.map(p=>storyMoves[house][p.name][1]))}.`};
  }
  function coreScene(planets,options){
    const {voices,house}=options,need=ps=>join(ps.map(p=>voices[p.name].need));
    const own=planets.filter(p=>p.condition.ownSign),exalted=planets.filter(p=>p.condition.dignity==='exalted'),friendly=planets.filter(p=>p.condition.relationship==='friendly'&&!p.condition.ownSign&&p.condition.dignity!=='exalted');
    const debilitated=planets.filter(p=>p.condition.dignity==='debilitated'),enemy=planets.filter(p=>p.condition.relationship==='enemy'&&p.condition.dignity!=='debilitated');
    const near=planets.filter(p=>p.condition.combustion),retro=planets.filter(p=>p.condition.retrograde),parts=[];
    if(own.length)parts.push(`A familiar way of responding to ${need(own)} is available. You use the part that fits without asking familiarity to decide the entire moment.`);
    if(exalted.length)parts.push(`There is an effective channel for ${need(exalted)}. You let it be useful without requiring an ideal response.`);
    if(friendly.length)parts.push(`There is room to cooperate around ${need(friendly)}. You accept that opening while leaving a real difference discussable.`);
    if(debilitated.length)parts.push(`The first form of ${need(debilitated)} needs a different kind of support. You change the method before treating the difficulty as a verdict on yourself.`);
    if(enemy.length)parts.push(`The wish for ${need(enemy)} does not quite meet the situation’s demands. You translate the form of the answer while keeping its purpose audible.`);
    if(near.length)parts.push(`The need for ${need(near)} gets caught up in the effort to sound certain. You leave room for the quieter need underneath the answer.`);
    if(retro.length)parts.push(`You return to an earlier approach to ${need(retro)} and change one useful part before deciding.`);
    return parts.join(' ');
  }
  function binding(planets,options,i){
    const {house}=options,t=themes[house],labels={'own-sign':'own sign',friendly:'friendly sign',inimical:'inimical sign',exalted:'exalted',debilitated:'debilitated',combust:'combust',retrograde:'retrograde'};
    const signature=planets.map(p=>`${p.name} (${conditionMeaning(p).flags.map(f=>labels[f]).join(', ')||'neutral/unassigned'})`).join('; ');
    const pressured=planets.some(p=>['mixed','demanding'].includes(conditionMeaning(p).status));
    return {
      meaning:`For ${signature}, ${pressured?'support and method matter when':'an available response can adapt when'} ${t.lenses[i]}.`,
      resource:` With ${signature}, ${pressured?'a more workable form can preserve the need':'an available capacity can remain responsive'} when ${t.lenses[i]}.`,
      cost:` With ${signature}, ${pressured?'friction can be mistaken for a verdict on the person':'a familiar response can become automatic'} when ${t.lenses[i]}.`
    };
  }
  function pairCondition(p,options){
    const {conditionText}=options,m=conditionMeaning(p),c=p.condition;
    const key=c.dignity==='debilitated'?'debilitated':c.relationship==='enemy'?'inimical':c.dignity==='exalted'?'exalted':c.ownSign?'own':c.relationship==='friendly'?'friendly':'neutral';
    const overuse={own:'treating familiarity as the only usable response',exalted:'expecting an effective channel to produce an ideal response',friendly:'assuming cooperation without checking the actual terms',debilitated:'turning difficulty in expression into a verdict on potential',inimical:'changing the purpose of the need while trying to adapt its form',neutral:'seeking a verdict where this condition supplies none'}[key];
    return {interpretation:`${p.name} is ${conditionText(p)}; ${m.brief[0]}.`,meaning:`For ${p.name}, ${m.brief[0]}.`,resource:`For ${p.name}, ${m.brief[2]}.`,cost:`For ${p.name}, the possible overuse is ${overuse}.${c.combustion?' Solar proximity can add pressure to sound certain before the need has been heard.':''}${c.retrograde?' Returning to an earlier approach can improve the method; it can also become a loop that postpones a usable answer.':''}`};
  }
  function refine(report,options){
    if(report.responsiveness)return report;
    const n=report.network,cluster=[n.ruler,...[...n.companions].sort((a,b)=>a.name.localeCompare(b.name))];
    const related=[...new Map([...cluster,...n.occupants,...n.aspects,n.dispositor].map(p=>[p.name,p])).values()];
    const b=[0,1,2].map(i=>binding(related,options,i));
    report.responsiveness={house:options.house,companions:n.companions.map(p=>p.name),planets:related.map(p=>p.name),coreScene:coreScene(cluster,options)};
    report.storyGroup=group({turn:'Several needs can enter the same decision.',response:'You make the immediate choice more specific.'},options.house,cluster);
    report.combinations=report.relational.pairs.map(pair=>{
      const a=cluster.find(p=>p.name===pair.a),c=cluster.find(p=>p.name===pair.b),conditions=[pairCondition(a,options),pairCondition(c,options)],existing=(report.combinations||[]).find(p=>p.a===pair.a&&p.b===pair.b);
      return {...pair,...existing,involvesLord:[pair.a,pair.b].includes(n.ruler.name),interpretation:`${existing?.interpretation||`${pair.a} and ${pair.b} share ${n.ruler.sign}, house ${n.ruler.house}. ${pair.pair.story}`} ${conditions.map(p=>existing?p.meaning:p.interpretation).join(' ')}`,resource:`${existing?.resource||pair.pair.gift} ${conditions.map(p=>p.resource).join(' ')}`,cost:`${existing?.cost||pair.pair.risk} ${conditions.map(p=>p.cost).join(' ')}`,evidence:report.relational.facts.filter(f=>[...pair.evidenceIds,`condition:${a.name}`,`condition:${c.name}`,...(existing?.evidence||[]).map(e=>e.id)].includes(f.id))};
    });
    report.relational.combinations=report.combinations;
    report.insights.forEach((insight,i)=>{
      if(!insight.expanded)insight.expanded={paragraphs:[...(insight.paragraphs||[insight.interpretation])],resource:insight.resource,cost:insight.cost};
      insight.expanded.resource+=b[i].resource;insight.expanded.cost+=b[i].cost;
      insight.expanded.paragraphs.push(...related.map(p=>pairCondition(p,options).interpretation));
      const paragraphs=[...(insight.paragraphs||[insight.interpretation])];paragraphs[paragraphs.length-1]+=' '+b[i].meaning;
      insight.paragraphs=paragraphs;insight.interpretation=paragraphs.join(' ');insight.resource+=b[i].resource;insight.cost+=b[i].cost;
      report.strengths[i]={...report.strengths[i],body:insight.resource};report.challenges[i]={...report.challenges[i],body:insight.cost};
    });
    for(const factor of report.factors){const pair=report.combinations.find(p=>p.involvesLord&&[p.a,p.b].includes(factor.name));if(pair){factor.narrative=pair.interpretation;factor.strength.body=pair.resource;factor.challenge.body=pair.cost;}}
    for(const [i,mode] of ['past','present','future'].entries()){
      const panel=report.panels[mode],paragraphs=[...(panel.paragraphs||[panel.intro])];paragraphs[paragraphs.length-1]+=' '+b[i].meaning;
      panel.paragraphs=paragraphs;panel.intro=paragraphs.join(' ');
    }
    if(report.personality)report.personality.rows=report.insights.map(i=>({label:i.title,text:i.interpretation}));
    return report;
  }
  function decoratePortrait(portrait,report,{separateInfluences=false}={}){
    if(portrait.influenceConditionsApplied)return portrait;
    const modifiers=report.influenceConditions,entries=modifiers?.entries||[];
    const extras=[report.responsiveness?.coreScene||'',...entries.map(e=>e.scene)].filter(Boolean);
    if(!extras.length)return portrait;
    const paragraphs=[...portrait.paragraphs];paragraphs.splice(Math.max(1,paragraphs.length-2),0,...(separateInfluences?extras:[extras.join(' ')]));
    return {...portrait,paragraphs,mirror:entries.length?{...portrait.mirror,gift:portrait.mirror.gift+` The wider support can come through ${entries.map(e=>e.condition.gift).join('; ')}.`,flaw:portrait.mirror.flaw+` The wider risk is ${entries.map(e=>e.condition.risk).join('; ')}.`}:portrait.mirror,influenceConditionsApplied:true};
  }
  root.AntaraInfluenceConditions={build,apply,decoratePortrait,addOverlappingRoutes,conditionMeaning,group,refine,coreScene,pairCondition,binding};
  if(typeof module!=='undefined')module.exports=root.AntaraInfluenceConditions;
})(typeof window!=='undefined'?window:globalThis);
