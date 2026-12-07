/* Shared chapter context and sampled birth-time sensitivity, kept in memory. */
(function(root){
  'use strict';
  const titles=['Personality and Sense of Self','Values and Security','Courage and Expression','Home and Belonging','Creativity, Joy and Personal Meaning','Daily Life, Effort and Wellbeing','Partnership, Reciprocity and Agreements','Change and Vulnerability','Meaning, Belief and Direction','Work, Responsibility and Your Place in the World','Aspirations, Community and What You Gain','Rest, Release and the Inner World'];
  const engines=()=>[root.AntaraSynthesis,root.AntaraSecondHouse,root.AntaraThirdHouse,root.AntaraFourthHouse,root.AntaraFifthHouse,root.AntaraSixthHouse,root.AntaraSeventhHouse,root.AntaraEighthHouse,root.AntaraNinthHouse,root.AntaraTenthHouse,root.AntaraEleventhHouse,root.AntaraTwelfthHouse];
  const periodKey=t=>t?`${t.present.major} / ${t.present.minor}`:'Unavailable before birth';
  const conditionKey=p=>{const c=p.condition;return [c.dignity,c.ownSign,c.relationship,c.combustion,c.retrograde];};
  function signature(n,chart){
    const planet=p=>[p.name,p.sign,p.house,conditionKey(p)];
    return {
      placement:JSON.stringify([planet(n.ruler),planet(n.dispositor),n.exchange,n.rulerAspectsHouse]),
      relationships:JSON.stringify([n.companions.map(planet),n.occupants.map(planet),n.aspects.map(p=>[...planet(p),p.targets])]),
      ...(chart&&n.targetHouse===7&&root.AntaraRelationshipDepth?{relationshipDepth:JSON.stringify(root.AntaraRelationshipDepth.signature(chart))}:{})
    };
  }
  function analyze(chart,details,options={}){
    const A=root.AntaraAstro,asOf=new Date(details.asOf||new Date()),minutes=details.accuracy==='exact'?2:Number(details.accuracy||15);
    if(![2,15,60].includes(minutes))throw new Error('Unsupported birth-time check range.');
    const calculate=options.calculate||((date)=>A.calculate(date,details.place.latitude,details.place.longitude));
    const compose=options.compose||((c,i)=>engines()[i].compose(c,asOf));
    const reports=titles.map((_,i)=>compose(chart,i));
    const rows=reports.map((r,i)=>({house:i+1,title:titles[i],basis:`${r.network.ruler.name} in ${r.network.ruler.sign}, house ${r.network.ruler.house}`,question:r.centralTension.title,changes:[],signature:signature(r.network,chart),theme:JSON.stringify([r.title,r.centralTension.title,r.quote])}));
    const links=[];
    for(let i=0;i<reports.length;i++)for(let j=i+1;j<reports.length;j++){
      const a=reports[i].network.ruler,b=reports[j].network.ruler;
      if(a.name===b.name)links.push(`${a.name} rules houses ${i+1} and ${j+1}, connecting their questions through ${a.sign}, house ${a.house}.`);
      else if(a.sign===b.sign)links.push(`The lords of houses ${i+1} and ${j+1}, ${a.name} and ${b.name}, share ${a.sign}, house ${a.house}. Their needs meet in the same setting.`);
      else if(A.rulers[a.signIndex]===b.name&&A.rulers[b.signIndex]===a.name)links.push(`${a.name} and ${b.name}, lords of houses ${i+1} and ${j+1}, occupy each other’s signs, connecting these chapters by sign exchange.`);
    }
    const timing=reports[0].timing,labels=new Set([periodKey(timing)]),starts=[],ends=[];
    function addTiming(t){labels.add(periodKey(t));if(t){starts.push(new Date(t.present.start).getTime());ends.push(new Date(t.present.end).getTime());}}
    addTiming(timing);
    // Reuse a composition when all represented network facts are unchanged.
    const themes=rows.map(r=>new Map([[JSON.stringify(r.signature),r.theme]]));
    for(let offset=-minutes;offset<=minutes;offset++){
      const sample=offset===0?chart:calculate(new Date(details.utc.getTime()+offset*60000));
      const t=offset===0?timing:A.vimshottari(sample,asOf);addTiming(t);
      rows.forEach((row,i)=>{
        const n=A.houseNetwork(sample,i+1),s=signature(n,sample),key=JSON.stringify(s);
        if(s.placement!==row.signature.placement&&!row.changes.includes('lord placement, condition, or dispositor'))row.changes.push('lord placement, condition, or dispositor');
        if(s.relationshipDepth!==row.signature.relationshipDepth&&!row.changes.includes('attraction, emotional needs, or self-expression'))row.changes.push('attraction, emotional needs, or self-expression');
        if(s.relationships!==row.signature.relationships&&!row.changes.includes('planetary connections or their conditions'))row.changes.push('planetary connections or their conditions');
        if(!themes[i].has(key)){const r=compose(sample,i);themes[i].set(key,JSON.stringify([r.title,r.centralTension.title,r.quote]));}
        if(themes[i].get(key)!==row.theme&&!row.changes.includes('central reading theme'))row.changes.push('central reading theme');
      });
    }
    const window=values=>values.length?{earliest:new Date(Math.min(...values)).toISOString(),latest:new Date(Math.max(...values)).toISOString()}:null;
    return {asOf:asOf.toISOString(),minutes,samples:minutes*2+1,stepMinutes:1,probe:details.accuracy==='exact',reports,links,
      rows:rows.map(({signature,theme,...r})=>({...r,status:r.changes.length?'Time-sensitive':'Stable at checked times'})),
      timing:{labels:[...labels],labelChanged:labels.size>1,start:window(starts),end:window(ends)},
      caveat:'Checks use one-minute intervals around the selected birth instant. Stability at these times does not guarantee stability between them or accuracy beyond the recorded birth time. Dasha dates also depend on the ephemeris and year convention.'};
  }
  root.AntaraReportContext={analyze,signature};
  if(typeof module!=='undefined')module.exports=root.AntaraReportContext;
})(typeof window!=='undefined'?window:globalThis);
