
export const airports = [
 {code:'HYD',city:'Hyderabad',name:'Rajiv Gandhi International Airport',country:'India'},
 {code:'DEL',city:'Delhi',name:'Indira Gandhi International Airport',country:'India'},
 {code:'BOM',city:'Mumbai',name:'Chhatrapati Shivaji Maharaj International Airport',country:'India'},
 {code:'BLR',city:'Bengaluru',name:'Kempegowda International Airport',country:'India'},
 {code:'MAA',city:'Chennai',name:'Chennai International Airport',country:'India'},
 {code:'CCU',city:'Kolkata',name:'Netaji Subhas Chandra Bose International Airport',country:'India'},
 {code:'GOI',city:'Goa',name:'Manohar International Airport',country:'India'},
 {code:'PNQ',city:'Pune',name:'Pune Airport',country:'India'},
 {code:'COK',city:'Kochi',name:'Cochin International Airport',country:'India'},
 {code:'AMD',city:'Ahmedabad',name:'Sardar Vallabhbhai Patel International Airport',country:'India'},
 {code:'JAI',city:'Jaipur',name:'Jaipur International Airport',country:'India'},
 {code:'LKO',city:'Lucknow',name:'Chaudhary Charan Singh International Airport',country:'India'},
 {code:'DXB',city:'Dubai',name:'Dubai International Airport',country:'UAE'},
 {code:'SIN',city:'Singapore',name:'Singapore Changi Airport',country:'Singapore'},
 {code:'BKK',city:'Bangkok',name:'Suvarnabhumi Airport',country:'Thailand'}
];

export function airportMatches(q='') {
 const s=q.trim().toUpperCase();
 if(!s) return airports.slice(0,8);
 return airports.filter(a=>
   a.code===s ||
   a.city.toUpperCase().includes(s) ||
   a.name.toUpperCase().includes(s)
 ).slice(0,8);
}
