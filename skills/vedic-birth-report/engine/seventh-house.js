/* Partnership, reciprocity and agreements: authored symbolic readings of calculated seventh-house relationships. */
(function(root){
  'use strict';
  const A=root.AntaraAstro||(typeof module!=='undefined'?require('./astro'):null);
  const S=root.AntaraSynthesis||(typeof module!=='undefined'?require('./synthesis'):null);
  const G=root.AntaraInsights||(typeof module!=='undefined'?require('./insights'):null);
  const C=root.AntaraInfluenceConditions||(typeof module!=='undefined'?require('./influence-conditions'):null);
  const D=root.AntaraRelationshipDepth||(typeof module!=='undefined'?require('./relationship-depth'):null);
  const join=a=>a.length<2?(a[0]||''):a.length===2?`${a[0]} and ${a[1]}`:a.slice(0,-1).join('; ')+`; and ${a.at(-1)}`;
  const unique=a=>[...new Map(a.map(p=>[p.name,p])).values()];
  const contexts=[
  {
    "area": "identity and personal agency",
    "route": "remaining a person with a preference while allowing another person to matter",
    "scene": "someone close to you proposes a plan that changes how you pictured the evening",
    "image": "two musicians finding a shared tempo without surrendering the sound of their own instruments",
    "gift": "bringing a clear self into a mutual exchange",
    "cost": "requiring agreement to confirm your sense of self"
  },
  {
    "area": "values, resources, and what feels sufficient",
    "route": "making shared values discussable without assuming identical priorities",
    "scene": "an invitation you both like raises a question about what each of you wants to spend",
    "image": "a shared table with room for two different ideas of what makes a meal worth having",
    "gift": "putting affection and practical values into the same conversation",
    "cost": "using a contribution as an unspoken claim on the other person"
  },
  {
    "area": "conversation, initiative, and everyday contact",
    "route": "letting a message invite a response rather than decide it in advance",
    "scene": "you receive a short reply to something you were excited to share",
    "image": "a correspondence whose meaning grows because each letter leaves something for the other person to answer",
    "gift": "keeping curiosity alive through ordinary contact",
    "cost": "explaining your intention until the other person has little room to reply"
  },
  {
    "area": "private life, comfort, and belonging",
    "route": "making closeness possible without requiring one shared emotional rhythm",
    "scene": "you want company at home while the person beside you wants a quiet hour",
    "image": "a house with a common room and doors that can close without ending the welcome",
    "gift": "allowing intimacy to include different needs for comfort",
    "cost": "treating a separate need as a withdrawal of belonging"
  },
  {
    "area": "affection, play, and personal delight",
    "route": "sharing what delights you while allowing an unborrowed response",
    "scene": "you show someone something you love and their reaction is different from the one you imagined",
    "image": "a duet whose answer is interesting because it does not merely repeat the opening phrase",
    "gift": "offering affection without directing how it must be received",
    "cost": "requiring enthusiasm to arrive in the exact form you recognise"
  },
  {
    "area": "ordinary differences and shared responsibilities",
    "route": "keeping affection audible while discussing a recurring disagreement",
    "scene": "a familiar difference about an everyday arrangement returns during an otherwise pleasant conversation",
    "image": "a dance whose partners can stop to adjust a step without declaring the dance a failure",
    "gift": "taking a disagreement seriously without making it the whole relationship",
    "cost": "allowing correction to become the main language of closeness"
  },
  {
    "area": "partnership and mutual participation",
    "route": "building a shared agreement that continues to include two people",
    "scene": "you sit down together to decide what a new commitment would mean for each of you",
    "image": "two chairs at a table where neither person has to disappear for the conversation to continue",
    "gift": "letting commitment include continuing consent and participation",
    "cost": "assuming that being together means the terms no longer need discussion"
  },
  {
    "area": "trust, shared stakes, and vulnerability",
    "route": "letting dependence be discussed without demanding total certainty",
    "scene": "a shared decision asks you to say what would make relying on someone feel possible",
    "image": "a bridge whose usefulness depends on both its support and the willingness to cross at an agreed pace",
    "gift": "making vulnerability discussable alongside practical terms",
    "cost": "testing trust through questions no answer could finally settle"
  },
  {
    "area": "beliefs, learning, and a shared horizon",
    "route": "allowing a meaningful difference to enlarge the conversation",
    "scene": "someone important to you sees a question of principle differently",
    "image": "two travellers sharing a road while describing the landscape in different words",
    "gift": "learning from another perspective without surrendering judgment",
    "cost": "turning a difference of belief into a verdict on the bond"
  },
  {
    "area": "public commitments, work, and recognition",
    "route": "giving a relationship a real place alongside visible commitments",
    "scene": "an important invitation arrives on a day you had hoped to spend together",
    "image": "a calendar with room for both a public promise and a private one",
    "gift": "making the relationship visible in choices about priority",
    "cost": "allowing public approval to define what a good partnership must look like"
  },
  {
    "area": "friendship, shared hopes, and communities",
    "route": "keeping the person in view inside the future you imagine together",
    "scene": "you agree on an exciting possibility and discover you mean different versions of it",
    "image": "a shared map on which both people can mark a destination",
    "gift": "turning a shared hope into a conversation both can shape",
    "cost": "loving the imagined future more attentively than the person beside you"
  },
  {
    "area": "privacy, distance, and time apart",
    "route": "making space understandable without requiring constant contact as proof of care",
    "scene": "one of you wants an evening alone after a stretch of being together",
    "image": "a shoreline that permits a boat to leave and still offers a recognisable place to return",
    "gift": "letting separate time support a meaningful return",
    "cost": "leaving silence to communicate a need that has not been explained"
  }
];
  const sourceBeats=["Your own preference belongs in this decision too.", "What each of you values changes the meaning of the offer.", "A small unanswered message still needs a reply.", "The plan will also have a place in your private life.", "Something you enjoy is waiting to be shared rather than approved.", "A familiar practical difference asks for a conversation.", "The other person has a say in what happens next.", "The decision includes a real question about relying on one another.", "A difference of principle remains part of the conversation.", "A visible commitment competes for the same time.", "The future you picture together still has two authors.", "Time apart needs a meaning both people can understand."];
  const voices={
  "Sun": {
    "title": "Being seen without taking the whole stage",
    "need": "recognition and room for a distinct voice",
    "gift": "bringing clarity and a wholehearted presence",
    "rhythm": "being seen while making the other person equally real",
    "service": "offering appreciation without making recognition a debt",
    "friction": "holding your view without making disagreement a challenge to your standing",
    "costs": [
      "making every response a measure of how much you matter",
      "giving recognition only in the form you hope to receive",
      "winning the point while losing curiosity about the person"
    ],
    "line": "“Can we both be visible in this?”",
    "turn": "You are ready to defend your place before checking whether it has actually been questioned.",
    "response": "You say what matters to you, then ask what the other person wants the decision to make room for.",
    "end": "Your view remains clear. The conversation has acquired another centre of gravity.",
    "past": "whether being appreciated left room for your separate choices"
  },
  "Moon": {
    "title": "Closeness that can hear a separate feeling",
    "need": "emotional responsiveness and a dependable sense of contact",
    "gift": "noticing an emotional change without dismissing it",
    "rhythm": "making contact while allowing feelings to arrive at different speeds",
    "service": "offering care while letting your own need for reassurance be spoken",
    "friction": "asking what a changed tone means before responding to an imagined answer",
    "costs": [
      "reading every change of atmosphere as a change in the bond",
      "giving care in the hope that an unspoken need will be guessed",
      "rearranging the whole exchange around a feeling that has not been checked"
    ],
    "line": "“Can we say what this moment feels like for each of us?”",
    "turn": "A quieter reply feels significant, though you do not yet know what it means.",
    "response": "You ask about the hesitation and describe your own feeling without supplying the other person’s answer.",
    "end": "There is more to hear. A difference of feeling no longer has to end the contact.",
    "past": "whether care made feelings discussable or encouraged you to guess them"
  },
  "Mars": {
    "title": "Directness with room for an answer",
    "need": "honest desire and freedom to act",
    "gift": "bringing a clear wish into the relationship",
    "rhythm": "taking an initiative that still leaves a real choice to the other person",
    "service": "offering active support without deciding what help must look like",
    "friction": "saying the difficult point without forcing the pace of the reply",
    "costs": [
      "treating hesitation as a barrier to push through",
      "taking over as a way to demonstrate care",
      "turning an unresolved difference into a contest of determination"
    ],
    "line": "“How can I be direct and still leave you a choice?”",
    "turn": "You know what you want and nearly mistake that clarity for a decision already made.",
    "response": "You make a direct invitation, wait for the answer, and let that answer change the next step.",
    "end": "The wish is still present. It now belongs to an exchange rather than a pursuit.",
    "past": "whether expressing a wish was welcomed, negotiated, or met mainly with resistance"
  },
  "Mercury": {
    "title": "Conversation that leaves room for discovery",
    "need": "clear communication and an exchange that can change your understanding",
    "gift": "making an assumption available for discussion",
    "rhythm": "asking a question whose answer you do not already control",
    "service": "making expectations specific enough to be accepted or revised",
    "friction": "checking what was meant before building a case around it",
    "costs": [
      "explaining the relationship more readily than experiencing the exchange",
      "treating a clear explanation as proof that agreement has been reached",
      "continuing the argument after the useful question has been answered"
    ],
    "line": "“What do you mean, and what have I assumed?”",
    "turn": "You have an explanation ready and notice that it does not yet include a genuine question.",
    "response": "You ask about the unclear phrase, hear the answer, and revise the assumption that no longer fits.",
    "end": "The conversation has changed one thing you thought you knew. That is a form of contact too.",
    "past": "whether questions were welcome or clarity depended on reading between the lines"
  },
  "Jupiter": {
    "title": "Generosity that can learn from another person",
    "need": "goodwill and a shared sense of meaning",
    "gift": "seeing a larger possibility in what you could build together",
    "rhythm": "meeting another person with curiosity as well as conviction",
    "service": "offering encouragement while allowing the recipient to define what helps",
    "friction": "letting an attractive principle be corrected by the other person’s experience",
    "costs": [
      "seeing the promise so clearly that present differences become easy to overlook",
      "offering more support than you can freely sustain",
      "teaching a lesson when the other person needs to be heard"
    ],
    "line": "“Can our shared meaning include what you see differently?”",
    "turn": "The future you describe sounds generous, but you have not asked whether it is the future the other person wants.",
    "response": "You describe the possibility and invite the other person to change it, keeping the part you can both honestly support.",
    "end": "The shared horizon has changed shape. There is more room for the people who will actually live toward it.",
    "past": "whether shared beliefs encouraged curiosity or supplied a role you were expected to fill"
  },
  "Venus": {
    "title": "Warmth that includes a separate preference",
    "need": "affection, mutual pleasure, and reciprocity",
    "gift": "making another person feel welcome without erasing difference",
    "rhythm": "enjoying connection while remaining able to express a preference",
    "service": "giving affection in a form the other person can receive and accepting their way of offering it",
    "friction": "keeping warmth in a disagreement without using harmony to hide the point",
    "costs": [
      "agreeing before discovering what you actually prefer",
      "treating kindness as an unspoken agreement to be repaid",
      "preserving a pleasant surface while the real difference grows harder to mention"
    ],
    "line": "“Can being close include wanting different things?”",
    "turn": "An agreeable answer comes easily, followed by the quieter knowledge that it is not your whole answer.",
    "response": "You keep the warmth, name your preference, and look for a choice that both people can enjoy freely.",
    "end": "Agreement may take longer. The affection has more of each person inside it.",
    "past": "whether affection allowed differences or seemed to depend on being easy to please"
  },
  "Saturn": {
    "title": "Commitment that remains open to participation",
    "need": "dependability and a promise that can be trusted over time",
    "gift": "giving care a consistent and credible form",
    "rhythm": "allowing trust to grow through repeated, freely chosen contact",
    "service": "making commitments clear while remaining willing to receive support",
    "friction": "staying with a difficult conversation without treating endurance as its only purpose",
    "costs": [
      "making closeness wait until every uncertainty has been removed",
      "carrying an obligation so silently that help has no way to reach you",
      "remaining rigid because revising a promise feels like failing to keep it"
    ],
    "line": "“What can we rely on and still reconsider together?”",
    "turn": "The promise matters enough that changing one term initially feels like weakening the whole of it.",
    "response": "You keep the commitment that still makes sense and ask which term needs revising so both people can continue to choose it.",
    "end": "The promise has become more specific. It can be dependable without becoming immovable.",
    "past": "whether dependability offered support or made a relationship feel like a duty without a voice"
  },
  "Rahu": {
    "title": "Curiosity that can recognise the actual person",
    "need": "discovery and connection beyond familiar expectations",
    "gift": "being open to unfamiliar ways of relating",
    "rhythm": "meeting difference without requiring the connection to be extraordinary",
    "service": "discussing the freedom and attention each person is actually offering",
    "friction": "testing a new arrangement without making novelty its proof of worth",
    "costs": [
      "pursuing intensity after it stops helping you know the person",
      "promising an exceptional bond before discussing ordinary expectations",
      "replacing the agreement whenever its limits become visible"
    ],
    "line": "“What is interesting here once the excitement becomes ordinary?”",
    "turn": "A striking possibility attracts your attention more strongly than the answer already being offered.",
    "response": "You ask about the unfamiliar possibility and compare the excitement with what each person is freely willing to do.",
    "end": "The unfamiliar remains interesting. The person in front of you has become easier to see.",
    "past": "whether difference expanded your choices or came with pressure to make a connection exceptional"
  },
  "Ketu": {
    "title": "Space that remains understandable",
    "need": "simplicity and connection without an empty performance",
    "gift": "recognising when a familiar gesture has lost its meaning",
    "rhythm": "remaining present without needing a prescribed display of closeness",
    "service": "naming what you can offer before stepping back from what feels empty",
    "friction": "expressing the point that matters before leaving an unproductive exchange",
    "costs": [
      "mistaking a quieter feeling for proof that the bond has no value",
      "withdrawing an offer before explaining what has changed",
      "leaving before the other person knows whether you need space or an ending"
    ],
    "line": "“What still feels meaningful enough to say and stay with?”",
    "turn": "Stepping away seems simpler than explaining which part of the exchange no longer feels meaningful.",
    "response": "You say what no longer fits and name the contact you still want, giving the other person something real to answer.",
    "end": "Less is being performed. What remains can be chosen rather than guessed.",
    "past": "whether time apart supported connection or left its meaning unexplained"
  }
};
  Object.values(voices).forEach(v=>{v.risk=v.costs[0];});
  const calmScenes=["you share a preference and are curious about what the other person would choose", "you discuss a shared purchase with room for different priorities", "an ordinary exchange gives each of you something interesting to answer", "an evening at home comfortably includes company and some separate time", "you share something enjoyable without needing the same reaction", "you can discuss a familiar practical difference without losing the warmth", "you are making a shared choice and both have a real say", "a shared decision includes an honest conversation about relying on each other", "you enjoy learning why the other person sees a principle differently", "you make room in a busy calendar for something that matters to you both", "you compare two versions of an appealing shared possibility", "time apart has a clear place within a connection you both value"];
  const calmMoves={
  "Sun": [
    "each person has a visible preference",
    "say what matters and welcome the other person’s separate view",
    "Both people are easier to see inside the decision."
  ],
  "Moon": [
    "the exchange has room for different feelings",
    "respond to the feeling being expressed without having to predict the next one",
    "The contact can remain dependable while the feelings change."
  ],
  "Mars": [
    "a direct invitation leaves a real choice",
    "offer the clear invitation and let the answer shape the next step",
    "A clear desire has become an invitation someone can freely answer."
  ],
  "Mercury": [
    "a question brings something new into the conversation",
    "ask about the interesting difference and let the answer change your understanding",
    "Knowing one another has grown through a small, actual discovery."
  ],
  "Jupiter": [
    "a shared hope has room to grow in two directions",
    "invite the other person to change the possibility you imagined together",
    "The shared horizon has become more interesting through two perspectives."
  ],
  "Venus": [
    "affection makes a difference easier to express",
    "enjoy the warmth and include the preference that makes it yours",
    "The choice carries warmth and something freely chosen by each person."
  ],
  "Saturn": [
    "a familiar promise gives the exchange continuity",
    "keep the promise that helps and discuss the term that needs updating",
    "Trust has a dependable form with room for continued participation."
  ],
  "Rahu": [
    "an unfamiliar idea invites curiosity",
    "explore the unfamiliar possibility while listening to what is actually being offered",
    "Something new can be interesting without having to carry the whole bond."
  ],
  "Ketu": [
    "a simpler gesture keeps its meaning",
    "leave aside the empty display and name the contact you still enjoy",
    "The connection needs less performance and has a clearer meaning."
  ]
};
  const roleMotives=["your own say in the decision", "what each of you values and can offer", "the ordinary messages that keep contact alive", "the shape of your private life", "the affection and enjoyment you want to share", "a recurring practical difference", "what both people can freely agree to", "how you rely on one another", "the beliefs each of you brings", "a commitment that others can see", "the future you imagine together", "the space each person needs to return willingly"];
  function bridge(chart,n,graph){
    const labels=['sense of self','values and security','initiative and expression','home and belonging','creativity and joy','daily life and effort'],paragraphs=['The earlier chapters explore how you take part, what supports you, and what you want to bring to life. This chapter asks how your separate life can meet another person through affection, trust, and agreements both can shape.'],ids=[graph.rootRole,graph.rootPlace];
    for(let i=1;i<=6;i++){
      const a=A.houseNetwork(chart,i).ruler,b=n.ruler;let text;
      if(a.name===b.name)text=`${a.name} rules houses ${i} and 7, connecting ${labels[i-1]} with partnership through ${contexts[a.house-1].area}.`;
      else if(a.sign===b.sign)text=`${a.name} and ${b.name} share ${a.sign}, house ${a.house}. ${labels[i-1]} and mutual participation meet in the same setting.`;
      else if(A.rulers[a.signIndex]===b.name&&A.rulers[b.signIndex]===a.name)text=`${a.name} and ${b.name} exchange signs, linking ${labels[i-1]} and the seventh-house question in both directions.`;
      else if(a.house===7||b.house===i)text=`${a.house===7?`${a.name}, lord of house ${i}, occupies house 7`:`${b.name}, the seventh-house lord, occupies house ${i}`}. This directly links ${labels[i-1]} with the relationship.`;
      else{const x=n.aspects.find(p=>p.name===a.name),y=A.houseNetwork(chart,i).aspects.find(p=>p.name===b.name);text=x||y?`${join([x?`${a.name} aspects ${join(x.targets)}`:'',y?`${b.name} aspects ${join(y.targets)}`:''].filter(Boolean))}, connecting ${labels[i-1]} with this chapter.`:`No direct lord-to-lord link with ${labels[i-1]} is represented here. Different settings do not require a conflict.`;}
      ids.push(graph.fact(`chapter:${i}:placement`,'placement',`${a.name} rules houses ${a.ruledHouses.join(' / ')} and occupies ${a.sign}, house ${a.house}.`,{planet:a.name}));ids.push(graph.fact(`chapter:${i}:connection`,'relationship',text));paragraphs.push(text);
    }
    return {title:'A separate life meeting another person',paragraphs,evidence:graph.evidenceText(ids)};
  }
  function periodReading(period,chart,n,mode,question){
    if(!period)return null;
    const connections=[...new Set([period.major,period.minor])].map(name=>{
      const p=chart.planets.find(p=>p.name===name),aspect=n.aspects.find(p=>p.name===name),relation=name===n.ruler.name?'the seventh-house lord':n.companions.some(p=>p.name===name)?'a same-sign companion of the seventh-house lord':p.house===7?'a seventh-house occupant':aspect?`a planet aspecting ${join(aspect.targets)}`:name===n.dispositor.name?'the sign host of the seventh-house lord':null;
      return {name,connected:!!relation,relation,text:`${name} is in ${p.sign}, house ${p.house}, and ${A.ruledHouses(chart,name).length?`rules houses ${A.ruledHouses(chart,name).join(' / ')}`:'has no assigned house rulership'}. ${relation?`It is ${relation}.`:'It has no direct seventh-house connection here.'}`,theme:voices[name].need};
    });
    const direct=connections.filter(p=>p.connected),unconnected=connections.filter(p=>!p.connected);
    const body=direct.length?`${mode==='past'?'Compare this completed period with your own dated experience.':mode==='present'?'This period offers a symbolic lens on closeness, reciprocity, and agreements.':'The next period can frame possible choices about how you participate in relationships.'} ${direct.map(p=>`${p.text} Its contribution concerns ${p.theme}.`).join(' ')} The question is: ${question}${unconnected.length?` ${join(unconnected.map(p=>p.name))} has no direct seventh-house connection here.`:''} These dates do not establish an event or its outcome.`:`Neither timing planet has a direct seventh-house connection in the relationships represented here. The approximate ${period.major}–${period.minor} dates do not justify a specific claim about partnership, conflict, marriage, or events.`;
    return {label:`${period.major} / ${period.minor}`,range:`${S.day(period.start)} – ${S.day(period.end)}`,body,connections};
  }
  function compose(chart,asOf=new Date()){
    const n=A.houseNetwork(chart,7),lord=n.ruler,c={...contexts[lord.house-1]},v=voices[lord.name],options={house:7,voices,houses:contexts,conditionText:S.conditionText,roleLabel:S.roleLabel};
    const graph=G.collect({chart,network:n,houses:S.houses,voices:S.voices,pairFor:S.pairFor,conditionText:S.conditionText,roleLabel:S.roleLabel});
    const cluster=[lord,...[...n.companions].sort((a,b)=>a.name.localeCompare(b.name))],companions=cluster.slice(1);
    const question=companions.length?`How can ${v.need} work alongside ${join(companions.map(p=>voices[p.name].need))}?`:['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'].includes(lord.name)?v.line.replace(/[“”]/g,''):'How can both people take part in this relationship?';
    const theme=C.group({title:v.title,actors:cluster,signature:cluster.map(p=>p.name).sort().join('|'),question,core:`${lord.name} brings ${v.need}${companions.length?`, alongside ${join(companions.map(p=>`${p.name}’s ${voices[p.name].need}`))}`:''}.`,resource:v.gift,cost:v.costs[0],turn:v.turn,response:v.response,end:v.end},7,cluster);
    const report={houseNumber:7,network:n,groupTheme:theme,relational:{...graph},factors:[]};
    const modifiers=C.build(report,{...options,includeOccupants:true,occupantScene:p=>voices[p.name].turn});report.influenceConditions=modifiers;
    const related=unique([...cluster,...graph.relationships.map(r=>r.planet),n.dispositor]);
    const gentle=!related.some(p=>['mixed','demanding'].includes(C.conditionMeaning(p).status));
    if(gentle){
      c.scene=calmScenes[lord.house-1];
      theme.turn=`One possible expression is that ${join(cluster.map(p=>calmMoves[p.name][0]))}.`;
      theme.response=`You ${join(cluster.map(p=>calmMoves[p.name][1]))}.`;
      theme.end=calmMoves[lord.name][2];
    }
    const roleThreads=cluster.filter(p=>p.ruledHouses.some(h=>h!==7)).map(p=>`${p.name}, ${S.roleLabel(p)}, also connects ${join(p.ruledHouses.filter(h=>h!==7).map(h=>contexts[h-1].area))} with ${c.area}.`);
    report.combinations=graph.pairs.map(pair=>({...pair,involvesLord:[pair.a,pair.b].includes(lord.name),interpretation:`${pair.a} and ${pair.b} share ${lord.sign}, house ${lord.house}. ${pair.pair.story} In a close relationship, ${voices[pair.a].rhythm} meets ${voices[pair.b].rhythm}, through ${c.area}. ${pair.a}: ${S.conditionText(cluster.find(p=>p.name===pair.a))}; ${pair.b}: ${S.conditionText(cluster.find(p=>p.name===pair.b))}.`,resource:`${pair.pair.gift} Here that can help ${c.gift}.`,cost:`${pair.pair.risk} In this setting, watch for ${c.cost}.`,evidence:graph.evidenceText([...pair.evidenceIds,`condition:${pair.a}`,`condition:${pair.b}`])}));
    const priority=e=>e.relations.includes('occupant')?0:e.relations.includes('dispositor')?1:2;
    const selected=[...modifiers.entries].sort((a,b)=>priority(a)-priority(b)||a.planet.name.localeCompare(b.planet.name)).slice(0,2);
    const route=e=>`${e.planet.name} ${e.relations.includes('occupant')?'in the seventh house':e.relations.includes('dispositor')?'as sign host':`through an aspect to ${join(e.targets)}`}`;
    const placement=`The seventh-house lord, ${lord.name}, is in ${lord.sign}, house ${lord.house}${companions.length?`, with ${join(companions.map(p=>p.name))}`:''}.`;
    const links=[n.exchange?'The lord and its sign host exchange signs, linking their settings in both directions.':'',n.rulerAspectsHouse?'The lord also aspects the seventh house, linking its setting back to partnership.':''].filter(Boolean);
    const overlaps=graph.relationships.filter(r=>r.kind!=='aspect'&&r.kinds.includes('aspect'));report.overlappingRoutes=overlaps;
    const evidence=graph.evidenceText([graph.rootRole,graph.rootPlace,graph.rootCondition,graph.hostEdge,graph.hostCondition,...graph.relationships.flatMap(r=>r.evidenceIds),...graph.pairs.flatMap(p=>p.evidenceIds),...modifiers.evidence.map(e=>e.id),...(n.exchange?['exchange']:[]),...(n.rulerAspectsHouse?['return-aspect']:[])]);
    const limits='A symbolic reflection on your participation in relationships. It cannot establish another person’s character, compatibility, infidelity, or marriage or separation events. It does not assume you are married or want marriage. Your experience may contradict it. Full strength calculations, transits, divisional charts, and recursive dispositor chains are not included.';
    report.insights=[
      {id:'meeting-another-person',title:'Meeting another person',paragraphs:[placement,`The route through ${c.area} involves ${c.route}. ${theme.core}`,`${lord.name} is ${S.conditionText(lord)}.${n.dispositor.name!==lord.name?` Its sign host, ${n.dispositor.name}, is in ${n.dispositor.sign}, house ${n.dispositor.house}, and is ${S.conditionText(n.dispositor)}.`:' It is its own sign host.'}`,roleThreads.slice(0,2).join(' '),...selected.map(e=>`${route(e)} connects the relationship with ${contexts[e.planet.house-1].area}, through ${voices[e.planet.name].rhythm}. It can support ${voices[e.planet.name].gift}; a possible overuse is ${voices[e.planet.name].costs[0]}.`),...links],resource:`A constructive meeting involves ${v.rhythm}, through ${c.gift}.`,cost:`The difficulty can begin with ${v.costs[0]}, especially through ${c.cost}.`,example:`Like ${c.image}, a connection gains meaning through the participation of both people.`},
      {id:'giving-and-receiving',title:'Giving, receiving, and expectations',paragraphs:[`For ${lord.name}, reciprocity involves ${v.service}. ${companions.map(p=>`${p.name} adds ${voices[p.name].service}.`).join(' ')}`,`In ${c.area}, the question is what you freely give, what you can receive, and which expectations have actually been shared. A generous gesture does not by itself establish an agreement.`,selected.map(e=>`${route(e)} brings ${contexts[e.planet.house-1].area} into the agreement, through ${voices[e.planet.name].service}.`).join(' '),overlaps.map(r=>`${r.planet.name} also aspects ${join(r.targets)}; both routes belong to the same contribution.`).join(' ')],resource:`A mutual exchange can include ${v.service}, while ${c.gift}.`,cost:`A possible cost is ${v.costs[1]}.${companions.length?` Other needs can add ${join(companions.map(p=>voices[p.name].costs[1]))}.`:''}`,example:'An offer becomes mutual when the other person can accept it, decline it, or ask for something different.'},
      {id:'working-through-differences',title:'Working through differences',paragraphs:[`For ${lord.name}, the useful response is ${v.friction}. ${companions.map(p=>`${p.name} asks for ${voices[p.name].friction}.`).join(' ')}`,`A difference can ask for curiosity, a clearer request, a pause, or a revision both people accept. The chart cannot decide who is right or establish that a disagreement has occurred. In ${c.area}, notice whether both people remain able to influence the conversation.`,selected.map(e=>`${route(e)} connects the difficulty with ${contexts[e.planet.house-1].area}, asking for ${voices[e.planet.name].friction}.`).join(' ')],resource:`There is room for ${v.friction}, while allowing the other person an answer of their own.`,cost:`The same effort can narrow into ${v.costs[2]}.`,example:'In a duet, a pause can make the next phrase possible. Playing louder cannot tell you what the other person was trying to contribute.'}
    ].map(i=>{const paragraphs=i.paragraphs.filter(Boolean);return {...i,paragraphs,interpretation:paragraphs.join(' '),evidence,limits,expanded:{paragraphs:[...roleThreads,...graph.relationships.map(r=>`${r.planet.name}: ${S.roleLabel(r.planet)}; ${S.conditionText(r.planet)}. Its contribution concerns ${voices[r.planet.name].need}.`),...modifiers.entries.map(e=>e.basis)],resource:i.resource,cost:i.cost}};});
    const externalHost=modifiers.entries.find(e=>e.planet.name===n.dispositor.name&&e.relations.includes('dispositor'));
    if(externalHost){
      report.insights[0].resource+=` The sign-host route can draw on ${contexts[externalHost.planet.house-1].gift}.`;
      report.insights[0].cost+=` That dependency can also involve ${contexts[externalHost.planet.house-1].cost}.`;
      report.insights[0].expanded.resource=report.insights[0].resource;report.insights[0].expanded.cost=report.insights[0].cost;
    }
    report.factors=graph.relationships.map(r=>({name:r.planet.name,kind:r.kind,narrative:`${r.planet.name} ${r.kind==='companion'?'shares the lord’s sign':r.kind==='occupant'?'occupies the seventh house':`aspects ${join(r.targets)}`}. Its need for ${voices[r.planet.name].need} meets ${v.need}, through ${c.area}. ${S.roleLabel(r.planet)}; ${S.conditionText(r.planet)}.`,evidence:graph.evidenceText(r.evidenceIds).map(e=>e.text).join(' '),strength:{body:`${voices[r.planet.name].gift.charAt(0).toUpperCase()+voices[r.planet.name].gift.slice(1)}. ${C.pairCondition(r.planet,options).resource}`},challenge:{body:`A possible cost is ${voices[r.planet.name].costs[0]}. ${C.pairCondition(r.planet,options).cost}`}}));
    report.centralTension={title:theme.title,body:`${theme.core} In ${c.area}, the constructive possibility is ${v.gift}; a difficult turn is ${v.costs[0]}. ${question}`,evidence};
    report.title=`${theme.title}: ${c.area}`;report.quote=question;report.prompt=question;report.story=[placement,...roleThreads,...modifiers.entries.map(e=>e.basis),...links];
    report.strengths=report.insights.map(i=>({title:i.title,body:i.resource,basis:evidence.map(e=>e.text).join(' ')}));report.challenges=report.insights.map(i=>({title:i.title,body:i.cost,basis:evidence.map(e=>e.text).join(' ')}));
    report.relational={...report.relational,insights:report.insights,tension:report.centralTension,summary:`${placement} ${theme.core} This reading follows meeting, mutual exchange, and differences. A meaningful relationship can include ease, enjoyment, and ordinary cooperation.`,uncertainty:limits};
    report.selectionNote='The lord and whole same-sign group anchor the reading. Direct occupants, the immediate sign host, and actual aspects modify it. Two secondary routes lead the opening prose; all named routes, pairings, and conditions remain in the expanded detail and illustration. This is a reading order, not a measured strength ranking.';
    report.bridge=bridge(chart,n,graph);report.timing=A.vimshottari(chart,asOf);
    report.panels={
      past:{title:'What you learned to expect from closeness',paragraphs:[`A question to compare with actual memory is ${v.past}. Through ${c.area}, affection, friendship, family examples, and freely chosen connections could each give this theme a different history.`,companions.length?companions.map(p=>`${p.name} adds a question about ${voices[p.name].past}.`).join(' '):'Closeness may have included ordinary warmth and room for a separate self; difficulty is not required.',`Your memories can distinguish the connections you chose, the care available, and the expectations you did not choose. The chart cannot recover those events.`],prompt:'A remembered experience can confirm, qualify, or contradict this reading.'},
      present:{title:'An exchange that includes two people',paragraphs:[`Consider a moment when ${c.scene}. ${theme.turn}`,`${question} ${v.response}`,selected.map(e=>`${e.planet.name} adds a question about ${voices[e.planet.name].service}.`).join(' ')],prompt:'What has actually been offered, asked, heard, and agreed?'},
      future:{title:'A connection both people can keep shaping',paragraphs:[`One constructive direction would be ${v.gift}, through ${c.gift}. ${theme.response}`,`The contrasting possibility is ${v.costs[0]}, particularly if ${c.cost} becomes habitual. ${theme.end}`,'These are possible expressions and choices over time, not predictions of a partner’s actions, marriage, separation, or other events.'],prompt:'A relationship can remain meaningful while the way you participate in it changes.'}
    };
    for(const mode of ['past','present','future']){const p=report.panels[mode];p.paragraphs=p.paragraphs.filter(Boolean);p.intro=p.paragraphs.join(' ');p.threads=related.filter(p=>p.name!==lord.name).map(q=>({name:q.name,text:`${q.name}: ${voices[q.name][mode==='past'?'past':mode==='present'?'service':'friction']}. ${C.conditionMeaning(q).brief[mode==='past'?0:mode==='present'?1:2]}.`}));p.period=report.timing?periodReading(report.timing[mode],chart,n,mode,question):null;}
    C.refine(report,options);
    // Keep the full reasoning accessible; let the main opening lead with the actual pattern.
    const first=report.insights[0];
    first.expanded.paragraphs=[...new Set([...first.paragraphs,...first.expanded.paragraphs])];
    const hostLine=n.dispositor.name===lord.name?'The lord is its own sign host.':`The sign host is ${n.dispositor.name} in ${n.dispositor.sign}, house ${n.dispositor.house}.`;
    first.paragraphs=[`${placement} The route involves ${c.route}. ${theme.core}`,roleThreads[0]||'',`${hostLine} ${selected.map(e=>`${route(e)} connects this with ${contexts[e.planet.house-1].area}, through ${voices[e.planet.name].rhythm}.`).join(' ')} ${links.join(' ')}`,C.binding(related,options,0).meaning].filter(Boolean);
    first.interpretation=first.paragraphs.join(' ');
    report.editorial={tone:gentle?'gentle':'reflective',basis:'The calm possibility is available when represented conditions have no demanding or mixed flags; it does not establish an easy relationship.',focus:selected.map(e=>e.planet.name)};
    // One concrete arrival per secondary planet, plus its individual condition flags.
    for(const e of modifiers.entries){const p=e.planet;e.scene=gentle?`The exchange also concerns ${contexts[p.house-1].area}. Here, ${calmMoves[p.name][0]}. ${C.coreScene([p],options)||'The actual agreement can show what kind of support is useful.'}`:`${sourceBeats[p.house-1]} ${voices[p.name].turn} ${C.coreScene([p],options)||'You ask what this need would require in the actual agreement.'}`;}
    const roleHouses=[...new Set(cluster.flatMap(p=>p.ruledHouses))].filter(h=>h!==7&&h!==lord.house);
    const roleScene=roleHouses.length?`This same choice also concerns ${join(roleHouses.map(h=>roleMotives[h-1]))}.`:'';
    const paragraphs=[`The situation is ordinary: ${c.scene}. ${gentle?'There is room to enjoy the exchange and remain interested in the person beside you.':'You care about what happens next, though caring does not supply the other person’s answer.'}`,v.line,gentle?`There is room for ${v.rhythm} without needing a hidden conflict to make the moment meaningful.`:theme.turn,roleScene,`Think of ${c.image}.`,gentle&&!companions.length?`You share a preference, hear the answer, and let the ordinary pleasure of being together continue.`:theme.response,gentle?'Closeness can be calm and still have room for two people.':theme.end].filter(Boolean);
    report.portrait=C.decoratePortrait({title:theme.title,role:'A possible moment between two people',label:'An imagined illustration of represented chart themes, not a remembered event or a prediction.',groupSignature:theme.signature,tone:gentle?'gentle':'reflective',paragraphs,mirror:{gift:`${v.gift.charAt(0).toUpperCase()+v.gift.slice(1)} can support ${c.gift}.`,flaw:`The same capacity can become ${v.costs[0]}, particularly through ${c.cost}.`,shift:theme.end},question,connections:graph.facts.map(f=>({name:f.planet||'relationship',meaning:f.text}))},report,{separateInfluences:true});
    report.relationshipDepth=D.compose(chart,report);
    report.reader=report.relationshipDepth.reader;
    return report;
  }
  root.AntaraSeventhHouse={compose,contexts,voices};
  if(typeof module!=='undefined')module.exports=root.AntaraSeventhHouse;
})(typeof window!=='undefined'?window:globalThis);
