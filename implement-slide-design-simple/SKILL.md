---
name: "implement-slide-design-simple"
description: 'Lean Implement Consulting Group slide design: a compact visual-identity brief, the bundled 52-layout template, the standard Implement cover, the official IM mark as native vector, 128 curated thin-line vector icons, 45 line-drawn personas, and a small python-pptx helper. Deliberately has no pattern catalogue, layout taxonomy or slide archetypes — judgment does the work, including the occasional dramatic slide. Use when the user asks for the "simple", "lean" or "simple design" Implement slide skill, names "Implement Slide Design Simple", or asks for Implement-branded slides with freedom to design around the content rather than follow a pattern library. Prefer implement-design or implement-slides when the user wants the full pattern catalogue or the library-assembly approach.'
---

# Implement slide design (simple)

Read `/mnt/skills/public/pptx/SKILL.md` for the general PowerPoint mechanics
(rendering, validation, editing packed XML). This skill governs the brand,
composition and geometry, and ships the helper that gets them exactly right.

Build with `python-pptx` and `scripts/im_lean.py`. Geometry is in CSS pixels on
the template's 1280 x 720 canvas (origin top-left, 1 px = 9525 EMU); font sizes
are in points.

```python
import sys, glob
sys.path.insert(0, glob.glob("/mnt/skills/*/implement-slide-design-simple/scripts")[0])
from im_lean import *

prs = new_deck()                                    # template, zero slides
add_cover(prs, "AI in the business", "Board session", "November 2026")
s = add_core_slide(prs, "Sovereignty vs simplicity | Three routes, one decision")
cf = CONTENT_FRAME
add_panel(s, cf["left"], cf["top"], 380, 210, fill=tint("BLUE_GREEN", 12))
add_icon(s, "balance", cf["left"] + 18, cf["top"] + 18, size=40)
add_textbox(s, cf["left"] + 18, cf["top"] + 72, 344, 24, "Run it yourself",
            size_pt=12, bold=True)
add_source_line(s, "Source: Implement analysis, 2026")
prs.save("deck.pptx")
```

## Design brief

Make the clearest, strongest slide for the content.

The fixed branding rule: every slide must show the official `IM_` mark in the
top-right corner, unless its layout carries the full Implement logo itself (the
covers, dividers, image and case layouts, thank-you): never add an `IM_` mark
there. The template master carries it, so any slide built on a
template layout inherits it for free — leave it alone. It disappears only when
your own artwork covers it, i.e. on a dark or full-bleed slide; then place it
with `add_im_mark(slide, "white")` (or `"black"`). That call copies the
master's own vector freeform, so it lands on the exact position with the exact
proportions. Never insert the mark any other way (no picture of the SVGs in
`assets/logos/`, no hand-sized box): that is how it ends up stretched. Never
cover, crop, distort, or omit it.

Every deck opens with the standard Implement front page:
`add_cover(prs, title, subtitle, date)`. It uses the template's `Cover A3`
(blue-green); use `variant="A2"` (ash) or `"A1"` (deep red) only on request.
Never design a cover of your own.

For regular content slides, use the core slide: start from the bundled
template's `Title Only` layout and compose the content yourself. Use `Blank`
for intentional freeform, full-bleed or dramatic compositions (see below). The
template's other layouts (dividers, section slides, image, case and thank-you
slides) are there to use when they fit; `list_layouts()` shows all 52. On
layouts with a `Logo` placeholder, call `fill_logo_placeholders(slide)`. For
the content itself, prefer your own composition over the template's
multi-column and conclusion-box layouts.

There are no prescribed archetypes, layout quotas, or special-slide taxonomy.
Let the content and visual judgment decide. Bold and creative slide attempts are
encouraged: both simple and beautiful display slides, and dense report-like
slides. Use diagrams, tables, process diagrams, project plans and so on.

## Alignment with legacy slides

Regular headline + content slides must match the template precisely because they
will be mixed with legacy slides. Use `add_core_slide(prs, headline)` or
`set_core_title(slide, headline)`. Keep the title's position, size, font, text
insets, and top alignment. Never replace it with an approximately positioned
text box or apply generic presentation title sizes.

Measured from the bundled template, in CSS pixels:

| Element | Left | Top | Width | Height |
| --- | ---: | ---: | ---: | ---: |
| Standard title box | 27.667 | 28.600 | 1119.071 | 72.420 |
| Content area between guides | 27.667 | 170.833 | 1224.667 | 492.333 |

The helper exports these as `TITLE_FRAME` and `CONTENT_FRAME` with full
precision. The title guides are y=28.333 and y=101; preserve the title box's
small native offset. Standard headlines use Arial 24 pt, ink `1F2023`, left/top
alignment, zero text insets, and 93% line spacing. Keep the same top position
for one or two lines. Shorten or rephrase an overflowing headline instead of
moving, enlarging, shrinking, or vertically centering its box. Keep the title's
native width, which leaves space toward the mark.

**Ticker | headline.** Headlines take the form **Ticker** | active headline:
a bold one-to-three-word ticker naming the topic, then a regular headline that
states the point. `add_core_slide(prs, "Pricing | Three models fit the
market")` does this automatically (or pass `tag="Pricing"`). Apply the same
treatment wherever a ticker | headline appears, including dramatic slides.

The headline carries the point; don't restate it in a box. Caveats go in the
speaker notes.

Plan regular content against the full `CONTENT_FRAME`: align its main outer
edges to the guides and use the available width intelligently. Internal padding
and deliberate white space belong inside that area; do not introduce a second
arbitrary outer margin or let content drift into the title gap or footer.
Footnotes go through `add_source_line`, which sits on the footer row.

A regular-looking headline that is slightly inset, lowered, or resized is an
alignment error, not a creative exception. Check regular headlines against the
template's frame and typography after export, as well as inspecting their
visible alignment.

## Dramatic slides (roughly one in ten)

Most slides stay inside the guides — that consistency is what lets new slides
sit next to legacy ones. But a deck of only guide-bound slides reads flat. About
one slide in ten should break the frame completely and on purpose: a section
opener, the key insight, a single big number, a manifesto statement, the
recommendation, a closing ask. Choose the slide whose message deserves to be
felt, not just read. In a short deck (under six slides) use at most one, and
only if a slide clearly earns it; never two in a row; never for a dense data or
reference slide.

A dramatic slide is a *completely different* layout, not a regular slide that
leaks past a margin. Build it on `Blank`, set the headline with
`add_display_title(slide, text, left, top, width, height, size_pt=...)` (it
applies the bold-tag rule), and commit fully. Moves that work, alone or combined:

- **Side title.** The headline moves into a left column — on white, or on a
  full-height tint or dark band running from the top edge to the bottom edge —
  set larger (28–40 pt), with the content filling the remaining width.
- **Edge-to-edge band.** A panel that runs off both sides of the slide (or
  from the top edge down) carrying a statement, a number, or a strip of images
  or icons; everything else stays quiet.
- **Full-bleed field.** The whole slide in blue-green, ash or egg with one
  statement or one diagram; restore the mark with `add_im_mark`.
- **Off-slide graphic.** A ring, circle, arc, very large icon or diagram that
  is intentionally cropped by the slide edge, so the slide feels like a window
  onto something bigger. Crop decisively (at least a quarter off), never by a
  few pixels.
- **Tone-in-tone type.** A huge numeral, letter or short word set in a near
  tone of the box or field it sits on — e.g. `shade("BLUE_GREEN", 88)` on a
  blue-green panel, `tint("BLUE_GREEN", 20)` on a pale one, or
  `tint("GREEN_GREY", 30)` on egg — used as a graphic texture behind or beside
  the real message, often running off a slide edge. It must not compete with
  the readable text: low contrast is the point. `add_numeral(...,
  font="Arial", bold=True)` or the default Palatino both work. This is one
  trick among several; use it sparingly and not on every dramatic slide.

These are examples to widen the range, not a menu to cycle through — invent
the composition the content calls for. Whatever you do: keep one strong
underlying alignment, keep generous quiet space, keep the mark visible in the
top-right, and keep the bold-tag rule. Dramatic slides still use the brand
palette and typefaces.

## Visual character

- Aim for calm, professional, quietly beautiful work. Favor restraint,
  proportion, alignment, and one intelligible visual idea over decoration. White
  space is an active part of the composition: leave generous quiet areas when
  the message permits, and do not fill space merely to make a slide feel
  complete. Respect a purposeful visual hierarchy. Big bold numbers are allowed,
  but make sure they read well and obviously at a glance.
- The muted green range is the normal visual home. Build most slides from
  blue-green, green-grey, white, egg, and pale green or grey tints. A dark or
  mid-green field can carry an entire panel or slide. Prefer tonal variation
  within this family before introducing more hues; reserve warm colors or
  imagery for a purposeful accent or genuinely expressive moment.
- Both sparse and dense slides belong in a strong deck. Use a sparse composition
  when one statement, implication, or model deserves focus. Use a dense
  composition when the argument requires overview, comparison, sequence,
  evidence, or operating detail. Make density orderly: a small number of aligned
  rows or columns, clear grouping, thin rules, restrained tint blocks, and an
  obvious reading order. Vary density — and the occasional dramatic slide —
  across the deck to create rhythm.
- Keep the geometry crisp and rectilinear. No rounded rectangles, rounded cards,
  pills, soft UI containers, or decorative shadows. True circles, rings, and
  radial forms are welcome when their geometry carries meaning — a focal idea,
  cycle, node, proportion, or system — not merely to soften a rectangle.
- Favor flat fills, fine strokes, square-edged panels, vertical bands, and
  direct arrows or connectors. Diagrams should feel drawn and editorial rather
  than like application UI. Use thin outline icons selectively and keep their
  visual weight subordinate to the message.
- Asymmetry is often effective: a narrow tinted side panel can balance a broad
  white field, a large serif phrase or numeral can anchor one side, and a
  diagram can occupy the other. Preserve a strong underlying alignment even when
  the composition breaks the usual margins.

## Brand defaults

- Core colors: blue-green `#67817F`, green-grey `#B9C7C2`, ink `#1F2023`, ash
  `#30373B`, grey `#A8A5A1`, egg `#F8F5E7`, white `#FFFFFF`. Green-family tints
  (`tint("BLUE_GREEN", 60|30|12)`) are the default hierarchy system; `shade()`
  gives darker tones of a colour for tone-in-tone work on mid or dark fields.
  Introduce another color only for a clear semantic or visual reason. Always
  set explicit hex; never rely on the template's theme accent slots, which are
  greys.
- Use Arial as the workhorse typeface. Palatino Linotype is an optional
  editorial accent for a statement, large numeral, letter, or short label — not
  a default body face, never bold, and in ink or white only, except as
  tone-in-tone texture where it takes a near tone of its background.
- Prefer native, editable PowerPoint text, shapes, tables, charts, and diagrams.

## Icons

`assets/icons/` holds 128 thin-line icons from Implement's own icon library,
stored as SVG and inserted by `add_icon` as native PowerPoint vector shapes
(an editable group), never as pictures — so they stay sharp at any size and can
be recolored in PowerPoint. Use one only when it adds meaning. Find one with
`find_icons("risk")` (searches names and keywords) or pick from:

- People: person, two-people, team, hierarchy, stakeholders, discussion,
  presentation, leadership, growth-mindset, handshake, nurture, brain, ai-eye,
  thinking, recruitment, customer, workshop, training, feedback, thumbs-up,
  thumbs-down, ownership, vision
- Strategy and process: target, strategy, phases, milestone, steps, iteration,
  cycle, change, journey, roadmap, idea, innovation, analysis, org-chart,
  pyramid, issue-tree, checklist, plan, transformation, evaluation, purpose,
  value-proposition, prototype, creativity, focus, foundation, kpi,
  value-stream, maze, options
- Scores and sentiment: trend-up, trend-down, rating, medal, podium,
  smiley-happy, smiley-neutral, smiley-sad
- Data and technology: bar-chart, line-chart, pie-chart, growth, database,
  network, laptop, chip, robot, automation, gears, server, cloud, mobile, link,
  survey
- Knowledge and science: book, graduation, lab, dna
- Business and sectors: money, euro, briefcase, document, calendar, factory,
  pharma, health, energy, sustainability, globe, piggy-bank, heartbeat,
  supply-chain, shopping-cart, toolbox, speedometer
- Signals: clock, warning, shield, lock, balance, funnel, megaphone, compass,
  location, flag, check, question, quote, trophy, rocket, search, key,
  binoculars, hourglass, alert, direction-sign, recycling, paper-plane, post-it
- Metaphors: crown, diamond, puzzle, building-blocks, lighthouse, bridge

`add_icon(slide, name, left, top, size=42, color=None, weight=None, paper="FFFFFF")`
— `size` is the square box in px; `color` sets every line (default ash);
line `weight` defaults to about 1 pt at 56 px, scaling gently between 0.75 and
2.25 pt — pass it to keep a row of differently sized icons visually even.
On a dark field use `color="WHITE"` (or egg) and `paper=` the field colour.
Large, cropped icons are a legitimate dramatic-slide device.

## Personas

`assets/personas.json` holds 45 line-drawn people from Implement's "Personas
with personality" library: work roles (analyst, data scientist, facilitator,
product owner, change manager, leader, scrum master, …) plus a few generic
women and men. `add_persona(slide, name, left, top, height=260, color=None,
weight=None, paper="FFFFFF")` places one as an editable vector group, same
recolouring as icons; find one with `find_personas("data")` or
`persona_names()`.

Use them sparingly: for a slide that is genuinely about people in roles (who
is involved, a team, a user's journey), a few slides per deck at most. They
are not decoration, and icons stay the default.

## Helper API

`scripts/im_lean.py` — import it directly; read or modify its source only when
adapting or debugging it.

| Call | Does |
| --- | --- |
| `new_deck()` | Template opened, seed slides removed |
| `add_core_slide(prs, headline, tag=None)` | `Title Only` slide with an exact core title; `"Tag \| Headline"` gets a bold tag |
| `set_core_title(slide, text, tag=None)` | Restore an existing title's frame and typography |
| `add_cover(prs, title, subtitle=None, date=None, variant="A3")` | Standard front page; picture placeholders left empty for drag-and-drop |
| `add_template_slide(prs, "Blank")` | Any layout by name; `list_layouts()` to see all 52 |
| `fill_logo_placeholders(slide)` | Makes a layout's own logo placeholder render |
| `add_display_title(slide, text, left, top, width, height, size_pt=34, color=)` | Freeform headline for dramatic slides, bold tag |
| `add_textbox / add_panel / add_hairline / add_source_line` | Editable primitives, px geometry |
| `add_numeral(..., font=, bold=, color=)` | Display numeral/letter; Palatino by default, Arial bold for tone-in-tone |
| `add_icon(slide, name, left, top, size=42, color=None, weight=None, paper=)` | Vector icon group |
| `add_persona(slide, name, left, top, height=260, color=None, weight=None, paper=)` | Vector persona group |
| `add_im_mark(slide, "white", left=None, top=None, height=None)` | The master's own vector mark, aspect locked |
| `full_bleed(slide, COLORS["BLUE_GREEN"])` | Flat field behind everything |
| `px(v)`, `COLORS`, `tint`, `shade`, `ladder`, `GUIDES`, `TITLE_FRAME`, `CONTENT_FRAME` | Units, palette, geometry |

Anything the helper does not cover, do straight in python-pptx on the same
slide objects, converting geometry with `px()`. Shapes may extend past the
canvas (negative left/top, or beyond 1280 x 720) for deliberate off-slide
crops.

## QA (required)

```bash
python3 /mnt/skills/public/pptx/scripts/office/soffice.py --headless --convert-to pdf deck.pptx
rm -f slide-*.jpg && pdftoppm -jpeg -r 110 deck.pdf slide
python3 /mnt/skills/public/pptx/scripts/office/validate.py deck.pptx --original \
  "$(ls /mnt/skills/*/implement-slide-design-simple/assets/implement-template.pptx | head -1)"
```

View every rendered slide. Check the top-right mark first (present, upright,
not stretched; on the cover, the IMPLEMENT wordmark instead), then clipping, overlap, contrast, placeholder residue, title
alignment against the frame above, bold tags, and whether any broken convention
looks intentional. Count the dramatic slides: roughly one in ten, each clearly
deliberate. For any box below the content, decide whether it restates the
headline (cut it), is the real headline (promote it), is a second point (own
slide, or cut) or is a caveat (speaker notes). Fix in the generator and re-render.
