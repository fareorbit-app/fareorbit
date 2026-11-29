
const BASE='https://api.duffel.com';

export async function searchDuffel({token, origin, destination, departureDate, returnDate, adults=1, cabin='economy', maxConnections=1}) {
  const slices=[{origin:origin.toUpperCase(),destination:destination.toUpperCase(),departure_date:departureDate}];
  if(returnDate) slices.push({origin:destination.toUpperCase(),destination:origin.toUpperCase(),departure_date:returnDate});
  const body={data:{cabin_class:cabin,max_connections:Number(maxConnections),passengers:Array.from({length:Number(adults)},()=>({type:'adult'})),slices}};
  const r=await fetch(`${BASE}/air/offer_requests?return_offers=true&view=itineraries`,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json',Accept:'application/json','Duffel-Version':'v2'},body:JSON.stringify(body)});
  const data=await r.json();
  if(!r.ok) throw new Error(data?.errors?.[0]?.message||'Provider search failed');
  return normalizeDuffel(data);
}

function normalizeDuffel(data){
  const offers=(data?.data?.offers||[]).map(o=>{
    const s=o.slices?.[0], seg=s?.segments?.[0], last=s?.segments?.at(-1);
    return {id:o.id,airline:seg?.operating_carrier?.name||seg?.marketing_carrier?.name||'Airline',code:seg?.operating_carrier?.iata_code||'',origin:seg?.origin?.iata_code||'',destination:last?.destination?.iata_code||'',departure:seg?.departing_at,arrival:last?.arriving_at,stops:Math.max(0,(s?.segments?.length||1)-1),duration:'',amount:Number(o.total_amount),currency:o.total_currency,cabin:o.cabin_class||'economy',raw:o};
  });
  return {provider:'duffel',currency:offers[0]?.currency||'USD',offers};
}
