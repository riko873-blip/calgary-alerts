# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Any Calgary resident who wants to know what is going on around an address, usually their home. The app is not aimed at a narrower group such as home buyers or City staff. (Confirmed by the owner, Dec 21 2026.)

## Product Purpose

Community Info YYC brings public information about a Calgary address into one place. It does two jobs, and they matter equally (confirmed by the owner):

1. **Show what is new or affecting people near home:** traffic incidents, detours, developments, permits, water main breaks, weather and fire ban alerts, events and City news.
2. **Look things up when needed:** cart days, snow routes, transit departures, property assessment and tax, elected officials, amenities and community facts.

## Positioning

One address brings together information that is otherwise spread across many separate City, provincial and federal sources. Items link back to an official source where one exists.

## Operating Context

- Used in a browser on phones and computers. It can also be installed as an app from the main site.
- Pages at the time of writing: Community Impacts, Live Events, City News, My Street City Services, Community Profile, Local Amenities, Elected Officials, Property Tax Lookup, Local Property Assessments, Other Useful Links.
- A visitor's address, radius and similar choices can be shared through a link.

## Capabilities and Constraints

- Static HTML, CSS and JavaScript with no build step, plus small Cloudflare Pages Functions in `functions/api/`. Hosted at communityinfoyyc.pages.dev, which deploys from `main`. The GitHub Pages mirror has no Functions.
- Not an official City of Calgary product, and must not look or read like one.
- Sources update at different speeds, and some are old. The civic census is from 2019, and water main break records can be months behind. Show the age of data where it matters.
- Property tax figures are estimates. The City's tax notice and myTax are the official amounts.
- Power and gas outages and transit service changes are not available as live data, so the app links to them.
- Calgary Police disorder calls are not reported crime and must not be labelled as crime.
- Undecided: ticketed events from Ticketmaster are waiting on an API key.

## Brand Commitments

None are binding. The owner said nothing is off limits for future design work, including the name, the tabs and their names, the colours, and the light and dark modes.

Preferences the owner has expressed about the current app, useful as a starting point:

- Title Case for headings, tabs, labels and buttons. Sentence case for body text.
- Compact layouts without wasted space.
- Outside links that look like links, not buttons or chips.
- Filters where nothing picked shows everything, and picking narrows the list.
- Community-based results over radius-based ones where the data allows.
- Leisure events only, no business events.

## Evidence on Hand

- Live data from City of Calgary Open Data, the City newsroom, Environment Canada, Open North's Represent, Downtown Calgary and the UCalgary Students' Union.
- App icons in `icons/`. Earlier layout experiments in `previews/`.
- There are no testimonials, usage numbers, press or partnerships. Do not invent any.

## Product Principles

1. Start from the visitor's address and make the answer local.
2. Give "what's new near me" and "look something up" equal standing.
3. Say where information comes from and how current it is.
4. Write for any resident, with no knowledge of City departments or datasets assumed.
5. Be clear that this is unofficial, and send people to the official page when it counts.
