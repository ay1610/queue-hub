---
name: Queue Hub
description: Your queue, cut by the people you trust. A film editor's select rail for movies and TV.
colors:
  ground: "#ffffff"
  rail: "#eef1f6"
  frame: "#d3d9e4"
  ink: "#0e1220"
  muted: "#5a6377"
  cobalt: "#2448c9"
  perf: "#b4bccb"
  frame-line: "#0e1220"
  on-cobalt: "#ffffff"
  rating-poor: "#a8231c"
  rating-average: "#7a5200"
  rating-good: "#14663a"
  dark-ground: "#111318"
  dark-rail: "#1c2029"
  dark-frame: "#353b48"
  dark-ink: "#f2f4f8"
  dark-muted: "#9aa2b6"
  dark-cobalt: "#5b8cff"
  dark-perf: "#3f4757"
  dark-frame-line: "#07080b"
  dark-on-cobalt: "#0b0d12"
  dark-rating-poor: "#ff8a80"
  dark-rating-average: "#f2a33a"
  dark-rating-good: "#5fd08a"
  error: "#a40d62"
  dark-error: "#ff85b8"
typography:
  display:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 6.6vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "-0.005em"
    fontVariation: "\"wdth\" 62"
  headline:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 3.8vw, 3.75rem)"
    fontWeight: 800
    lineHeight: 0.95
    fontVariation: "\"wdth\" 62"
  wordmark:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.02em"
    fontVariation: "\"wdth\" 62"
  title:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 800
    letterSpacing: "0.04em"
    fontVariation: "\"wdth\" 72"
  body:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1rem, 1.15vw, 1.1875rem)"
    fontWeight: 400
    lineHeight: 1.5
    fontVariation: "\"wdth\" 100"
  note:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1.3
    fontVariation: "\"wdth\" 100"
  label:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    letterSpacing: "0.08em"
    fontVariation: "\"wdth\" 72"
  label-sm:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    letterSpacing: "0.08em"
    fontFeature: "\"tnum\" 1"
    fontVariation: "\"wdth\" 72"
  button:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 800
    letterSpacing: "0.1em"
    fontVariation: "\"wdth\" 72"
  tape:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 800
    letterSpacing: "0.1em"
    fontVariation: "\"wdth\" 72"
rounded:
  none: "0px"
  sprocket: "2px"
spacing:
  gutter: "clamp(1.25rem, 4vw, 4rem)"
  perf: "1.75rem"
  cell: "clamp(8.25rem, 13vw, 14.5rem)"
  cell-lg: "clamp(10.5rem, 17vw, 16rem)"
  frame-gap: "clamp(0.75rem, 1.4vw, 1.5rem)"
  cell-grid: "clamp(9rem, 15vw, 14.5rem)"
components:
  button-primary:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.on-cobalt}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "1.05rem 2.6rem"
  button-primary-hover:
    backgroundColor: "color-mix(in oklab, #2448c9 82%, #0e1220)"
  button-primary-active:
    backgroundColor: "color-mix(in oklab, #2448c9 70%, #0e1220)"
  link-secondary:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
  link-secondary-hover:
    textColor: "{colors.cobalt}"
  tape-band:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.on-cobalt}"
    typography: "{typography.tape}"
    rounded: "{rounded.none}"
    padding: "0.3rem 0.55rem 0.3rem 0.6rem"
  rail:
    backgroundColor: "{colors.rail}"
    padding: "1.75rem 0"
  frame-window:
    backgroundColor: "{colors.frame}"
    rounded: "{rounded.none}"
    width: "{spacing.cell}"
  recommendation-note:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    typography: "{typography.note}"
    rounded: "{rounded.none}"
    padding: "0.85rem 1rem"
    width: "max-content"
  button-header:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.on-cobalt}"
    rounded: "{rounded.none}"
    padding: "0 1.25rem"
    height: "2.5rem"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 1.25rem"
    height: "2.5rem"
  button-ghost-hover:
    textColor: "{colors.cobalt}"
  field:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    height: "2.5rem"
  title-card:
    textColor: "{colors.ink}"
    width: "{spacing.cell}"
  projected-frame:
    backgroundColor: "{colors.frame}"
    rounded: "{rounded.none}"
---

# Design System: Queue Hub

## Overview

**Creative North Star: "The Cutting Bench"**

Queue Hub is a film editor's select rail. Titles are frames pinned in order on a perforated strip; whatever a person does to a title shows up as a mark laid on its frame: a strip of cobalt tape, a cobalt outline around the selected frame, a paper note tucked against the picture. The system is light-first: a white bench under a cool grey-blue rail. The dark theme is a full peer built from the same tokens, not an inversion added later.

The interface is flat and square, like film stock and a cutting table. Depth comes from tone: the ground, the rail band and the frame windows are three steps of the same cool neutral. A heavy ink frame line holds each picture. Cobalt is rare and always means something: a mark, the main action, focus. One typeface, Archivo, does everything. Its width axis gives condensed uppercase cuts for display and labels and a normal-width cut for running text, so hierarchy comes from width and case, not from a second family.

Motion copies the machine. Frames step onto the rail in six hard steps, like film pulled through a gate. State changes use one curve, briefly.

The brand system lives in the `--bench-*` tokens in `app/globals.css` (exposed to Tailwind as `--color-bench-*`, `--font-brand`, `--ease-gate`). These screens draw from the bench tokens: the front door, the app chrome, sign-in and sign-up, home and its error page, trending, search, the title page, the recommend dialog and the watch list. Legacy shadcn tokens (`--background`, `--primary`, etc.) stay in the same file only for the shadcn primitives in `components/ui/`, such as the dialog panel and the friend picker. They are not part of this system.

**Key Characteristics:**
- Light-first, with a real dark theme on the same token names.
- Perforated rail bands, punched frame windows with an ink frame line, edge-print numbers.
- State shown as a mark on the frame: tape band, selected-frame outline, Recommendation note.
- One face (Archivo, variable width): condensed caps for display and labels, normal width for text.
- Square cuts, zero radius; only sprocket holes are rounded (2px).
- Stepped gate motion; reduced motion turns it off.

## Colors

Cool, quiet neutrals on a white bench, with a single saturated cobalt kept for marks and the main action.

### Primary
- **Splice Cobalt** (light `cobalt`, dark `dark-cobalt`): the only accent. It is used on the tape band, the selected-frame outline, the No. 1 edge number, the Recommendation note's caption, the primary button, link hover, text selection and the focus ring. Text on it uses **On-Cobalt** (`on-cobalt`, `dark-on-cobalt`): white in light, near-black in dark, because the dark-theme cobalt is lighter.

### Neutral
- **Bench White** (`ground`, `dark-ground`): page ground. The Recommendation note and the punched holes in the primary button use it too, so they read as cut through to the bench.
- **Rail Grey** (`rail`, `dark-rail`): the film band behind every strip of frames.
- **Window Grey** (`frame`, `dark-frame`): the empty frame window behind a poster, and the 1px hairlines that close sections (verbs strip top, footer top, note border).
- **Sprocket Grey** (`perf`, `dark-perf`): sprocket-hole rows and the scrollbar thumb on strips. Decorative only; never text.
- **Frame Line** (`frame-line`, `dark-frame-line`): the 3px border around each frame window. In dark it is darker than the ground (`#07080b`), so frames read as cut into the band.
- **Ink** (`ink`, `dark-ink`): headings, labels, links, body emphasis.
- **Edge Muted** (`muted`, `dark-muted`): running text, edge-print numbers, action notes, footer. It passes 4.5:1 on ground and rail in both themes.

### Rating
- **Poor Red** (`rating-poor`, `dark-rating-poor`), **Average Amber** (`rating-average`, `dark-rating-average`) and **Good Green** (`rating-good`, `dark-rating-good`): the three tiers of a rating, and nothing else. They colour a rating's number and its tier mark on a Title card's edge row and in the title page's rating badge.

### Error
- **Error Magenta** (`error`, `dark-error`) marks a failed request or an invalid field, and nothing else. It colours the error line on trending and the title page, and an invalid sign-in field's line and message. It leans magenta so an error never reads as a poor rating. On ground, rail and frame it measures 7.47, 6.60 and 5.27 to 1 in light, and 8.23, 7.22 and 4.97 to 1 in dark. Neutral status lines, such as empty results and "Loading more", use muted.

### Named Rules
**The Cobalt Marks Rule.** Cobalt appears only as a mark on a frame, on the primary action, or as interaction feedback (hover, focus, selection). It is never a section background or a decorative fill. Its rarity is how a mark reads as state.

**The Two Benches Rule.** Every bench color has a light value and a dark value under the same token name. Components read `var(--bench-*)` and never hard-code a hex. The one exception is `app/icon.svg`, which is the light-theme drawing of the mark with fixed colors.

**The Rating Scale Rule.** A rating is poor (under 5.5), average (5.5 to 6.9) or good (7 and up), shown as a small punched mark (down triangle, bar, up triangle) in `rating-poor`, `rating-average` or `rating-good`, never in cobalt. Hue alone never carries the tier; the mark and the screen-reader name do. Each tier color passes 4.5:1 on ground, rail and frame in both themes.

## Typography

**Display Font:** Archivo (variable, `wdth` axis), with ui-sans-serif, system-ui, sans-serif
**Body Font:** Archivo at normal width
**Label Font:** Archivo at semi-condensed width

**Character:** One grotesque used at three widths. The condensed caps are dense and loud like slate lettering and edge print. The normal-width text is plain and readable.

### Hierarchy
- **Display** (800, `wdth` 62, uppercase, clamp(2.75rem, 6.6vw, 6rem), line-height 0.92, balanced wrap): the single hook on a surface.
- **Page title** (800, `wdth` 62, uppercase, clamp(2.25rem, 5vw, 4rem), line-height 0.95, balanced wrap): the heading of an app screen ("Trending this week", "Results for …"). The title page uses clamp(2.25rem, 5vw, 4.25rem); sign-in and sign-up use clamp(2.75rem, 9vw, 4rem) at line-height 0.92.
- **Headline** (800, `wdth` 62, uppercase, clamp(2rem, 3.8vw, 3.75rem), line-height 0.95, balanced wrap): section headings. "Watch List" and "Recommendations" use it, and "Where to watch" uses a smaller step, clamp(1.75rem, 3.2vw, 2.75rem). Each phrase is a no-wrap span ("Pick it." / "Pass it on." / "Get one back."), so lines break only between phrases, never inside one.
- **Wordmark** (800, `wdth` 62, uppercase, 1.375rem, tracking 0.02em): "QUEUE HUB" beside the mark.
- **Title** (800, `wdth` 72, uppercase, 1.125rem, tracking 0.04em): the verb that leads a frame's caption ("Pick it"), in ink above muted text. A rail's own heading ("Trending movies") uses the same cut at 1.375rem.
- **Card name** (700, `wdth` 100, 1rem, line-height 1.25, two lines at most): a Title's name under its frame, in ink. The genre under it is 0.8125rem in muted.
- **Body** (400, `wdth` 100, clamp(1rem, 1.15vw, 1.1875rem), line-height 1.5, max 42ch): pitch and running text, in muted. Captions use 1rem at the same line-height.
- **Note** (600, `wdth` 100, 1.0625rem, line-height 1.3): the quoted text of a Recommendation note.
- **Label** (700, `wdth` 72, uppercase, 0.9375-1rem, tracking 0.08em): text links and secondary actions.
- **Small label** (700, `wdth` 72, uppercase, 0.6875-0.75rem, tracking 0.08em, tabular figures): edge-print numbers and note captions.
- **Button and tape** (800, `wdth` 72, uppercase, tracking 0.1em): 1.0625rem on the primary button, 0.6875rem on the tape band.

### Named Rules
**The One Face Rule.** Archivo is the only typeface. Change width (62 display, 72 labels, 100 text) and case to rank, never add a second family.

**The Caps Are Labels Rule.** Uppercase belongs to condensed cuts (display, headings, labels, buttons, tape). Running text and quoted notes stay in sentence case at normal width.

## Layout

Surfaces are stacks of full-bleed horizontal bands. Content inside a band sits on a fluid side gutter (`gutter`, clamp(1.25rem, 4vw, 4rem)); a strip's frames scroll under that gutter with `scroll-padding-inline` set to it.

A strip is a horizontal scroller with mandatory snap at each frame's start. Frame width (`cell`, clamp(8.25rem, 13vw, 14.5rem)) is sized so a partial frame always shows at the right edge, which tells the visitor the strip continues. Frames sit `frame-gap` apart. Large-frame strips use `cell-lg` with a wider gap (clamp(2.5rem, 7vw, 8rem)). The track is at least the full width of the band and spreads its frames from end to end (space-between, with the gap as the minimum), so a short strip fills the band instead of bunching at the left. The perforation band is `perf` (1.75rem) tall above and below the frames.

Under 40rem a large-frame strip turns and runs as a vertical film. The band becomes a left column (gutter + an 8.5rem frame + `perf`) with sprocket rows down both edges, drawn from a vertical sprocket tile. Frames stack 1.75rem apart, and each frame's caption sits in a right column beside it, `perf` + 1rem from the band. Caption text drops to 0.9375rem. Nothing scrolls sideways.

Below the rail, the lede is one column. From 64rem it becomes two columns (1.55fr / minmax(20rem, 1fr)), bottom-aligned, with the display hook on the left and the pitch and actions on the right. Under 40rem the action row stacks, the primary button runs full width, and the secondary link centers below it. The page is at least 100dvh tall and the footer is pushed to the bottom.

### App screens
Every app screen sits between the header and the footer on the bench ground and starts with a page title on the gutter (clamp(1.5rem, 3vw, 2.5rem) above, clamp(1.25rem, 2.5vw, 2rem) below), with an optional muted note under it at 52ch.
- **Home:** one titled rail per media type. Each rail section has a heading line (rail title on the left, a "See all" secondary link on the right) above a rail band, with clamp(2rem, 4vw, 3.5rem) between sections.
- **Trending and search:** a result grid on the gutter, not on a band, because it is a long list rather than a strip. Trending loads more as you scroll.
- **Watch list:** the saved Titles sit on one rail band, laid out as a wrapping grid of `cell-grid` frames (1.75rem between rows) rather than a single scrolling strip, each numbered with its edge print above the frame. Recommendations follow in their own section on the ground, 3rem below, with a second rail.
- **Title page:** the backdrop in a projected frame on the gutter (16:9, at most 34rem tall), then a sheet with the poster beside the title block. From 48rem the sheet is two columns (14rem / the rest) and the poster sticks 1.5rem from the top as the text scrolls; under 48rem the poster sits above the text at min(11rem, 46vw). "Where to watch" closes the page as a rail band of its own.
- **Sign-in and sign-up:** one centred panel, at most 26rem wide, on the ground.

### Named Rules
**The Same Frame Rule.** Every frame in a strip is the same size. Rank and order come from position and edge-print numbers, never from making a frame bigger.

## Elevation & Depth

The system is flat. Depth is tonal: ground, rail and frame are three steps of one cool neutral, and a heavy frame line cuts each picture into its band. Frames and buttons have no shadow.

### Shadow Vocabulary
- **Note lift** (`box-shadow: 0 6px 18px -6px rgb(14 18 32 / 0.3)`): only on the Recommendation note, which is a loose slip of paper resting on the frame. It goes with a slight rotation (see Shapes).

### Named Rules
**The Flat Film Rule.** Anything that is part of the film (rail, frames, tape, buttons) stays flat. Only an object laid on the film, like the note, may cast a shadow.

## Shapes

Square cuts everywhere: zero radius on frames, buttons, tape, notes and bands. The only rounded geometry is the sprocket hole (2px corners), in the perforation rows, the primary button's punched ends and the mark.

Frame windows are 2:3 and have one corner punched: a 0.875rem diagonal clip at the top right. The projected frame on the title page punches the same corner at 1.5rem, in proportion to its size. The selected-frame outline is drawn on the cell, 7px outside the window, so the punched corner does not clip it. Marks laid on the film sit slightly off square: the tape band at -2deg and the note at -1.5deg. A note that folds back from a strip's last frame tilts the other way (+1.5deg); in the vertical film it sits at -1deg.

### Named Rules
**The Square Cut Rule.** No border radius on any surface. If a corner needs character, punch it (diagonal clip), don't round it.

## Components

### Buttons
Character: a strip of cobalt leader film with sprocket holes punched at both ends.
- **Shape:** square (0 radius).
- **Primary:** cobalt fill, on-cobalt text, button type, padding 1.05rem 2.6rem. Two sprocket holes (0.5rem wide, 2px corners) at each end, 0.875rem in, cut through to the ground color.
- **Hover / Active:** fill mixes toward ink (82% cobalt on hover, 70% on active), with a 160ms background transition on `--ease-gate`. No lift, no scale.
- **Disabled / Pending:** 0.7 opacity and a progress cursor. The label changes to say what is happening ("Setting up your bench…").
- **Secondary:** a text link, not a button. It uses the label type in ink, with a 1px underline offset 0.35em. On hover the text turns cobalt. The top-line "Sign in" link uses the same treatment at 0.9375rem.

### Focus and selection
- **Focus:** 2px solid cobalt outline, offset 3px, on every focusable element, including the scrollable strip.
- **Selection:** cobalt background with on-cobalt text.

### Rail (signature)
The film band that carries frames. It is a rail-grey band with a sprocket row 0.625rem inside its top and bottom edges. Each row is a repeated sprocket tile (an 11×8 hole on a 22px pitch, 2px corners), masked in perf grey and drawn at 1.375rem × 0.5rem. A vertical band (the vertical film under 40rem) uses the same tile turned 90 degrees (8×11 hole on a 22px pitch, drawn at 0.5rem × 1.375rem), in rows down its left and right edges. The band scrolls horizontally with snap. Frames enter on a stepped gate animation: 720ms, `steps(6, end)`, from 1.5 cells to the right. `prefers-reduced-motion` disables it.

### Frame window (signature)
A 2:3 window in frame grey with a 3px frame line, the top-right corner punched, and the poster covering it. If there is no poster, the window stays empty and shows the title at the bottom left in ink, at small-label size, width and tracking (0.75rem, `wdth` 72, caps, 0.08em). Ink, not muted: muted on frame grey is under 4.5:1.
- **Edge print:** a two-digit, zero-padded position number in small label, muted, printed 1.5rem below the window's bottom left. Decorative (`aria-hidden`), because order is carried by the list.
- **Selected frame:** a 3px cobalt outline around the cell, 7px outside the window. The selected frame's edge number turns cobalt.

### Tape band (signature)
The state mark laid across the top of a frame: a cobalt strip with on-cobalt tape type, rotated -2deg, overlapping the frame's top edge by 0.5rem at 0.5rem from the left. Its text names the state in a few words: "On your list" on a Title card, "Demo" on the wordmark for a Demo Guest, "Sent with a note" or "No. 1 this week" on the front door.

### Recommendation note (signature)
The note that travels with a Recommendation: a ground-colored slip with a 1px frame-grey border, padding 0.85rem 1rem, max 12.5rem wide. It is rotated -1.5deg, lifted with the note shadow, and overlaps the frame's lower right (from 62% across, 1.25rem above the bottom). It holds the quote in note type and a cobalt small-label caption naming the sender.
- **Last frame in a strip:** the note folds back over the gap instead of off the edge. It overlaps the frame's lower left (its right edge at 62% across) and rotates +1.5deg.
- **Vertical film (under 40rem):** the note stops overlapping. It becomes a static item in the caption column, under the caption, full column width, with padding 0.7rem 0.8rem, a 0.9375rem quote and a -1deg rotation. It keeps the note shadow.

### Wordmark and mark
The mark is one film frame: an ink square with four sprocket holes down each side, a ground-colored picture area with its top-right corner punched, and a cobalt tape flag across the top. It is drawn from bench tokens, so it follows the theme. The wordmark pairs the mark at 1.75rem with "QUEUE HUB" in wordmark type, 0.625rem apart. `app/icon.svg` is the same drawing with light-theme colors fixed.

### App chrome
- **Header:** a ground band with a 1px frame-grey line under it, on the gutter. The wordmark leads; a Demo Guest gets a "Demo" tape mark beside it. Primary navigation is condensed-caps labels (0.9375rem, ink, cobalt on hover). The current page is underlined in cobalt (2px, offset 0.5em). The search field sits at the right on wide screens and drops to a full-width row under 48rem (`md`).
- **Header button:** the signed-out "Sign in" action. A square cobalt strip 2.5rem tall in button type at 0.9375rem, with the same hover and active mixes as the primary button but no sprocket holes, because it is small.
- **Ghost button:** a secondary action that has to be a button ("Sign out"). Square, 2px ink line, transparent fill, button type at 0.9375rem. On hover the text and line turn cobalt.
- **Icon button:** a square 2.5rem hit area with no line (menu, settings, profile). On hover or while its menu is open it takes a rail-grey fill and the icon turns cobalt.
- **Field:** the search box. 2.5rem tall, ground fill, a 1px frame-grey line that turns cobalt on focus, muted placeholder.
- **Drawer (under 48rem):** the menu slides in from the right as a ground panel, min(86vw, 22rem) wide, edged with a 3px frame line, over a 55% black scrim. Its links are full-width label rows 3rem tall, split by 1px frame-grey lines.
- **Theme sheet and popovers:** ground panels edged with a 3px frame line. A theme choice is a full-width label row; the chosen one carries a 2px cobalt outline, which is a selection mark under the Cobalt Marks Rule.
- **Footer:** ground, a 1px frame-grey line above, small muted text with the TMDB credit, on the gutter.

### Title card
The frame as it appears on every list in the app: home rails, trending, search, the watch list and Recommendations. It is a frame window with the poster filling it (or "No image" in small label, ink, at the bottom left), and under it:
- **Edge row:** one line, always one line tall so cards line up, printed in small label. The rating sits on the left: its tier mark, the number in the tier colour, then its source in muted and the runtime on the right, in muted.
- **Caption:** the card name and genre, linking to the title page like the frame does. The name underlines on hover.
- **Tape:** "On your list" across the frame's top left when the Title is on the watch list, inside the frame's box so it never covers the row above.
- **Note:** on a Recommendation, the note sits under the caption, not on the frame. It is the Recommendation note at a smaller size (padding 0.6rem 0.75rem, a 0.9375rem quote clamped to four lines, -1deg rotation) and without the note shadow, because on a dense grid it reads as part of the card. Reduced motion takes the rotation off.
- **Actions:** square 2.75rem icon buttons under the card: add to or remove from the watch list, and recommend to a friend. Both come from `benchAction` in `components/ui/bench-action.ts`. At rest a button has a 2px ink line on a transparent fill, and on hover the text and line turn cobalt. A saved or sent button is cobalt tape, a cobalt fill with on-cobalt text. On hover its fill mixes to 82% cobalt and 18% ink, and on active to 70% cobalt.
- **On the watch list:** the cell is a flex column, and the card fills the height the position label leaves. Its action row stays clear of the bottom sprocket row.

### Rail section
The home screen's unit: a heading line on the gutter (rail title, plus a "See all" secondary link when there is a fuller list) above a rail band. A loading rail shows empty punched frame windows on the band and is marked busy for assistive tech. The watch list and the feeds step their empty windows as described under Loading.

### Loading
Every screen that waits for data shows empty bench shapes in the place of the real ones. One module, `components/ghost/Ghost.tsx`, owns them. A page composes the pieces inside the wrappers it already uses, which are the rail page, page head, rail section, band and gutter. A component does not get a loading mode of its own.
- **Ghost frame window:** the Frame window with nothing in it. It comes in three sizes. The cell and the large cell are fixed rail widths, and the grid size fills its parent.
- **Ghost text line:** a flat bar in frame grey, in a title, label or text width. Title is 83% of the width and 1.25rem tall, label is 33% and 0.75rem, and text is the full width and 1rem.
- **Ghost projected frame:** the Projected frame with nothing in it. It is 16:9, limited to 34rem tall, with the 1.5rem punched corner.
- **Motion:** a rail on the home screen holds still. The watch list, the trending feeds, search and the region select step between 60% and 30% opacity, at 1.2s in `steps(4, end)`. Under `prefers-reduced-motion` the step stops and the shape holds at 60%.
- **Assistive tech:** each piece is `aria-hidden`. The region around the pieces sets `aria-busy` and has an accessible name, such as "Loading search results".
- **Colour:** ghosts use frame grey and the frame line. They add no colour.

### Sign-in and sign-up
- **Panel:** page title, a muted lede at 42ch, then the page's one primary action at full width ("Try the demo" on sign-in, "Create account" on sign-up).
- **Divider:** a small label in muted ("or sign in with email") with a 1px frame-grey rule either side, like a label printed on the film edge.
- **Input:** square, 2.75rem tall, ground fill, a 1px sprocket-grey line, label above it in condensed caps (0.8125rem, ink). Focus turns the line cobalt and adds a 2px cobalt outline at 0 offset.
- **Secondary button:** the form's own submit when the primary action is the demo. Full width, square, a 2px ink line on transparent, button type at 1rem. On hover it fills with ink and the text turns ground. It is quieter than the cobalt leader on purpose.
- **Switch line:** "No account yet? Sign up" (or "Already have an account? Sign in") in muted, with the link in label type and the secondary-link underline.

### Trending hero
The hero is the top of /trending. Its backdrop sits in the same punched frame as the title page's projection, with a 3px frame line, a 1.5rem punched corner, a 16:9 ratio and a 34rem height limit. The title, a four-line overview in muted and the primary button sit on a ground slip edged with a 3px frame line. No text sits on the picture, so the backdrop image never lowers the text contrast. From 48rem the slip lies over the still's lower left at min(32rem, 62%) wide. Under 48rem the slip sits below the still. With no backdrop the still stays a frame-grey window.

### Title page
- **Projected frame:** the backdrop held in a frame line like a poster, with a 1.5rem punched corner.
- **Title block:** page title, tagline in note type and muted, then the details line: the rating badge (a frame-grey chip holding the tier mark, the score in extra-bold tier colour, and "/ 10" in small label), the runtime as a small label in muted with its value in bold ink, and the genres as a row of the same labels split by sprocket-grey slashes. The overview is body text in ink at 65ch.
- **Actions:** trailer, watch list and recommend, 0.75rem apart, under the overview. Watch list and recommend are `benchAction` text strips, 2.75rem tall, each with an icon and a label. They use the same rest, hover and saved states as the card's buttons. A signed-out visitor sees the same "Watch Later" and "Recommend" labels as links to sign-in, which offers the demo, so neither action fails on a request.
- **Where to watch:** a rail band with a 1px frame-grey line above. Its region line comes first, then the provider groups (stream, rent, buy) as small-label headings over rows of provider tiles. A tile is the provider's logo on ground with a 2px frame line, and its name under it at 0.75rem in muted. A muted line says so when a title has no providers in the region.

## Do's and Don'ts

### Do:
- **Do** read every color from `var(--bench-*)` (or `bench-*` Tailwind utilities) so both themes work.
- **Do** show state as a mark on the frame: tape band, selected-frame outline, or note.
- **Do** keep every frame in a strip the same size and let edge-print numbers carry rank.
- **Do** use condensed Archivo caps (`wdth` 62 or 72) for display and labels, and normal width for running text.
- **Do** punch a corner (diagonal clip) when a shape needs a distinctive edge.
- **Do** step motion that copies the machine (`steps()`), and turn it off under `prefers-reduced-motion`.
- **Do** use the 2px cobalt focus outline at 3px offset on every interactive element.

### Don't:
- **Don't** use cobalt as a section background, card fill or decorative wash. It is for marks and the primary action.
- **Don't** round corners. Only sprocket holes take a 2px radius.
- **Don't** put shadows on frames, buttons, tape or bands. Only the Recommendation note is lifted.
- **Don't** enlarge one frame to show rank or importance.
- **Don't** add a second typeface or set running text in condensed caps.
- **Don't** put muted text on frame grey. It falls below 4.5:1 in both themes (4.25:1 light, 4.39:1 dark). Text on a frame window uses ink.
- **Don't** put a small uppercase label above a heading as a kicker. Labels belong on frames (tape, edge print, caption), not above headings.
- **Don't** hard-code hex colors in components. The fixed-color `app/icon.svg` is the only exception.
