# Design

How Community Info YYC looks and why. Tokens and parts live in `app.css`.

- **Idea:** every page starts from one address. The address sits in a indigo plate at the top of each page, with a small four-square map that lights the address's quadrant (NW, NE, SW, SE), because in Calgary the same street address can exist in more than one.
- **Colour:** a pale lilac page (`--bg`) with white panels, indigo (`--accent`) for the plate, current page and selected filters, and one amber (`--lit`) for the quadrant light and search button. Home's answer tiles each keep their own colour (`--t-cart` and so on) so people learn where an answer sits. Red is only for warnings and failures. Dark mode uses deep indigo, amber for selection and darker versions of the same tile colours. Every pair is defined for both modes; keep text at 4.5:1 or better.
- **Type:** Onest (self-hosted in `fonts/`), one family. Title Case for headings, tabs, labels and buttons; sentence case for body text.
- **Navigation:** Home, then "What's new" and "Look it up" with equal standing. Side rail from 1000px up; on phones a floating rounded bar plus the Look It Up sheet.
- **Home:** answers come first as big tiles, two across on phones and four on computers, with cart pickup double width. What's new near you follows, then City news.
- **Lists:** rows in one panel with a coloured icon tile, not cards with coloured side stripes. Notice colours are data colours; use them only for notice types.
- **Filters:** nothing picked shows everything; picking narrows.
- **Links:** outside links are underlined with an arrow. Use the `.ext` class or `.links`.
- **Icons:** Lucide, in `icons/ui.svg`. Do not mix in emoji or text symbols.
- **Motion:** only for state (sheet opening, highlight, loading).
- **Not official:** never use City of Calgary logos or look like calgary.ca.
