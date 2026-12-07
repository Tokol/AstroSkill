/* Change and Vulnerability: authored wellbeing reflections on the calculated eighth-house network. */
(function(root){
  'use strict';
  const A=root.AntaraAstro||(typeof module!=='undefined'?require('./astro'):null);
  const S=root.AntaraSynthesis||(typeof module!=='undefined'?require('./synthesis'):null);
  const G=root.AntaraInsights||(typeof module!=='undefined'?require('./insights'):null);
  const C=root.AntaraInfluenceConditions||(typeof module!=='undefined'?require('./influence-conditions'):null);
  const join=a=>a.length<2?(a[0]||''):a.length===2?`${a[0]} and ${a[1]}`:a.slice(0,-1).join('; ')+`; and ${a.at(-1)}`;
  const unique=a=>[...new Map(a.map(p=>[p.name,p])).values()];
  const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
  const contexts=[
  {
    "area": "your own direction and sense of self",
    "scene": "an unexpected detail changes a choice you thought was settled",
    "calm": "a useful new detail helps you refine a personal decision",
    "image": "a traveller adjusting the route without needing to become a different person",
    "gift": "keeping a voice in a changing situation",
    "cost": "taking a changed plan as a verdict on who you are",
    "past": "whether changing your mind left room for your own judgment"
  },
  {
    "area": "resources, values, and what you rely on",
    "scene": "an old record changes your understanding of what is available",
    "calm": "checking a record clarifies what you can actually rely on",
    "image": "a cupboard whose contents can be checked before deciding what the meal requires",
    "gift": "distinguishing what is available from what was assumed",
    "cost": "making complete certainty the condition for feeling secure",
    "past": "whether an uncertain resource made your priorities clearer or harder to express"
  },
  {
    "area": "messages, questions, and everyday initiative",
    "scene": "a short message contains a detail that does not fit the explanation you had",
    "calm": "one precise question clears up a small inconsistency",
    "image": "a reader finding the missing sentence before rewriting the whole account",
    "gift": "asking a question that can receive an answer",
    "cost": "treating every incomplete message as a concealed meaning",
    "past": "whether you could ask about something unclear without already having an explanation"
  },
  {
    "area": "private life, familiar foundations, and belonging",
    "scene": "something discovered while sorting familiar belongings changes an old understanding",
    "calm": "sorting familiar belongings helps you understand an ordinary part of your history",
    "image": "a room made usable by moving what no longer belongs in the doorway",
    "gift": "letting private life adapt while keeping what offers comfort",
    "cost": "requiring the familiar story to remain unchanged before you can settle",
    "past": "whether a changed understanding of home left room for comfort and revision"
  },
  {
    "area": "creative interests, learning, and personal meaning",
    "scene": "a discovery changes the direction of an idea you wanted to develop",
    "calm": "an interesting discovery gives a personal project a useful new direction",
    "image": "a draft whose unexpected turn gives the next page somewhere to go",
    "gift": "allowing discovery to deepen an interest",
    "cost": "treating an unfinished idea as proof that you have lost your ability",
    "past": "whether curiosity could change the work without becoming a test of your talent"
  },
  {
    "area": "daily methods and practical adjustments",
    "scene": "a method you usually rely on no longer fits the information in front of you",
    "calm": "one ordinary adjustment makes a familiar method more useful",
    "image": "a well-used tool whose setting can change without discarding the tool",
    "gift": "making a workable adjustment instead of demanding greater endurance",
    "cost": "repeating a method more forcefully after its limits have become clear",
    "past": "whether an ordinary change of method was allowed to count as learning"
  },
  {
    "area": "agreements and decisions that affect another person",
    "scene": "new information changes a term you thought both people understood",
    "calm": "clarifying a term helps everyone understand what has actually been agreed",
    "image": "a shared map that can be corrected while each traveller keeps a say in the destination",
    "gift": "making a revised term understandable to the people it affects",
    "cost": "assuming an unanswered question proves someone has concealed their intentions",
    "past": "whether changed terms could be discussed without deciding another person’s motives"
  },
  {
    "area": "uncertainty, hidden information, and what cannot be fully controlled",
    "scene": "an incomplete account leaves one important question unanswered",
    "calm": "patient inquiry brings a useful detail into view without requiring an alarming explanation",
    "image": "a lantern that illuminates the next stretch without claiming to reveal the whole landscape",
    "gift": "separating an open question from a threatening conclusion",
    "cost": "treating the unknown itself as evidence that something is wrong",
    "past": "whether you could leave a question open while continuing with what was known"
  },
  {
    "area": "beliefs, study, and explanations you find meaningful",
    "scene": "a source you respect offers an explanation that new evidence complicates",
    "calm": "a careful comparison of sources makes an interesting explanation more useful",
    "image": "a scholar keeping the question alive while revising the conclusion",
    "gift": "letting an explanation become more careful as you learn",
    "cost": "defending a meaningful explanation after the evidence calls for revision",
    "past": "whether a changed belief could be understood as learning rather than disloyalty"
  },
  {
    "area": "public responsibilities and the direction of your work",
    "scene": "an unexpected detail changes what a responsibility will actually require",
    "calm": "a clearer account of a responsibility makes its next step easier to choose",
    "image": "a bridge inspected where the new load will actually fall",
    "gift": "revising a visible responsibility before proving you can carry more",
    "cost": "hiding uncertainty because being seen to know feels necessary",
    "past": "whether you were allowed to revise an answer while remaining credible"
  },
  {
    "area": "shared hopes, communities, and future possibilities",
    "scene": "a fact changes the version of the future a group had pictured",
    "calm": "sharing one useful discovery helps a group refine its next step",
    "image": "a group redrawing a route while keeping the purpose of the journey",
    "gift": "allowing a shared possibility to change through what is learned",
    "cost": "holding on to an imagined future after its assumptions have changed",
    "past": "whether a group made room for an inconvenient question without making belonging depend on agreement"
  },
  {
    "area": "privacy, quiet inquiry, and letting something end",
    "scene": "in quiet time you notice that a familiar explanation no longer needs to be maintained",
    "calm": "a quiet pause helps you recognise what is still useful and what can be left behind",
    "image": "a page left clear enough for the next thought to arrive",
    "gift": "giving a pause a purpose without forcing an immediate conclusion",
    "cost": "withdrawing into unanswered questions after a useful next step is already available",
    "past": "whether stepping back clarified a question or left it circulating without a way forward"
  }
];
  const profiles={
  "Sun": {
    "tag": "agency",
    "need": "a clear place for your own judgment",
    "gifts": [
      "choosing a direction while remaining open to new information",
      "asking what an explanation actually establishes",
      "recovering a voice after a familiar role changes"
    ],
    "costs": [
      "defending the old answer because changing it feels exposing",
      "treating an unanswered question as a challenge to your authority",
      "rebuilding mainly to demonstrate that you were never affected"
    ],
    "choices": [
      "say which decision is yours and what new information could change it",
      "separate the evidence from the need to appear certain",
      "keep one choice that still feels yours while allowing the role around it to change"
    ],
    "turn": "A changed answer briefly feels like a changed account of who you are.",
    "response": "You make one decision in your own words and leave the unanswered part open to revision.",
    "calm": "A clear preference can remain available while the explanation develops."
  },
  "Moon": {
    "tag": "continuity",
    "need": "emotional room and a sense of continuity",
    "gifts": [
      "giving a changing feeling time without asking it to decide the facts",
      "noticing an emotional response without treating it as proof",
      "restoring a small familiar rhythm while a larger question remains open"
    ],
    "costs": [
      "letting every change of feeling overturn what you already know",
      "taking a feeling of unease as evidence of a concealed threat",
      "waiting to feel completely settled before returning to ordinary life"
    ],
    "choices": [
      "name the feeling and the practical question separately",
      "ask what can be checked before deciding what the feeling means",
      "keep one ordinary source of comfort while allowing the larger change time"
    ],
    "turn": "The new detail changes the atmosphere before it has changed the facts.",
    "response": "You acknowledge the feeling, check one fact, and keep a familiar part of the day intact.",
    "calm": "A familiar rhythm can support inquiry without supplying its answer."
  },
  "Mars": {
    "tag": "action",
    "need": "a useful action and room to respond",
    "gifts": [
      "acting where an intervention can make a real difference",
      "testing a concrete possibility instead of pursuing every suspicion",
      "rebuilding one manageable part before taking on the whole change"
    ],
    "costs": [
      "trying to force an outcome that needs time or information",
      "turning investigation into a contest to expose an answer",
      "asking speed to prove you have recovered control"
    ],
    "choices": [
      "choose one action whose result you can observe",
      "test the specific question and let the result change your next step",
      "begin with a repair that is small enough to complete"
    ],
    "turn": "A possible fix appears before you know which part of the problem it addresses.",
    "response": "You try one bounded step and let what happens next guide the next decision.",
    "calm": "A practical test can make an uncertain question easier to approach."
  },
  "Mercury": {
    "tag": "inquiry",
    "need": "an understandable account and room to question",
    "gifts": [
      "revising an explanation when the information changes",
      "distinguishing a fact, an interpretation, and a remaining question",
      "developing a more useful account without rewriting every part of your history"
    ],
    "costs": [
      "rechecking details after enough is known to choose a next step",
      "producing another explanation instead of examining the first assumption",
      "requiring a complete account before allowing yourself to continue"
    ],
    "choices": [
      "identify the assumption that the new information actually changes",
      "ask which source or observation could distinguish the possible explanations",
      "revise the sentence that no longer fits and keep the parts that still do"
    ],
    "turn": "A second explanation appears, followed by a third that does not yet add evidence.",
    "response": "You put one uncertainty into a precise question and change the account only where the answer supports it.",
    "calm": "A precise question can make discovery patient and useful."
  },
  "Jupiter": {
    "tag": "meaning",
    "need": "a wider perspective and meaning that can evolve",
    "gifts": [
      "keeping a sense of direction while allowing a belief to develop",
      "looking for a pattern while remaining willing to find an exception",
      "finding a worthwhile purpose without requiring a lesson from every change"
    ],
    "costs": [
      "turning an uncertain development into a sweeping account of your future",
      "accepting a meaningful explanation before examining its support",
      "requiring a difficult change to justify itself through a grand purpose"
    ],
    "choices": [
      "keep the useful principle and reconsider the conclusion drawn from it",
      "compare the attractive explanation with a source that might challenge it",
      "let meaning develop through what becomes possible next"
    ],
    "turn": "An explanation feels reassuring partly because it makes the whole situation seem meaningful.",
    "response": "You retain the question that matters and let the appealing explanation meet a careful comparison.",
    "calm": "A wider perspective can remain useful while its conclusions are refined."
  },
  "Venus": {
    "tag": "values",
    "need": "a sense of value that can survive a change of form",
    "gifts": [
      "recognising what still matters when a familiar arrangement changes",
      "distinguishing an appealing interpretation from a well-supported one",
      "allowing enjoyment and appreciation to return without requiring the old form"
    ],
    "costs": [
      "keeping an arrangement attractive after it no longer fits what matters",
      "preferring the reassuring explanation because it is easier to live with",
      "waiting for everything to feel harmonious before allowing a small pleasure"
    ],
    "choices": [
      "name the value you want to preserve and the form that can change",
      "ask what supports the explanation beyond how welcome it feels",
      "make room for one ordinary pleasure without asking it to settle the whole question"
    ],
    "turn": "The familiar version still feels appealing even as a detail calls for it to change.",
    "response": "You keep what remains valuable and let one preferred form become open to revision.",
    "calm": "Appreciation can help distinguish a lasting value from a familiar form."
  },
  "Saturn": {
    "tag": "steadiness",
    "need": "a dependable method and limits you can understand",
    "gifts": [
      "maintaining one useful structure while revising what no longer fits",
      "investigating patiently with a clear stopping point",
      "making a gradual return possible without turning endurance into a test"
    ],
    "costs": [
      "holding a structure unchanged because uncertainty feels harder than effort",
      "continuing to check because no answer feels sufficiently final",
      "treating a slower rebuilding process as proof that you are failing"
    ],
    "choices": [
      "keep the part that provides support and identify the term that needs review",
      "decide what would count as enough evidence for the next decision",
      "give a useful commitment a manageable scope and a realistic pace"
    ],
    "turn": "A familiar structure offers reassurance, though one part no longer matches the situation.",
    "response": "You preserve the support it gives and revise the part the new information has outgrown.",
    "calm": "A dependable method can make room for a measured revision."
  },
  "Rahu": {
    "tag": "discovery",
    "need": "freedom to explore beyond a familiar explanation",
    "gifts": [
      "seeing possibilities that an established account has overlooked",
      "examining an unfamiliar idea without requiring it to explain everything",
      "trying a different approach without demanding a complete reinvention"
    ],
    "costs": [
      "making a change larger because an ordinary adjustment feels insufficient",
      "mistaking an unusual explanation for a better-supported one",
      "pursuing a new beginning before understanding what remains useful"
    ],
    "choices": [
      "test what the different approach actually changes",
      "ask what would support or weaken the unfamiliar explanation",
      "try one new form while keeping the useful support already available"
    ],
    "turn": "An unusual explanation attracts attention before you have checked what it explains.",
    "response": "You examine one unfamiliar possibility and keep the part that survives an ordinary test.",
    "calm": "Discovery can widen the inquiry while remaining answerable to what is observed."
  },
  "Ketu": {
    "tag": "perspective",
    "need": "space from an explanation or role that has become empty",
    "gifts": [
      "recognising what can change without taking the whole self with it",
      "allowing an unanswered question without filling it with a dramatic conclusion",
      "releasing an unnecessary form while retaining what remains meaningful"
    ],
    "costs": [
      "stepping away before distinguishing what is empty from what still matters",
      "treating a lack of certainty as a reason to stop examining the evidence",
      "letting detachment become an absence of ordinary participation"
    ],
    "choices": [
      "name what no longer fits and what you still want to preserve",
      "leave the unanswerable part open while checking what can be known",
      "release one empty demand and keep a small meaningful form of participation"
    ],
    "turn": "Letting the question go seems simpler than distinguishing what can and cannot be answered.",
    "response": "You leave one part open and make the useful next step understandable to yourself.",
    "calm": "A pause can clarify which question is still worth pursuing."
  }
};
  const pairs=Object.fromEntries([
    ['Sun|Moon','A clear personal choice can give a changing feeling a place without asking the feeling to establish the facts.','A need to appear unaffected could leave the emotional cost unacknowledged.'],
    ['Sun|Mars','A personal direction can become one useful action while the larger outcome remains open.','Proving control could become more important than testing whether the action helps.'],
    ['Sun|Mercury','A clear point of view can remain credible while a better question changes the explanation.','A question could be treated as a challenge to your standing instead of an opportunity to learn.'],
    ['Sun|Jupiter','A sense of direction can survive the revision of a belief that once supported it.','Being right could become tied to preserving an explanation that needs to develop.'],
    ['Sun|Venus','A changing role can retain personal meaning when you distinguish what matters from how it used to look.','Keeping the old appearance could crowd out an honest change of preference.'],
    ['Sun|Saturn','A clear decision can give patient rebuilding direction without requiring an immediate result.','Endurance could become a way to defend the old account of your capability.'],
    ['Sun|Rahu','A confident personal choice can make an unfamiliar explanation easier to examine.','An ordinary revision could become a demand to reinvent yourself.'],
    ['Sun|Ketu','A sense of self can remain available while an empty role is released.','Stepping away could leave your own preference unexpressed.'],
    ['Moon|Mars','A feeling can receive attention before action tests what the situation actually needs.','Discomfort could trigger an intervention before the practical question is clear.'],
    ['Moon|Mercury','An uneasy feeling can become a precise question rather than an assumed explanation.','Describing the feeling could be mistaken for proving what caused it.'],
    ['Moon|Jupiter','A wider perspective can support a feeling without requiring it to become a lesson.','A reassuring explanation could arrive before the feeling has been heard.'],
    ['Moon|Venus','A small pleasure can preserve continuity while a familiar arrangement changes.','Making the atmosphere pleasant could leave the actual change difficult to acknowledge.'],
    ['Moon|Saturn','One dependable rhythm can provide comfort while a larger understanding develops.','A familiar routine could become a requirement to stop feeling unsettled.'],
    ['Moon|Rahu','Curiosity about an unfamiliar possibility can coexist with a need for emotional continuity.','A changing feeling could be taken as evidence that the whole explanation must be replaced.'],
    ['Moon|Ketu','Quiet can give a changing feeling time without requiring an immediate explanation.','Withdrawing could make an ordinary need for comfort harder to recognise.'],
    ['Mars|Mercury','A precise question can guide a practical test, and the result can change the next action.','Investigation could become an argument conducted faster than the evidence can develop.'],
    ['Mars|Jupiter','A useful principle can guide one concrete action while remaining open to what the result teaches.','An attractive purpose could justify action before the assumptions have been examined.'],
    ['Mars|Venus','A practical adjustment can preserve what matters while allowing its form to change.','A quick fix could restore the appearance while leaving the underlying value unanswered.'],
    ['Mars|Saturn','One manageable action can begin a rebuilding process that benefits from patience.','Speed and caution could become competing tests of whether you are coping correctly.'],
    ['Mars|Rahu','An unfamiliar approach can be tested through one observable result.','Pursuing a breakthrough could replace the smaller action that would actually clarify the question.'],
    ['Mars|Ketu','A clear action can help distinguish what can be changed from what can be left open.','Acting quickly and stepping away quickly could leave the useful part unfinished.'],
    ['Mercury|Jupiter','A meaningful explanation can become more useful when a careful question is allowed to revise it.','The wish for an overall meaning could outrun the evidence that supports it.'],
    ['Mercury|Venus','An appealing explanation can remain interesting while its support is examined.','The more reassuring account could be preferred before its assumptions are checked.'],
    ['Mercury|Saturn','A dependable method can give inquiry patience and a clear stopping point.','Checking could continue after enough is known to make the next decision.'],
    ['Mercury|Rahu','A precise question can make an unfamiliar idea possible to explore without accepting it whole.','The number of possible explanations could grow faster than the evidence.'],
    ['Mercury|Ketu','A careful distinction can leave an unanswerable question open while clarifying what can be known.','Uncertainty could become a reason to abandon an inquiry that still has a useful next step.'],
    ['Jupiter|Venus','A lasting value can help a larger explanation remain connected to ordinary life.','An attractive meaning could become difficult to question because it feels good to believe it.'],
    ['Jupiter|Saturn','A guiding principle can acquire a realistic form through patient revision.','Protecting a familiar structure could prevent a worthwhile belief from developing.'],
    ['Jupiter|Rahu','A different experience can widen the range of explanations worth examining.','An unusual explanation could be accepted because it promises a larger meaning.'],
    ['Jupiter|Ketu','An explanation can release an empty certainty while retaining the question that still matters.','Letting go of an answer could be mistaken for losing every meaningful direction.'],
    ['Venus|Saturn','A small dependable form of enjoyment can support gradual renewal.','Preserving the familiar form could make it difficult to recognise that the value is still available elsewhere.'],
    ['Venus|Rahu','An unfamiliar possibility can reveal a different way to preserve something you value.','Novelty could become the measure of whether a change is worthwhile.'],
    ['Venus|Ketu','Appreciation can help identify what remains meaningful after an unnecessary form is released.','A quieter response could be mistaken for evidence that nothing matters anymore.'],
    ['Saturn|Rahu','A dependable method can make room for an unfamiliar idea to be tested carefully.','Every new possibility could demand either complete acceptance or complete rejection.'],
    ['Saturn|Ketu','A useful structure can remain while an empty obligation is put down.','Releasing one demand could feel like abandoning the whole foundation.'],
    ['Rahu|Ketu','Exploration and perspective can separate an interesting question from an unnecessary performance of certainty.','Moving toward novelty and away from familiar explanations could leave little time to examine either.']
  ].map(([key,meaning,risk])=>[key.split('|').sort().join('|'),{meaning,risk}]));
  const titles=['Facing change and uncertainty','Looking beneath the surface','Vulnerability and rebuilding'];
  const ids=['facing-change','beneath-the-surface','vulnerability-and-rebuilding'];
  const voices=Object.fromEntries(Object.entries(profiles).map(([name,p])=>[name,{...p,gift:p.gifts[0],risk:p.costs[0]}]));
  const flags=p=>{const c=p.condition;return [...(c.ownSign?['own']:[]),...(c.dignity==='exalted'?['exalted']:[]),...(c.relationship==='friendly'?['friendly']:[]),...(c.dignity==='debilitated'?['debilitated']:[]),...(c.relationship==='enemy'?['enemy']:[]),...(c.combustion?['combust']:[]),...(c.retrograde?['retrograde']:[])];};
  const pressure=p=>flags(p).some(f=>['debilitated','enemy','combust'].includes(f));
  const conditionWords={
    own:[['refine a familiar response','respond on habit alone'],['use a familiar method carefully','assume familiarity proves an explanation'],['draw on an available capacity','require the old form to remain unchanged']],
    exalted:[['use capability with judgment','expect a flawless adjustment'],['keep a capable inquiry open to correction','assume ability removes the need to check'],['refine a useful strength','ask a strength to settle every part of the change']],
    friendly:[['accept support for a measured change','assume an easy beginning settles the outcome'],['let support make questioning easier','prefer the explanation others readily welcome'],['use a supportive setting to return gradually','mistake support for an obligation to recover quickly']],
    debilitated:[['find a more workable form of response','judge yourself instead of changing the support'],['give a difficult question a useful method','treat difficulty finding an answer as a personal failure'],['rebuild with appropriate support','ask endurance to replace the help that is needed']],
    enemy:[['adapt while preserving the original need','adjust until the need becomes hard to hear'],['translate the question without losing its purpose','accept a form of inquiry that silences the question'],['change the form while retaining what matters','adapt until your own preference disappears']],
    combust:[['let a quieter uncertainty be acknowledged','sound certain while a useful concern goes unheard'],['separate the evidence from the wish to appear certain','defend an impressive explanation before examining it'],['allow a less polished return','require rebuilding to look convincing before it can begin']],
    retrograde:[['revisit a response with an actual revision','reopen the same question with the same approach'],['return to an assumption and examine what changed','repeat a check without learning from it'],['make a return meaningfully different','measure progress by how often you reconsider it']],
    neutral:[['learn from what the change actually requires','decide the outcome before enough is known'],['check the actual source or observation','supply an answer before examining the information'],['judge the next step through experience','look for a fixed verdict before participating']]
  };
  function condition(p,i){const fs=flags(p);return {support:join((fs.length?fs:['neutral']).map(f=>conditionWords[f][i][0])),cost:join((fs.length?fs:['neutral']).map(f=>conditionWords[f][i][1]))};}
  function summarize(ps,i){
    const groups=new Map(),natural=a=>a.length<2?(a[0]||''):a.length===2?`${a[0]} and ${a[1]}`:a.slice(0,-1).join(', ')+`, and ${a.at(-1)}`;
    for(const p of unique(ps)){
      const fs=flags(p),key=(fs.length?fs:['neutral']).join('|');
      if(!groups.has(key))groups.set(key,{flags:fs.length?fs:['neutral'],owners:[]});
      groups.get(key).owners.push(profiles[p.name].tag);
    }
    const entries=[...groups.values()];
    return {support:entries.map(g=>`For ${natural(g.owners)}, a useful response is to ${natural(g.flags.map(f=>conditionWords[f][i][0]))}`).join('. '),cost:entries.map(g=>`With ${natural(g.owners)}, you may ${natural(g.flags.map(f=>conditionWords[f][i][1]))}`).join('. ')};
  }
  // The same pair has different work to do in inquiry and in rebuilding.
  const pairLenses=Object.fromEntries([
    ['Sun|Moon','Naming an emotional stake can help a personal opinion remain open to evidence.','One self-directed choice and one familiar comfort can make a changed role easier to inhabit.'],
    ['Sun|Mars','A clear decision about what to test can turn conviction into an observable question.','A small completed action can restore agency without requiring immediate control of the whole situation.'],
    ['Sun|Mercury','A credible answer can include the question that would make you revise it.','Revising an outdated explanation can give your own voice a useful place in what comes next.'],
    ['Sun|Jupiter','A meaningful belief can be examined without making its revision a verdict on your judgment.','A guiding purpose can give a changed role direction while leaving its final form open.'],
    ['Sun|Venus','Separating what you hope is true from what is supported can preserve both honesty and a personal preference.','A value you still choose can give a new role continuity without preserving its old appearance.'],
    ['Sun|Saturn','A clear standard for evidence can support a careful answer without requiring certainty about everything.','A modest commitment you can keep can give a changing sense of direction practical form.'],
    ['Sun|Rahu','An unfamiliar explanation can be explored without making its acceptance a demonstration of independence.','Trying one different role can reveal possibilities without asking you to become an entirely different person.'],
    ['Sun|Ketu','A question can remain open without taking away your right to form a provisional judgment.','Putting down an empty role can leave a clearer choice about the part you still want to play.'],
    ['Moon|Mars','Separating discomfort from an observable question can give an investigation a useful first test.','A manageable practical step can coexist with feelings that still need time to settle.'],
    ['Moon|Mercury','Giving an uneasy feeling a precise question can help distinguish an impression from an explanation.','A revised account can make room for a feeling without requiring you to rewrite the whole past.'],
    ['Moon|Jupiter','A wider explanation becomes more useful when you can identify the feeling that makes it reassuring.','A familiar source of comfort can support a new sense of purpose as it develops.'],
    ['Moon|Venus','An explanation can be emotionally welcome and still need careful examination.','A small pleasure can help ordinary life resume while a larger feeling remains unsettled.'],
    ['Moon|Saturn','A patient method can let a changing feeling be acknowledged without becoming the evidence.','One dependable rhythm can make a gradual return possible without imposing a deadline on feelings.'],
    ['Moon|Rahu','Curiosity about an unusual explanation can remain separate from the emotional relief it promises.','One unfamiliar experience can widen the future while a familiar comfort preserves continuity.'],
    ['Moon|Ketu','Quiet can make it easier to notice a feeling without filling the unanswered question around it.','A pause can preserve emotional room while you choose one ordinary form of participation.'],
    ['Mars|Mercury','A precise question can define what a practical test would establish and what it would leave open.','One workable repair and an updated explanation can help you continue without having every answer.'],
    ['Mars|Jupiter','An observation can test a guiding principle without requiring you to abandon its useful purpose.','A worthwhile aim becomes more inhabitable when the next action is small enough to complete.'],
    ['Mars|Venus','Testing the part that matters can distinguish a useful adjustment from a merely reassuring fix.','One practical change can preserve a chosen value while allowing a familiar form to end.'],
    ['Mars|Saturn','A bounded test and a stopping point can keep investigation both active and patient.','Steady repetition can give one small repair time to become dependable.'],
    ['Mars|Rahu','Trying one unfamiliar approach can show what it actually changes before the explanation grows larger.','A different method can earn a place through one useful result instead of a promise of reinvention.'],
    ['Mars|Ketu','A practical test can clarify which part can be answered and which part can be left open.','A completed small step can preserve participation while an unnecessary demand is released.'],
    ['Mercury|Jupiter','A careful comparison can let a larger explanation develop through evidence instead of persuasion.','A revised understanding can retain a meaningful direction without requiring the old conclusion.'],
    ['Mercury|Venus','An attractive account can be examined without making its reassurance the reason to accept it.','Putting a lasting value into a clearer account can give the next chapter an ordinary starting point.'],
    ['Mercury|Saturn','A clear question and an agreed stopping point can prevent checking from becoming an endless task.','A useful account can be revised gradually, with enough structure to put the new understanding into practice.'],
    ['Mercury|Rahu','A different explanation becomes examinable when you say what observation would support or weaken it.','Trying a new account provisionally can let experience refine it before you organise everything around it.'],
    ['Mercury|Ketu','A precise distinction can preserve an answerable question while releasing the demand for a complete explanation.','One sentence that still holds can support a return without forcing the unanswered part into a conclusion.'],
    ['Jupiter|Venus','Distinguishing a meaningful explanation from a comforting one can keep appreciation open to correction.','A small expression of what matters can give a developing purpose an enjoyable everyday form.'],
    ['Jupiter|Saturn','A respected principle can guide a careful method while an exception remains welcome.','A realistic commitment can carry a useful purpose through a change in its original form.'],
    ['Jupiter|Rahu','An unfamiliar idea can widen the inquiry while a demanding comparison keeps its promise in proportion.','A different possibility can become meaningful through what it actually makes possible next.'],
    ['Jupiter|Ketu','Letting go of an unsupported conclusion can preserve the question that made the inquiry worthwhile.','A purpose can develop after an empty certainty is released, without requiring an immediate replacement.'],
    ['Venus|Saturn','Patience can make room to examine an appealing account before relying on it.','A dependable small pleasure can give renewal a form that does not depend on complete harmony.'],
    ['Venus|Rahu','An unfamiliar account can remain interesting while you check whether its appeal has outrun its support.','A different form of enjoyment can reveal what remains valuable after a familiar arrangement changes.'],
    ['Venus|Ketu','Quiet appreciation can help separate what feels meaningful from what an explanation actually establishes.','Releasing an empty form can make a small, freely chosen pleasure easier to recognise.'],
    ['Saturn|Rahu','A dependable test can give an unfamiliar explanation a fair hearing without accepting it whole.','One different approach can be tried within a useful structure before the structure itself is replaced.'],
    ['Saturn|Ketu','A stopping point can preserve patient inquiry while releasing the demand to check forever.','A useful foundation can remain after an obligation that no longer serves it is put down.'],
    ['Rahu|Ketu','Exploring an unfamiliar possibility can coexist with leaving its unanswerable claims open.','One interesting experiment can remain worth trying without becoming a new performance of certainty.']
  ].map(([key,inquiry,renewal])=>[key.split('|').sort().join('|'),[inquiry,renewal]]));
  const roleLessons=[
    ['keeping a personal choice open to revision','separating a question about facts from a judgment about yourself','recovering a say in one ordinary decision'],
    ['reconsidering what is enough to rely on','checking which resource or value an explanation assumes','preserving what matters in a more workable form'],
    ['giving a first attempt room to teach you something','asking what the message actually says before supplying its meaning','finding a voice through a small repeatable attempt'],
    ['allowing familiar comfort to coexist with a changed understanding','examining an old account without requiring it to settle belonging','restoring an ordinary place to settle'],
    ['letting a discovery change an idea without judging your ability','following an interest without making its answer a test of talent','allowing enjoyment and learning to return in a different form'],
    ['adjusting a method before demanding greater effort','checking whether the method can answer the actual question','building a rhythm that supports a realistic next step'],
    ['making a changed term understandable to the people it affects','asking what was agreed before deciding what somebody intended','giving a continuing agreement room for a revised choice'],
    ['leaving an outcome open while choosing a useful response','distinguishing a missing answer from a threatening conclusion','returning to participation without needing the whole picture'],
    ['retaining a useful principle while revising a conclusion','comparing an explanation with evidence that could challenge it','allowing a worthwhile purpose to develop through experience'],
    ['revising a responsibility while remaining willing to take part','making uncertainty discussable without abandoning judgment','matching a visible commitment with workable authority and support'],
    ['letting a shared possibility change when its assumptions do','asking the inconvenient question without making belonging depend on agreement','finding a useful contribution to a revised shared hope'],
    ['allowing a pause to clarify what can change or end','giving quiet inquiry a question and a stopping point','keeping a meaningful return available after stepping back']
  ];
  function roleReading(p,i){
    const hs=p.ruledHouses.filter(h=>h!==8),tag=profiles[p.name].tag;
    if(!hs.length)return {paragraph:'',resource:'',cost:'',houses:[]};
    const meanings=hs.map(h=>roleLessons[h-1][i]);
    return {houses:hs,brief:`${cap(tag)} also connects this with ${join(meanings)}.`,paragraph:`Your ${tag} also carries a concern about ${join(hs.map(h=>contexts[h-1].area))}. Here, ${join(meanings)} matters.`,resource:`${tag} can support ${join(meanings)}`,cost:`${tag} can be pulled into ${join(hs.map(h=>contexts[h-1].cost))}`};
  }
  function routeReading(p,n,i){
    const as=n.aspects.find(q=>q.name===p.name),tag=profiles[p.name].tag;
    const house=!!as?.targets.includes('house 8'),lord=!!as?.targets.includes('house 8 lord');
    const occupant=n.occupants.some(q=>q.name===p.name)||(p.house===8&&n.companions.some(q=>q.name===p.name));
    const companion=n.companions.some(q=>q.name===p.name),host=p.name===n.dispositor.name&&p.name!==n.ruler.name;
    const links=[];
    if(occupant)links.push(['enters directly into the uncertain situation','belongs directly in what you examine','has a direct place in what you rebuild'][i]);
    else if(companion)links.push(['is present inside the same decision','joins the central inquiry','takes part in the same return to ordinary life'][i]);
    if(host)links.push(['helps the response find a workable form','supports the way you examine the question','helps make a return possible'][i]);
    const circumstance=['bears on the circumstances that are changing','bears on the information the situation makes available','bears on the conditions in which you rebuild'][i];
    const response=['shapes the way you respond to the change','shapes how you ask and evaluate the question','shapes how you approach the next step'][i];
    if(house&&lord)links.push(['links the changing circumstances with your way of responding','links the information available with the way you examine it','links the conditions around you with your way of rebuilding'][i]);
    else if(house)links.push(circumstance);else if(lord)links.push(response);
    if(!links.length)return {paragraph:'',resource:'',cost:'',targets:[],kinds:[]};
    const support=house&&lord?['connect what changes with a considered response','compare the available information with the method used to examine it','adapt both the surroundings and the next step'][i]:house?['notice what actually changed in the circumstances','check the information the situation supplies','give rebuilding more workable conditions'][i]:lord?['choose a response without needing to control the circumstance','revise the way a question is examined','adapt the next step while the outcome remains open'][i]:['give this need a clear place in the decision','make room for this need in the inquiry','give this need an ordinary form of participation'][i];
    const risk=house&&lord?['mistake a difficult circumstance for a verdict on your response','confuse missing information with a failure of judgment','demand the whole setting change before taking any next step'][i]:house?['treat an uncertain circumstance as a threatening conclusion','read an unanswered detail as proof of concealment','wait for perfect surroundings before returning'][i]:lord?['judge yourself for a response that needs support','repeat a method after it stops clarifying the question','ask the same response to handle every part of rebuilding'][i]:profiles[p.name].costs[i];
    return {paragraph:`${cap(tag)} ${join(links)}.`,resource:`${tag} can ${support}`,cost:`With ${tag}, you may ${risk}`,targets:as?.targets||[],kinds:[...(occupant?['occupant']:[]),...(companion?['companion']:[]),...(host?['dispositor']:[]),...(as?['aspect']:[])]};
  }
  function pairReading(a,b,i){
    const key=[a.name,b.name].sort().join('|'),pair=pairs[key];
    const meaning=i===0?pair.meaning:pairLenses[key][i-1];
    const risk=i===0?pair.risk:`${cap(profiles[a.name].costs[i])} could make ${profiles[b.name].costs[i]} more tempting.`;
    return {meaning,risk,response:`${cap(profiles[a.name].choices[i])}, then ${profiles[b.name].choices[i]}.`,condition:`For ${profiles[a.name].tag}, ${condition(a,i).support}; for ${profiles[b.name].tag}, ${condition(b,i).support}.`};
  }
  function roles(p){const others=p.ruledHouses.filter(h=>h!==8&&h!==p.house);return others.length?`The same need also concerns ${join(others.map(h=>contexts[h-1].area))}.`:'';}
  function dependency(n,i){
    const p=n.dispositor,a=contexts[p.house-1],v=profiles[p.name],tag=profiles[n.ruler.name].tag,c=condition(p,i);
    const goal=['a measured response to change','a careful way to examine the unknown','a manageable return to what matters'][i];
    const value=['choosing the next response','checking an explanation','putting the next step into practice'][i];
    const own=['let a natural ability adapt to what changed','use a familiar method without assuming it proves the answer','draw on a familiar capacity while allowing a different form'][i];
    const ownRisk=['letting habit decide how you respond','confusing a familiar explanation with a supported one','requiring the old form before allowing a return'][i];
    if(p.name===n.ruler.name){const extra=flags(p).filter(f=>f!=='own').map(f=>conditionWords[f][i][0]);return {paragraph:`For ${goal}, you can ${own}.${extra.length?' '+cap(tag)+' can '+join(extra)+'.':''}`,resource:`${tag} can ${own}`,cost:`${tag} can become caught in ${ownRisk}`};}
    return {paragraph:`Finding ${goal} depends partly on ${v.tag}, through ${a.area}. This matters when ${value}: ${v.choices[i]}. ${cap(v.tag)} can ${c.support}.`,resource:`${tag} can draw on ${a.gift}, while ${v.tag} can ${c.support}`,cost:`${tag} can become caught in ${a.cost}, while ${v.tag} may ${c.cost}`};
  }
  function geometry(n){return [n.exchange?`Two needs support each other in both directions: ${profiles[n.ruler.name].tag} depends on ${profiles[n.dispositor.name].tag}, while that support also asks for ${profiles[n.ruler.name].tag}. A change in one part can help the other develop.`:'',n.rulerAspectsHouse?`What you learn through ${contexts[n.ruler.house-1].area} can return to the way you face uncertainty, rather than remaining a separate concern.`:''].filter(Boolean);}
  function contribution(p,i,n){
    const v=profiles[p.name],a=contexts[p.house-1],c=condition(p,i),direct=n.occupants.some(q=>q.name===p.name)||n.companions.some(q=>q.name===p.name&&p.house===8);
    const route=p.name===n.ruler.name?'The central question':direct?'A need that enters this question directly':p.name===n.dispositor.name?'A source of support for this question':n.companions.some(q=>q.name===p.name)?'Another need inside the same decision':'An influence arriving from another part of life';
    return {name:p.name,paragraph:`${route} involves ${v.need}, through ${a.area}. ${cap(v.gifts[i])} can help; a possible overuse is ${v.costs[i]}. ${roles(p)} ${routeReading(p,n,i).paragraph} ${cap(c.support)} is useful here.`,resource:`${cap(v.gifts[i])}, while ${a.gift}; ${c.support}.`,cost:`${cap(v.costs[i])}, particularly through ${a.cost}; ${c.cost}.`,choice:`${cap(v.choices[i])}.`};
  }
  function periodReading(period,chart,n,mode){
    if(!period)return null;
    const names=[...new Set([period.major,period.minor])],connections=names.map(name=>{
      const p=chart.planets.find(p=>p.name===name),as=n.aspects.find(q=>q.name===name);
      const relation=name===n.ruler.name?'eighth-house lord':n.companions.some(q=>q.name===name)?'same-sign companion':p.house===8?'eighth-house occupant':as?`aspect to ${join(as.targets)}`:name===n.dispositor.name?'immediate dispositor':null;
      return {name,connected:!!relation,relation,planet:{...p,condition:A.condition(chart,p)},text:`${name}: ${p.sign}, house ${p.house}; ${S.conditionText({...p,condition:A.condition(chart,p)})}. ${relation||'No direct eighth-house connection'}.`};
    });
    const direct=connections.filter(p=>p.connected),i=mode==='past'?0:mode==='present'?1:2;
    const opening=mode==='past'?'Compare these dates with actual memories of learning or change.':mode==='present'?'For the current period, consider how this need appears in an ordinary unanswered question.':'For the next period, consider a possible response while leaving the outcome open.';
    const body=direct.length?`${opening} ${direct.map(({planet:p})=>`The focus on ${profiles[p.name].tag} concerns ${contexts[p.house-1].area}. A useful response is to ${profiles[p.name].choices[i]}; ${condition(p,i).support}.`).join(' ')}${direct.length===2?` ${pairReading(direct[0].planet,direct[1].planet,i).meaning}`:''} These dates do not establish an event or its outcome.`:'These dates have no direct connection to this chapter in the factors used here. They do not justify a specific story about hidden events or changes in your life.';
    return {label:`${period.major} / ${period.minor}`,range:`${S.day(period.start)} – ${S.day(period.end)}`,body,basis:connections.map(p=>p.text).join(' '),connections};
  }
  function bridge(chart,n,graph){
    const paragraphs=['The earlier chapters explore how you take part in life. This chapter asks what happens when an explanation, arrangement, or familiar foundation becomes open to change.'],ids=[graph.rootRole,graph.rootPlace];
    for(const [house,label] of [[2,'what you rely on'],[4,'private comfort'],[7,'agreements with others']]){
      const a=A.houseNetwork(chart,house).ruler,b=n.ruler;let text;
      if(a.name===b.name)text=`A shared underlying need connects ${label} with responding to uncertainty, through ${contexts[b.house-1].area}.`;
      else if(a.signIndex===b.signIndex)text=`Questions about ${label} and change meet in the same setting, through ${contexts[b.house-1].area}. What changes there can matter in both parts of life.`;
      else if(A.rulers[a.signIndex]===b.name&&A.rulers[b.signIndex]===a.name)text=`Support can move in both directions between ${label} and responding to change. Revising one part may make the other more workable.`;
      else if(a.house===8||b.house===house||n.aspects.some(p=>p.name===a.name)||A.houseNetwork(chart,house).aspects.some(p=>p.name===b.name))text=`There is a direct connection here with ${label}. It is worth distinguishing what the new information changes from what can remain useful.`;
      else continue;
      const id=graph.fact(`chapter:${house}:connection`,'chapter connection',`${a.name}, lord of house ${house}, is in ${a.sign}, house ${a.house}. ${b.name}, eighth-house lord, is in ${b.sign}, house ${b.house}. ${text}`);ids.push(id);paragraphs.push(text);
    }
    if(paragraphs.length===1)paragraphs.push('No direct connection to the earlier resource, home, or partnership questions is represented by the links used here. This chapter can keep its own focus.');
    return {title:'What changes, and what remains useful',paragraphs,evidence:graph.evidenceText(ids)};
  }
  function compose(chart,asOf=new Date()){
    const n=A.houseNetwork(chart,8),lord=n.ruler,v=profiles[lord.name],a=contexts[lord.house-1];
    const graph=G.collect({chart,network:n,houses:S.houses,voices:S.voices,pairFor:S.pairFor,conditionText:S.conditionText,roleLabel:S.roleLabel});
    const cluster=[lord,...[...n.companions].sort((a,b)=>a.name.localeCompare(b.name))],related=unique([...cluster,...graph.relationships.map(r=>r.planet),n.dispositor]);
    const report={houseNumber:8,network:n,relational:{...graph},factors:[]};
    report.influenceConditions=C.build(report,{house:8,voices,houses:contexts,conditionText:S.conditionText,roleLabel:S.roleLabel,includeOccupants:true,occupantScene:p=>profiles[p.name].turn});
    const calm=!related.some(pressure),primary=cluster[1]||n.dispositor.name!==lord.name&&n.dispositor||null;
    const lead=primary?pairReading(lord,primary,0):null;
    const question=`How can ${join(cluster.map(p=>profiles[p.name].need))} help you face what is changing or still unknown?`;
    const placement=`The eighth-house lord, ${lord.name}, is in ${lord.sign}, house ${lord.house}${n.companions.length?`, with ${join(n.companions.map(p=>p.name))}`:''}.`;
    report.combinations=graph.pairs.map(pair=>{
      const x=cluster.find(p=>p.name===pair.a),y=cluster.find(p=>p.name===pair.b),p=pairReading(x,y,0);
      return {...pair,involvesLord:[pair.a,pair.b].includes(lord.name),interpretation:`${pair.a} and ${pair.b} share ${lord.sign}, house ${lord.house}. ${p.meaning} ${p.condition} ${roles(x)} ${roles(y)}`,resource:`${p.meaning} ${cap(summarize([x,y],0).support)}.`,cost:`${p.risk} ${cap(summarize([x,y],0).cost)}.`,evidence:graph.evidenceText([...pair.evidenceIds,`condition:${x.name}`,`condition:${y.name}`])};
    });
    report.overlappingRoutes=graph.relationships.filter(r=>r.kinds.includes('aspect')&&r.kind!=='aspect');
    const uncertainties='This is an authored symbolic reflection, not an account of hidden events. Traditional longevity and inheritance themes are background context; this report does not predict lifespan, illness, loss, or money. A placement does not establish trauma, occult ability, or another person’s intentions. Full strength calculations, transits, divisional charts, and longer dispositor chains are not included.';
    const evidence=graph.evidenceText(graph.facts.map(f=>f.id));
    const roleThreads=cluster.map(p=>roles(p)).filter(Boolean);
    report.insights=titles.map((title,i)=>{
      const balance=summarize(related,i),dep=dependency(n,i),p=primary?pairReading(lord,primary,i):null;
      const intro=[`A change involving ${a.area} can ask for ${v.need}. ${cap(v.gifts[0])} gives the response a useful direction.`,
        `A question involving ${a.area} can invite ${v.gifts[1]}. The useful distinction is between what is known and what has been inferred.`,
        `When something involving ${a.area} becomes open to change, ${v.gifts[2]} can help you take part again without requiring the old form to return.`][i];
      const specific=[`${cluster.length>1?'The same decision also includes '+join(cluster.slice(1).map(p=>profiles[p.name].gifts[0]))+'.':'The next step can remain small enough to observe.'} ${cap(v.choices[0])}.`,
        `If symbolic or occult subjects interest you, bring the same care to their interpretations that you would bring to another unanswered question. The useful response here is to ${v.choices[1]}.`,
        `${cluster.length>1?'Other needs in this return involve '+join(cluster.slice(1).map(p=>profiles[p.name].gifts[2]))+'.':'A return can begin with one ordinary form of participation.'} ${cap(v.choices[2])}.`][i];
      const secondary=related.filter(p=>!cluster.some(q=>q.name===p.name));
      const roleEffects=cluster.map(q=>roleReading(q,i)),external=related.filter(q=>q.name!==lord.name&&n.aspects.some(x=>x.name===q.name)),routes=external.map(q=>routeReading(q,n,i));
      const paragraphs=[intro,p?p.meaning:'An ordinary discovery or manageable adjustment is a complete possible expression; a crisis is not required.',specific,...roleEffects.map(r=>r.brief).filter(Boolean),dep.paragraph,...routes.map(r=>r.paragraph),...geometry(n)];
      if(i===1&&secondary.length)paragraphs.push(`Other needs enter the inquiry through ${join(secondary.map(p=>`${profiles[p.name].tag} in ${contexts[p.house-1].area}`))}.`);
      const expanded=[...roleThreads,...roleEffects.map(r=>r.paragraph).filter(Boolean),...related.map(p=>{const t=contribution(p,i,n);return `${t.paragraph} ${t.choice}`;}),...graph.pairs.map(pair=>{const x=cluster.find(p=>p.name===pair.a),y=cluster.find(p=>p.name===pair.b),q=pairReading(x,y,i);return `${q.meaning} ${q.risk} ${q.response} ${q.condition}`;})];
      return {id:ids[i],title,paragraphs,interpretation:paragraphs.join(' '),resource:`${p?p.meaning:cap(v.gifts[i])+'.'} ${roleEffects[0].resource?cap(roleEffects[0].resource)+'. ':''}${cap(balance.support)}. ${n.dispositor.name!==lord.name?cap(dep.resource)+'.':''}${routes.length?' '+routes.map(r=>cap(r.resource)+'.').join(' '):''}`,cost:`${p?p.risk:cap(v.costs[i])+'.'} ${roleEffects[0].cost?cap(roleEffects[0].cost)+'. ':''}${cap(balance.cost)}. ${n.dispositor.name!==lord.name?cap(dep.cost)+'.':''}${routes.length?' '+routes.map(r=>cap(r.cost)+'.').join(' '):''}`,example:p?p.response:`${cap(v.choices[i])}.`,evidence,limits:uncertainties,expanded:{paragraphs:expanded,resource:`${cap(v.gifts[i])}, through ${a.gift}.`,cost:`${cap(v.costs[i])}, particularly through ${a.cost}.`}};
    });
    for(const insight of report.insights){insight.resource=insight.resource.replace(/\s{2,}/g,' ').trim();insight.cost=insight.cost.replace(/\s{2,}/g,' ').trim();}
    report.factors=graph.relationships.map(r=>{const p=r.planet,t=contribution(p,0,n);return {name:p.name,kind:r.kind,narrative:`${r.kinds.join(' / ')}: ${p.name}, ${p.sign}, house ${p.house}; ${S.roleLabel(p)}; ${S.conditionText(p)}. ${t.paragraph}`,evidence:graph.evidenceText(r.evidenceIds).map(f=>f.text).join(' '),strength:{body:t.resource},challenge:{body:t.cost}};});
    const technicalOverlaps=report.overlappingRoutes.map(r=>`${r.planet.name} also aspects ${join(r.targets)}; the routes belong to one contributor.`);
    technicalOverlaps.forEach(text=>graph.fact(`overlap:${text.split(' ')[0]}`,'overlapping routes',text));
    report.insights.forEach(i=>i.evidence=graph.evidenceText(graph.facts.map(f=>f.id)));
    report.title=`${cap(v.tag)} through change: ${a.area}`;report.quote=question;report.prompt=question;
    report.centralTension={title:'What becomes possible when the answer can change',body:`In ${a.area}, the central question is how to ${v.choices[0]}.${lead?' '+lead.meaning:''} ${roleReading(lord,0).brief||''}`,evidence};
    report.groupTheme={title:report.title,signature:cluster.map(p=>p.name).sort().join('|'),question,turn:cluster.map(p=>profiles[p.name].turn).join(' '),response:cluster.map(p=>profiles[p.name].response).join(' ')};
    report.story=[placement,...related.map(p=>`${p.name}: ${S.roleLabel(p)}; ${S.conditionText(p)}. ${contexts[p.house-1].area}.`),...technicalOverlaps];
    report.strengths=report.insights.map(i=>({title:i.title,body:i.resource,basis:evidence.map(f=>f.text).join(' ')}));report.challenges=report.insights.map(i=>({title:i.title,body:i.cost,basis:evidence.map(f=>f.text).join(' ')}));
    report.relational={...report.relational,insights:report.insights,combinations:report.combinations,tension:report.centralTension,summary:`This reading follows a need for ${join(cluster.map(p=>profiles[p.name].need))} through ${a.area}. It explores change, careful inquiry, and finding a workable way forward when the whole picture is unavailable.`,uncertainty:uncertainties};
    report.selectionNote='The lord and all same-sign companions anchor the reading. Direct occupants, incoming sign-based aspects, and the immediate dispositor contribute separately, with overlapping routes counted once. All pairs are available in the detail; this reading order is not a measured strength ranking.';
    report.bridge=bridge(chart,n,graph);report.timing=A.vimshottari(chart,asOf);
    const turns=cluster.slice(1).map(p=>{const q=pairReading(lord,p,0);return `${calm?q.meaning:q.risk} ${q.response} For ${profiles[p.name].tag}, ${condition(p,0).support}. ${roles(p)}`;});
    const secondary=related.filter(p=>!cluster.some(q=>q.name===p.name));
    const paragraphs=[`The situation is ordinary: ${calm?a.calm:a.scene}. ${calm?'There is time to be curious without needing an alarming explanation.':'The new detail matters, though its meaning is not settled yet.'}`,lead?`${lead.meaning} ${calm?'':v.turn}`:`${calm?v.calm:v.turn}`,`${cap(summarize([lord],0).support)}. ${n.dispositor.name!==lord.name?dependency(n,0).paragraph:""} ${roles(lord)}`,...turns,...geometry(n),...secondary.map(p=>{const area=contexts[p.house-1].area;const opening={Sun:`You put your own judgment into the question about ${area}.`,Moon:`You notice what the question about ${area} feels like before deciding what that feeling proves.`,Mars:`You consider one practical test around ${area} and what its result could actually establish.`,Mercury:`You ask which missing detail would clarify the question about ${area}.`,Jupiter:`An explanation involving ${area} remains open to a careful comparison.`,Venus:`You distinguish what feels appealing about ${area} from what the information actually supports.`,Saturn:`You give the question about ${area} a method and a useful stopping point.`,Rahu:`An unfamiliar explanation involving ${area} still needs a check against what can be observed.`,Ketu:`You leave the unanswerable part of ${area} open while naming what can still be examined.`}[p.name];return `${opening} ${routeReading(p,n,1).paragraph} ${cap(profiles[p.name].choices[1])}; ${condition(p,1).support}.`;}),`Think of ${a.image}.`,...cluster.map(p=>profiles[p.name].response),calm?'One useful detail has become clearer. You can continue with what is known and leave the larger question room to develop.':'The answer is less complete than the first explanation promised. It is also more usable: one fact, one revision, and a next step that does not require the whole future to be known.'];
    report.portrait={title:report.title,role:'A possible moment of discovery and change',label:'An imagined illustration of represented chart themes, not a remembered event or a prediction.',tone:calm?'gentle':'reflective',groupSignature:report.groupTheme.signature,paragraphs,question,mirror:{gift:report.insights[0].resource,flaw:report.insights[0].cost,shift:lead?lead.response:`${cap(v.choices[0])}.`},connections:graph.facts.map(f=>({name:f.planet||'relationship',meaning:f.text}))};
    report.panels={
      past:{title:'What you learned when an answer changed',paragraphs:[`A question to compare with actual memory is ${a.past}. ${cap(v.gifts[0])} could have developed through ordinary learning, support, or practical necessity.`,...cluster.slice(1).map(p=>`Another question is whether there was room for ${profiles[p.name].need}.`),'The chart cannot recover what happened. Your memories can confirm, qualify, or contradict this reading.'],prompt:'What changed in your understanding, and what remained useful?'},
      present:{title:'The question inside an ordinary discovery',paragraphs:[`Consider a moment when ${calm?a.calm:a.scene}. ${cap(v.choices[1])}.`,primary?pairReading(lord,primary,1).meaning:`${cap(v.gifts[1])} can give the inquiry direction.`,dependency(n,1).paragraph],prompt:'What is known, what is inferred, and what would actually clarify the remaining question?'},
      future:{title:'A next step without a fixed outcome',paragraphs:[`One constructive direction would be ${v.gifts[2]}, through ${a.gift}. ${cap(v.choices[2])}.`,`The difficult possibility is ${v.costs[2]}, especially through ${a.cost}. Support and a different method can remain available.`,...geometry(n),'These are possible responses over time. They do not predict a crisis, hidden event, inheritance, or a change in lifespan.'],prompt:'What can you preserve, revise, or leave open while still participating in life?'}
    };
    for(const [i,mode] of ['past','present','future'].entries()){const panel=report.panels[mode],balance=summarize(related,i);panel.paragraphs.push(`${cap(v.tag)} can ${condition(lord,i).support}. A possible difficult turn is ${v.costs[i]}. ${roleReading(lord,i).brief||''}`);panel.intro=panel.paragraphs.join(' ');panel.threads=related.map(p=>({name:p.name,text:`${contribution(p,i,n).paragraph} ${contribution(p,i,n).choice}`}));panel.period=report.timing?periodReading(report.timing[mode],chart,n,mode):null;}
    report.editorial={tone:calm?'gentle':'reflective',scope:'Change, hidden matters, inquiry, vulnerability, and renewal; no presumed crisis or supernatural ability.'};
    return report;
  }
  root.AntaraEighthHouse={compose,contexts,profiles,voices,condition,summarize,pairReading,periodReading,dependency,roleReading,routeReading};
  if(typeof module!=='undefined')module.exports=root.AntaraEighthHouse;
})(typeof window!=='undefined'?window:globalThis);
