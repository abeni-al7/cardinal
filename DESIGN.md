---
name: Cardinal
description: A Prometheus metrics page drawn as a library card-catalogue cabinet, with oak drawers, brass label holders, white index cards, a red rule for runaway labels and ink blue for the relabel rules.
colors:
  ground: "#e8ebee"
  board: "#fcfcf8"
  board-2: "#e3e7ea"
  rule: "#7b848c"
  rule-2: "#c4cbd1"
  rule-3: "#dfe4e8"
  ruling: "#c5d9e8"
  ink: "#1e2226"
  ink-2: "#4a5259"
  ink-3: "#697178"
  oak: "#3f2d1f"
  oak-2: "#57402d"
  sign-text: "#fcfcf8"
  brass: "#a8863a"
  brass-tint: "#efe3c4"
  lit: "#d6dde3"
  red: "#b8322a"
  blue: "#1f4e8c"
  blue-tint: "#dbe5f2"
typography:
  display:
    fontFamily: "'Libre Franklin', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(1.5rem, 2.2vw, 2rem)"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  wordmark:
    fontFamily: "'Libre Franklin', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1.625rem"
    fontWeight: 700
    lineHeight: 1
  headline:
    fontFamily: "'Libre Franklin', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 700
    lineHeight: 1.3
  title:
    fontFamily: "'Libre Franklin', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.5
  body:
    fontFamily: "'Libre Franklin', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  body-sm:
    fontFamily: "'Libre Franklin', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "'Libre Franklin', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
    lineHeight: 1.4
  caption:
    fontFamily: "'Libre Franklin', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.35
  card-title:
    fontFamily: "'Courier Prime', 'Courier New', ui-monospace, monospace"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.5
  drawer-count:
    fontFamily: "'Courier Prime', 'Courier New', ui-monospace, monospace"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.5
    fontFeature: "tnum"
  figure:
    fontFamily: "'Courier Prime', 'Courier New', ui-monospace, monospace"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.35
  holder:
    fontFamily: "'Courier Prime', 'Courier New', ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.35
  code:
    fontFamily: "'Courier Prime', 'Courier New', ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  none: "0px"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "24px"
  s-6: "32px"
components:
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "40px"
  button-ink-hover:
    backgroundColor: "{colors.oak-2}"
  button-bar:
    backgroundColor: "{colors.oak}"
    textColor: "{colors.ground}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "40px"
  button-bar-hover:
    backgroundColor: "{colors.oak-2}"
  button-line:
    backgroundColor: "{colors.board}"
    textColor: "{colors.blue}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "40px"
  button-line-hover:
    backgroundColor: "{colors.blue-tint}"
  button-quiet:
    backgroundColor: "{colors.board}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "40px"
  button-quiet-hover:
    backgroundColor: "{colors.board-2}"
  input-page:
    backgroundColor: "{colors.board}"
    textColor: "{colors.ink}"
    typography: "{typography.code}"
    rounded: "{rounded.none}"
    padding: "8px 12px"
    height: "200px"
  input-text:
    backgroundColor: "{colors.board}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "8px 12px"
    height: "40px"
  input-fact:
    backgroundColor: "{colors.board}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.none}"
    padding: "2px 8px"
    height: "34px"
  panel:
    backgroundColor: "{colors.board}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "16px 24px 24px"
  panel-title:
    backgroundColor: "{colors.board-2}"
    textColor: "{colors.ink}"
    typography: "{typography.headline}"
    padding: "8px 24px"
  cabinet:
    backgroundColor: "{colors.oak}"
    padding: "6px"
  drawer:
    backgroundColor: "{colors.board}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "8px 12px"
    height: "112px"
  drawer-open:
    backgroundColor: "{colors.brass-tint}"
    textColor: "{colors.ink}"
  holder:
    backgroundColor: "{colors.brass-tint}"
    textColor: "{colors.ink}"
    typography: "{typography.holder}"
    padding: "1px 6px"
  segment-on:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.board}"
    height: "34px"
    padding: "0 12px"
  segment-on-after:
    backgroundColor: "{colors.blue}"
    textColor: "{colors.board}"
  stamp:
    backgroundColor: "{colors.board}"
    textColor: "{colors.red}"
    padding: "0 6px"
  severity-grows:
    backgroundColor: "{colors.red}"
    textColor: "{colors.board}"
    padding: "1px 8px"
---

# Design System: Cardinal

## Overview

**Creative North Star: "The Catalogue Cabinet"**

Cardinal draws a Prometheus metrics page as the card catalogue of a library reading room. Every series is one index card, every metric family is a drawer, and every label is a field typed on the cards. The room is steel-grey stacks; the cabinet is dark oak with a brass label holder on every drawer; the cards are white index stock with pale blue ruling. A field that behaves like an accession number gives every card its own value and the drawer overflows; that drawer carries the red top rule a catalogue card uses for its heading.

The surface is dense and working, not decorative. A 4/8 split puts the typed inputs (the page, the fleet, the page summary, share and explain) on the left and the reading on the right (verdict band, cabinet, findings, rules). Every count recounts as the page or the fleet changes. Panels are flat white boards with 1px rules and a grey title strip; nothing floats, nothing is rounded, nothing glows. Words are set in Libre Franklin; anything the machine typed (metric and label names, counts, drawer codes, rules) is set in Courier Prime, the typewriter face of a catalogue card.

The world rejects the category default named in the direction: a dark observability dashboard of bar charts and donut charts. Depth is told by the oak frame and the ruled gauge, not by charts.

**Key Characteristics:**
- Pale steel ground, white boards, 1px grey rules, square corners everywhere.
- One oak element per region: the header band and the cabinet frame; brass marks drawer labels and the opened drawer only.
- Red is spent only on runaway labels; ink blue only on the suggested rules and the counts after them.
- Two faces, two weights in use (400 and 700): Libre Franklin for words, Courier Prime for anything typed.
- The cabinet is a whole-cell grid of drawer fronts with a log-scale depth gauge; only the opened drawer is shown in full.

## Colors

A cool, near-neutral library room with one warm material (oak and brass) and two reserved signal inks.

### Primary
- **Cabinet Oak** (oak): the sticky header band, the cabinet frame behind the drawer grid, and the favicon ground. Never a panel fill.
- **Worn Oak** (oak-2): hover on oak buttons and on the ink button, and the 1px edge of each drawer front.
- **Label Brass** (brass): the 2px rule under the header, the outline of bar buttons, the holder border, the opened drawer's border and its 4px top rule, the Examples menu top rule, and the dashed drop-target outline on the page input.
- **Holder Card** (brass-tint): the face of every label holder, the fill of the opened drawer, and the tagline set on oak.

### Secondary
- **Runaway Red** (red): the top rule and gauge fill of a drawer split by a growing label, the label name and value-shape stamp on its guide card, the "Grows" severity tag, the verdict sentence when the page will keep growing, and a cite to a finding that does not exist.

### Tertiary
- **Catalogue Ink Blue** (blue): the relabel rules YAML, every count after the rules (drawer counts, verdict "With the rules", the compare table's After column, "saves N series"), the gauge of a drawer the rules changed, the unseen-change dot, the selected "After the rules" segment, and the line button that shows the cabinet after the rules.
- **Blue Wash** (blue-tint): hover on the line button only.

### Neutral
- **Stack Steel** (ground): the page ground, text on oak and on the ink button, and the Explain answer box.
- **Index Stock** (board): panels, drawer fronts, inputs, menus.
- **Title Strip** (board-2): panel title strips, the patch head, the inactive Share/Explain tab, problem and error boxes, menu hover, quiet-button hover, and the unselected drawer's 4px top rule.
- **Cabinet Rule** (rule): panel borders, input borders, the segmented control and table header rules.
- **Card Rule** (rule-2): inner dividers (verdict cells, findings, footer top, quiet button border, gauge frame).
- **Hairline** (rule-3): table row and summary-list separators.
- **Card Ruling** (ruling): the pale blue tick ruling inside each depth gauge, every 10px.
- **Ribbon Ink** (ink): body text, the ink button, the selected "As scraped" segment, focus outlines, and the border of problem and error boxes.
- **Faded Ribbon** (ink-2): secondary text, hints, drawer codes, value examples, and the gauge fill of an ordinary drawer.
- **Carbon** (ink-3): placeholders, the struck-through count before the rules, and the old-depth tick on the gauge.
- **Reading Lamp** (lit): text selection and the followed finding.

### Named Rules
**The One Meaning Rule.** Each signal colour owns one meaning: red for a label that grows with traffic, blue for the rules and what they produce, brass for drawer labels and the opened drawer. After the rules, the red rule is recomputed and stays only where a growing label survives them.

**The Ink Error Rule.** Parse problems and form errors are an ink-bordered title-strip box with ink text, never red. Red is not an error colour in this system.

**The Grey Selection Rule.** A followed item (a finding opened from a drawer or cited by Explain) is marked with the lit tint, a lit spread and a 1px ink outline. Selection is never a signal colour.

## Typography

**Display Font:** Libre Franklin (with 'Helvetica Neue', Arial, sans-serif)
**Body Font:** Libre Franklin
**Label/Mono Font:** Courier Prime (with 'Courier New', ui-monospace, monospace)

**Character:** A plain, slightly bookish grotesque for everything a person reads, against the typed card face for everything the page or the machine wrote. Only weights 400 and 700 of each face are loaded; the system uses those two and no others.

### Hierarchy
- **Display** (700, clamp(1.5rem, 2.2vw, 2rem), 1.15, -0.01em, balanced wrap): the verdict sentence only.
- **Wordmark** (700, 1.625rem, 1): "Cardinal" beside the cabinet mark in the oak band.
- **Headline** (700, 1.1875rem, 1.3): panel titles in the grey strip. The empty state's lead is 1.375rem at the same weight.
- **Title** (700, 1rem): finding titles, the compare table caption. Share/Explain tab labels are 1.0625rem.
- **Card Title** (Courier Prime 700, 1.125rem): the opened drawer's family name.
- **Drawer Count** (Courier Prime 700, 1.375rem, tabular): the card count on each drawer front; the struck old count beside it is 0.9375rem 400.
- **Figure** (Courier Prime 700, 1rem, 1.35): the verdict cells' numbers.
- **Body** (400, 1rem, 1.5, tabular numerals): running text; findings and notes cap at 82–90ch.
- **Body Small** (400, 0.875rem): hints, notes, tables, menus, the footer.
- **Label** (700, 0.9375rem): field labels and fleet input names.
- **Caption** (400, 0.8125rem, 1.35): verdict cell terms (at 700), fact hints, units, drawer type and code.
- **Holder** (Courier Prime 400, 0.8125rem, 1.35): metric names on brass holders, breaking after each underscore.
- **Code** (Courier Prime 400, 0.8125rem, 1.6): the page textarea and the rules YAML (1.55). Inline names use Courier Prime at 0.875em of their context.

### Named Rules
**The Typed Card Rule.** Metric names, label names, counts, drawer codes (A1, B2), finding numbers (F1) and rules are set in Courier Prime. Sentences, labels and headings are set in Libre Franklin. A name never appears in the sans.

**The Underscore Break Rule.** Long metric names break only after an underscore (a `<wbr>` after each `_`), never mid-word and never clipped.

## Layout

A sticky 56px oak band, then a centred working area up to 1600px wide with 24px padding and 24px gaps, split 4fr / 8fr. The left column holds the inputs (Metrics page, example story, Fleet, This page, Share/Explain); the right holds the verdict band, the cabinet, findings and the rules. Spacing steps are 4, 8, 12, 16, 24 and 32px; drawer interiors and the cabinet frame use 6px.

At 1180px and below the columns dissolve into one column in reading order: page, example story, fleet, verdict, cabinet, findings, rules, summary, share and explain. At 760px and below the header wraps with the three actions sharing one full-width row, the tagline hides, panel padding drops to 12px, the verdict stacks its sentence above the four cells, and the cabinet holds two drawers a row. At 600px and below each guide-card row becomes its own stacked card with the column names inlined before each number.

**The Whole Drawer Rule.** The cabinet is an auto-fill grid of whole drawers at least 168px wide with 6px oak gaps. It reflows by whole drawers; a drawer is never cropped or scrolled sideways.

## Elevation & Depth

The room is flat. There are no drop shadows, no blur and no tonal gradients. Depth is told by material: white boards sit on steel, drawer fronts sit in an oak frame, and the opened drawer is marked by brass rather than lifted. The few box-shadows in the build are flat rules or tints, not elevation.

### Shadow Vocabulary
- **Opened drawer** (`box-shadow: inset 0 0 0 2px var(--brass)`): doubles the brass border of the opened drawer front.
- **Active tab** (`box-shadow: inset 0 -3px 0 var(--ink)`): the underline of the active Share/Explain tab.
- **Followed finding** (`box-shadow: 0 0 0 var(--s-2) var(--lit)`): extends the lit tint into the finding's margin, unblurred.

### Named Rules
**The Flat Room Rule.** Surfaces never lift. A state is shown by a rule, a tint or brass, never by a shadow with blur.

## Shapes

Square corners everywhere (0px): panels, buttons, inputs, menus, drawers, holders, tags and stamps. Borders are 1px; heavier rules carry meaning: 2px brass under the header and on the menu top, 4px on a drawer's top edge (title strip grey, red when runaway, brass on the opened drawer's detail card), 1.5px red around a value-shape stamp. The only round form is the 8px blue dot that marks a drawer the rules changed and that has not been opened yet. The depth gauge is an 8px bar ruled with pale blue ticks every 10px, the one hard-stop repeating gradient in the system, standing in for the ruling of an index card.

## Components

### Buttons
Tactile and plain: square, bold, 40px tall.
- **Shape:** square (0px), 1px border, 0 16px padding, Libre Franklin 700, 8px gap to a 16px Lucide line icon.
- **Ink (primary):** ink fill, steel text; hover goes to worn oak. Used for Copy the rules, Make a link, Copy link, Explain this page.
- **Bar:** transparent on the oak band with a brass outline and steel text; hover worn oak. Examples, Share and Explain in the header.
- **Line:** blue outline and blue text, blue-wash hover. Only for the action that shows the rules' result.
- **Quiet:** card-rule outline, title-strip hover. Delete link.
- **Link button:** bold underlined text with 3px offset, no box. "choose one", "Open drawer A2", small-drawer names (in Courier Prime).
- **Disabled:** 55% opacity, not-allowed cursor. **Focus:** 2px ink outline, 2px offset, on every focusable element.
- **Motion:** background and border colour over 160ms on cubic-bezier(0.16, 1, 0.3, 1).

### Segmented switch
- **Style:** a 1px cabinet-rule frame holding two 34px buttons divided by a 1px rule; 0.875rem 700.
- **State:** "As scraped" on is ink fill with board text; "After the rules" on is blue fill. Disabled segments drop to carbon text.

### Cards / Containers (panels)
- **Corner Style:** square.
- **Background:** index stock on the steel ground.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** 1px cabinet rule.
- **Internal Padding:** 16px top, 24px sides and bottom (12px under 760px). The title sits in a full-bleed title-strip band with a 1px rule beneath; a panel head can carry a control at the right.

### Inputs / Fields
- **Style:** index stock, 1px cabinet rule, square. The page textarea is 200px tall, Courier Prime 0.8125rem/1.6, unwrapped and vertically resizable. Text inputs are 40px; fleet inputs are 34px, right-aligned and 4.75rem wide, inside a three-column fact row with a bold name and a caption hint.
- **Focus:** the global 2px ink outline.
- **Drop target:** while a file is dragged over the page panel, a 3px dashed brass outline insets the textarea.
- **Error:** an ink-bordered title-strip box, ink text; problems name their line number in Courier Prime.

### Navigation
- **Header band:** sticky, oak, 56px minimum, 2px brass rule beneath. Wordmark (26×22 drawer mark in sign text plus "Cardinal" in steel), the tagline in holder-card tint, and the bar buttons pushed right.
- **Examples menu:** a 440px index-stock list under a 2px brass top rule, each entry a bold title over a 0.875rem faded-ribbon story; title-strip hover.
- **Mobile:** the actions take a full-width row and share it equally.

### Severity tag and value stamp
- **Severity tag:** 0.75rem 700 text in a 1px faded-ribbon box with the word ("Grows", "Heavy", "Unread", "Note"). A "Grows" finding fills the tag red with board text. Severity is always a word.
- **Value stamp:** on a guide card, a red 1.5px outline with red 0.8125rem 700 text naming the shape of the values (UUIDs, numeric IDs, paths with IDs, emails, IPs, per user or request).

### The Cabinet (signature)
The cabinet is an oak frame (6px padding, 6px gaps) holding drawer fronts in order of series, fullest first. Each front is a square index-stock button, at least 112px tall (100px under 760px), with a 1px worn-oak edge and a 4px top rule, laid out as: brass label holder with the family name across the top; the drawer code (A1, A2, B1) left and the card count right; the depth gauge; the metric type. The gauge fills on a log scale against the fullest drawer so small drawers stay visible; its fill is faded ribbon, red on a runaway drawer, blue on a drawer the rules changed, and it animates width over 320ms. Hover lifts the front to pure white.

The opened drawer takes a brass border doubled by a 2px brass inset, a holder-card fill, and an index-stock holder. Below the grid, the opened drawer's detail card (index stock, 1px rule, 4px brass top rule) shows the code, the name in Card Title, type, buckets and series, the HELP text, and the guide cards: one table row per label with distinct values, series it makes, the value-shape stamp or "a fixed set", and up to three typed examples. A runaway label's name is red.

Under "After the rules" the same drawers stay in place: the old count is struck through in carbon, the new count is ink blue, a carbon tick on the gauge marks the old depth, and a blue dot stays on a changed drawer until it is opened. Small drawers beyond the grid are listed by name as link buttons in a note beneath.

### Verdict band
A board with a 5fr/7fr split: the verdict sentence in Display (red when the page will keep growing) over a faded-ribbon line, beside four cells (One scrape, Across N targets, A month, With the rules) divided by card rules, each a 700 caption term over a Figure number. The "With the rules" figure is blue; a cell with no number states why in 0.9375rem bold sans.

### Findings
A numbered list (F1, F2) divided by card rules. Each finding has its number in Courier Prime, the severity tag, a bold title, detail and fix text at 0.9375rem capped at 82ch, the series the rules save in blue, and an "Open drawer A1" link button that opens the drawer and scrolls to the cabinet. The finding a drawer or a cite points to takes the lit tint, a lit spread and a 1px ink outline; the tint fades in over 300ms.

### Rules
The suggested `metric_relabel_configs` in a 1px-ruled patch box: a title-strip head naming the job, then the YAML in ink blue Courier Prime on index stock. Beneath, Copy the rules (ink) and Show the cabinet after the rules (line), then a before/after table capped at 640px whose After column is blue.

## Do's and Don'ts

### Do:
- **Do** keep red for labels that grow with traffic and the things that name them (drawer top rule and gauge, guide-card name and stamp, "Grows" tag, the growing verdict).
- **Do** recompute the red rule after the rules are applied; a drawer whose growing label the rules remove loses its red.
- **Do** set every metric name, label name, count, drawer code and rule in Courier Prime, and every sentence in Libre Franklin.
- **Do** put every count after the rules in ink blue beside the struck-through old count, in the same place as the old one.
- **Do** mark a followed finding with the lit tint and a 1px ink outline, and an opened drawer with brass.
- **Do** keep panels flat and square: 1px cabinet rule, index-stock fill, title-strip heading band.
- **Do** tell severity with a word ("Grows", "Heavy", "Unread", "Note") as well as colour.
- **Do** honour reduced motion: transitions off and scrolling instant under `prefers-reduced-motion: reduce`.

### Don't:
- **Don't** use red for errors, warnings, emphasis or decoration; parse problems and form errors are ink on title strip.
- **Don't** use blue for links, selection or ordinary actions; it belongs to the rules and their results.
- **Don't** put brass on anything but drawer labels, the opened drawer, the header rule and bar buttons, the menu top rule and the drop target.
- **Don't** round corners or add blurred shadows; the one round form is the unseen-change dot.
- **Don't** use tonal gradients; the gauge's hard-stop ruling is the only repeating gradient.
- **Don't** replace the cabinet with bar or donut charts, or turn the surface into a dark dashboard.
- **Don't** clip or ellipsize a metric name on a drawer front; break it at underscores.
- **Don't** introduce font weights other than 400 and 700; only those are loaded.
