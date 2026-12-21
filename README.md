# Community info YYC

City of Calgary information around any address: live notices, events, news, cart days, transit, officials, property tax and more. Items link to their source.

Live site: https://communityinfoyyc.pages.dev/ (Cloudflare Pages, deploys automatically from `main`). Mirror: https://riko873-blip.github.io/calgary-alerts/

Pages: `index.html` (Home: what's new and quick answers for one address), `impacts.html` (Community Impacts map), `events.html`, `news.html`, `services.html`, `profile.html`, `amenities.html`, `officials.html`, `property.html`, `realestate.html`, `links.html`. Shared: `app.css` (all styling), `site.js` (address plate, conditions, theme, share), `notices.js` (City notice datasets), `yyc.js` (helpers, tax rates, cart schedule), `info.js` (About This Page). `previews/` holds older layout experiments.

Data comes straight from the browser to [City of Calgary Open Data](https://data.calgary.ca) (Socrata API), [Nominatim](https://nominatim.org) for address lookup, and the [City newsroom](https://newsroom.calgary.ca) RSS feed. There is no backend. Not an official City of Calgary product.
