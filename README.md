# FareOrbit v0.6

Provider-independent flight comparison MVP. This version focuses on the comparison experience and uses clearly labelled demo data until an approved live supplier is connected.

## Included
- Flight results with Recommended / Cheapest / Fastest sorting
- Airline, stops and maximum-price filters
- Comparison summary
- Flight details with baggage, refundability and fare breakdown
- Demo vs Live status separation
- Provider adapter architecture for future Wego/TBO/live integrations
- Airport autocomplete/search API

## Run locally
```bash
npm install
npm start
```
Then open `http://localhost:3000`.

No API credentials are required for demo mode.

## Important
Do not commit real API keys or `.env` files. Use environment variables when a live provider is connected.
