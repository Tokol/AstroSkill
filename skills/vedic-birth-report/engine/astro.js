/* Astronomy Engine positions; Lahiri approximation and whole-sign chart assembly. */
(function (root) {
  'use strict';
  const signs = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
  const rulers = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
  const norm = value => ((value % 360) + 360) % 360;
  function wallParts(stamp, zone) {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: zone, year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23' }).formatToParts(new Date(stamp));
    const p = Object.fromEntries(parts.filter(part => part.type !== 'literal').map(part => [part.type,Number(part.value)]));
    return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second);
  }
  function localTimeCandidates(date, time, zone) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) throw new Error('Enter a complete date and local birth time.');
    const [year,month,day] = date.split('-').map(Number), [hour,minute] = time.split(':').map(Number);
    const wall = Date.UTC(year,month-1,day,hour,minute);
    const check = new Date(wall);
    if (year < 1900 || check.getUTCFullYear() !== year || check.getUTCMonth() !== month-1 || check.getUTCDate() !== day || hour>23 || minute>59) throw new Error('Enter a valid birth date from 1900 onward and a valid time.');
    const offsets = new Set([-48,-24,-12,0,12,24,48].map(h => { const stamp=wall+h*3600000;return wallParts(stamp,zone)-stamp; }));
    return [...offsets].map(offset=>wall-offset).filter(stamp=>wallParts(stamp,zone)===wall).sort((a,b)=>a-b).map(stamp=>new Date(stamp));
  }
  function ayanamsa(time) {
    const T = time.tt / 36525;
    return 23.8570923537 + (5028.796195*T + 1.1054348*T*T + 0.00007964*T*T*T - 0.000023857*T**4) / 3600;
  }
  function calculate(date, latitude, longitude, astronomy) {
    if (!(date instanceof Date) || !Number.isFinite(date.getTime()) || !Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude)>89 || Math.abs(longitude)>180) throw new Error('Check the date and birthplace coordinates. Latitudes beyond 89° are not supported.');
    const A = astronomy || root.Astronomy;
    if (!A) throw new Error('The calculation engine did not load. Reload this page and try again.');
    const time = A.MakeTime(date), T = time.tt / 36525;
    const tilt = A.e_tilt(time), meanAyan = ayanamsa(time), trueAyan = meanAyan + tilt.dpsi/3600;
    const rad = Math.PI/180, theta = norm(A.SiderealTime(time)*15+longitude)*rad, eps = tilt.tobl*rad;
    const tropicalAscendant = norm(Math.atan2(-Math.cos(theta),Math.sin(theta)*Math.cos(eps)+Math.tan(latitude*rad)*Math.sin(eps))/rad+180);
    const ascendant = norm(tropicalAscendant-trueAyan), ascSign = Math.floor(ascendant/30);
    const bodies = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
    const planets = bodies.map(name => {
      const tropical = A.Ecliptic(A.GeoVector(name,time,true)).elon;
      const lon = norm(tropical-trueAyan);
      const before = A.Ecliptic(A.GeoVector(name,new Date(date.getTime()-3600000),true)).elon;
      const after = A.Ecliptic(A.GeoVector(name,new Date(date.getTime()+3600000),true)).elon;
      return {name,longitude:lon,retrograde:norm(after-before+180)-180<0};
    });
    const node = norm(125.04455501-1934.1361849*T+0.0020762*T*T+T**3/467410-T**4/60616000-meanAyan);
    planets.push({name:'Rahu',longitude:node,retrograde:true},{name:'Ketu',longitude:norm(node+180),retrograde:true});
    planets.forEach(p=>{p.signIndex=Math.floor(p.longitude/30);p.sign=signs[p.signIndex];p.degree=p.longitude%30;p.house=(p.signIndex-ascSign+12)%12+1;});
    return {date:date.toISOString(),ascendant,ascSign,ascendantSign:signs[ascSign],ruler:rulers[ascSign],ayanamsa:meanAyan,planets,houses:Array.from({length:12},(_,i)=>({number:i+1,sign:signs[(ascSign+i)%12],planets:planets.filter(p=>p.house===i+1)}))};
  }
  function firstHouseInfluences(chart) {
    const ruler = chart.planets.find(p=>p.name===chart.ruler);
    const occupants = chart.planets.filter(p=>p.house===1);
    const aspects = chart.planets.filter(p=>!['Rahu','Ketu'].includes(p.name)).filter(p=> {
      const distances = p.name==='Mars'?[4,7,8]:p.name==='Jupiter'?[5,7,9]:p.name==='Saturn'?[3,7,10]:[7];
      return distances.includes((1-p.house+12)%12+1);
    });
    const exaltation = {Sun:0,Moon:1,Mars:9,Mercury:5,Jupiter:3,Venus:11,Saturn:6};
    const debilitation = (exaltation[ruler.name]+6)%12;
    const dignity = ruler.signIndex===exaltation[ruler.name]?'exalted':ruler.signIndex===debilitation?'debilitated':rulers[ruler.signIndex]===ruler.name?'in its own sign':'without an own-sign, exaltation, or debilitation label';
    const sun = chart.planets.find(p=>p.name==='Sun');
    const separation = Math.abs(norm(ruler.longitude-sun.longitude+180)-180);
    const combustionOrb = {Moon:12,Mars:17,Mercury:ruler.retrograde?12:14,Jupiter:11,Venus:ruler.retrograde?8:10,Saturn:15};
    return {ruler,occupants,aspects,dignity,combustion:ruler.name!=='Sun' && separation<=combustionOrb[ruler.name],separation};
  }
  function ruledHouses(chart,name) {
    return Array.from({length:12},(_,i)=>i+1).filter(h=>rulers[(chart.ascSign+h-1)%12]===name);
  }
  function aspectsHouse(planet,house) {
    if(['Rahu','Ketu'].includes(planet.name))return false;
    const distances=planet.name==='Mars'?[4,7,8]:planet.name==='Jupiter'?[5,7,9]:planet.name==='Saturn'?[3,7,10]:[7];
    return distances.includes((house-planet.house+12)%12+1);
  }
  function condition(chart,planet) {
    const exaltation={Sun:0,Moon:1,Mars:9,Mercury:5,Jupiter:3,Venus:11,Saturn:6};
    const own=rulers[planet.signIndex]===planet.name;
    const dignity=exaltation[planet.name]===planet.signIndex?'exalted':(exaltation[planet.name]+6)%12===planet.signIndex?'debilitated':own?'own sign':'ordinary sign condition';
    const sun=chart.planets.find(p=>p.name==='Sun');
    const separation=Math.abs(norm(planet.longitude-sun.longitude+180)-180);
    const orb={Moon:12,Mars:17,Mercury:planet.retrograde?12:14,Jupiter:11,Venus:planet.retrograde?8:10,Saturn:15};
    const friendships={Sun:{friends:['Moon','Mars','Jupiter'],enemies:['Venus','Saturn']},Moon:{friends:['Sun','Mercury'],enemies:[]},Mars:{friends:['Sun','Moon','Jupiter'],enemies:['Mercury']},Mercury:{friends:['Sun','Venus'],enemies:['Moon']},Jupiter:{friends:['Sun','Moon','Mars'],enemies:['Mercury','Venus']},Venus:{friends:['Mercury','Saturn'],enemies:['Sun','Moon']},Saturn:{friends:['Mercury','Venus'],enemies:['Sun','Moon','Mars']}};
    const host=rulers[planet.signIndex],natural=friendships[planet.name];
    const relationship=own?'own':!natural?'unassigned':natural.friends.includes(host)?'friendly':natural.enemies.includes(host)?'enemy':'neutral';
    return {dignity,ownSign:own,relationship,host,combustion:planet.name!=='Sun'&&separation<=orb[planet.name],separation,retrograde:planet.retrograde&&!['Rahu','Ketu'].includes(planet.name)};
  }
  function houseNetwork(chart,targetHouse=1) {
    if(!Number.isInteger(targetHouse)||targetHouse<1||targetHouse>12)throw new Error('Choose a house from 1 to 12.');
    const targetSignIndex=(chart.ascSign+targetHouse-1)%12;
    const ruler=chart.planets.find(p=>p.name===rulers[targetSignIndex]);
    const associate=planet=>({...planet,ruledHouses:ruledHouses(chart,planet.name),separation:Math.abs(norm(planet.longitude-ruler.longitude+180)-180),condition:condition(chart,planet)});
    const companions=chart.planets.filter(p=>p.name!==ruler.name&&p.signIndex===ruler.signIndex).map(associate).sort((a,b)=>a.separation-b.separation);
    const occupants=chart.planets.filter(p=>p.house===targetHouse&&p.name!==ruler.name&&!companions.some(c=>c.name===p.name)).map(associate);
    const targetLabel=targetHouse===1?'ascendant':`house ${targetHouse}`,lordLabel=targetHouse===1?'ascendant lord':`house ${targetHouse} lord`;
    const aspects=chart.planets.filter(p=>p.name!==ruler.name).map(p=>({...associate(p),targets:[...(aspectsHouse(p,targetHouse)?[targetLabel]:[]),...(aspectsHouse(p,ruler.house)?[lordLabel]:[])]})).filter(p=>p.targets.length);
    const incoming=aspects.filter(p=>!companions.some(c=>c.name===p.name)&&!occupants.some(c=>c.name===p.name));
    const host=chart.planets.find(p=>p.name===rulers[ruler.signIndex]);
    const exchange=host.name!==ruler.name&&rulers[host.signIndex]===ruler.name;
    return {targetHouse,targetSign:signs[targetSignIndex],ruler:associate(ruler),companions,occupants,aspects,incoming,dispositor:associate(host),exchange,rulerAspectsHouse:aspectsHouse(ruler,targetHouse),rulerAspectsAscendant:targetHouse===1&&aspectsHouse(ruler,1)};
  }
  function firstHouseNetwork(chart){return houseNetwork(chart,1);}
  const dashaOrder=['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'];
  const dashaYears={Ketu:7,Venus:20,Sun:6,Moon:10,Mars:7,Rahu:18,Jupiter:16,Saturn:19,Mercury:17};
  const nakshatras=['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishtha','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
  function vimshottari(chart,asOf=new Date()) {
    const birth=Date.parse(chart.date),now=asOf.getTime(),year=365.25*86400000;
    if(!Number.isFinite(birth)||!Number.isFinite(now)||now<birth) return null;
    const moon=chart.planets.find(p=>p.name==='Moon'),position=norm(moon.longitude)/(360/27),nak=Math.floor(position),fraction=position-nak;
    let index=nak%9,start=birth-fraction*dashaYears[dashaOrder[index]]*year;
    const periods=[];
    // Includes the full natal period before birth so elapsed antardashas are correct.
    for(let i=0;i<36;i++){
      const name=dashaOrder[index],end=start+dashaYears[name]*year;
      let subStart=start;
      for(let j=0;j<9;j++){
        const sub=dashaOrder[(index+j)%9],subEnd=j===8?end:subStart+dashaYears[name]*dashaYears[sub]/120*year;
        if(subEnd>birth)periods.push({major:name,minor:sub,start:Math.max(subStart,birth),end:subEnd,fullStart:subStart,majorStart:start,majorEnd:end});
        subStart=subEnd;
      }
      if(end>now+121*year)break;
      start=end;index=(index+1)%9;
    }
    const currentIndex=periods.findIndex(p=>p.start<=now&&now<p.end);
    if(currentIndex<0)return null;
    return {nakshatra:nakshatras[nak],birthLord:dashaOrder[nak%9],balanceYears:(1-fraction)*dashaYears[dashaOrder[nak%9]],past:periods[currentIndex-1]||null,present:periods[currentIndex],future:periods[currentIndex+1]||null,asOf:asOf.toISOString(),yearDays:365.25,periods,currentIndex};
  }
  const api = {signs,rulers,norm,localTimeCandidates,calculate,firstHouseInfluences,ruledHouses,aspectsHouse,condition,firstHouseNetwork,houseNetwork,vimshottari};
  root.AntaraAstro = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
