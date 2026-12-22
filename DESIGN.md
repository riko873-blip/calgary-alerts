# Design

How Community Info YYC looks and why. Tokens and parts live in `app.css`.

- **Idea:** every page starts from one address. The address sits in a green plate at the top of each page, with a small four-square map that lights the address's quadrant (NW, NE, SW, SE), because in Calgary the same street address can exist in more than one.
- **Colour:** canola yellow (`--shell`) for the header and navigation, spruce green (`--accent`) for the plate, current page and selected filters, a pale cool work area (`--bg`, `--panel`). Links are blue. Red is only for warnings and failures. Dark mode swaps the shell to deep spruce and uses yellow for selection. Every pair is defined for both modes; keep text at 4.5:1 or better.
- **Type:** Atkinson Hyperlegible Next (self-hosted in `fonts/`), one family, chosen because any resident should be able to read it. Title Case for headings, tabs, labels and buttons; sentence case for body text.
- **Navigation:** Home, then "What's new" and "Look it up" with equal standing. Side rail from 1000px up; on phones a bottom bar plus the Look It Up sheet.
- **Lists:** rows in one panel with a coloured icon tile, not cards with coloured side stripes. Notice colours are data colours; use them only for notice types.
- **Filters:** nothing picked shows everything; picking narrows.
- **Links:** outside links are underlined with an arrow. Use the `.ext` class or `.links`.
- **Icons:** Lucide, in `icons/ui.svg`. Do not mix in emoji or text symbols.
- **Motion:** only for state (sheet opening, highlight, loading).
- **Not official:** never use City of Calgary logos or look like calgary.ca.

## Style options being compared (temporary)

`styles/options.js` and `styles/options.css` add a black bar for switching between this design (Canola) and four alternatives: Tiles, Paper, Board and Map. Once one is chosen, fold it into `app.css`, delete `styles/` and its two tags on every page, and rewrite this file. Never publish the bar on main.
