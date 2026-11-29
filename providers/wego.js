
const BASE='https://affiliate-api.wego.com';

async function getToken(clientId){
  const r=await fetch(`${BASE}/apps/oauth/token`,{method:'POST',headers:{'Content-Type':'application/json','X-Wego-Version':'1'},body:JSON.stringify({grant_type:'client_credentials',client_id:clientId,scope:'affiliate'})});
  const j=await r.json(); if(!r.ok) throw new Error(j.error_description||j.error||'Wego authentication failed');
  return j.access_token;
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function durationText(minutes){if(!Number.isFinite(minutes)) return ''; const h=Math.floor(minutes/60),m=minutes%60; return `${h}h ${m}m`;}
function toMinutes(v){if(typeof v==='number') return v; if(typeof v==='string'){const n=parseInt(v,10); if(Number.isFinite(n)) return n;} return NaN;}
function mapResults(j,origin,destination){
  const legs=Object.fromEntries((j.legs||[]).map(x=>[x.id,x]));
  const airlines=Object.fromEntries((j.airlines||[]).map(x=>[x.code,x]));
  const trips=j.trips||[];
  const fares=j.fares||[];
  const fareByTrip=new Map(fares.map(f=>[f.tripId||f.trip_id,f]));
  return trips.map((t,i)=>{
    const f=fareByTrip.get(t.id)||fares[i]||{};
    const ids=t.legIds||t.legIDs||[]; const ls=ids.map(id=>legs[id]).filter(Boolean);
    const first=ls[0]||{}; const last=ls[ls.length-1]||first;
    const amount=Number(f.price?.amount ?? f.price?.totalAmount ?? f.amount ?? 0);
    const currency=f.price?.currencyCode||j.search?.currencyCode||'INR';
    const dep=first.departureDateTime||first.departureDateTimeLocal||first.departureTime;
    const arr=last.arrivalDateTime||last.arrivalDateTimeLocal||last.arrivalTime;
    const mins=toMinutes(t.duration||first.duration);
    const codes=(first.segments||[]).map(s=>s.airlineCode||s.operatingAirlineCode).filter(Boolean);
    const code=codes[0]||first.airlineCode||'';
    const airline=airlines[code]?.name||first.airlineName||code||'Airline';
    const stops=Math.max(0,(first.segments?.length||1)-1);
    return {id:f.id||t.id||`wego-${i}`,airline,code,origin,destination,departure:dep,arrival:arr,stops,duration:durationText(mins),amount,cabin:f.cabin||'Economy',handoffUrl:f.handoffUrl||f.handoff_url||''};
  }).filter(x=>x.amount>0);
}
export async function searchWego({origin,destination,departureDate,returnDate,adults=1,cabin='economy'}){
  if(!process.env.WEGO_CLIENT_ID) throw new Error('Wego is selected but WEGO_CLIENT_ID is not configured.');
  const token=await getToken(process.env.WEGO_CLIENT_ID);
  const legs=[{outboundDate:departureDate,departureCityCode:origin,arrivalCityCode:destination}];
  if(returnDate) legs.push({outboundDate:returnDate,departureCityCode:destination,arrivalCityCode:origin});
  const body={paymentMethodIds:[],search:{adultsCount:Number(adults)||1,childrenCount:0,infantsCount:0,appType:'WEB_APP',deviceType:'DESKTOP',cabin,clientCreatedAt:new Date().toISOString(),currencyCode:process.env.WEGO_CURRENCY||'INR',locale:'en',siteCode:process.env.WEGO_SITE_CODE||'IN',userLoggedIn:false,showWegoFares:false,showWegoFaresOnly:false,legs}};
  const r=await fetch(`${BASE}/metasearch/flights/searches`,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify(body)});
  const created=await r.json(); if(!r.ok) throw new Error(created.error_description||created.message||`Wego search failed (${r.status})`);
  const searchId=created.id||created.search?.id||created.searchId;
  if(!searchId) throw new Error('Wego did not return a search ID.');
  let previous=-1,same=0,all=[];
  for(let i=0;i<7;i++){
    await sleep(i===0?500:Math.min(4000,i*700));
    const rr=await fetch(`${BASE}/metasearch/flights/searches/${encodeURIComponent(searchId)}/results?offset=0&locale=EN&currencyCode=${encodeURIComponent(process.env.WEGO_CURRENCY||'INR')}`,{headers:{Authorization:`Bearer ${token}`}});
    const data=await rr.json(); if(!rr.ok) throw new Error(data.message||`Wego results failed (${rr.status})`);
    all=data;
    const count=Number(data.count??data.fares?.length??0);
    if(count===previous) same++; else same=0; previous=count;
    if(same>=2) break;
  }
  return {provider:'wego',currency:process.env.WEGO_CURRENCY||'INR',offers:mapResults(all,origin,destination),searchId};
}
