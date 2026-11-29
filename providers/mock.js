
const routeProfiles = {
 'HYD-DEL': {distance:'1,260 km', base:3299, duration:'2h 10m', airlines:[['IndiGo','6E'],['Air India','AI'],['Akasa Air','QP'],['SpiceJet','SG']]},
 'DEL-HYD': {distance:'1,260 km', base:3299, duration:'2h 10m', airlines:[['IndiGo','6E'],['Air India','AI'],['Akasa Air','QP'],['SpiceJet','SG']]},
 'HYD-BOM': {distance:'620 km', base:2799, duration:'1h 35m', airlines:[['IndiGo','6E'],['Air India','AI'],['Akasa Air','QP'],['SpiceJet','SG']]},
 'BOM-HYD': {distance:'620 km', base:2799, duration:'1h 35m', airlines:[['IndiGo','6E'],['Air India','AI'],['Akasa Air','QP'],['SpiceJet','SG']]},
 'DEL-BOM': {distance:'1,150 km', base:3199, duration:'2h 10m', airlines:[['IndiGo','6E'],['Air India','AI'],['Akasa Air','QP'],['SpiceJet','SG']]},
 'BOM-DEL': {distance:'1,150 km', base:3199, duration:'2h 10m', airlines:[['IndiGo','6E'],['Air India','AI'],['Akasa Air','QP'],['SpiceJet','SG']]},
 'BLR-DEL': {distance:'1,740 km', base:3999, duration:'2h 45m', airlines:[['IndiGo','6E'],['Air India','AI'],['Akasa Air','QP']]},
 'DEL-BLR': {distance:'1,740 km', base:3999, duration:'2h 45m', airlines:[['IndiGo','6E'],['Air India','AI'],['Akasa Air','QP']]},
 'HYD-BLR': {distance:'500 km', base:2299, duration:'1h 20m', airlines:[['IndiGo','6E'],['Air India','AI'],['Akasa Air','QP']]},
 'BLR-HYD': {distance:'500 km', base:2299, duration:'1h 20m', airlines:[['IndiGo','6E'],['Air India','AI'],['Akasa Air','QP']]},
 'HYD-GOI': {distance:'530 km', base:2599, duration:'1h 20m', airlines:[['IndiGo','6E'],['Air India','AI'],['Akasa Air','QP']]},
 'GOI-HYD': {distance:'530 km', base:2599, duration:'1h 20m', airlines:[['IndiGo','6E'],['Air India','AI'],['Akasa Air','QP']]}
};

const generic=['IndiGo','Air India','Akasa Air'];

function addMinutes(hm, mins){
 const [h,m]=hm.split(':').map(Number);
 const total=h*60+m+mins;
 return `${String(Math.floor((total%1440)/60)).padStart(2,'0')}:${String(total%60).padStart(2,'0')}`;
}

export function searchMock({origin,destination,departureDate,returnDate,cabin='economy',maxConnections=1}) {
 const key=`${origin}-${destination}`, p=routeProfiles[key]||{distance:'—',base:4499,duration:'2h 40m',airlines:generic.map((a,i)=>[a,['6E','AI','QP'][i]])};
 const times=['05:55','08:20','11:45','15:10','18:40','21:15'];
 const cabinMult={economy:1,premium_economy:1.35,business:2.55,first:4.2}[cabin]||1;
 const offers=[];

 p.airlines.forEach(([airline,code],i)=>{
  const direct=i%3!==1;
  const stops=direct?0:1;
  if(stops>Number(maxConnections)) return;
  const dep=times[i+1]||times[0];
  const extra=direct?0:85;
  const amount=Math.round((p.base + i*420 + extra)*cabinMult/10)*10;
  const dur=direct?p.duration:`${Number(p.duration.split('h')[0])+1}h 55m`;
  const [dh,dm]=dur.replace('h','').replace('m','').trim().split(/\s+/).map(Number);
  const durMin=dh*60+dm;
  const arr=addMinutes(dep,durMin);
  offers.push({id:`demo-${origin}-${destination}-${i}`,airline,code,origin,destination,departure:`${departureDate}T${dep}:00`,arrival:`${departureDate}T${arr}:00`,stops,duration:dur,amount,cabin,baggage:cabin==='economy'?'7 kg cabin':'15 kg cabin',refundable:i%2===0,score:100-i*7-(stops?6:0)});
 });

 return {provider:'FareOrbit Demo Data',currency:'INR',mode:'DEMO',warning:'Illustrative data — not live fares',offers,returnDate};
}
