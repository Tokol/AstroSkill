/* Original fictional portraits selected by the personality tension, not by a birth-chart exception. */
(function(root){
  'use strict';
  const Conditions=root.AntaraInfluenceConditions||(typeof module!=='undefined'?require('./influence-conditions.js'):null);
  const Illustrations=root.AntaraIllustrations||(typeof module!=='undefined'?require('./illustrations.js'):null);
  const roleBeats={
    2:'A practical question about money or shared resources makes your preference harder to leave unspoken. What looks like a small choice also touches what you value.',
    3:'Someone needs your answer in plain words. You cannot resolve the whole exchange through private preparation; a usable message has to reach another person.',
    4:'You know that the decision will follow you into your private life. You cannot judge the agreement only by how reasonable it looks in the room.',
    5:'There is a personal idea inside the decision, something you would still care about without an audience. Remembering that makes your response more honest.',
    6:'A list of practical demands is growing beneath the discussion. You have to distinguish choosing a useful task from accepting a test of how much you can manage.',
    7:'Someone close to you will live with the result. That person’s needs matter, but they cannot be guessed at or used to make your preference disappear.',
    8:'A small line in the agreement changes who would carry the risk. You ask about it directly. A question that briefly makes the conversation uncomfortable can also make trust more possible.',
    9:'A principle you respect has become part of the answer. You ask whether it helps you understand this situation or merely makes the choice feel more certain.',
    10:'The result will be associated with a visible responsibility. You want your part in the work and your right to make decisions to be understood together.',
    11:'The choice also affects a shared hope. You want to remain part of it, but belonging cannot answer every question about what you personally want.',
    12:'Quiet time is part of the cost, though nobody has written it down. You include it in the decision instead of assuming it will somehow remain available.'
  };
  function build(report){
    const m=report.personality,n=report.network,lord=n.ruler,p=report.narrativeTheme?.profile||m.profile,scene=Illustrations.scenes[report.narrativeTheme?.id||m.id];
    const paragraphs=[`${scene.opening} ${m.setting[0]}, this is also a question of how you want to take part.`,scene.success];
    const primary=m.primary?.planet;
    if(primary){const role=primary.ruledHouses.find(h=>h!==1&&h!==lord.house);if(role&&roleBeats[role])paragraphs.push(roleBeats[role]);}
    if(m.tone==='gentle'){
      paragraphs.push(scene.gentle);
      if(lord.condition.ownSign||lord.condition.dignity==='exalted')paragraphs.push('The response feels familiar enough that you do not need to make a drama of it. The useful discovery is smaller: a strength can remain available without being used in exactly the same way every time.');
    }else{
      paragraphs.push(scene.stumble);
      const condition=m.modifiers.find(x=>['combustion','debilitation','enemy'].includes(x.id));
      if(condition?.id==='combustion')paragraphs.push(`Beneath the response is a need you have not yet stated: ${p.need}. Trying to make the contribution unmistakable has made that need harder to hear. Naming it will be more useful than turning up the force of the explanation.`);
      if(condition?.id==='debilitation')paragraphs.push('The first attempt has not worked as you intended. You can make that a verdict on yourself, or ask what conditions would make a more useful response possible. The second question leaves something you can actually try.');
      if(condition?.id==='enemy')paragraphs.push('Your first instinct and the situation’s demands do not quite match. Instead of correcting yourself into silence, you ask which part of your response needs translating and which part still deserves to be said.');
    }
    if(n.companions.length)paragraphs.push(report.storyGroup.turn,report.storyGroup.response);
    if(lord.condition.retrograde)paragraphs.push('Before deciding, you return to an earlier assumption and change one useful detail. You also set a point at which the review will end. Reconsideration can improve a response without postponing it indefinitely.');
    if(m.complexity==='extended')paragraphs.push('You cannot settle every question in this conversation. You decide which one needs an answer before the next step.');
    paragraphs.push(scene.choice,scene.ending);
    const relational=m.pair?` The additional resource is ${m.pair.gift.toLowerCase()}.`:'';
    const conditional=m.modifiers[0]?` ${m.modifiers[0].text}`:'';
    const mirror={
      gift:`The resource to recognise is ${p.resource}. It serves the need for ${p.need}.${relational} Look for a specific moment when that combination helped; the label alone is not evidence.`,
      flaw:`The possible difficult turn is ${p.risk}. A revealing trigger is when ${p.trigger}. The cost could be ${p.cost}.${m.tone==='gentle'?' In a straightforward, supported case this may be a small adjustment to notice, rather than a struggle to assume.':conditional}`,
      shift:`${p.experiment} ${p.observe}`
    };
    const connections=[{name:lord.name,meaning:m.basis},...report.factors.map(f=>({name:f.name,meaning:f.evidence}))];
    return Conditions.decoratePortrait({title:p.title,role:'Picture a possible situation',label:'This scene is fictional: a way to explore the pattern, not a claim about your past or future.',paragraphs,mirror,question:p.question,connections,arc:m.id,complexity:m.complexity,tone:m.tone,feedback:{strength:`Recall one actual moment when ${p.resource} helped. What did you do, and what made that response useful?`,pressure:`Recall a moment when ${p.risk} felt familiar. Was the trigger present, or is another explanation more convincing?`,neither:'Which response in the scene would be unlike you? A counterexample is useful: your experience can revise or reject the interpretation.'}},report);
  }
  root.AntaraPortrait={build};
  if(typeof module!=='undefined')module.exports=root.AntaraPortrait;
})(typeof window!=='undefined'?window:globalThis);
