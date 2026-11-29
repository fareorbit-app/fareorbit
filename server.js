import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { searchMock } from './providers/mock.js';
import { airportMatches } from './providers/airport-data.js';

const app=express();
const __dirname=path.dirname(fileURLToPath(import.meta.url));
const PORT=process.env.PORT||3000;
app.use(express.json());
app.use(express.static(__dirname));
function validDate(v){return /^\d{4}-\d{2}-\d{2}$/.test(v)}
function baseInput(body){const {origin,destination,departureDate,returnDate,adults=1,cabin='economy',maxConnections=1}=body||{};if(!origin||!destination||!validDate(departureDate))throw new Error('Origin, destination and a valid departure date are required.');if(origin.trim().toUpperCase()===destination.trim().toUpperCase())throw new Error('Origin and destination must be different.');return {origin:origin.trim().toUpperCase(),destination:destination.trim().toUpperCase(),departureDate,returnDate,adults,cabin,maxConnections};}
app.post('/api/search',(req,res)=>{try{const input=baseInput(req.body);res.json(searchMock(input));}catch(e){res.status(400).json({error:e.message||'Search failed'});}});
app.get('/api/airports',(req,res)=>res.json({airports:airportMatches(req.query.q||'')}));
app.get('/api/health',(_,res)=>res.json({ok:true,provider:'FareOrbit Demo Data',liveProviderConnected:false}));
app.get('*splat',(_,res)=>res.sendFile(path.join(__dirname,'index.html')));
app.listen(PORT,()=>console.log(`FareOrbit v0.6 running at http://localhost:${PORT}`));
