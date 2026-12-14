# Community info YYC

A single-page dashboard: enter a Calgary address and a radius to see live City of Calgary notices near it, including traffic incidents, construction detours, road projects, proposed developments, development and building permits, land use applications, water main breaks, 311 requests and City news. Each item links to its source.

Live site: https://communityinfoyyc.pages.dev/ (Cloudflare Pages, deploys automatically from `main`). Mirror: https://riko873-blip.github.io/calgary-alerts/

Pages: `index.html` (Community Impacts), `property.html` (property assessment and tax estimate), `realestate.html` (listing links and nearby assessed values). `info.js` adds the info button to each page. `previews/` holds alternative layouts.

Data comes straight from the browser to [City of Calgary Open Data](https://data.calgary.ca) (Socrata API), [Nominatim](https://nominatim.org) for address lookup, and the [City newsroom](https://newsroom.calgary.ca) RSS feed. There is no backend. Not an official City of Calgary product.
