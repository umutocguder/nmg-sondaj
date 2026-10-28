---
name: NMG Sondaj
description: Kuyu Logu, a borehole log sheet ruled in blue-grey printer's ink, with one depth axis down the page.
colors:
  sheet: "#f4f7f8"
  sheet-2: "#e9eff2"
  paper: "#ffffff"
  rule: "#8fa6b8"
  rule-soft: "#cfdbe3"
  rule-strong: "#2e4a62"
  ink: "#111417"
  ink-2: "#44505c"
  accent: "#1b2c6b"
  accent-2: "#24398a"
  accent-ink: "#ffffff"
  soil: "#d8ccb6"
  soft: "#dfdfb3"
  medium: "#c0d6e5"
  hard: "#edcdd0"
  vhard: "#b6bfc9"
  night-sheet: "#0e1419"
  night-sheet-2: "#151e26"
  night-paper: "#121a21"
  night-rule: "#4a6378"
  night-rule-soft: "#243241"
  night-rule-strong: "#8aa9c2"
  night-ink: "#e6edf2"
  night-ink-2: "#a5b4c1"
  night-accent: "#a9b8ec"
  night-accent-2: "#c4cef4"
  night-accent-ink: "#0e1633"
  night-soil: "#3d3628"
  night-soft: "#3a3b24"
  night-medium: "#1e3a4e"
  night-hard: "#4a2e33"
  night-vhard: "#2e3742"
typography:
  display:
    fontFamily: "'Barlow Semi Condensed', 'Fira Sans Extra Condensed', sans-serif"
    fontSize: "clamp(2.8rem, 5.6vw, 5.25rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "'Barlow Semi Condensed', 'Fira Sans Extra Condensed', sans-serif"
    fontSize: "clamp(2rem, 4vw, 3.2rem)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.015em"
  title:
    fontFamily: "'Barlow Semi Condensed', 'Fira Sans Extra Condensed', sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.1
  body:
    fontFamily: "'Barlow', 'Fira Sans', system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  lede:
    fontFamily: "'Barlow', 'Fira Sans', system-ui, sans-serif"
    fontSize: "1.1rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "'Barlow Semi Condensed', 'Fira Sans Extra Condensed', sans-serif"
    fontSize: "0.95rem"
    fontWeight: 700
    lineHeight: 1.15
  caption:
    fontFamily: "'Barlow Semi Condensed', 'Fira Sans Extra Condensed', sans-serif"
    fontSize: "0.85rem"
    fontWeight: 600
    lineHeight: 1.25
  data:
    fontFamily: "'Red Hat Mono', 'JetBrains Mono', ui-monospace, monospace"
    fontSize: "1.1rem"
    fontWeight: 600
    fontFeature: "tnum"
  data-display:
    fontFamily: "'Red Hat Mono', 'JetBrains Mono', ui-monospace, monospace"
    fontSize: "clamp(2rem, 4vw, 3.2rem)"
    fontWeight: 600
    lineHeight: 1
    fontFeature: "tnum"
  data-small:
    fontFamily: "'Red Hat Mono', 'JetBrains Mono', ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    fontFeature: "tnum"
rounded:
  none: "0px"
spacing:
  ruler: "64px"
  strip: "40px"
  ruler-mobile: "40px"
  strip-mobile: "14px"
  gutter: "clamp(16px, 3.5vw, 48px)"
  interval-y: "clamp(56px, 7vw, 104px)"
  body-inset: "clamp(20px, 3vw, 44px)"
  cell: "12px 14px 14px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "12px 20px"
  button-primary-hover:
    backgroundColor: "{colors.accent-2}"
    textColor: "{colors.accent-ink}"
  formation-chip:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "8px"
  formation-chip-selected:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    padding: "7px"
  filter-tab:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "9px 16px"
  filter-tab-active:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
  form-field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "{spacing.cell}"
  table-head:
    backgroundColor: "{colors.sheet-2}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    padding: "11px 12px"
  mode-toggle:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    size: "38px"
---

# Design System: NMG Sondaj

## Overview

**Creative North Star: "The Borehole Log Sheet"**

The whole site is one printed log form that the visitor reads top to bottom as a hole is read: a depth ruler runs down the left edge of the page, a lithology strip beside it changes formation from interval to interval, and every section is an interval of that hole. Content sits in boxed form fields and ruled rows drawn in blue-grey printer's ink on a cool white sheet; data is set in black mono ink; the only saturated colour is the NMG navy, used where the drill acts. The page ends at total depth (TD), where the footer prints the measured depth of the sheet.

Density is that of an engineering form: firm rules, tight cells, condensed headers, generous interval padding between sections so each formation reads as a band. The world is flat paper: no radius, no drop shadows, no photography. Depth comes from rule weight (1px, 2px, 3px double) and from the five lithology hatches, not from elevation. A night-shift mode prints the same log in light ink on a dark field sheet; it is the same form, not a different brand.

The owner rejected loud, garish palettes; the survey fills are deliberately muted and the navy carries all emphasis.

**Key Characteristics:**
- One depth axis: a ruler (labelled in metres, minor ticks every 20px, major every 100px) plus a lithology strip spans the full page height.
- Sections are intervals: ruler column, strip column, body, closed by a 1px strong rule; a mono interval tag at top right names the depth range and formation.
- Boxed form fields and ruled rows instead of cards.
- Barlow Semi Condensed for headers and labels, Barlow for prose, Red Hat Mono for every measured value.
- Square corners everywhere; zero drop shadows.
- Navy is the drill: actions, the drawn hole, selected states.

## Colors

A cool, ink-on-paper palette: blue-grey rules and near-black ink on a pale sheet, one navy accent, and five muted survey fills that only ever appear with their hatch pattern. Night-shift values are listed as `night-*` tokens and swap in under `:root[data-mode='dark']`.

### Primary
- **NMG Navy** (accent): the brand navy of the logo tiles. Primary buttons, the drawn borehole in the log column, the second hero line, the big phone number, selected formation chip outline and its inset underline, the active filter tab, active-language underline, list dashes in group rows, focus rings and text selection.
- **Deeper Navy Press** (accent-2): hover state of primary buttons only.
- **Knockout White** (accent-ink): text on navy.
- At night the accent becomes **Periwinkle Ink** (night-accent) with **Midnight Knockout** (night-accent-ink) as its text colour, so navy-filled controls stay legible on the dark sheet.

### Tertiary: survey fills (lithology)
Each is a muted ground plus a one-colour hatch drawn as an inline SVG pattern (night versions swap both ground and hatch colour):
- **Overburden Sand** (soil), dots: cover and topsoil interval.
- **Marl Straw** (soft), staggered dashes: soft rock, limestone and marl.
- **Limestone Blue** (medium), brick courses: medium rock, limestone and sandstone.
- **Granite Rose** (hard), crosses: hard rock, granite and andesite.
- **Quartzite Slate** (vhard), v-marks: very hard rock, quartzite and basalt.

### Neutral
- **Log Sheet** (sheet): page background and the sticky header ground; the resting fill of formation chips; table row hover.
- **Sheet Shade** (sheet-2): table header band, scrollbar track.
- **Form Paper** (paper): the inside of boxed fields: the simulator form, the log column, the catalog table, filter tabs.
- **Printer's Rule** (rule): 1px cell dividers, header separators, row bottoms, chip borders.
- **Faint Rule** (rule-soft): table body row dividers only.
- **Strong Rule** (rule-strong): 2px box frames, section and table head rules, interval closing rules, ruler major ticks, the 3px double TD rule.
- **Data Ink** (ink): headings, values, primary text.
- **Remarks Ink** (ink-2): ledes, descriptions, ruler numerals, interval tags, secondary nav and note labels.

### Named Rules
**The Navy Is the Drill Rule.** Navy marks where action happens: buttons, the drawn hole, the selected state, the phone. It never floods a section background or decorates a heading other than the hero's second line.

**The Survey Fill Rule.** Lithology colours appear only with their hatch, only on the strip, the log column and formation swatches, and they descend in hardness order down the page (soil, soft, medium, hard, very hard). They are never a background for running text.

**The Night Shift Rule.** Dark mode reprints the same sheet in light ink: every role keeps its job, only the values swap.

## Typography

**Display Font:** Barlow Semi Condensed (with Fira Sans Extra Condensed, sans-serif)
**Body Font:** Barlow (with Fira Sans, system-ui, sans-serif)
**Label/Mono Font:** Red Hat Mono (with JetBrains Mono, ui-monospace, monospace)

The Fira and JetBrains faces in each stack are the Russian (Cyrillic) set; they render only under `:root:lang(ru)` (see the Whole-Stack Swap Rule).

**Character:** A condensed engineering grotesk for the form's headers and field labels, a plain humanist sans for remarks, and a monospace for every number, so the sheet reads like a printed field log rather than a brochure.

### Hierarchy
- **Display** (800, clamp(2.8rem, 5.6vw, 5.25rem), 0.95, -0.02em): the two-line hero statement only, balanced wrap; the second line in navy. Currently "Her formasyona / doğru takım."
- **Headline** (800, clamp(2rem, 4vw, 3.2rem), 1.02, -0.015em): one per interval, opening the section.
- **Title** (700, 1.5rem, 1.1): row and station names inside ruled lists. Model names in the catalog's first column, table quote links, formation chip names, nav links, filter tabs, the header name and primary buttons sit one step down at 1.0625rem (condensed 600–700).
- **Body** (400, 1.0625rem, 1.55): prose at every width. Ledes at 1.1rem in remarks ink, capped at 52–62ch; station prose at 60ch. Dense supporting text (feature lists, table body, log notes, footer) steps down to 0.95rem.
- **Label** (700, 0.95rem, condensed): field labels and table heads. Sentence case, no tracking.
- **Caption** (600, 0.85rem, 1.25): small secondary labels in remarks ink: remarks-column note labels, the rock list under each formation name, the mobile table-cell labels and log column heads (condensed, 700 for the heads). The catalog category under a model name uses Barlow 500 at this size, and the language switch uses the mono 600 at this size.
- **Data** (Red Hat Mono 600, 1.1rem, tabular figures): slider outputs, log result values and the TD readout (1.0625rem under 720px).
- **Data Display** (Red Hat Mono 600, clamp(2rem, 4vw, 3.2rem), 1): the contact phone number, sized with the headline.
- **Data Small** (Red Hat Mono 400, 0.75rem, tabular figures): ruler numerals, log depth and hour marks, interval tags, mobile log heads. Table cells and the call link run at 0.95rem in the same face.

### Named Rules
**The Numbers in Mono Rule.** Every measured value (m, mm, bar, CFM, kg, hours, phone numbers) is set in the mono with tabular figures; every word is set in Barlow or the condensed face. Units follow the number, localized.

**The Whole-Stack Swap Rule.** Barlow and Red Hat Mono carry no Cyrillic, so Russian swaps all three stacks at once to the Fira Sans Extra Condensed, Fira Sans and JetBrains Mono faces declared second in each stack, under `:root:lang(ru)`. Never swap a single face; a line must never mix families.

## Layout

The page is a three-column sheet: a depth ruler (64px), a lithology strip (40px) and the body. Each section is an interval with that grid, closed by a 1px strong rule; its strip carries the interval's formation. The body pads clamp(56px, 7vw, 104px) top and bottom, with clamp(20px, 3vw, 44px) from the strip and the gutter clamp(16px, 3.5vw, 48px) on the right. The ruler is generated from the rendered page height (metres per pixel), and the footer's TD cell prints the resulting total depth.

The sticky header is a ruled title block aligned to the same grid: its first cell spans ruler plus strip and holds the logo, followed by the name, section nav, language switch, mode toggle, phone and a full-height quote button, each separated by 1px rules.

Inside intervals, structure is two-column (hero: form 1.12fr, log 1fr; contact: 1fr / 1fr) or ruled list rows (groups: 0.8fr / 1.1fr / 1fr; plant stations: 0.8fr / 2.1fr).

Responsive: at 1240px the section nav and header phone drop; at 1180px hero and contact stack and group rows fold to two columns; at 720px the ruler narrows to 40px and the strip to 14px, the form goes single-column, formation chips go 2-up, log columns tighten (44/50/46px), rows and stations stack, tabs become a 2-up grid with "All" spanning, and the catalog table becomes labelled stacked records (each cell prefixed by its column label).

**The One Depth Axis Rule.** Every section is an interval of the same hole: ruler, strip, body. Nothing breaks out of the left axis, and content is never split into card grids; lists are ruled rows.

## Elevation & Depth

Flat by construction. There are no drop shadows anywhere; depth is drawn, not lifted. Hierarchy comes from rule weight: 1px printer's rule for cells and row bottoms, 2px strong rule for box frames and section heads, 3px double strong rule for the TD footer. The lithology hatches give the strip its material, and the sticky header separates from the sheet with its 2px strong bottom rule alone.

### Shadow Vocabulary
- **Inset ink underline** (`box-shadow: inset 0 -2px 0 var(--accent)`; 3px on formation chips): a selected-state marker on the active language and the selected formation chip. It is a printed underline, not elevation.

**The Printer's Ink Rule.** Boxes are drawn with rules, never raised with shadows. If something needs more emphasis, give it a heavier rule or navy, not a shadow.

## Shapes

Square everywhere (0px radius): buttons, fields, chips, tabs, tables, the mode toggle. Boxes are rectangular frames in strong rule; cells divide with 1px rules. The only non-rectangular forms are functional drawing: the bit-tip triangle at the bottom of the drawn hole, the short tick marks on ruler and log marks, and the 10px navy dash before list items.

## Components

### Buttons
- **Shape:** square (0px).
- **Primary:** navy ground, knockout text, condensed 700 at 1.0625rem, 12px 20px padding, optional 18px stroke arrow icon (inline SVG) at a 10px gap. In the header it fills the full cell height.
- **Hover / Focus:** background shifts to the deeper navy over 0.2s on the sheet ease; focus is the global 2px navy outline offset 3px.
- **Secondary:** a plain mono phone link beside the primary action (the call path), underlined.

### Formation Chips
- **Style:** a 30px hatched lithology swatch framed in strong rule, a condensed name and a small remarks-ink rock list; sheet ground, 1px rule border.
- **State:** hover darkens the border to strong rule; selected (`aria-pressed`) switches to paper ground, 2px navy border and a 3px inset navy underline.

### Filter Tabs
- **Style:** a single boxed strip (2px strong frame on paper), tabs divided by 1px rules, condensed 600.
- **State:** active tab is navy with knockout text. Under 720px the strip becomes a 2-up grid with 1px rule gaps.

### Inputs / Fields
- **Style:** the boxed log header: a 2px strong frame on paper, cells divided by 1px rules, each with a condensed label and a mono output right-aligned on the same baseline, over a native range slider tinted navy (`accent-color`).
- **Focus:** global navy outline.

### Navigation
- **Style:** condensed 600 links in remarks ink with 22px gaps inside the ruled header; hover turns navy and underlines. Language switch is mono TR / EN / RU, the active one in data ink with an inset navy underline. The mode toggle is a 38px square outline button with inline moon and sun SVGs.
- **Mobile:** section links and phone drop; logo, language, mode and the quote button remain.

### The Log Column (signature)
A boxed log in four columns: depth (m), lithology, hours, estimated result. The lithology column fills with the chosen formation hatch and a navy hole whose width tracks the diameter and which redraws top-down to depth (1.2s on the sheet ease) when formation or depth changes. Depth and hour marks are mono with 8px tick rules. The remarks column lists label/value notes (condensed label in remarks ink, condensed or mono value), closed by a TD note on a 2px strong rule; the footer row holds the primary quote action and the call link.

### Ruled Rows and Catalog Table
Group rows and plant stations hang off a 2px strong top rule, each row closed by a 1px rule; titles condensed, prose in remarks ink, feature lists with a navy dash. The catalog table sits in a 2px strong frame on paper: sheet-shade header band with a 2px strong rule, body cells in mono with faint rule dividers, row hover to sheet, and a navy condensed "quote" link at the row end.

### Interval Tag
A mono small tag at the top right of each interval in remarks ink, giving the depth range and formation name it covers (for example "73–161 m · Kalker, marn"). It is log data, not a heading label.

## Do's and Don'ts

### Do:
- **Do** start every new section as an interval: ruler, a lithology strip in the next harder formation, body, closing strong rule, and an interval tag.
- **Do** frame grouped inputs and data in 2px strong-rule boxes on paper, divided by 1px rules.
- **Do** set every measurement and phone number in Red Hat Mono with tabular figures.
- **Do** keep navy for actions, the drawn hole and selected states; hover primary actions to the deeper navy.
- **Do** define every colour for both the light sheet and the night shift, by role.
- **Do** swap all three type stacks together for Russian.
- **Do** honour reduced motion: the hole draw and hero ink reveal switch off and smooth scroll becomes instant.

### Don't:
- **Don't** round corners or add drop shadows; use rule weight for emphasis.
- **Don't** use card grids; lists are ruled rows.
- **Don't** use lithology fills without their hatch, or as backgrounds behind text.
- **Don't** introduce loud or garish colours; the owner rejected them. Survey fills stay muted and navy is the only saturated hue.
- **Don't** set numbers in the prose face or words in the mono.
- **Don't** use emoji or font glyphs as icons; icons are inline stroke SVGs in `currentColor`.
