---
name: Ryan Matheus — Cleared Manifest
description: The portfolio of a solo systems developer, set as a customs manifest whose every checkpoint is stamped cleared.
colors:
  sheet: "#f8fafc"
  field: "#f1f5f9"
  ink: "#0f172a"
  ink-2: "#334155"
  ink-3: "#64748b"
  rule: "#e2e8f0"
  rule-strong: "#cbd5e1"
  cobalt: "#2563eb"
  cobalt-hover: "#1d4ed8"
  cobalt-ink: "#1d4ed8"
  plate-ink: "#ffffff"
  sheet-dark: "#0a1120"
  field-dark: "#101a30"
  ink-dark: "#f8fafc"
  ink-2-dark: "#cbd5e1"
  ink-3-dark: "#94a3b8"
  rule-dark: "rgba(148, 163, 184, 0.22)"
  rule-strong-dark: "rgba(148, 163, 184, 0.40)"
  cobalt-dark: "#3b82f6"
  cobalt-hover-dark: "#60a5fa"
  cobalt-ink-dark: "#93c5fd"
  dispatch-fill: "#2563eb"
  dispatch-fill-hover: "#1d4ed8"
typography:
  display:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(3.4rem, min(10.5vw, 17svh), 9rem)"
    fontWeight: 800
    lineHeight: 0.88
    letterSpacing: "-0.04em"
    fontVariation: "'wdth' 88"
  headline:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 1.2rem + 3.6vw, 4.25rem)"
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 90"
  title:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  lead:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.0625rem, 0.98rem + 0.42vw, 1.25rem)"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  action:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    letterSpacing: "-0.01em"
  label:
    fontFamily: "Martian Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.6875rem"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "0.14em"
    fontVariation: "'wdth' 88"
    fontFeature: "tabular-nums"
  stamp:
    fontFamily: "Martian Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.6875rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.16em"
  data:
    fontFamily: "Martian Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.8rem"
    fontWeight: 400
    fontFeature: "tabular-nums"
rounded:
  none: "0px"
spacing:
  row: "1.05rem"
  ruled-pitch: "2.75rem"
  gutter: "clamp(0.75rem, 3vw, 2.25rem)"
  section: "clamp(5rem, 9vw, 9rem)"
  sheet-max: "96rem"
components:
  button-dispatch:
    backgroundColor: "{colors.dispatch-fill}"
    textColor: "{colors.plate-ink}"
    typography: "{typography.action}"
    rounded: "{rounded.none}"
    padding: "0.95rem 1.4rem"
    height: "3.25rem"
  button-dispatch-hover:
    backgroundColor: "{colors.dispatch-fill-hover}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0.95rem 1.1rem"
    height: "3.25rem"
  button-ghost-hover:
    textColor: "{colors.cobalt-ink}"
  clearance-stamp:
    backgroundColor: "transparent"
    textColor: "{colors.cobalt-ink}"
    typography: "{typography.stamp}"
    rounded: "{rounded.none}"
    padding: "0.45rem 0.8rem 0.4rem"
  manifest-row:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "1.05rem 0"
  sheet-frame:
    backgroundColor: "{colors.field}"
    rounded: "{rounded.none}"
  nav-sheet:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    width: "min(22rem, 100vw)"
---

# Design System: Ryan Matheus — Cleared Manifest

## Overview

**Creative North Star: "The Cleared Manifest"**

The site is a customs manifest for systems one person shipped. Every page is a ruled sheet: hairline rows with a code at the left edge, a consignee's name set heavy at the top, a column of numbered checkpoints, and cobalt clearance stamps struck onto the rows whose state is true. Sections are separated the way sheets of a bill of lading are, by a perforated tear line. The visitor reads it the way a customs officer reads a manifest: top to bottom, row by row, looking for the stamp.

Density is moderate and strictly tabular. Copy sits in rows, not in cards; each row has an edge code in Martian Mono and its content in Archivo. Type runs at two extremes: a heavy, narrowed Archivo at manifest-header scale and an 11px tracked mono for codes, with plain reading sizes between. Palette and type are inherited from the previous world (slate and cobalt, Archivo and Martian Mono); layout and motion are what this world replaced.

Motion is the stamp. Things assemble once on arrival, quickly and on one curve, and a stamp is struck once and stays struck. Nothing loops, bounces or drifts. With reduced motion, everything is already in place and every stamp is already struck.

**Key Characteristics:**
- Ruled rows with mono edge codes; the row, not the card, is the unit of content.
- One accent, cobalt, used only as stamp ink and for action.
- Clearance stamps mark true states only: a checkpoint passed, a site live, a document registered.
- Perforated tear lines between sections; square corners everywhere else.
- Dark slate night ground by default where the OS asks for it; light theme is the same manifest on pale slate paper.

## Colors

Cool slate neutrals in both themes with exactly one saturated hue, cobalt.

### Primary
- **Stamp Cobalt** (light `cobalt`, dark `cobalt-dark`): stamp borders and double rule, the scroll trace, hover borders on rows and ghost buttons, link underline on hover. **Cobalt Ink** (`cobalt-ink` / `cobalt-ink-dark`) is its text-safe sibling for stamp lettering, edge codes that carry cobalt, project type lines and hover text.
- **Dispatch Cobalt** (`dispatch-fill`, hover `dispatch-fill-hover`): the filled action button, fixed to the same value in both themes so white text holds 4.5:1 (5.17:1, 6.70:1 on hover). The lighter dark-theme cobalt is never used as a fill behind white text.

### Neutral
- **Pale Slate Paper** (`sheet`) / **Slate Night** (`sheet-dark`): the ground of every section, the header, the docked bar and the nav sheet.
- **Slate Field** (`field` / `field-dark`): the inside of a screenshot frame, the diploma well, the perforation notches, the scrollbar track.
- **Ink** (`ink` / `ink-dark`): headings, row content, anything read first.
- **Ink 2** (`ink-2` / `ink-2-dark`): leads, body, secondary row values.
- **Ink 3** (`ink-3` / `ink-3-dark`): edge codes and labels.
- **Hairline** (`rule` / `rule-dark`): row dividers and the ruled background.
- **Heavy Rule** (`rule-strong` / `rule-strong-dark`): the top rule of every table or list, frame borders, ghost-button borders, perforation holes.

### Named Rules

**The Stamp Ink Rule.** Cobalt is stamp ink and action, never decoration. It appears on a stamp, on the one filled button, on a hover that answers a pointer, and on the scroll trace. A second hue is never the answer; a second mark is.

**The Two Cobalts Rule.** Text on a cobalt fill uses the fixed dispatch cobalt in both themes. The brighter dark-theme cobalt draws lines; it does not sit behind white text.

## Typography

**Display Font:** Archivo (variable width and weight), with `ui-sans-serif, system-ui, sans-serif`.
**Body Font:** Archivo.
**Label/Mono Font:** Martian Mono (variable width), with `ui-monospace, SFMono-Regular, monospace`.

**Character:** A heavy, narrowed grotesque for the consignee's name and section headings, against a narrowed, tracked mono for the manifest's codes. Archivo carries everything a person reads or clicks; Martian Mono carries what a manifest would print by machine.

### Hierarchy
- **Display** (800, `wdth` 88, lh 0.88, ls -0.04em): the name in the home header, the case name on each case sheet (`clamp(3rem, 1.6rem + 7vw, 7.5rem)` there) and the contact heading (`clamp(2.5rem, 1rem + 6vw, 6.5rem)`). One per page plus the closing request.
- **Headline** (700, `wdth` 90, lh 0.95, ls -0.035em): one per section; case titles on the home sheet at `clamp(2.2rem, 1.4rem + 3vw, 4rem)`.
- **Title** (700, 1.25rem to 1.5rem, tight tracking): names inside rows (ledger projects, about legs, degree title, sibling links).
- **Lead** (400, lh 1.55, Ink 2): the sentence beside or under a headline, measure 38 to 56ch.
- **Body** (400, 1rem, lh 1.6, Ink 2): row descriptions and case prose, measure capped at 68ch.
- **Label** (Martian Mono, 0.6875rem, ls 0.14em, uppercase, tabular, `wdth` 88, Ink 3): edge codes, row keys, column heads, frame captions, header nav links, locale links.
- **Stamp** (Martian Mono 700, 0.6875rem, ls 0.16em, uppercase): stamp lettering only; its sub-line drops to 0.5625rem at 400.
- **Data** (Martian Mono, 0.8rem to 0.875rem): domains, register numbers, stack chips, the WhatsApp number.

### Named Rules

**The Edge Code Rule.** Mono is for what a manifest prints: numbers, codes, domains, row keys, column heads. Headings, body, row content and button text are Archivo.

**The Numbered Row Rule.** A sequence that carries order (checkpoints, delivered items, ledger entries, FAQ, nav sheet stations) is numbered with two-digit mono codes (`01`, `02`) at the row's left edge.

## Layout

The page is a stack of full-width sheets. Content centres in a container of `sheet-max` with `gutter` side padding (opening to `clamp(1.5rem, 4vw, 3.5rem)` at 80rem). Sections take `section` vertical padding and a scroll margin that clears the sticky header (`3.75rem`, `4.75rem` at ≥1024px).

Every two-column layout is a 12-column grid at `lg`: the home header splits 7/5 (consignee block, checkpoint column); cases split 5/7 (manifest column, live sheet); section heads split 8/4 (headline, lead); FAQ and case prose split 4/8. Below `lg` everything stacks in source order.

Rows are the rhythm: `row` vertical padding, a 1px hairline beneath, a fixed-width key column (`7rem` for key/value rows, `2.25rem` to `4rem` for numbered rows) and a fluid content column. A list or table opens with one heavy rule on top. The first viewport and the closing request sit on the ruled field: hairlines every `ruled-pitch`.

Home sheets are separated by perforated tear lines; case sheets mix tear lines with plain heavy rules. The home header fills `100svh` minus the bar. On the home page only, at ≥1024px, each of the three featured cases fills a viewport and pins for 90% of one more while its rows settle; below 1024px nothing pins.

Below 1024px the header keeps logo, theme toggle and a 44px index button that opens the nav sheet; a docked action bar appears at the bottom once the header's action has scrolled away and stands down at the contact sheet. Body gains bottom padding so the bar never covers the end of the page.

## Elevation & Depth

Flat. There are no shadows, gradients, glass or glows on any shipped manifest surface. Separation comes from line weight (hairline for rows, heavy rule for table tops and frames, 2px double border for stamps) and from the Slate Field tone inside frames. Hover depth is a 2px lift with a cobalt border, never a shadow.

### Named Rules

**The Ink-on-Paper Rule.** A manifest is ink on a flat sheet. When something needs to separate, it takes a rule, a frame or a tone. Stamps read as struck ink: their second border is an outline at 2px offset, not a shadow.

## Shapes

Square corners everywhere (`rounded.none`). The only curves in the system are the perforation's punched holes (5px dots on a 16px pitch) and its two half-round end notches (12px radius), which are the tear line's own geometry.

Recurring forms:
- **Clearance stamp:** a rectangle with a 2px cobalt border and a 1px cobalt outline 2px outside it, rotated between -8° and +5°, each one a little differently.
- **Frame:** a 1px heavy-rule box with a mono caption bar on top (domain left, code right) and the image below.
- **Perforation:** a 12px band of holes inset by the gutter, with notches biting into each edge.

## Components

### Buttons
Square, heavy-lettered, one filled and one outlined.
- **Shape:** square (`rounded.none`), 1px border, minimum height 3.25rem (2.75rem in the docked bar, compact in the header).
- **Dispatch (primary):** dispatch cobalt fill, white Archivo 700 text, a leading WhatsApp mark and trailing arrow where it opens a request. Used for "dispatch a request", "open manifest" and "visit live site" on a case header.
- **Hover / Focus:** fill deepens to `dispatch-fill-hover` and the button lifts 2px in 160ms on the expo-out curve; active returns to 0. Focus is a 2px solid ink outline at 3px offset.
- **Ghost (secondary):** transparent, 1px heavy-rule border, Ink text at 600. Hover turns border cobalt and text Cobalt Ink and lifts 2px. Used for copy email, visit, back, PDF and validator links, and the nav controls.

### Cards / Containers
There are no cards. The containers are:
- **Manifest row:** see Signature components.
- **Frame:** for screenshots and the portrait. 1px heavy-rule border on Slate Field with a sheet-toned caption bar of two mono codes.
- **Checkpoint column:** a heavy-rule bordered panel on the sheet with a header bar (label left, `01-05` right), numbered rows each carrying a stamp, and a mono footnote bar.
- **Contact sheet:** a 2px heavy-rule frame with a mono header line, the display heading, the two actions and a key/value list of channels.

### Navigation
- **Header:** sticky on the sheet with a hairline bottom rule. Logo left; at ≥1024px mono label links in Ink 2 (Ink on hover), then the locale switcher, theme toggle and a compact dispatch button.
- **Locale switcher:** three links in a heavy-rule bordered segmented control; the active one carries Cobalt Ink and a 1px cobalt underline scaled in from the left.
- **Nav sheet (below 1024px):** a native dialog that slides 24px in from the right in 240ms, full height, `min(22rem, 100vw)` wide, with a heavy left rule. Stations are numbered manifest rows at least 3.25rem tall; the locale switcher rides at the bottom.
- **Docked bar (below 1024px):** sheet-toned bar with a heavy top rule; status code, ghost email action, dispatch WhatsApp action. Slides up in 420ms; hides its status below 30rem.

### Signature component: the Clearance Stamp
A stamp marks a state that is true and is `aria-hidden`, because the row it sits on states the same thing in text. Before it is struck it holds its space at opacity 0 and scale 1.15. It is struck once: scale 1.15 to 1 in 180ms on the power4-out curve, stamps in a sequence 120ms apart, and it never un-strikes on scroll back. Without JavaScript or with reduced motion it is shown struck. Lettering is a stamp label plus an optional small sub-line (the signer, a domain, a register number). On an image it takes a sheet-toned ground so it stays legible.

### Signature component: the Manifest Row
The unit of content. A grid row with baseline alignment, `row` padding and a hairline beneath; a mono key or two-digit number in a fixed left column, content to the right. When it is a link (or marked interactive), hover lifts it 2px and turns its bottom rule cobalt in 160ms. Used for key/value lists (destination, cargo, delivered, status), numbered sequences, the certificate register, the ledger of other projects and the nav sheet.

### Signature component: the Scroll Trace
A 2px cobalt line fixed at the top edge, scaled from 0 to full width as the page is read (scrubbed, linear). Hidden with reduced motion.

### Motion
One timing source (`src/lib/motion.ts`, mirrored as CSS custom properties). Entrances: 700ms, expo-out, rows rise 12 to 24px, stagger 70ms, transform only, so text is readable before and without motion. Display names rise per character once on load. Screenshots arrive once by clip-path reveal. Hover: 160ms. Pinned case scrub: linear. No bounce, elastic, decorative parallax, custom cursor or infinite loop.

## Do's and Don'ts

### Do:
- **Do** put new content in manifest rows: a mono key or number at the left edge, Archivo content beside it, a hairline beneath, a heavy rule on top of the list.
- **Do** strike a stamp only where the state is true, keep it `aria-hidden`, and say the same thing in the row's text.
- **Do** use the fixed dispatch cobalt (`#2563eb`, hover `#1d4ed8`) behind white text in both themes.
- **Do** separate home sheets with the perforated tear line.
- **Do** take every duration and curve from `src/lib/motion.ts` and the manifest CSS tokens: 700ms expo-out entrances, 180ms power4-out stamps 120ms apart, 160ms hover with a 2px lift.
- **Do** animate transform only on text; content is readable at first paint, with or without JavaScript.
- **Do** resolve everything to its finished state under `prefers-reduced-motion`, with stamps already struck.

### Don't:
- **Don't** add shadows, gradients, glass, glows or rounded corners to manifest surfaces.
- **Don't** use cobalt for decoration, emphasis or category, or introduce a second accent hue.
- **Don't** put a stamp on something that is not a passed checkpoint, a live system or a registered document.
- **Don't** pin or scrub anything outside the three featured cases on the home page, and never below 1024px.
- **Don't** set headings, body copy or button text in Martian Mono.
- **Don't** build a grid of same-size project cards; the ledger is rows.
