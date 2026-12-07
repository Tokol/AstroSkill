/* Meaning, Belief and Direction: authored wellbeing reflections on the calculated ninth-house network. */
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
    "area": "personal direction and the choices you make",
    "scene": "advice that sounds convincing does not yet include your own preference",
    "calm": "you compare a useful suggestion with the choice that feels honest to make",
    "image": "a compass whose purpose is to help you choose a direction, not to walk the road for you",
    "gift": "using guidance while keeping a personal voice",
    "cost": "making another person’s certainty the condition for choosing",
    "past": "whether guidance supported a choice of your own or supplied one you felt obliged to follow"
  },
  {
    "area": "values, resources, and what feels worth sustaining",
    "scene": "a worthwhile opportunity asks for a commitment you have not yet considered",
    "calm": "a meaningful possibility has room for a practical discussion of what it requires",
    "image": "a travelling bag packed with what the journey actually needs",
    "gift": "matching a meaningful intention with what can be sustained",
    "cost": "calling a commitment worthwhile before discussing its ordinary cost",
    "past": "whether a principle helped you choose what mattered or made practical needs harder to mention"
  },
  {
    "area": "questions, communication, and learning through practice",
    "scene": "an interesting teaching leaves you unsure how it works in one ordinary example",
    "calm": "you ask a precise question and find a small way to try what you learned",
    "image": "an apprentice learning how a tool behaves by using it with attention",
    "gift": "turning an appealing idea into a question that can teach you something",
    "cost": "collecting explanations after one actual attempt would be more useful",
    "past": "whether questions and imperfect attempts were welcome parts of learning"
  },
  {
    "area": "home, inherited beliefs, and private belonging",
    "scene": "a familiar belief from home meets a perspective you find worth hearing",
    "calm": "a conversation about a familiar custom gives you room to understand it more clearly",
    "image": "a family recipe whose purpose can remain recognisable while its ingredients change",
    "gift": "respecting what has supported you while allowing your own understanding to develop",
    "cost": "making belonging depend on keeping every inherited explanation unchanged",
    "past": "whether you could ask about a familiar belief without putting belonging at stake"
  },
  {
    "area": "creative interests, study, and personal delight",
    "scene": "you enjoy learning an idea but begin wondering whether enjoying it is serious enough",
    "calm": "a personal interest gives you a lively reason to study and explore",
    "image": "a sketchbook in which an unfinished idea earns another page through curiosity",
    "gift": "letting personal interest give learning a useful beginning",
    "cost": "turning learning into a performance of being talented or insightful",
    "past": "whether learning could be enjoyable or mainly had to demonstrate ability"
  },
  {
    "area": "daily practice and useful service",
    "scene": "a principle you respect is harder to apply in an ordinary day than in a discussion",
    "calm": "one small practice gives a worthwhile principle a realistic everyday form",
    "image": "a path made walkable by the steps people actually take along it",
    "gift": "giving a principle a form that works in daily life",
    "cost": "using an ideal to demand a level of effort that cannot be sustained",
    "past": "whether worthwhile intentions were supported by a workable method"
  },
  {
    "area": "agreements and encounters with another point of view",
    "scene": "someone important sees a guiding principle differently from you",
    "calm": "a difference of perspective makes a conversation more interesting without requiring agreement",
    "image": "two readers exchanging notes in the margins of the same book",
    "gift": "allowing another perspective to inform a shared decision",
    "cost": "turning agreement with your beliefs into a test of the relationship",
    "past": "whether differing views could remain part of a meaningful exchange"
  },
  {
    "area": "deeper questions and beliefs that meet uncertainty",
    "scene": "a question an admired explanation does not settle remains important to you",
    "calm": "a careful discussion leaves an unanswered question open without dismissing what is useful",
    "image": "a lantern that makes the next part of the path visible without claiming to reveal the whole journey",
    "gift": "letting a meaningful belief coexist with an unanswered question",
    "cost": "accepting a complete explanation mainly because uncertainty feels difficult",
    "past": "whether you could keep learning when no explanation settled the whole question"
  },
  {
    "area": "beliefs, teachers, and the wider direction of your life",
    "scene": "a respected teacher offers a confident answer and you notice one question still worth asking",
    "calm": "a useful teaching gives you a direction to explore while leaving room for your own questions",
    "image": "a map whose value grows when you compare it with the ground beneath your feet",
    "gift": "learning from guidance while letting experience refine your understanding",
    "cost": "treating respect for a teacher as a reason to suspend your own judgment",
    "past": "whether guidance made your understanding more independent or more dependent on approval"
  },
  {
    "area": "public responsibility and the purpose of your work",
    "scene": "an appealing vision for your work leaves a practical responsibility outside the picture",
    "calm": "a worthwhile aim gives a visible responsibility a clearer purpose",
    "image": "a noticeboard where an inspiring purpose has a specific next task beneath it",
    "gift": "connecting purpose with a responsibility you can actually take up",
    "cost": "using the language of purpose to avoid discussing authority or limits",
    "past": "whether recognition made room for learning or required you to appear certain"
  },
  {
    "area": "friendships, communities, and shared aspirations",
    "scene": "a group you enjoy assumes a shared belief that you have not fully chosen",
    "calm": "a shared interest gives you people to learn with and room for a separate view",
    "image": "a circle of learners whose shared interest leaves room for different questions",
    "gift": "belonging to a meaningful possibility while keeping your own judgment",
    "cost": "making agreement the price of remaining included",
    "past": "whether a shared aspiration welcomed honest questions or depended on appearing convinced"
  },
  {
    "area": "quiet reflection and perspectives beyond the familiar",
    "scene": "time away from a familiar routine makes you reconsider what gives it meaning",
    "calm": "a quiet pause or an unfamiliar experience gives a familiar question fresh perspective",
    "image": "a window opened far enough to let a familiar room be seen in a different light",
    "gift": "making room for reflection without abandoning ordinary participation",
    "cost": "seeking distance or a perfect setting before beginning to live by what matters",
    "past": "whether quiet and unfamiliar experience clarified your direction or postponed choosing one"
  }
];
  const profiles={
  "Sun": {
    "tag": "conviction",
    "need": "a personal principle you can stand behind",
    "gifts": [
      "choosing from a considered conviction rather than borrowed certainty",
      "receiving guidance without giving away your own judgment",
      "acting on a worthwhile direction without needing to be the example everyone follows"
    ],
    "costs": [
      "defending a belief because reconsidering it feels like losing standing",
      "hearing a question as a challenge to your right to have a view",
      "making a meaningful choice mainly to demonstrate certainty"
    ],
    "choices": [
      "say which principle you choose and what experience could refine it",
      "ask the question that would help you understand rather than defend your position",
      "take one step you can stand behind and remain interested in what it teaches"
    ],
    "turn": "A confident answer begins to feel like something you have to defend.",
    "response": "You put your own view into words and let one genuine question remain open.",
    "calm": "A clear preference can give exploration direction without deciding every answer."
  },
  "Moon": {
    "tag": "belonging",
    "need": "a sense of meaning that makes room for lived feelings",
    "gifts": [
      "recognising the beliefs and practices that offer comfort without requiring uniform feelings",
      "learning through care while distinguishing reassurance from an answer",
      "keeping a familiar source of steadiness while exploring a wider possibility"
    ],
    "costs": [
      "letting every change of atmosphere decide whether a belief still matters",
      "accepting an explanation mainly because it feels emotionally reassuring",
      "waiting to feel completely certain before trying an unfamiliar experience"
    ],
    "choices": [
      "name what feels supportive and what you still want to understand",
      "ask what the explanation establishes beyond the reassurance it offers",
      "keep one familiar support while trying a small new experience"
    ],
    "turn": "The welcome in the room feels reassuring before the explanation has become clear.",
    "response": "You accept the warmth, ask the unfinished question, and give yourself room to learn at a human pace.",
    "calm": "Feeling welcome can make a genuine question easier to ask."
  },
  "Mars": {
    "tag": "courage",
    "need": "a principle that can become an honest action",
    "gifts": [
      "putting a conviction into practice where its consequences can be observed",
      "learning through a bounded attempt and the feedback it receives",
      "taking an initiative without treating possibility as a guaranteed outcome"
    ],
    "costs": [
      "turning a difference of belief into a contest to win",
      "trying to prove an idea before understanding what the lesson asks",
      "acting faster than the opportunity and its requirements have been understood"
    ],
    "choices": [
      "choose one action that expresses the principle and notice its consequences",
      "try one manageable part and let the result change the next attempt",
      "make a clear first step while leaving room to adjust the route"
    ],
    "turn": "A useful next step is visible, and you nearly begin before hearing the whole suggestion.",
    "response": "You try one manageable part and let the result influence what you do next.",
    "calm": "A small practical attempt can give an idea a useful place to begin."
  },
  "Mercury": {
    "tag": "curiosity",
    "need": "a question that can develop into understanding",
    "gifts": [
      "keeping a view open to an explanation you have not yet considered",
      "comparing sources, asking clearly, and learning through a specific example",
      "letting a new perspective change the way you approach a possibility"
    ],
    "costs": [
      "collecting reasons until choosing a direction becomes difficult",
      "asking another question after an actual attempt would teach you more",
      "treating every new account as a reason to postpone a useful choice"
    ],
    "choices": [
      "identify the question that matters to the decision in front of you",
      "compare one claim with an example or source that could refine it",
      "use the new understanding in one ordinary choice and notice what follows"
    ],
    "turn": "Another interesting explanation appears before you have tried the useful part of the first one.",
    "response": "You put one question into a concrete example and use what it teaches in the next choice.",
    "calm": "A precise question can make learning lively without requiring endless preparation."
  },
  "Jupiter": {
    "tag": "perspective",
    "need": "a meaningful direction that can keep learning",
    "gifts": [
      "using a worthwhile principle while remaining open to exceptions",
      "welcoming a teacher or wider account without treating it as the final answer",
      "meeting possibility with hope and realistic attention to what it requires"
    ],
    "costs": [
      "turning a useful principle into a rule every situation must confirm",
      "teaching a lesson before hearing what the other person actually meant",
      "mistaking a strong sense of purpose for proof that an outcome is assured"
    ],
    "choices": [
      "keep the useful principle and ask what this situation adds to it",
      "hear the question or exception before offering the wider explanation",
      "connect a hopeful aim with one concrete step and the support actually available"
    ],
    "turn": "The larger explanation sounds meaningful, though one ordinary detail has not yet found a place in it.",
    "response": "You keep the worthwhile aim and invite the detail that could change how it is pursued.",
    "calm": "A wider view can give a question context without taking away its importance."
  },
  "Venus": {
    "tag": "appreciation",
    "need": "values and enjoyment that make learning worth returning to",
    "gifts": [
      "choosing a direction that includes what you actually value",
      "remaining receptive to a different perspective without agreeing automatically",
      "letting an unfamiliar experience deepen appreciation in an ordinary, sustainable way"
    ],
    "costs": [
      "keeping a belief agreeable after it no longer includes your preference",
      "accepting guidance because questioning it would disturb the pleasant exchange",
      "choosing an appealing possibility before considering how it would fit your life"
    ],
    "choices": [
      "name the value you want the choice to include",
      "ask the honest question while keeping the exchange warm",
      "enjoy the possibility and consider the ordinary commitment it asks for"
    ],
    "turn": "An agreeable answer comes easily, followed by a preference that has not yet been expressed.",
    "response": "You keep the warmth in the exchange and include the value you want the choice to respect.",
    "calm": "Appreciation can give a new perspective a welcoming place to be explored."
  },
  "Saturn": {
    "tag": "practice",
    "need": "a dependable way to live and examine what matters",
    "gifts": [
      "giving a guiding principle a realistic and consistent form",
      "studying patiently while allowing a familiar method to be revised",
      "building a worthwhile possibility through a pace and commitment you can sustain"
    ],
    "costs": [
      "making duty the only evidence that a direction is meaningful",
      "treating a respected method as something that cannot be questioned",
      "requiring a guarantee before allowing yourself to explore an opportunity"
    ],
    "choices": [
      "choose a small commitment that reflects the principle and can be kept",
      "use the familiar method and ask where it needs adjustment",
      "agree on a realistic next step rather than the whole future"
    ],
    "turn": "A respected method offers reassurance, but one part does not quite fit the example in front of you.",
    "response": "You retain the useful discipline and make the part that needs adjustment discussable.",
    "calm": "A dependable practice can leave room for an honest question."
  },
  "Rahu": {
    "tag": "exploration",
    "need": "room for perspectives outside a familiar circle",
    "gifts": [
      "examining a different worldview without requiring it to replace everything familiar",
      "learning from an unusual teacher or source while checking what is actually offered",
      "exploring a wider possibility without treating novelty as proof of its worth"
    ],
    "costs": [
      "making a belief more compelling because it seems exceptional",
      "idealising an unfamiliar guide before examining the guidance",
      "expecting a different place or experience to supply a complete new identity"
    ],
    "choices": [
      "compare the unfamiliar perspective with one experience you can actually examine",
      "ask what supports the claim and where its limits are",
      "try one different experience while keeping the useful support already available"
    ],
    "turn": "The unfamiliar perspective makes the familiar one seem smaller before you have compared what each offers.",
    "response": "You explore the different possibility and check the claim that makes it seem exceptional.",
    "calm": "A different perspective can widen the inquiry while remaining open to ordinary questions."
  },
  "Ketu": {
    "tag": "simplicity",
    "need": "meaning that does not depend on an empty performance of certainty",
    "gifts": [
      "recognising which principle still matters when a familiar label loses meaning",
      "learning quietly without requiring every question to end in a fixed answer",
      "allowing a meaningful direction to have a simple, ordinary expression"
    ],
    "costs": [
      "discarding a useful tradition because its familiar language feels empty",
      "stepping away before distinguishing an empty answer from a useful question",
      "withdrawing from a worthwhile possibility because its first form feels imperfect"
    ],
    "choices": [
      "name the part that still matters before deciding what can be left behind",
      "keep the answerable question while allowing the remaining uncertainty",
      "choose one ordinary expression of what matters without requiring a perfect setting"
    ],
    "turn": "Stepping away seems simpler than explaining which part of the teaching no longer feels meaningful.",
    "response": "You name the question worth keeping and let the unnecessary performance of certainty fall away.",
    "calm": "A quiet question can remain meaningful without requiring a public declaration."
  }
};
  const pairData=[
  [
    "Sun|Moon",
    "A chosen conviction can include the feeling of belonging without making agreement its price.",
    "A welcoming exchange can make a personal question easier to ask and an answer easier to consider.",
    "One self-directed step can retain familiar support while you explore a wider possibility.",
    "Preserving a sense of belonging could become a reason to defend a view you have not freely chosen."
  ],
  [
    "Sun|Mars",
    "A personal principle can become a clear action whose consequences teach you something.",
    "A bounded attempt can let a confident view meet feedback without making it a contest.",
    "A clear first step can express direction while leaving the route open to experience.",
    "Proving conviction through force could replace attention to what the action actually does."
  ],
  [
    "Sun|Mercury",
    "A distinct view can give a question direction while remaining open to a better explanation.",
    "A credible answer can include the question that would make you refine it.",
    "One useful choice can put a developing understanding into practice without requiring complete certainty.",
    "A useful question could become a challenge you feel obliged to defeat."
  ],
  [
    "Sun|Jupiter",
    "A personal conviction can give a wider purpose direction while allowing room for exceptions.",
    "A respected explanation can be heard without surrendering the judgment that makes it yours.",
    "A meaningful aim can guide a concrete step without promising the result.",
    "A strong sense of purpose could become a claim that your view should settle the whole discussion."
  ],
  [
    "Sun|Venus",
    "A chosen principle can include a separate preference and still remain considerate.",
    "Warmth can make an honest question easier to ask without requiring an agreeable answer.",
    "An appealing possibility can be enjoyed while you consider whether it reflects what you actually value.",
    "Keeping a view agreeable could become more important than choosing it honestly."
  ],
  [
    "Sun|Saturn",
    "A personal principle can acquire substance through one realistic commitment.",
    "A familiar discipline can support a clear question while remaining open to adjustment.",
    "A modest promise you can keep can give a worthwhile direction an ordinary beginning.",
    "Being seen as dependable could make it difficult to reconsider the principle behind the duty."
  ],
  [
    "Sun|Rahu",
    "A confident personal voice can examine a different worldview without needing to reject everything familiar.",
    "An unfamiliar guide can offer perspective while your own questions remain welcome.",
    "A different experience can widen direction without requiring you to become an exceptional version of yourself.",
    "A view could become attractive mainly because holding it makes you feel different."
  ],
  [
    "Sun|Ketu",
    "A sense of direction can remain after an empty declaration of certainty is put down.",
    "A quiet question can preserve independent judgment without requiring a final public answer.",
    "One ordinary expression of what matters can give a simple direction practical form.",
    "Stepping away from a label could leave your own preference unexpressed."
  ],
  [
    "Moon|Mars",
    "A principle can be put into practice while the feeling around it is still becoming clear.",
    "A manageable attempt can give an uneasy question an observable example.",
    "One small initiative can coexist with a need for familiar comfort.",
    "A change of feeling could trigger a decision before the principle has been understood."
  ],
  [
    "Moon|Mercury",
    "A meaningful belief can include a feeling without asking the feeling to establish every fact.",
    "A precise question can distinguish an emotionally reassuring explanation from an informative one.",
    "A new perspective can become easier to explore when a familiar support remains available.",
    "The explanation that feels most reassuring could become the one you stop questioning."
  ],
  [
    "Moon|Jupiter",
    "A wider purpose can make room for a lived feeling rather than turning it immediately into a lesson.",
    "Care can help a teaching become understandable while an exception remains welcome.",
    "A familiar source of comfort can support hope as a possibility develops.",
    "A reassuring purpose could become difficult to question because it promises emotional certainty."
  ],
  [
    "Moon|Venus",
    "A personal value can make a familiar practice meaningful without requiring everyone to feel the same.",
    "A warm exchange can welcome an honest question about what actually feels helpful.",
    "A small pleasure can make an unfamiliar experience easier to approach at a human pace.",
    "Keeping the atmosphere pleasant could leave your actual feeling or preference unspoken."
  ],
  [
    "Moon|Saturn",
    "A dependable practice can support a meaningful direction while feelings change.",
    "A patient method can make room for uncertainty without making reassurance the answer.",
    "One familiar commitment can give exploration enough continuity to become worthwhile.",
    "A familiar practice could become a rule about which feelings are allowed."
  ],
  [
    "Moon|Rahu",
    "A different perspective can widen a familiar understanding while preserving a source of belonging.",
    "An unfamiliar teaching can remain interesting while its emotional promise is examined.",
    "One new experience can widen the future without requiring you to abandon every familiar support.",
    "An unfamiliar explanation could be accepted because it promises a more complete sense of belonging."
  ],
  [
    "Moon|Ketu",
    "A familiar value can retain meaning even when its old language no longer fits.",
    "Quiet can make room for a genuine question without forcing reassurance into a conclusion.",
    "A simple form of participation can preserve connection while your direction develops.",
    "Quiet disagreement could become withdrawal before you have named what still matters."
  ],
  [
    "Mars|Mercury",
    "A specific question can guide an action that gives an idea a fair test.",
    "A practical example can let curiosity develop through feedback rather than argument.",
    "One informed first step can turn an interesting perspective into something experience can refine.",
    "The need to prove a point could make the conversation move faster than understanding."
  ],
  [
    "Mars|Jupiter",
    "A worthwhile principle can guide action while its consequences remain part of the learning.",
    "A wider explanation can become clearer when it is tried in one ordinary example.",
    "A hopeful aim can acquire a next step that the available support can actually carry.",
    "A meaningful intention could be used to justify action before its effects are considered."
  ],
  [
    "Mars|Venus",
    "An honest action can express a chosen value while leaving room for a separate answer.",
    "A manageable attempt can show whether an appealing idea works in ordinary life.",
    "An inviting possibility can be explored through one freely chosen step.",
    "Enthusiasm could become pressure to agree before a preference has become clear."
  ],
  [
    "Mars|Saturn",
    "A principle can become credible through action that can be repeated at a realistic pace.",
    "A bounded attempt and a dependable method can teach each other where to adjust.",
    "One practical commitment can begin a possibility that needs time to develop.",
    "Speed and caution could become competing tests of whether you are taking the direction seriously enough."
  ],
  [
    "Mars|Rahu",
    "An unfamiliar perspective can earn attention through what a concrete attempt reveals.",
    "A different method can be examined on one manageable example before its claims grow larger.",
    "One new experience can reveal options without requiring an immediate change of life.",
    "A promising breakthrough could make an ordinary useful step seem insufficient."
  ],
  [
    "Mars|Ketu",
    "A clear action can express the principle that remains after an empty performance is dropped.",
    "A bounded attempt can clarify what is useful without settling every philosophical question.",
    "A simple first step can keep exploration connected to ordinary participation.",
    "Acting quickly and stepping away quickly could leave little time to understand what the experience taught."
  ],
  [
    "Mercury|Jupiter",
    "A meaningful direction can grow through questions that welcome a different answer.",
    "A careful comparison can let a wider explanation develop instead of becoming persuasion.",
    "One choice informed by a wider view can give hope a place in actual experience.",
    "An attractive explanation could become a substitute for deciding what you actually think."
  ],
  [
    "Mercury|Venus",
    "An honest preference can give a curious discussion a personal reason to matter.",
    "A warm question can leave room for a useful answer that is not especially agreeable.",
    "An unfamiliar perspective can deepen appreciation when you try it in an ordinary choice.",
    "A pleasant explanation could be preferred before its assumptions are examined."
  ],
  [
    "Mercury|Saturn",
    "A clear question can help a guiding principle acquire a dependable everyday form.",
    "A patient method and a precise example can keep study useful and open to correction.",
    "A provisional understanding can support a modest next step while experience continues to refine it.",
    "The search for a complete explanation could postpone an attempt that would teach you more."
  ],
  [
    "Mercury|Rahu",
    "An unfamiliar view can widen the questions worth considering without replacing judgment.",
    "A different explanation becomes examinable when you say what could support or weaken it.",
    "One new account can be tried provisionally before you organise everything around it.",
    "The number of possible explanations could grow faster than the willingness to make a useful choice."
  ],
  [
    "Mercury|Ketu",
    "A direction can remain meaningful while one unanswered question stays open.",
    "A precise distinction can preserve an answerable question without requiring a complete account.",
    "One useful understanding can support an ordinary choice while its limits remain acknowledged.",
    "An incomplete answer could be treated as a reason to leave a worthwhile inquiry entirely."
  ],
  [
    "Jupiter|Venus",
    "A larger purpose can remain connected to the values that make ordinary life worth inhabiting.",
    "An appealing teaching can be appreciated while its meaning and limits are discussed.",
    "A hopeful possibility can acquire a sustainable form that includes enjoyment.",
    "A beautiful account of the future could make present differences easy to overlook."
  ],
  [
    "Jupiter|Saturn",
    "A meaningful principle can gain credibility through a commitment that can be sustained.",
    "A respected method can guide learning while an exception remains part of the discussion.",
    "A worthwhile aim can develop through realistic practice without a guarantee.",
    "Protecting a familiar structure could prevent a guiding belief from developing."
  ],
  [
    "Jupiter|Rahu",
    "A different worldview can widen meaning while remaining open to a demanding comparison.",
    "An unfamiliar guide can contribute perspective without being asked to supply every answer.",
    "One wider experience can reveal a meaningful possibility through what it actually makes available.",
    "An exceptional promise could be mistaken for evidence that an opportunity must succeed."
  ],
  [
    "Jupiter|Ketu",
    "A useful purpose can survive the release of a certainty that has become empty.",
    "A meaningful question can remain worth studying after a final answer becomes less important.",
    "A simple expression of purpose can remain worthwhile without an ideal setting.",
    "Letting go of an explanation could be mistaken for losing every meaningful direction."
  ],
  [
    "Venus|Saturn",
    "A freely chosen value can become more dependable through a small consistent practice.",
    "Patience can make room to examine an agreeable teaching before relying on it.",
    "A modest recurring pleasure can give a wider possibility a sustainable place in life.",
    "A worthwhile practice could become an obligation that no longer includes a separate preference."
  ],
  [
    "Venus|Rahu",
    "A different perspective can reveal an unfamiliar expression of something you value.",
    "An appealing new account can remain interesting while you check what is actually offered.",
    "A different experience can broaden enjoyment without having to transform your whole identity.",
    "Novelty could become the measure of whether an ordinary possibility still counts."
  ],
  [
    "Venus|Ketu",
    "A value can remain meaningful when it requires less performance or approval.",
    "Quiet appreciation can make room for a question that a pleasant answer does not settle.",
    "One simple pleasure can give meaning an ordinary expression without requiring a perfect outlook.",
    "A quieter preference could be mistaken for evidence that the whole direction has lost value."
  ],
  [
    "Saturn|Rahu",
    "A dependable practice can give an unfamiliar view a fair and patient hearing.",
    "One different method can be tried carefully before a familiar structure is replaced.",
    "A manageable commitment can make exploration possible without promising a breakthrough.",
    "Freedom and discipline could become competing tests neither approach can satisfy."
  ],
  [
    "Saturn|Ketu",
    "A useful principle can keep its practical form after an empty obligation is released.",
    "A stopping point can preserve patient study without requiring a final answer to everything.",
    "A simple commitment can retain purpose while unnecessary performance falls away.",
    "Releasing an empty duty could feel like abandoning the whole foundation."
  ],
  [
    "Rahu|Ketu",
    "A different worldview can be explored without turning it into another performance of certainty.",
    "An unfamiliar question can remain interesting while its unanswerable claims stay open.",
    "One freely chosen experience can remain meaningful without becoming an exceptional new identity.",
    "Rejecting the familiar and pursuing the unusual could leave too little time to understand either."
  ]
];
  const pairs=Object.fromEntries(pairData.map(([key,meaning,learning,possibility,risk])=>[key.split('|').sort().join('|'),{meaning,risk}]));
  const titles=['What gives life direction','Learning and receiving guidance','Faith and wider possibilities'];
  const ids=['a-guiding-direction','learning-and-guidance','faith-and-possibility'];
  const voices=Object.fromEntries(Object.entries(profiles).map(([name,p])=>[name,{...p,gift:p.gifts[0],risk:p.costs[0]}]));
  const flags=p=>{const c=p.condition;return [...(c.ownSign?['own']:[]),...(c.dignity==='exalted'?['exalted']:[]),...(c.relationship==='friendly'?['friendly']:[]),...(c.dignity==='debilitated'?['debilitated']:[]),...(c.relationship==='enemy'?['enemy']:[]),...(c.combustion?['combust']:[]),...(c.retrograde?['retrograde']:[])];};
  const pressure=p=>flags(p).some(f=>['debilitated','enemy','combust'].includes(f));
  const conditionWords={
  "own": [
    [
      "refine a familiar principle",
      "repeat a belief on habit alone"
    ],
    [
      "use a familiar method while staying open to feedback",
      "assume familiarity makes a teaching complete"
    ],
    [
      "draw on an available source of direction",
      "require a familiar form before exploring a possibility"
    ]
  ],
  "exalted": [
    [
      "use a capable expression with judgment",
      "expect a guiding strength to settle every decision"
    ],
    [
      "remain capable and open to correction",
      "assume ability removes the need to listen"
    ],
    [
      "use confidence while considering actual conditions",
      "expect a strong intention to guarantee a result"
    ]
  ],
  "friendly": [
    [
      "accept support for a considered choice",
      "assume a welcoming setting confirms every belief"
    ],
    [
      "let encouragement make a genuine question easier",
      "prefer the explanation others readily approve"
    ],
    [
      "use goodwill to explore at a human pace",
      "treat encouragement as a promise of success"
    ]
  ],
  "debilitated": [
    [
      "find a workable way to express a principle",
      "judge your worth instead of supporting the need"
    ],
    [
      "give a difficult question an appropriate method",
      "treat difficulty learning as proof you should not ask"
    ],
    [
      "give a promising direction realistic support",
      "ask endurance to replace the support that is missing"
    ]
  ],
  "enemy": [
    [
      "adapt a belief’s expression without losing its purpose",
      "adapt until your own principle is hard to hear"
    ],
    [
      "translate a question without correcting it into silence",
      "accept a form of guidance in which your question disappears"
    ],
    [
      "change the approach while preserving what matters",
      "adjust until the opportunity no longer includes your preference"
    ]
  ],
  "combust": [
    [
      "allow a quieter doubt to have a place beside conviction",
      "display certainty while a useful question goes unheard"
    ],
    [
      "separate learning from the pressure to sound authoritative",
      "defend an impressive answer before understanding it"
    ],
    [
      "take an honest step without needing to appear certain",
      "ask a new possibility to prove your standing"
    ]
  ],
  "retrograde": [
    [
      "revisit a belief with an actual revision",
      "reopen a principle without changing how you examine it"
    ],
    [
      "return to an assumption and notice what learning has changed",
      "repeat a question without considering the answer"
    ],
    [
      "let a familiar possibility be approached differently",
      "return to a possibility with unchanged expectations"
    ]
  ],
  "neutral": [
    [
      "learn from what the actual choice requires",
      "seek a fixed verdict before considering the situation"
    ],
    [
      "judge a teaching through the question and its answer",
      "supply an answer before listening to the guidance"
    ],
    [
      "consider what a possibility actually offers",
      "decide the outcome before taking part"
    ]
  ]
};
  function condition(p,i){const fs=flags(p);return {support:join((fs.length?fs:['neutral']).map(f=>conditionWords[f][i][0])),cost:join((fs.length?fs:['neutral']).map(f=>conditionWords[f][i][1]))};}
  const shortConditions={
  "own": [
    [
      "refine a familiar principle",
      "repeat a belief automatically"
    ],
    [
      "keep a familiar method open",
      "assume familiarity proves understanding"
    ],
    [
      "use a familiar strength",
      "require a familiar outcome"
    ]
  ],
  "exalted": [
    [
      "use ability with judgment",
      "expect certainty from capability"
    ],
    [
      "remain capable and teachable",
      "stop listening because you feel capable"
    ],
    [
      "use confidence realistically",
      "expect intention to guarantee results"
    ]
  ],
  "friendly": [
    [
      "accept support for a choice",
      "treat approval as confirmation"
    ],
    [
      "welcome encouragement and questions",
      "prefer the readily approved answer"
    ],
    [
      "explore with available support",
      "treat encouragement as a guarantee"
    ]
  ],
  "debilitated": [
    [
      "seek appropriate support",
      "turn difficulty into self-judgment"
    ],
    [
      "support a difficult question",
      "judge yourself for needing help"
    ],
    [
      "give possibility realistic support",
      "substitute endurance for support"
    ]
  ],
  "enemy": [
    [
      "adapt without losing purpose",
      "adapt until purpose disappears"
    ],
    [
      "keep the question audible",
      "correct the question into silence"
    ],
    [
      "preserve an honest preference",
      "adjust until your preference disappears"
    ]
  ],
  "combust": [
    [
      "make room for honest doubt",
      "perform certainty before considering"
    ],
    [
      "learn without displaying authority",
      "defend an answer before understanding"
    ],
    [
      "take an unpolished first step",
      "use possibility to prove your standing"
    ]
  ],
  "retrograde": [
    [
      "revisit with a real revision",
      "reopen without reconsidering"
    ],
    [
      "learn from a returning question",
      "repeat without hearing the answer"
    ],
    [
      "approach a possibility differently",
      "return with unchanged expectations"
    ]
  ],
  "neutral": [
    [
      "learn from actual experience",
      "decide before considering the situation"
    ],
    [
      "listen to the actual answer",
      "answer before listening"
    ],
    [
      "consider what is actually offered",
      "decide the outcome before participating"
    ]
  ]
};
  function summarize(ps,i,compact=false){
    const groups=new Map(),natural=a=>a.length<2?(a[0]||''):a.length===2?`${a[0]} and ${a[1]}`:a.slice(0,-1).join(', ')+`, and ${a.at(-1)}`;
    for(const p of unique(ps)){
      const fs=flags(p),key=(fs.length?fs:['neutral']).join('|');
      if(!groups.has(key))groups.set(key,{flags:fs.length?fs:['neutral'],owners:[]});
      groups.get(key).owners.push(profiles[p.name].tag);
    }
    const entries=[...groups.values()];
    return {support:entries.map(g=>`${compact?`${cap(natural(g.owners))} ${g.owners.length>1?'benefit':'benefits'} when you`:`For ${natural(g.owners)}, a useful response is to`} ${natural(g.flags.map(f=>shortConditions[f][i][0]))}`).join('. '),cost:entries.map(g=>`${compact?`${cap(natural(g.owners))} may`:`With ${natural(g.owners)}, you may`} ${natural(g.flags.map(f=>shortConditions[f][i][1]))}`).join('. ')};
  }
  const pairLenses=Object.fromEntries(pairData.map(([key,meaning,learning,possibility])=>[key.split('|').sort().join('|'),[learning,possibility]]));
  const roleLessons=[
  [
    "choosing a direction that still includes your own judgment",
    "asking a personal question without making it a test of identity",
    "taking one self-directed step into a wider possibility"
  ],
  [
    "giving a principle a place among the values and resources you can sustain",
    "checking the practical assumptions behind a teaching",
    "matching a promising possibility with what is actually available"
  ],
  [
    "putting a guiding idea into one honest attempt",
    "letting a specific question and its feedback develop understanding",
    "giving a wider view an ordinary expression through practice"
  ],
  [
    "respecting an inherited belief while allowing your own understanding to develop",
    "asking about a familiar custom without deciding what it must mean for everybody",
    "keeping a source of private comfort while exploring beyond the familiar"
  ],
  [
    "letting personal interest give a meaningful direction a beginning",
    "allowing curiosity and enjoyment to become reasons to learn",
    "making room for a wider possibility without requiring a performance of talent"
  ],
  [
    "giving an ideal a workable daily form",
    "checking whether a method helps you learn the actual lesson",
    "choosing a pace and commitment that make continued effort possible"
  ],
  [
    "allowing a guiding principle to include another person’s separate view",
    "asking what another perspective adds before deciding who is right",
    "making a shared possibility something both people can help shape"
  ],
  [
    "letting a principle coexist with what it cannot yet explain",
    "distinguishing a meaningful question from a claim that settles everything",
    "keeping a useful direction while an outcome remains uncertain"
  ],
  [
    "choosing a useful principle and letting experience refine it",
    "receiving guidance without giving away judgment",
    "meeting possibility with hope and attention to actual conditions"
  ],
  [
    "connecting purpose with a responsibility you can actually take up",
    "making room for learning while remaining willing to be accountable",
    "giving an inspiring aim a realistic next task"
  ],
  [
    "belonging to a meaningful aspiration while retaining a separate voice",
    "asking an honest question without making agreement the price of inclusion",
    "finding a useful contribution to a possibility you can help shape"
  ],
  [
    "allowing quiet and unfamiliar experience to clarify what matters",
    "giving reflection a real question without requiring a perfect setting",
    "keeping an ordinary form of participation while your perspective develops"
  ]
];
  function roleReading(p,i){
    const hs=p.ruledHouses.filter(h=>h!==9),tag=profiles[p.name].tag;
    if(!hs.length)return {paragraph:'',resource:'',cost:'',houses:[]};
    const meanings=hs.map(h=>roleLessons[h-1][i]);
    return {houses:hs,brief:`${cap(tag)} also connects this with ${join(meanings)}.`,paragraph:`Your ${tag} also carries a concern about ${join(hs.map(h=>contexts[h-1].area))}. Here, ${join(meanings)} matters.`,resource:`${tag} can support ${join(meanings)}`,cost:`${tag} can be pulled into ${join(hs.map(h=>contexts[h-1].cost))}`};
  }
  function routeReading(p,n,i){
    const as=n.aspects.find(q=>q.name===p.name),tag=profiles[p.name].tag;
    const house=!!as?.targets.includes('house 9'),lord=!!as?.targets.includes('house 9 lord');
    const occupant=n.occupants.some(q=>q.name===p.name)||(p.house===9&&n.companions.some(q=>q.name===p.name));
    const companion=n.companions.some(q=>q.name===p.name),host=p.name===n.dispositor.name&&p.name!==n.ruler.name,links=[];
    if(occupant)links.push(['has a direct place in what gives you direction','belongs directly in your encounter with learning or guidance','enters directly into how you meet a wider possibility'][i]);
    else if(companion)links.push(['is present inside the same guiding choice','joins the central learning question','takes part in the same exploration'][i]);
    if(host)links.push(['supports how a principle finds expression','supports how guidance becomes usable','helps a possibility find an ordinary form'][i]);
    if(house&&lord)links.push(['links the setting for a guiding choice with the way you make it','links the guidance available with the way you learn from it','links the possibilities around you with the way you approach them'][i]);
    else if(house)links.push(['bears on the circumstances in which you choose a direction','bears on the guidance and examples available to you','bears on the conditions in which a wider possibility is encountered'][i]);
    else if(lord)links.push(['shapes how you express a principle','shapes how you question and receive guidance','shapes how you take part in an opportunity'][i]);
    if(!links.length)return {paragraph:'',resource:'',cost:'',targets:[],kinds:[]};
    const support=house&&lord?['connect a considered principle with the choice in front of you','compare a teaching with the way you understand and use it','match a promising possibility with a thoughtful response'][i]:house?['notice what the actual choice asks of a principle','consider the examples and guidance the setting provides','recognise a possibility through what is actually available'][i]:lord?['express a view while remaining open to another answer','revise the way you listen and ask','adapt the first step as the possibility becomes clearer'][i]:['give this need a clear place in the choice','give this need room inside the learning','give this need a workable form of exploration'][i];
    const risk=house&&lord?['treat a difficult choice as a verdict on your entire direction','confuse a limited teaching with a failure of your own judgment','require the whole setting to confirm your hope before participating'][i]:house?['treat an unwelcoming setting as proof that no direction is possible','judge every source through one disappointing example','expect an opportunity to arrive in an ideal form'][i]:lord?['defend a familiar answer instead of considering the choice','repeat a way of learning after it stops helping','ask one response to handle every unfamiliar possibility'][i]:profiles[p.name].costs[i];
    return {paragraph:`${cap(tag)} ${join(links)}.`,resource:`${tag} can ${support}`,cost:`With ${tag}, you may ${risk}`,targets:as?.targets||[],kinds:[...(occupant?['occupant']:[]),...(companion?['companion']:[]),...(host?['dispositor']:[]),...(as?['aspect']:[])]};
  }
  function routeSummary(ps,n,i){
    const groups=new Map();for(const p of ps){const r=routeReading(p,n,i),key=JSON.stringify([r.targets,r.kinds]);if(!groups.has(key))groups.set(key,{route:r,owners:[]});groups.get(key).owners.push(profiles[p.name].tag);}
    return [...groups.values()].map(({route,owners})=>{const first=cap(owners[0]),all=owners.length<2?owners[0]:owners.length===2?owners.join(' and '):owners.slice(0,-1).join(', ')+', and '+owners.at(-1),verbs={shapes:'shape',links:'link',bears:'bear',supports:'support',enters:'enter',belongs:'belong',has:'have',is:'are',helps:'help',joins:'join',takes:'take'};let paragraph=route.paragraph.replace(first,cap(all));if(owners.length>1)paragraph=paragraph.replace(/\b(shapes|links|bears|supports|enters|belongs|has|is|helps|joins|takes)\b/g,v=>verbs[v]);return {...route,owners:[...owners],paragraph,resource:route.resource.replace(owners[0],all),cost:route.cost.replace(owners[0],all)};});
  }
  function sourceContext(ps){
    const groups=new Map();for(const p of ps){if(!groups.has(p.house))groups.set(p.house,[]);groups.get(p.house).push(profiles[p.name].tag);}
    return [...groups].map(([house,tags])=>`${tags.length<2?tags[0]:tags.length===2?tags.join(' and '):tags.slice(0,-1).join(', ')+', and '+tags.at(-1)} through ${contexts[house-1].area}`);
  }
  // Reading order follows the route into this chapter, without assigning a strength score.
  function supportingOrder(ps,n){
    const route=p=>n.aspects.find(q=>q.name===p.name)?.targets.length===2?0:n.occupants.some(q=>q.name===p.name)?1:p.name===n.dispositor.name?2:3;
    return [...ps].sort((a,b)=>route(a)-route(b)||a.name.localeCompare(b.name));
  }
  function supportingMoment(p,i){
    if(!p)return '';
    const fs=flags(p),active=fs.length?fs:['neutral'],v=profiles[p.name],a=contexts[p.house-1];
    const support=join(active.map(f=>shortConditions[f][i][0])),cost=join(active.map(f=>shortConditions[f][i][1]));
    const scene=[`A further memory question concerns ${v.tag} through ${a.area}: was there room to ${support}, or did you ${cost}?`,
      `In the same situation, ${v.tag} brings in ${a.area}. There is room to ${support}; a difficult turn would be to ${cost}.`,
      `A next step could give ${v.tag} a useful place through ${a.area}: ${support}, while noticing the temptation to ${cost}.`][i];
    return `${scene} ${roleReading(p,i).brief||''}`.trim();
  }
  function pairReading(a,b,i){
    const key=[a.name,b.name].sort().join('|'),pair=pairs[key];
    const meaning=i===0?pair.meaning:pairLenses[key][i-1];
    const risk=i===0?pair.risk:`${cap(profiles[a.name].costs[i])} could make ${profiles[b.name].costs[i]} more tempting.`;
    return {meaning,risk,response:`${cap(profiles[a.name].choices[i])}, then ${profiles[b.name].choices[i]}.`,condition:`For ${profiles[a.name].tag}, ${condition(a,i).support}; for ${profiles[b.name].tag}, ${condition(b,i).support}.`};
  }
  function roles(p){const others=p.ruledHouses.filter(h=>h!==9&&h!==p.house);return others.length?`The same need also concerns ${join(others.map(h=>contexts[h-1].area))}.`:'';}
  function dependency(n,i){
    const p=n.dispositor,a=contexts[p.house-1],v=profiles[p.name],tag=profiles[n.ruler.name].tag,c=condition(p,i);
    const goal=['a principle you can freely stand behind','guidance you can understand and examine','a hopeful possibility you can actually explore'][i];
    const value=['choosing a direction','receiving or questioning a teaching','considering what an opportunity asks for'][i];
    const own=['let a familiar principle develop through experience','use a familiar method while remaining willing to listen','draw on a familiar source of direction without predicting the result'][i];
    const ownRisk=['letting a familiar answer decide every choice','confusing a familiar method with a complete understanding','waiting for a possibility to match a familiar expectation'][i];
    if(p.name===n.ruler.name){const extra=flags(p).filter(f=>f!=='own').map(f=>conditionWords[f][i][0]);return {paragraph:`For ${goal}, you can ${own}.${extra.length?' '+cap(tag)+' can '+join(extra)+'.':''}`,resource:`${tag} can ${own}`,cost:`${tag} can become caught in ${ownRisk}`};}
    return {paragraph:`Finding ${goal} depends partly on ${v.tag}, through ${a.area}. This matters when ${value}: ${v.choices[i]}. ${cap(v.tag)} can ${c.support}.`,resource:`${tag} can ${['choose with support from','learn through','explore with room for'][i]} ${a.gift}`,cost:`${tag} can ${['lose a personal choice through','lose a useful question through','lose a realistic first step through'][i]} ${a.cost}`};
  }
  function geometry(n){return [n.exchange?`Two needs support each other in both directions: ${profiles[n.ruler.name].tag} depends on ${profiles[n.dispositor.name].tag}, while that support also asks for ${profiles[n.ruler.name].tag}. A useful development in one part can help the other.`:'',n.rulerAspectsHouse?`What you learn through ${contexts[n.ruler.house-1].area} can return to the way you choose and live by a principle, rather than remaining a separate interest.`:''].filter(Boolean);}
  function contribution(p,i,n){
    const v=profiles[p.name],a=contexts[p.house-1],c=condition(p,i),direct=n.occupants.some(q=>q.name===p.name)||n.companions.some(q=>q.name===p.name&&p.house===9);
    const route=p.name===n.ruler.name?'The central question':direct?'A need with a direct place in this search for direction':p.name===n.dispositor.name?'A source of support for this question':n.companions.some(q=>q.name===p.name)?'Another need inside the same guiding choice':'An influence arriving from another part of life';
    return {name:p.name,paragraph:`${route} involves ${v.need}, through ${a.area}. ${cap(v.gifts[i])} can help; a possible overuse is ${v.costs[i]}. ${roleReading(p,i).paragraph} ${routeReading(p,n,i).paragraph} ${cap(c.support)} is useful here.`,resource:`${cap(v.gifts[i])}, while ${a.gift}; ${c.support}.`,cost:`${cap(v.costs[i])}, particularly through ${a.cost}; ${c.cost}.`,choice:`${cap(v.choices[i])}.`};
  }
  function periodReading(period,chart,n,mode){
    if(!period)return null;
    const names=[...new Set([period.major,period.minor])],connections=names.map(name=>{
      const p=chart.planets.find(p=>p.name===name),as=n.aspects.find(q=>q.name===name);
      const relation=name===n.ruler.name?'ninth-house lord':n.companions.some(q=>q.name===name)?'same-sign companion':p.house===9?'ninth-house occupant':as?`aspect to ${join(as.targets)}`:name===n.dispositor.name?'immediate dispositor':null;
      return {name,connected:!!relation,relation,planet:{...p,condition:A.condition(chart,p)},text:`${name}: ${p.sign}, house ${p.house}; ${S.conditionText({...p,condition:A.condition(chart,p)})}. ${relation||'No direct ninth-house connection'}.`};
    });
    const direct=connections.filter(p=>p.connected),i=mode==='past'?0:mode==='present'?1:2;
    const opening=mode==='past'?'Compare these dates with actual memories of learning, guidance, or developing a view.':mode==='present'?'For the current period, consider how this need appears in learning or a choice of direction.':'For the next period, consider one way to explore or put a principle into practice.';
    const body=direct.length?`${opening} ${direct.map(({planet:p})=>`The focus on ${profiles[p.name].tag} concerns ${contexts[p.house-1].area}. A useful response is to ${profiles[p.name].choices[i]}; ${condition(p,i).support}.`).join(' ')}${direct.length===2?` ${pairReading(direct[0].planet,direct[1].planet,i).meaning}`:''} These dates do not establish an event or its outcome.`:'These dates have no direct connection to this chapter in the factors used here. They do not justify a specific story about luck, a teacher, travel, or a future outcome.';
    return {label:`${period.major} / ${period.minor}`,range:`${S.day(period.start)} – ${S.day(period.end)}`,body,basis:connections.map(p=>p.text).join(' '),connections};
  }
  function bridge(chart,n,graph){
    const paragraphs=['The earlier chapters explore how you take part in life. This chapter asks what guides your choices, how you learn from other perspectives, and how hope can have a realistic place in what you do.'],ids=[graph.rootRole,graph.rootPlace];
    for(const [house,label] of [[1,'your own voice'],[4,'inherited beliefs and belonging'],[5,'personal interests and learning'],[8,'questions that remain uncertain']]){
      const a=A.houseNetwork(chart,house).ruler,b=n.ruler;let text;
      if(a.name===b.name)text=`A shared underlying need connects ${label} with finding direction, through ${contexts[b.house-1].area}.`;
      else if(a.signIndex===b.signIndex)text=`Questions about ${label} and a guiding principle meet in the same setting, through ${contexts[b.house-1].area}. Learning there can matter in both parts of life.`;
      else if(A.rulers[a.signIndex]===b.name&&A.rulers[b.signIndex]===a.name)text=`Support can move in both directions between ${label} and finding a meaningful direction. One part can help the other become more workable.`;
      else if(a.house===9||b.house===house||n.aspects.some(p=>p.name===a.name)||A.houseNetwork(chart,house).aspects.some(p=>p.name===b.name))text=`There is a direct connection here with ${label}. It is worth asking how a useful principle can include that part of experience.`;
      else continue;
      const id=graph.fact(`chapter:${house}:connection`,'chapter connection',`${a.name}, lord of house ${house}, is in ${a.sign}, house ${a.house}. ${b.name}, ninth-house lord, is in ${b.sign}, house ${b.house}. ${text}`);ids.push(id);paragraphs.push(text);
    }
    if(paragraphs.length===1)paragraphs.push('No direct connection to those earlier questions is represented by the links used here. This chapter can keep its own focus on meaning, learning, and perspective.');
    return {title:'The direction you can put into practice',paragraphs,evidence:graph.evidenceText(ids)};
  }
  function compose(chart,asOf=new Date()){
    const n=A.houseNetwork(chart,9),lord=n.ruler,v=profiles[lord.name],a=contexts[lord.house-1];
    const graph=G.collect({chart,network:n,houses:S.houses,voices:S.voices,pairFor:S.pairFor,conditionText:S.conditionText,roleLabel:S.roleLabel});
    const cluster=[lord,...[...n.companions].sort((a,b)=>a.name.localeCompare(b.name))],related=unique([...cluster,...graph.relationships.map(r=>r.planet),n.dispositor]);
    const report={houseNumber:9,network:n,relational:{...graph},factors:[]};
    report.influenceConditions=C.build(report,{house:9,voices,houses:contexts,conditionText:S.conditionText,roleLabel:S.roleLabel,includeOccupants:true,occupantScene:p=>profiles[p.name].turn});
    const secondary=related.filter(p=>!cluster.some(q=>q.name===p.name)),supporting=supportingOrder(secondary,n)[0]||null;
    const calm=!related.some(pressure),primary=cluster[1]||(n.dispositor.name!==lord.name?n.dispositor:null)||supporting;
    const lead=primary?pairReading(lord,primary,0):null;
    const question=`How can ${join(cluster.map(p=>profiles[p.name].need))} help you choose a direction while remaining open to learning?`;
    const placement=`The ninth-house lord, ${lord.name}, is in ${lord.sign}, house ${lord.house}${n.companions.length?`, with ${join(n.companions.map(p=>p.name))}`:''}.`;
    report.combinations=graph.pairs.map(pair=>{
      const x=cluster.find(p=>p.name===pair.a),y=cluster.find(p=>p.name===pair.b),p=pairReading(x,y,0);
      return {...pair,involvesLord:[pair.a,pair.b].includes(lord.name),interpretation:`${pair.a} and ${pair.b} share ${lord.sign}, house ${lord.house}. ${p.meaning} ${p.condition} ${roles(x)} ${roles(y)}`,resource:`${p.meaning} ${cap(summarize([x,y],0).support)}.`,cost:`${p.risk} ${cap(summarize([x,y],0).cost)}.`,evidence:graph.evidenceText([...pair.evidenceIds,`condition:${x.name}`,`condition:${y.name}`])};
    });
    report.overlappingRoutes=graph.relationships.filter(r=>r.kinds.includes('aspect')&&r.kind!=='aspect');
    const uncertainties='This is an authored symbolic reflection on meaning, learning, and direction. It does not establish a religion, the character of a parent or teacher, spiritual rank, fortunate or unfortunate events, or guaranteed outcomes in travel or study. Full strength calculations, transits, divisional charts, and longer dispositor chains are not included.';
    const evidence=graph.evidenceText(graph.facts.map(f=>f.id));
    const roleThreads=cluster.map(p=>roles(p)).filter(Boolean);
    report.insights=titles.map((title,i)=>{
      const balance=summarize(related,i,true),detailedBalance=summarize(related,i),dep=dependency(n,i),p=primary?pairReading(lord,primary,i):null;
      const intro=[`A choice involving ${a.area} can ask for ${v.need}. ${cap(v.gifts[0])} can give it a considered direction.`,
        `Learning through ${a.area} can involve ${v.gifts[1]}. A useful teaching leaves room for a question you can genuinely ask.`,
        `A wider possibility involving ${a.area} can invite ${v.gifts[2]}. Hope becomes more useful when you can consider what the actual situation offers.`][i];
      const specific=[`${cluster.length>1?'The same choice also includes '+join(cluster.slice(1).map(p=>profiles[p.name].gifts[0]))+'.':'A meaningful principle can have one ordinary expression.'} A guiding principle may be religious, spiritual, philosophical, or expressed through an ordinary commitment. ${cap(v.choices[0])}.`,
        `Guidance may come through study, a teacher, a tradition, or an unfamiliar perspective. Your part in learning is to ${v.choices[1]}.`,
        `${cluster.length>1?'Other needs in this exploration involve '+join(cluster.slice(1).map(p=>profiles[p.name].gifts[2]))+'.':'Exploration can begin with one ordinary choice.'} Wider horizons may include study, a journey, a different community, or a fresh perspective on a familiar situation. ${cap(v.choices[2])}.`][i];
      const secondary=related.filter(p=>!cluster.some(q=>q.name===p.name));
      const roleEffects=cluster.map(q=>roleReading(q,i)),external=related.filter(q=>q.name!==lord.name&&n.aspects.some(x=>x.name===q.name)),routes=routeSummary(external,n,i);
      const paragraphs=[intro,p?p.meaning:[`A principle gains substance when you can ${v.choices[0]}.`,`A useful teaching gives you room to ${v.choices[1]}.`,`Hope has a practical expression when you can ${v.choices[2]}.`][i],specific,...roleEffects.map(r=>r.brief).filter(Boolean),...(supporting&&roleReading(supporting,i).brief?[roleReading(supporting,i).brief]:[]),dep.paragraph,...routes.map(r=>r.paragraph),...geometry(n)];
      if(i===1&&secondary.length)paragraphs.push(`The wider context includes ${join(sourceContext(secondary))}.`);
      const expanded=[...roleThreads,...roleEffects.map(r=>r.paragraph).filter(Boolean),...related.map(p=>{const t=contribution(p,i,n);return `${t.paragraph} ${t.choice}`;}),...graph.pairs.map(pair=>{const x=cluster.find(p=>p.name===pair.a),y=cluster.find(p=>p.name===pair.b),q=pairReading(x,y,i);return `${q.meaning} ${q.risk} ${q.response} ${q.condition}`;})];
      return {id:ids[i],title,paragraphs,interpretation:paragraphs.join(' '),resource:`${cap(v.gifts[i])}. ${cap(balance.support)}. ${roleEffects[0].resource?cap(roleEffects[0].resource)+'. ':''}${n.dispositor.name!==lord.name?cap(dep.resource)+'.':''}${routes.length?' '+routes.map(r=>cap(r.resource)+'.').join(' '):''}`,cost:`${cap(v.costs[i])}. ${cap(balance.cost)}. ${roleEffects[0].cost?cap(roleEffects[0].cost)+'. ':''}${n.dispositor.name!==lord.name?cap(dep.cost)+'.':''}${routes.length?' '+routes.map(r=>cap(r.cost)+'.').join(' '):''}`,example:p?p.response:`${cap(v.choices[i])}.`,evidence,limits:uncertainties,expanded:{paragraphs:expanded,resource:`${p?p.meaning:cap(v.gifts[i])+'.'} ${roleEffects[0].resource?cap(roleEffects[0].resource)+'. ':''}${cap(detailedBalance.support)}. ${n.dispositor.name!==lord.name?cap(dep.resource)+'.':''}${routes.length?' '+routes.map(r=>cap(r.resource)+'.').join(' '):''}`,cost:`${p?p.risk:cap(v.costs[i])+'.'} ${roleEffects[0].cost?cap(roleEffects[0].cost)+'. ':''}${cap(detailedBalance.cost)}. ${n.dispositor.name!==lord.name?cap(dep.cost)+'.':''}${routes.length?' '+routes.map(r=>cap(r.cost)+'.').join(' '):''}`}};
    });
    for(const insight of report.insights){insight.resource=insight.resource.replace(/\s{2,}/g,' ').trim();insight.cost=insight.cost.replace(/\s{2,}/g,' ').trim();}
    report.factors=graph.relationships.map(r=>{const p=r.planet,t=contribution(p,0,n);return {name:p.name,kind:r.kind,narrative:`${r.kinds.join(' / ')}: ${p.name}, ${p.sign}, house ${p.house}; ${S.roleLabel(p)}; ${S.conditionText(p)}. ${t.paragraph}`,evidence:graph.evidenceText(r.evidenceIds).map(f=>f.text).join(' '),strength:{body:t.resource},challenge:{body:t.cost}};});
    const technicalOverlaps=report.overlappingRoutes.map(r=>`${r.planet.name} also aspects ${join(r.targets)}; the routes belong to one contributor.`);
    technicalOverlaps.forEach(text=>graph.fact(`overlap:${text.split(' ')[0]}`,'overlapping routes',text));
    report.insights.forEach(i=>i.evidence=graph.evidenceText(graph.facts.map(f=>f.id)));
    report.title=`${cap(v.tag)} and direction: ${a.area}`;report.quote=question;report.prompt=question;
    report.centralTension={title:'A direction you can stand behind and keep developing',body:`In ${a.area}, the central question is how to ${v.choices[0]}.${lead?' '+lead.meaning:''} ${roleReading(lord,0).brief||''}`,evidence};
    report.groupTheme={title:report.title,signature:cluster.map(p=>p.name).sort().join('|'),question,turn:cluster.map(p=>profiles[p.name].turn).join(' '),response:cluster.map(p=>profiles[p.name].response).join(' ')};
    report.story=[placement,...related.map(p=>`${p.name}: ${S.roleLabel(p)}; ${S.conditionText(p)}. ${contexts[p.house-1].area}.`),...technicalOverlaps];
    report.strengths=report.insights.map(i=>({title:i.title,body:i.resource,basis:evidence.map(f=>f.text).join(' ')}));report.challenges=report.insights.map(i=>({title:i.title,body:i.cost,basis:evidence.map(f=>f.text).join(' ')}));
    report.relational={...report.relational,insights:report.insights,combinations:report.combinations,tension:report.centralTension,summary:`This reading follows a need for ${join(cluster.map(p=>profiles[p.name].need))} through ${a.area}. It explores considered principles, learning from guidance, and meeting wider possibilities with an open but realistic view.`,uncertainty:uncertainties};
    report.selectionNote='The lord and all same-sign companions anchor the reading. Direct occupants, incoming sign-based aspects, and the immediate dispositor contribute separately, with overlapping routes counted once. The leading interaction uses a companion, otherwise a separate immediate dispositor, otherwise a direct occupant or aspect source. Supporting context begins with a source connected to both the house and its lord, then a direct occupant, then the separate dispositor, then another aspect source. All pairs and contributors remain available in the detail; this reading order is not a measured strength ranking.';
    report.bridge=bridge(chart,n,graph);report.timing=A.vimshottari(chart,asOf);
    const turns=cluster.slice(1).map(p=>{const q=pairReading(lord,p,0);return `${calm?q.meaning:q.risk} ${q.response} For ${profiles[p.name].tag}, ${condition(p,0).support}. ${roles(p)}`;});
    const openings={Sun:area=>`You give your own view a place in the discussion about ${area}.`,Moon:area=>`You notice the feeling around ${area} without asking reassurance to settle the lesson.`,Mars:area=>`You consider one manageable attempt involving ${area} and what it could teach.`,Mercury:area=>`You put the question about ${area} into one specific example.`,Jupiter:area=>`A larger explanation involving ${area} remains open to an exception.`,Venus:area=>`You keep appreciation in the conversation about ${area} while including a separate preference.`,Saturn:area=>`You ask what a useful practice around ${area} would actually require.`,Rahu:area=>`An unfamiliar perspective involving ${area} receives an ordinary question about what supports it.`,Ketu:area=>`You name the part of ${area} that still feels meaningful and leave the empty performance aside.`};
    const paragraphs=[`The situation is ordinary: ${calm?a.calm:a.scene}. ${calm?'There is room to enjoy learning while keeping a question of your own.':'The suggestion is interesting, and your own understanding still has a place in it.'}`,lead?`${lead.meaning} ${calm?'':v.turn}`:`${calm?v.calm:v.turn}`,`${cap(summarize([lord],0).support)}. ${n.dispositor.name!==lord.name?dependency(n,0).paragraph:''} ${roles(lord)}`,...turns,...geometry(n),...secondary.map(p=>`${openings[p.name](contexts[p.house-1].area)} ${routeReading(p,n,1).paragraph} ${cap(profiles[p.name].choices[1])}; ${condition(p,1).support}.${p.name===supporting?.name?' '+(roleReading(p,1).brief||''):''}`),`Think of ${a.image}.`,...cluster.map(p=>profiles[p.name].response),calm?'A useful idea has found an ordinary expression. There is room to keep learning as you follow it.':'The direction has become more considered. You can try what is useful, keep your own judgment, and let experience refine what follows.'];
    report.portrait={title:report.title,role:'A possible moment of learning and choosing a direction',label:'An imagined illustration of represented chart themes, not a remembered event or a prediction.',tone:calm?'gentle':'reflective',groupSignature:report.groupTheme.signature,paragraphs,question,mirror:{gift:report.insights[0].resource,flaw:report.insights[0].cost,shift:lead?lead.response:`${cap(v.choices[0])}.`},connections:graph.facts.map(f=>({name:f.planet||'relationship',meaning:f.text}))};
    report.panels={
      past:{title:'How a guiding view became familiar',paragraphs:[`A question to compare with actual memory is ${a.past}. ${cap(v.gifts[0])} could have developed through ordinary study, encouragement, practice, or experience.`,...cluster.slice(1).map(p=>`Another question is whether there was room for ${profiles[p.name].need}.`),'The chart cannot recover what happened or tell you what a parent or teacher was like. Your memories can confirm, qualify, or contradict the reading.'],prompt:'Which ideas did you receive, and which have you come to choose for yourself?'},
      present:{title:'The question inside a useful teaching',paragraphs:[`Consider a moment when ${calm?a.calm:a.scene}. ${cap(v.choices[1])}.`,primary?pairReading(lord,primary,1).meaning:`${cap(v.gifts[1])} can give the learning direction.`,dependency(n,1).paragraph],prompt:'What is useful in this guidance, what needs a question, and what can you try in experience?'},
      future:{title:'A wider possibility with a realistic first step',paragraphs:[`One constructive direction would be ${v.gifts[2]}, through ${a.gift}. ${cap(v.choices[2])}.`,`The difficult possibility is ${v.costs[2]}, especially through ${a.cost}. Support and a different approach can remain available.`,...geometry(n),'These are possible choices over time. They do not predict good or bad fortune, a particular teacher, admission to study, or a journey.'],prompt:'Which next step reflects what matters while leaving you open to what experience can teach?'}
    };
    for(const [i,mode] of ['past','present','future'].entries()){const panel=report.panels[mode],balance=summarize(related,i);panel.paragraphs.push(`${cap(v.tag)} can ${condition(lord,i).support}. A possible difficult turn is ${v.costs[i]}. ${roleReading(lord,i).brief||''}`);if(supporting)panel.paragraphs.push(supportingMoment(supporting,i));panel.intro=panel.paragraphs.join(' ');panel.threads=related.map(p=>({name:p.name,text:`${contribution(p,i,n).paragraph} ${contribution(p,i,n).choice}`}));panel.period=report.timing?periodReading(report.timing[mode],chart,n,mode):null;}
    report.editorial={tone:calm?'gentle':'reflective',scope:'Meaning, belief, learning, guidance, faith, and wider possibilities; no assigned spiritual rank or promised fortune.'};
    return report;
  }
  root.AntaraNinthHouse={compose,contexts,profiles,voices,condition,summarize,pairReading,periodReading,dependency,roleReading,routeReading,routeSummary};
  if(typeof module!=='undefined')module.exports=root.AntaraNinthHouse;
})(typeof window!=='undefined'?window:globalThis);
