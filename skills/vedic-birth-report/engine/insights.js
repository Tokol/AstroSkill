/* Relationship-based symbolic inferences. Calculated facts are kept separate from authored meanings. */
(function(root){
  'use strict';
  const stakes=[
    'having room to act in your own way',
    'speaking from your own values while handling resources and family expectations',
    'being able to try, learn, and express a view before everything is polished',
    'feeling at home without having to manage everybody else’s comfort',
    'letting a personal idea exist without making approval its only measure',
    'demonstrating competence while deciding which demands are yours to meet',
    'keeping a separate voice inside a close agreement',
    'understanding trust, dependence, and how risk is shared',
    'acting from a belief while allowing experience to revise it',
    'having responsibility, authority, and recognition discussed honestly',
    'belonging to a shared possibility without losing an individual voice',
    'having privacy and space while remaining able to reconnect'
  ];
  const join=list=>list.length<2?(list[0]||''):list.length===2?`${list[0]} and ${list[1]}`:list.slice(0,-1).join('; ')+`; and ${list.at(-1)}`;
  const lower=text=>text.charAt(0).toLowerCase()+text.slice(1);
  const ordinal=n=>`${n}${n===1?'st':n===2?'nd':n===3?'rd':'th'}`;
  const roleList=p=>p.ruledHouses.length?p.ruledHouses.map(ordinal).join(' / '):'no assigned houses';
  function collect(input){
    const {chart,network:n,houses,voices,pairFor,conditionText,roleLabel}=input,lord=n.ruler,host=n.dispositor;
    const facts=[];
    function fact(id,type,text,data={}){if(!facts.some(f=>f.id===id))facts.push({id,type,text,...data});return id;}
    const target=n.targetHouse||1,targetLabel=target===1?'ascendant':`house ${target}`;
    const rootRole=fact(`role:${lord.name}`,'rulership',`${lord.name} is the ${targetLabel} lord and rules the ${roleList(lord)} ${lord.ruledHouses.length===1?'house':'houses'}.`,{planet:lord.name,houses:lord.ruledHouses});
    const rootPlace=fact(`placement:${lord.name}`,'placement',`${lord.name} is in ${lord.sign}, house ${lord.house}, at ${lord.degree.toFixed(2)}° within the sign.`,{planet:lord.name,house:lord.house,sign:lord.sign});
    const rootCondition=fact(`condition:${lord.name}`,'condition',`${lord.name}: ${conditionText(lord)}.`,{planet:lord.name});
    const relationships=[];
    const relevant=[lord];
    function add(p,kind,targets=[]){
      relevant.push(p);
      const role=fact(`role:${p.name}`,'rulership',`${p.name}: ${roleLabel(p)}.`,{planet:p.name,houses:p.ruledHouses});
      const placement=fact(`placement:${p.name}`,'placement',`${p.name} is in ${p.sign}, house ${p.house}, at ${p.degree.toFixed(2)}° within the sign.`,{planet:p.name,house:p.house,sign:p.sign});
      const condition=fact(`condition:${p.name}`,'condition',`${p.name}: ${conditionText(p)}.`,{planet:p.name});
      const text=kind==='companion'?`${p.name} shares ${lord.sign}, house ${lord.house}, with ${lord.name}; angular separation ${p.separation.toFixed(2)}°.`:kind==='occupant'?`${p.name} occupies house ${target}.`:`${p.name} has a classical sign-based aspect to the ${targets.join(' and ')}.`;
      const edge=fact(`relationship:${p.name}:${kind}`,'relationship',text,{planet:p.name,kind,targets});
      const ids=[rootRole,rootPlace,role,placement,condition,edge];
      const existing=relationships.find(r=>r.planet.name===p.name);
      if(existing){existing.kinds.push(kind);existing.targets=[...new Set([...existing.targets,...targets])];existing.evidenceIds=[...new Set([...existing.evidenceIds,...ids])];}
      else relationships.push({planet:p,kind,kinds:[kind],targets,evidenceIds:ids,pair:pairFor(lord.name,p.name)});
    }
    n.companions.forEach(p=>add(p,'companion'));
    [...n.occupants,...n.companions.filter(p=>p.house===target)].forEach(p=>add(p,'occupant'));
    n.aspects.forEach(p=>add(p,'aspect',p.targets));
    const hostEdge=fact(`dispositor:${lord.name}:${host.name}`,'dispositor',host.name===lord.name?`${lord.name} occupies its own sign and is its own dispositor.`:`${host.name} rules ${lord.sign}, where ${lord.name} is placed; ${host.name} is in ${host.sign}, house ${host.house}.`,{planet:host.name,house:host.house});
    const hostCondition=fact(`condition:${host.name}`,'condition',`${host.name}: ${conditionText(host)}.`,{planet:host.name});
    if(n.exchange)fact('exchange','exchange',`${lord.name} and ${host.name} occupy each other’s signs.`);
    if(n.rulerAspectsHouse||n.rulerAspectsAscendant)fact('return-aspect','aspect',`${lord.name} aspects house ${target} from house ${lord.house}.`);

    const cluster=[lord,...n.companions];
    const pairs=[];
    for(let i=0;i<cluster.length;i++)for(let j=i+1;j<cluster.length;j++){
      const a=cluster[i],b=cluster[j],pair=pairFor(a.name,b.name);
      const id=fact(`pair:${[a.name,b.name].sort().join(':')}`,'association',`${a.name} and ${b.name} are in the same sign; their house rulerships are ${roleList(a)} and ${roleList(b)}.`,{planets:[a.name,b.name]});
      pairs.push({a:a.name,b:b.name,pair,evidenceIds:[id,`role:${a.name}`,`role:${b.name}`,`placement:${a.name}`,`placement:${b.name}`]});
    }
    const evidenceText=ids=>[...new Set(ids)].map(id=>facts.find(f=>f.id===id)).filter(Boolean);
    return {facts,fact,evidenceText,rootRole,rootPlace,rootCondition,relationships,cluster,pairs,hostEdge,hostCondition};
  }
  function build(input){
    const {chart,network:n,houses,voices,pairFor,conditionText,roleLabel}=input,lord=n.ruler,host=n.dispositor;
    const {facts,fact,evidenceText,rootRole,rootPlace,rootCondition,relationships,cluster,pairs,hostEdge,hostCondition}=collect(input);
    const extraRoles=[...new Set(cluster.flatMap(p=>p.ruledHouses))].filter(h=>h!==1&&h!==lord.house);
    const roleThreads=extraRoles.map(h=>({house:h,stake:stakes[h-1],planets:cluster.filter(p=>p.ruledHouses.includes(h)).map(p=>p.name)}));
    const routingIds=[rootRole,rootPlace,hostEdge,rootCondition,...n.companions.flatMap(p=>[`role:${p.name}`,`relationship:${p.name}:companion`])];
    const hostArea=houses[lord.house-1];
    const routeBody=`This combination connects the way you assert or understand yourself with ${hostArea.name}. ${lord.name} carries the identity question there through its themes of ${voices[lord.name].need}.${roleThreads.length?` The other rulerships carried into the same setting add stakes beyond the setting itself: ${join(roleThreads.map(t=>t.stake))}.`:''} When these concerns coincide, confidence may depend on how you handle the arrangement, not just whether you are included in it.`;
    const routeResource=`A constructive expression is ${voices[lord.name].gift} while ${hostArea.gift}.${roleThreads.length?` It becomes more personal when that response also makes room for ${join(roleThreads.slice(0,3).map(t=>t.stake))}.`:''}`;
    const routeCost=`The pressure point would be ${hostArea.cost}.${extraRoles.length?` Because the other house themes enter the same setting, that pressure can also involve ${join(extraRoles.slice(0,4).map(h=>houses[h-1].cost))}.`:''} Those difficulties are possibilities to distinguish, not events that must follow from the placement.`;

    const direct=relationships.filter(r=>r.kind==='companion');
    const outside=relationships.filter(r=>r.kind!=='companion');
    const focal=direct[0]||outside[0]||null;
    const interactionIds=[rootRole,rootPlace,...relationships.flatMap(r=>r.evidenceIds),...pairs.flatMap(p=>p.evidenceIds)];
    const styles=cluster.map(p=>`${p.name} brings ${voices[p.name].need}`);
    let interactionBody,interactionResource,interactionCost;
    if(direct.length){
      interactionBody=`These needs operate in the same setting: ${join(styles)}. They do not have to produce a single, uniform response.${pairs.length>1?` There are ${pairs.length} same-sign pair relationships here, including relationships between the companion planets themselves; the interpretation is not based only on the nearest planet to the lord.`:''} ${direct.map(r=>`${r.planet.name} carries the ${roleList(r.planet)} rulerships, so its contribution also concerns ${r.planet.ruledHouses.length?join(r.planet.ruledHouses.map(h=>houses[h-1].name)):'the node’s association rather than an invented house rulership'}.`).join(' ')}`;
      const cross=pairs.find(p=>p.a!==lord.name&&p.b!==lord.name);
      interactionResource=`The shared capacity could combine ${join(direct.slice(0,2).map(r=>lower(r.pair.gift)))}.${cross?` Between ${cross.a} and ${cross.b}, ${lower(cross.pair.gift)} adds another route for those abilities to cooperate.`:''}${direct.length>2?' The remaining same-sign interactions are set out in the expandable detail, rather than treated as absent.':''}`;
      interactionCost=`Under pressure, ${join(direct.slice(0,2).map(r=>lower(r.pair.risk)))} may compete for control of the response.${cross?` The ${cross.a}–${cross.b} tension adds ${lower(cross.pair.risk)}.`:''} The practical question is which need the situation calls for, rather than which planet is simply good or bad.`;
    }else if(outside.length){
      interactionBody=`The lord does not share its sign with another planet. The relevant interaction comes through ${join(outside.map(r=>r.kind==='occupant'?`${r.planet.name} in the first house`:`${r.planet.name} aspecting the ${r.targets.join(' and ')}`))}. These are different connections from a conjunction, and are kept distinct. ${outside.map(r=>`${r.planet.name} links ${voices[r.planet.name].need} with ${r.planet.ruledHouses.length?join(r.planet.ruledHouses.map(h=>houses[h-1].name)):'its node symbolism'}.`).join(' ')}`;
      interactionResource=`The potential resource is ${join(outside.map(r=>lower(r.pair.gift)))}. Check whether these different responses help you meet different situations rather than trying to make one response handle everything.`;
      interactionCost=`The possible tensions are ${join(outside.map(r=>lower(r.pair.risk)))}. Their presence in the symbolism does not establish that they are active habits; an actual example is needed.`;
    }else{
      interactionBody=`There are no other first-house occupants, companions of the lord, or incoming classical aspects in the conventions used here. The interpretation stays with the lord’s placement and its sign host. It does not manufacture a second planetary voice to make the reading dramatic.`;
      interactionResource=`The direct resource is ${voices[lord.name].gift}, expressed through ${hostArea.name}. A straightforward reading can describe an ability working without assuming a crisis.`;
      interactionCost=`A possible overuse is ${voices[lord.name].risk}. This is a question to examine only if it fits your experience, not a difficult event the chart requires you to have.`;
      interactionIds.push(hostEdge,hostCondition,rootCondition);
    }

    const conditions=[lord,...n.companions].filter((p,i,a)=>a.findIndex(q=>q.name===p.name)===i);
    const supportive=conditions.filter(p=>p.condition.ownSign||p.condition.dignity==='exalted'||p.condition.relationship==='friendly');
    const demanding=conditions.filter(p=>p.condition.combustion||p.condition.dignity==='debilitated'||p.condition.relationship==='enemy');
    const balanceIds=[rootCondition,rootPlace,hostEdge,hostCondition,...conditions.map(p=>`condition:${p.name}`),...outside.flatMap(r=>r.evidenceIds)];
    let balanceBody=`The lord’s condition is ${conditionText(lord)}. ${host.name===lord.name?'It is also its own sign host, so the expression does not have to be routed through a different dispositor.':`${host.name} is its sign host, in ${host.sign}, house ${host.house}, with the condition ${conditionText(host)}.${n.companions.some(p=>p.name===host.name)?' The host is present alongside the lord, so that relationship operates within the same situation.':` The expression therefore has a dependency on ${houses[host.house-1].name} as well as the house occupied by the lord.`}`}`;
    if(supportive.length&&demanding.length){
      const supportLabel=p=>`${p.name}: ${[p.condition.ownSign?'own sign':'',p.condition.dignity==='exalted'?'exaltation':'',p.condition.relationship==='friendly'?'a naturally friendly sign host':''].filter(Boolean).join(', ')}`;
      const pressureLabel=p=>`${p.name}: ${[p.condition.relationship==='enemy'?'a naturally inimical sign host':'',p.condition.dignity==='debilitated'?'traditional debilitation':'',p.condition.combustion?`solar proximity of ${p.condition.separation.toFixed(1)}° within the combustion range`: ''].filter(Boolean).join(', ')}`;
      balanceBody+=` Both kinds of indication are present. The supportive conditions are ${join(supportive.map(supportLabel))}. The demanding conditions are ${join(demanding.map(pressureLabel))}. The support does not erase the friction, and the friction does not make the entire combination weak.`;
    }
    else if(supportive.length)balanceBody+=` The supportive indications from ${supportive.map(p=>p.name).join(', ')} allow a reading of an available resource. They do not require a story of insecurity or conflict.`;
    else if(demanding.length)balanceBody+=` ${demanding.map(p=>p.name).join(', ')} adds a reason to consider how expression is supported or crowded. These are conditions to interpret, not proof of a defective personality or a bad outcome.`;
    else balanceBody+=' No own-sign, exaltation, debilitation, or combustion verdict is supplied by the conditions selected here. The relationships deserve more attention than a simple strength label.';
    if(n.exchange){balanceBody+=` ${lord.name} and ${host.name} exchange signs, linking their two settings in both directions.`;balanceIds.push('exchange');}
    if(n.rulerAspectsAscendant){balanceBody+=` The lord also aspects the first house, creating a return connection between the setting and your sense of agency.`;balanceIds.push('return-aspect');}
    if(outside.length)balanceBody+=` There is also ${join(outside.slice(0,2).map(r=>`${r.planet.name}’s emphasis on ${voices[r.planet.name].need}, arriving through ${r.kind==='occupant'?'first-house occupation':`an aspect to the ${r.targets.join(' and ')}`}${r.planet.ruledHouses.length?` and linked with ${join(r.planet.ruledHouses.map(h=>houses[h-1].name))}`:''}`))}. This can alter how the pattern is experienced, rather than letting sign condition decide the whole reading.`;
    const balanceResource=`The useful response is calibration: retain ${voices[lord.name].need}${host.name!==lord.name?`, while making room for the host’s ${voices[host.name].need}`:''}.${supportive.length?' The traditionally supportive conditions can help that response become available.':''}`;
    const balanceCost=`${demanding.length?`The conditions raise a question about ${voices[lord.name].risk}, especially if a need has become difficult to state directly.`:'Even an available response can become too automatic if it is treated as appropriate to every situation.'} Neither interpretation should be accepted without checking what actually happens.`;


    const insights=[
      {id:'identity-route',title:`Where confidence meets ${hostArea.name}`,interpretation:routeBody,resource:routeResource,cost:routeCost,example:`A situation to examine: ${hostArea.scene}. What part concerns the practical decision, and what part seems to say something about who you are?`,evidence:evidenceText(routingIds),limits:'This proposes an identity pattern within a symbolic framework. It does not establish a trait from the ascendant sign alone.'},
      {id:'interacting-needs',title:direct.length?'Several needs inside the same response':outside.length?'An influence arriving through another route':'A straightforward route does not need an invented conflict',interpretation:interactionBody,resource:interactionResource,cost:interactionCost,example:focal?`One tension worth checking is ${lower(focal.pair.risk)}. Ask what the moment needed before deciding which response was right.`:`Notice an ordinary moment when ${voices[lord.name].gift} helped without creating a struggle.`,evidence:evidenceText(interactionIds),limits:'A named association is not a measured personality effect. Same-sign association, first-house occupation, and aspects are different relations.'},
      {id:'conditions-and-counterweights',title:'What supports or complicates the pattern',interpretation:balanceBody,resource:balanceResource,cost:balanceCost,example:`Compare a moment when this response worked with one when it did not. What changed in the setting, the expectations, or the support you had?`,evidence:evidenceText(balanceIds),limits:'Natural sign-host relationships, basic dignity, and combustion are partial conventions. They are not a full strength assessment, and none guarantees a life outcome.'}
    ];
    const chosen=focal?.pair;
    const experimentAction=chosen?chosen.practice:voices[lord.name].practice;
    const otherCompanionRoles=n.companions.filter(p=>p.name!==focal?.planet.name).flatMap(p=>p.ruledHouses).filter(h=>h!==1&&h!==lord.house);
    const contextRole=otherCompanionRoles[0]||focal?.planet.ruledHouses.find(h=>h!==1&&h!==lord.house)||extraRoles[0]||lord.house;
    const contextualStep=`To account for the linked ${ordinal(contextRole)}-house theme as well: ${houses[contextRole-1].action}`;
    const experiment={title:chosen?chosen.gift:`Use ${voices[lord.name].need} deliberately`,action:`${experimentAction} ${contextualStep}`,observe:'Record what you did, the other person’s actual response, and an alternative explanation. Look for useful change, not confirmation at any cost.',evidence:evidenceText(focal?focal.evidenceIds:[rootRole,rootPlace,rootCondition,hostEdge]),addresses:insights.map(i=>i.id)};
    const tension={title:chosen?chosen.risk:`When ${voices[lord.name].need} becomes the only available response`,body:`How can ${voices[lord.name].need} remain available without crowding out ${direct.length?join(direct.map(r=>voices[r.planet.name].need)):host.name!==lord.name?`the sign host’s need for ${voices[host.name].need}`:'the possibility of a different response'}?${extraRoles.length?` In this combination, the stakes include ${join(extraRoles.map(h=>stakes[h-1]))}.`:''} The aim is to distinguish the needs, not treat them as one verdict on your worth.`,evidence:evidenceText([...routingIds,...interactionIds])};
    return {insights,tension,experiment,facts,relationships,pairs,roleThreads,summary:`The reading connects ${lord.name}’s identity role with ${hostArea.name}${direct.length?` and the ${direct.map(r=>r.planet.name).join(', ')} associations`:outside.length?` through ${outside.map(r=>r.planet.name).join(', ')} connections`:`, interpreted through ${host.name} as sign host`}. The three insights below are symbolic hypotheses with an explicit chart basis, not established personality facts.`,uncertainty:'Only the chart relationships represented here are interpreted. Your history, context, and choices can contradict the reading. Different charts may share some patterns; the system does not promise a wholly novel or exhaustive interpretation for every possible chart.'};
  }
  root.AntaraInsights={build,collect};
  if(typeof module!=='undefined')module.exports=root.AntaraInsights;
})(typeof window!=='undefined'?window:globalThis);
