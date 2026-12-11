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
  dark-ground: "#111318"
  dark-rail: "#1c2029"
  dark-frame: "#353b48"
  dark-ink: "#f2f4f8"
  dark-muted: "#9aa2b6"
  dark-cobalt: "#5b8cff"
  dark-perf: "#3f4757"
  dark-frame-line: "#07080b"
  dark-on-cobalt: "#0b0d12"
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
---

# Design System: Queue Hub

## Overview

**Creative North Star: "The Cutting Bench"**

Queue Hub is a film editor's select rail. Titles are frames pinned in order on a perforated strip; whatever a person does to a title shows up as a mark laid on its frame: a strip of cobalt tape, a cobalt outline around the selected frame, a paper note tucked against the picture. The system is light-first: a white bench under a cool grey-blue rail. The dark theme is a full peer built from the same tokens, not an inversion added later.

The interface is flat and square, like film stock and a cutting table. Depth comes from tone: the ground, the rail band and the frame windows are three steps of the same cool neutral. A heavy ink frame line holds each picture. Cobalt is rare and always means something: a mark, the main action, focus. One typeface, Archivo, does everything. Its width axis gives condensed uppercase cuts for display and labels and a normal-width cut for running text, so hierarchy comes from width and case, not from a second family.

Motion copies the machine. Frames step onto the rail in six hard steps, like film pulled through a gate. State changes use one curve, briefly.

The brand system lives in the `--bench-*` tokens in `app/globals.css` (exposed to Tailwind as `--color-bench-*`, `--font-brand`, `--ease-gate`). Legacy shadcn tokens (`--background`, `--primary`, etc.) stay in the same file until routes migrate to the bench tokens. They are not part of this system.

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
- **Headline** (800, `wdth` 62, uppercase, clamp(2rem, 3.8vw, 3.75rem), line-height 0.95, balanced wrap): section headings. Each phrase is a no-wrap span ("Pick it." / "Pass it on." / "Get one back."), so lines break only between phrases, never inside one.
- **Wordmark** (800, `wdth` 62, uppercase, 1.375rem, tracking 0.02em): "QUEUE HUB" beside the mark.
- **Title** (800, `wdth` 72, uppercase, 1.125rem, tracking 0.04em): the verb that leads a frame's caption ("Pick it"), in ink above muted text.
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

Frame windows are 2:3 and have one corner punched: a 0.875rem diagonal clip at the top right. The selected-frame outline is drawn on the cell, 7px outside the window, so the punched corner does not clip it. Marks laid on the film sit slightly off square: the tape band at -2deg and the note at -1.5deg. A note that folds back from a strip's last frame tilts the other way (+1.5deg); in the vertical film it sits at -1deg.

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
The state mark laid across the top of a frame: a cobalt strip with on-cobalt tape type, rotated -2deg, overlapping the frame's top edge by 0.5rem at 0.5rem from the left. Its text names the state in a few words: "In your queue", "Sent with a note", "No. 1 this week".

### Recommendation note (signature)
The note that travels with a Recommendation: a ground-colored slip with a 1px frame-grey border, padding 0.85rem 1rem, max 12.5rem wide. It is rotated -1.5deg, lifted with the note shadow, and overlaps the frame's lower right (from 62% across, 1.25rem above the bottom). It holds the quote in note type and a cobalt small-label caption naming the sender.
- **Last frame in a strip:** the note folds back over the gap instead of off the edge. It overlaps the frame's lower left (its right edge at 62% across) and rotates +1.5deg.
- **Vertical film (under 40rem):** the note stops overlapping. It becomes a static item in the caption column, under the caption, full column width, with padding 0.7rem 0.8rem, a 0.9375rem quote and a -1deg rotation. It keeps the note shadow.

### Wordmark and mark
The mark is one film frame: an ink square with four sprocket holes down each side, a ground-colored picture area with its top-right corner punched, and a cobalt tape flag across the top. It is drawn from bench tokens, so it follows the theme. The wordmark pairs the mark at 1.75rem with "QUEUE HUB" in wordmark type, 0.625rem apart. `app/icon.svg` is the same drawing with light-theme colors fixed.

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
