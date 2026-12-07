'use strict';
const form = document.getElementById('birth-form');
const birthDate = document.getElementById('birth-date');
const birthTime = document.getElementById('birth-time');
const readerName = document.getElementById('reader-name');
const placeInput = document.getElementById('birthplace');
const placeResults = document.getElementById('place-results');
const placeStatus = document.getElementById('place-status');
const placeSummary = document.getElementById('selected-place');
const errorBox = document.getElementById('form-error');
const dstField = document.getElementById('dst-field');
const dstChoice = document.getElementById('dst-choice');
const generateButton = document.getElementById('generate-reading');
let selectedPlace = null;
let searchController = null;
let searchSerial = 0;
let lastTimeKey = '';
birthDate.max = new Date().toLocaleDateString('en-CA');
function showError(message) { errorBox.textContent = message; errorBox.hidden = false; errorBox.focus(); }
function clearError() { errorBox.hidden = true; errorBox.textContent = ''; }
function invalidateTimeChoice() { dstChoice.value=''; dstField.hidden=true; lastTimeKey=''; }
function markEdited() {
  invalidateTimeChoice();
  if(document.body.classList.contains('has-personal-chart')) document.getElementById('chart-status').textContent='Details changed. The report below still reflects the previous calculation until you create a new reading.';
}
function choosePlace(place) {
  try { new Intl.DateTimeFormat('en',{timeZone:place.timezone}).format(); }
  catch { showError('This place has no supported time zone. Enter its coordinates and IANA zone manually.'); return; }
  if(!Number.isFinite(place.latitude)||!Number.isFinite(place.longitude)||Math.abs(place.latitude)>89||Math.abs(place.longitude)>180){showError('Choose valid coordinates between 89° south and 89° north.');return;}
  searchSerial++;searchController?.abort();document.getElementById('search-place').disabled=false;
  selectedPlace=place; markEdited();
  placeInput.value=place.name;
  placeSummary.textContent=`Selected: ${place.name} · ${place.latitude.toFixed(4)}°, ${place.longitude.toFixed(4)}° · ${place.timezone}`;
  placeSummary.hidden=false;
  placeResults.replaceChildren(); placeStatus.textContent='Birthplace selected.';clearError();
}
placeInput.addEventListener('input',()=>{
  selectedPlace=null;placeSummary.hidden=true;placeResults.replaceChildren();placeStatus.textContent='Search again and choose the matching birthplace.';
  searchSerial++;searchController?.abort();markEdited();
  document.getElementById('search-place').disabled=false;
});
async function searchPlaces() {
  const query=placeInput.value.trim();
  if(query.length<2){showError('Enter at least two characters to search for a birthplace.');return;}
  clearError();searchController?.abort();searchController=new AbortController();const controller=searchController;const serial=++searchSerial;
  const searchButton=document.getElementById('search-place');searchButton.disabled=true;placeResults.replaceChildren();placeStatus.textContent='Finding matching places…';
  let timeout;
  try {
    timeout=setTimeout(()=>controller.abort(),12000);
    const response=await fetch(`https://geocoding-api.open-meteo.com/v1/search?${new URLSearchParams({name:query,count:'8',language:'en',format:'json'})}`,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
    if(!response.ok)throw new Error('Place search is unavailable.');
    const data=await response.json();if(serial!==searchSerial)return;
    const results=(data.results||[]).filter(place=>place.timezone&&Number.isFinite(place.latitude)&&Number.isFinite(place.longitude));
    placeStatus.textContent=results.length?'Choose the correct birthplace:':'No matches found. Try a nearby town, add the country, or enter coordinates below.';
    results.forEach(result=>{
      const name=[result.name,result.admin1,result.country].filter((value,index,array)=>value&&array.indexOf(value)===index).join(', ');
      const button=document.createElement('button');button.type='button';button.className='place-result';
      const title=document.createElement('strong');title.textContent=name;
      const sub=document.createElement('span');sub.textContent=`${result.timezone} · ${result.latitude.toFixed(3)}°, ${result.longitude.toFixed(3)}°`;
      button.append(title,sub);button.addEventListener('click',()=>choosePlace({name,latitude:result.latitude,longitude:result.longitude,timezone:result.timezone}));placeResults.append(button);
    });
  }catch(error){if(serial===searchSerial)placeStatus.textContent='Place search could not connect. Try again, or enter coordinates and a time zone below.';}
  finally{clearTimeout(timeout);if(serial===searchSerial)searchButton.disabled=false;}
}
document.getElementById('search-place').addEventListener('click',searchPlaces);
placeInput.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();searchPlaces();}});
document.getElementById('use-manual').addEventListener('click',()=>{
  const name=document.getElementById('manual-name').value.trim(),lat=document.getElementById('manual-lat').value,lon=document.getElementById('manual-lon').value,timezone=document.getElementById('manual-zone').value.trim();
  if(!name||lat===''||lon===''||!timezone){showError('Enter the place name, latitude, longitude, and IANA time zone.');return;}
  choosePlace({name,latitude:Number(lat),longitude:Number(lon),timezone});
});
[birthDate,birthTime,document.getElementById('time-accuracy')].forEach(input=>input.addEventListener('input',markEdited));
readerName.addEventListener('input',()=>{document.getElementById('chart-status').textContent='Create your reading to use the updated name. Your chart calculation is unchanged.';});
document.querySelectorAll('.manual-fields input').forEach(input=>input.addEventListener('input',()=>{if(selectedPlace){selectedPlace=null;placeSummary.hidden=true;}markEdited();}));
form.addEventListener('submit',async event=>{
  event.preventDefault();clearError();
  if(!form.reportValidity())return;
  if(!selectedPlace){showError('Find and select your birthplace, or confirm manual coordinates first.');return;}
  const date=birthDate.value,time=birthTime.value,accuracy=document.getElementById('time-accuracy').value,name=readerName.value;
  try {
    const candidates=AntaraAstro.localTimeCandidates(date,time,selectedPlace.timezone);
    if(!candidates.length)throw new Error('This local time did not exist because clocks moved forward. Check your birth record and enter a valid local time.');
    const timeKey=`${date}|${time}|${selectedPlace.timezone}`;
    if(candidates.length>1){
      if(lastTimeKey!==timeKey){
        dstChoice.replaceChildren(new Option('Choose an occurrence',''));
        candidates.forEach((candidate,index)=>{
          const offset=(Date.parse(`${date}T${time}:00Z`)-candidate.getTime())/3600000;
          const label=`${index===0?'First':'Second'} occurrence · UTC${offset>=0?'+':''}${offset} · ${candidate.toISOString().slice(11,16)} UTC`;
          dstChoice.add(new Option(label,String(index)));
        });lastTimeKey=timeKey;
      }
      dstField.hidden=false;
      if(dstChoice.value===''){showError('The birth time occurred twice during a clock change. Choose the first or second occurrence, then create your reading.');return;}
    }
    const utc=candidates[candidates.length>1?Number(dstChoice.value):0];
    if(utc.getTime()>Date.now())throw new Error('Birth date and time must be in the past.');
    generateButton.disabled=true;generateButton.textContent='Calculating your chart…';
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const chart=AntaraAstro.calculate(utc,selectedPlace.latitude,selectedPlace.longitude);
    AntaraReading.render(chart,{date,time,accuracy,name,place:selectedPlace,utc,asOf:new Date()});
    document.getElementById('chart-status').textContent='Your chart and selected reading are ready. Birth details have not been saved or sent to a chart server.';
    const start=document.getElementById('reading-start');start.focus({preventScroll:true});start.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
  }catch(error){showError(error instanceof Error?error.message:'The chart could not be calculated. Check your details and try again.');}
  finally{generateButton.disabled=false;generateButton.textContent='Create my reading';}
});
function showExampleReading(){
  const utc=new Date('1991-09-25T05:00:00Z');
  const chart=AntaraAstro.calculate(utc,27.7172,85.324);
  AntaraReading.render(chart,{date:'1991-09-25',time:'10:45',accuracy:'exact',place:{name:'Kathmandu, Nepal',timezone:'Asia/Kathmandu',latitude:27.7172,longitude:85.324},utc,sensitivity:'',isExample:true});
  document.getElementById('chart-status').textContent='An illustrative calculated example is shown below. Create your reading above to replace it.';
}
document.getElementById('example-reading').addEventListener('click',()=>{
  showExampleReading();
  document.getElementById('reading-start').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
});
showExampleReading();
