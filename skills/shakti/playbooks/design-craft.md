# Design craft playbook

Distilled from [Impeccable](https://github.com/pbakaus/impeccable) and Vercel's [Web Interface Guidelines](https://github.com/vercel-labs/agent-skills). If one of those skills is installed, follow it; this playbook is the baseline when it isn't.

States, touch targets, contrast floors, motion tokens and performance budgets live in `references/component-checklist.md`, `references/quality-gates.md` and `references/routing.md`. This file covers the design decisions those lists assume you have already made well.

## 1. Name the mode before you design

Decide what success looks like for the visitor on *this surface* (not the product as a whole). A developer tool's landing page is Persuade; its settings screen is Operate; its docs are Read.

| Axis | Persuade (landing, pricing, campaign) | Operate (app, dashboard, admin, settings) | Read (docs, articles, changelog) | Experience (portfolio, gallery) |
|---|---|---|---|---|
| Goal | Visitor believes and acts | Visitor finishes a task | Visitor understands | Visitor is inside the work |
| Type families | Display + text pair allowed | One well-tuned sans is usually enough | A reading face for body; mono only for code | Display may lead |
| Scale ratio | 1.25–1.5, fluid `clamp()` on display sizes | 1.125–1.2, fixed `rem` steps, no fluid headings | 1.2–1.25, fixed | As the work demands |
| Colour strategy | Committed or Drenched allowed | Restrained is the floor; accent only for action, selection, state | Restrained column, committed frame (header, rail, openers) | World-led |
| Motion | One authored focal sequence | 150–250 ms state feedback only; no load choreography | Almost none | May carry the voice |
| Density | Paced: dense passages alternate with quiet ones | High density is a feature | Measure 60–75ch, calm column | Artifact first, UI recedes |
| Familiar patterns | Break them when the concept earns it | Standard nav, tables, tabs, command palette are virtues | Standard docs wayfinding (sidebar tree, TOC, prev/next) | Interface gets out of the way |

Write one sentence of physical scene (who, where, what light) and let it decide light or dark. Never pick dark because "it's a dev tool" or cream because "it's about books".

## 2. Hierarchy

- Per screen: **one** primary element, 2–3 secondary, everything else visibly muted. If everything is bold, nothing is.
- Squint test: blur the screenshot. You must still see the primary element, then the secondary, then the major groups, in that order.
- Build contrast from several axes together (size, weight, colour, space). Never ask size alone to separate roles; adjacent roles that differ by less than one scale step or 100 weight read as the same role.
- Decision points: ≤4 visible options. 5–7 means group or disclose; 8+ means users skip or misclick. Actions: 1 primary, 1–2 secondary, the rest in a menu. Top-level nav: ≤5 items.
- Keep context on screen. If step 3 needs a value from step 1, show it again at step 3.
- Same action, same UI everywhere. Two different "Save" buttons means one is wrong.
- Strip the copy from a planned section and look at the bare structure. If it no longer says what the section is for, the hierarchy lives in the words, not the design.

## 3. Typography

**Roles first.** List the roles the interface needs (display, heading, body, label, metadata, data, code), the contrast between them, and which families are already authoritative in the project. Keep only as many roles and families as the hierarchy needs to read clearly; cut the rest. Name tokens by purpose (`--text-label`), not value (`--text-14`).

**Numbers to hold:**
- Body text ≥ 16px on the web (inputs too: iOS Safari zooms into fields under 16px). 14px only for genuinely secondary text.
- Prose measure 45–75ch, ideally 65–75ch. Set `max-width` in `ch` on text, not on the whole column. Tables and data may run wider.
- Line height falls as size rises and rises as measure widens: body roughly 1.5–1.7, subheads 1.25–1.35, display 1.0–1.15. Tune to the face; there is no universal ratio.
- Display tops out around 6rem. Negative tracking on large type, but never tighter than −0.04em. All-caps labels get positive tracking (about +0.05 to +0.1em).
- Light text on dark grounds: add a little line height, a touch of tracking, and one weight step if the face looks thin.
- A simplified system: 1 family, 3–4 sizes, 2–3 weights is enough for most product screens.

**Details that mark built rather than assembled type:**
- `text-wrap: balance` on headings and short centred text; `text-wrap: pretty` on body. Break headings by hand only between phrases, and check that break at every width.
- `font-variant-numeric: tabular-nums` on any column, counter, price or timer that is compared or updates.
- Real characters: `…` not `...`, curly quotes `“ ”` and apostrophes `’`, a non-breaking space between number and unit (`10&nbsp;MB`) and inside shortcuts (`⌘&nbsp;K`).
- Mark paragraphs with spacing *or* a first-line indent, never both.
- For optically centred button labels, trim the label span (`text-box: trim-both cap alphabetic`), not the flex container, then check by eye.

**Font loading:**
- Load only the weights and styles you use; prefer one variable file over four static ones. Subset to the scripts you need.
- `font-display: swap` for text faces; `optional` for a decorative face whose late arrival would cause a visible jump.
- Preload only the face used in the LCP element.
- Give each web font a metric-matched fallback `@font-face` (`size-adjust`, `ascent-override`, `descent-override`, `line-gap-override`) so the swap does not reflow the page. Framework helpers (`next/font`, Fontaine, Capsize) do this for you; use them.
- Respect browser zoom and user font-size settings: size type in `rem`, never lock the root size in `px`.

## 4. Colour

**Pick a strategy before picking colours:**

| Strategy | What it means | Fits |
|---|---|---|
| Restrained | Tinted neutrals plus one accent used rarely | Operate, Read, most product UI |
| Committed | One saturated colour owns 30–60% of the surface | Persuade, onboarding welcome, a report view |
| Full palette | 3–4 named colour roles with distinct jobs | Brand-heavy marketing, data-rich products |
| Drenched | The surface *is* the colour | Campaigns, Experience surfaces |

Colour commits at region scale (a header, a rail, a section ground). Scattering small accents over a grey page is not a strategy.

**Build roles, not swatches.** Define tokens for: canvas and raised surfaces; primary and secondary text; action, focus and selection; borders and dividers; success, warning, error, info; data series when needed. Themes remap the semantic tokens; components never reference raw values.

**OKLCH ramp recipe (new web palettes):**
1. Fix the hue from product meaning, not category habit (finance ≠ automatically blue).
2. Step lightness in even perceptual increments, e.g. L 0.97 → 0.20 across 9–11 steps.
3. Let chroma peak in the middle (around L 0.55–0.70) and fall toward ~0.01–0.03 at both ends. High chroma at very light or very dark L clips and looks neon.
4. Shift hue slightly toward warmer at the light end or cooler at the dark end only if it looks more natural; keep it within a few degrees.
5. Neutrals: same hue as the brand at chroma 0.005–0.02, but only when that tint adds cohesion. Pure grey is fine when it serves the world.
6. Contrast: as a starting point, text needs roughly ΔL ≥ 0.45 from its surface. Then measure, because mid-tone and high-chroma pairs drift.

**Rules:**
- Never put grey text on a coloured surface. Derive secondary text from the surface hue (darker or lighter of the same hue).
- Prefer solid colours over stacked translucent layers; alpha makes contrast depend on whatever is underneath.
- Colour is never the only signal: pair status colours with an icon, label, shape or position. Simulate common colour-vision deficiencies on charts and status UI.
- The primary action's colour is spent on the primary action. Don't reuse it for decoration.
- Too loud? Drop saturation to roughly 70–85%, cut the number of hues, flatten effects. Quiet is not grey: keep one anchor and a point of view.

**Dark mode is its own design, not an inversion:**
- Base surface around L 0.14–0.20; each elevation step about +0.03–0.05 L (raised = lighter, not shadowed).
- Body text off-white (L ~0.92–0.96), not pure white; accents slightly lighter and less chromatic than their light-mode twins.
- Set `color-scheme: dark` on `<html>`, a matching `<meta name="theme-color">`, and explicit background and text colours on native `<select>`.
- Re-check contrast for every state (hover, disabled, focus, error) in both themes.

## 5. Spacing and layout

- Use a 4px-based scale (4, 8, 12, 16, 24, 32, 48, 64, 96…). An 8-only scale lacks the middle steps you'll need.
- Rhythm comes from contrast: tight inside a group, generous between groups. One value repeated everywhere flattens the page.
- More space above a heading than below it, so it binds to what it introduces.
- Group by proximity first. Reach for borders, backgrounds or cards only when space alone can't separate things.
- Use `gap` on the parent for sibling spacing instead of margins on children.
- Cards are for items that are genuinely equivalent, repeated and often interactive. Never nest a card inside a card.
- Cap content width (`max-width` on containers) so nothing stretches across a 4K screen.
- Flex children that hold text need `min-width: 0` or they overflow instead of truncating.
- Depth (shadow, elevation) only to clarify state or layering. A real shadow has a y-offset and soft blur.
- Overlays must escape their container: use `<dialog>`, the Popover API, `position: fixed` or a portal, never an absolutely positioned menu inside `overflow: hidden`.
- Sticky headers must not cover focused elements or anchor targets: set `scroll-padding-top` on the scroller (or `scroll-margin-top` on targets).
- Keep DOM and focus order the same as visual order when you rearrange with grid or `order`.

## 6. UX writing and microcopy

Read the whole flow, not single strings. For each state decide: the one fact the user needs, the next action, any context that changes the decision, and the tone the moment calls for. Say each thing once.

| Situation | Do | Don't |
|---|---|---|
| Button | Verb + object: "Save API key", "Delete 3 files" | "Submit", "OK", "Continue", "Click here" |
| Destructive action | Name the object and the consequence; offer undo when recovery is safe | Immediate delete; "Are you sure?" with Yes/No |
| Confirmation dialog | Title and button say the same action: "Delete project?" / "Delete project" | Generic "Confirm" |
| Error | What failed, why (if known), how to recover: "Card declined. Check the number or try another card." | "Something went wrong", raw codes, blame |
| Loading | Name the operation and end with `…`: "Saving draft…"; show real progress when you have it | Fake progress, "Please wait" |
| Empty, first use | What will appear here, why it matters, the action to start (plus a template if possible) | "No data" |
| Empty, no results | Echo the query and offer a way out: clear filters, broaden the search | A blank panel |
| Empty, no permission | Say why and how to get access | A disabled screen with no reason |
| Success | Short confirmation of the outcome; mention what happens next only if it changes the user's next move | Confetti for a routine save |
| Helper text | Answer the question the field raises ("We'll only use this for receipts") | Restating the label |
| Links | Text that makes sense out of context | "Learn more" × 6 on one page |

- Active voice, second person ("You can…"), numerals for counts ("8 deployments").
- One term per concept across the product. Keep a short glossary when the product is big.
- Pick one capitalisation rule for headings and buttons and apply it everywhere (Vercel uses Title Case; many design systems use sentence case).
- Write whole translatable sentences; never build messages from concatenated fragments. Use a plural-aware i18n call, not `count !== 1 ? 's' : ''`.
- Budget 30–40% extra width for translations. German and Finnish break fixed-width buttons first.
- Wrap brand names, code and identifiers in `translate="no"`.
- Serious moments (money, privacy, deletion, lost access) get warmth, never jokes.

## 7. Forms and interaction

**Forms:**
- Visible, persistent labels; the placeholder is an example of the format and ends with `…`, never the label.
- Correct `type` and `inputmode`, a meaningful `name`, and the right `autocomplete` token on every field.
- Never block paste. Turn spellcheck off on emails, codes and usernames.
- Label and checkbox/radio share one hit target, with no dead gap between them.
- State requirements (format, length, eligibility) before submission, next to the field.
- Validate on blur or submit, not on every keystroke while the user is still typing.
- Keep the submit button enabled until the request starts; then show progress and block double submits.
- On a failed submit: errors inline next to each field, focus moves to the first invalid field, and the user's input is kept.
- Warn before leaving with unsaved changes (`beforeunload` or a router guard).
- Mark required or optional consistently; mark whichever is the minority.

**Interaction:**
- Links (`<a>`) navigate, buttons act. Cmd/Ctrl-click and middle-click must work on anything that navigates.
- Put UI state in the URL: filters, tabs, sort, pagination, open panels. Every stateful view should be deep-linkable.
- Interactive states raise contrast: hover, active and focus are each more prominent than rest. Use `:focus-visible` for rings and `:focus-within` for compound controls.
- Hover never moves the hovered element itself; move a child so the hit area stays put. Delay optional hover previews on entry only.
- Prefer inline editing and progressive disclosure over modals. Use a modal only when the task truly needs interruption or a focus trap.
- `overscroll-behavior: contain` on modals, drawers and sheets. `touch-action: manipulation` on tappable controls.
- Every drag, swipe or pinch has a tap or keyboard alternative. Custom drag surfaces clear their state on `pointercancel`, `lostpointercapture` and window `blur`.
- `autofocus` only on desktop, and only for a single obvious primary input.
- Never `transition: all`; list the properties. Set `transform-origin` to where the element comes from (a menu grows from its trigger).
- Undo beats confirmation for reversible actions.

## 8. Responsive adaptation

Adapting is redesigning for a context, not shrinking pixels.

| Context | Change the structure like this |
|---|---|
| Phone | One column; primary actions in the bottom half (thumb reach); bottom sheets instead of dropdowns; secondary content behind tabs, accordions or `<details>`; nav as drawer or bottom bar |
| Tablet | Two columns or list + detail; side panels; plan for both orientations |
| Desktop | Multi-panel layouts, persistent side nav, keyboard shortcuts, hover previews, bulk select; cap widths |
| Print | Hide nav and controls; expand truncated content and link URLs; avoid breaking inside cards or figures |
| Email | ≤ 600px, single column, inline CSS, big button CTAs, no reliance on hover |

- Write mobile-first (`min-width` queries). Add a breakpoint where the content breaks, not at device widths; three is usually enough.
- Detect input, not screen: `@media (pointer: coarse)` for larger targets, `@media (hover: hover)` for hover effects. A touch laptop is both.
- Use container queries for components that live at several widths (cards, sidebars, widgets).
- Product UI changes structure at breakpoints; marketing display type may scale fluidly with `clamp()`.
- Wide tables on phones: either a labelled card per row or a scroll container with the first column sticky. Never let the page itself scroll sideways.
- Full-bleed layouts: `viewport-fit=cover` plus `env(safe-area-inset-*)` padding, e.g. `padding-bottom: max(1rem, env(safe-area-inset-bottom))`.
- Never ship `user-scalable=no` or `maximum-scale=1`.
- Don't hide core features on mobile; if it matters, make it work there. `display: none` still downloads the content.
- Test landscape on phones and 200% zoom. Emulators prove layout, not gestures; say which you verified.

## 9. Anti-patterns that mark AI-generated UI

These are category defaults. A brief can ask for any of them explicitly (except the eyebrow); reaching for one when nothing asked for it means no decision was made. Each has a tell you can grep for or spot in a screenshot.

| # | Anti-pattern | Tell | Fix |
|---|---|---|---|
| 1 | Eyebrow label over every heading | Small uppercase tracked text directly above an `h1`/`h2` | Delete it. The heading carries the section |
| 2 | Three identical icon cards | Grid of same-size boxes, each icon + title + 2 lines | Structure by content: a list, a table, one lead item with supporting ones, or a real demo |
| 3 | Nested cards | A bordered/shadowed box inside another | Flatten; separate with space and type |
| 4 | Hero-metric template | Giant number, tiny label, row of stats, accent glow | Show the product doing its job; put numbers where they're evidence |
| 5 | Split hero with badge row | Copy left, screenshot right, logo/badge strip below | Make the first viewport demonstrate the product's unique mechanism |
| 6 | Gradient text | `background-clip: text` with a gradient | Emphasis by weight or size |
| 7 | Decorative glass | `backdrop-filter: blur` on cards with nothing behind them | Solid surfaces; blur only where content actually passes underneath |
| 8 | Side-stripe callout | Thick `border-left` (or inset shadow) on a rounded box | Full hairline border, a tinted fill, or a leading icon/label |
| 9 | Hard offset shadow | `box-shadow: 4px 4px 0` with zero blur | A soft shadow with real offset and blur, or none (unless the world really is neobrutalist) |
| 10 | Glow halo | Zero-offset coloured `box-shadow` | Real elevation shadow or a border |
| 11 | Section numbering | "01 / 02 / 03" on sections that aren't a sequence | Remove unless order is information the reader needs |
| 12 | Mono as costume | Monospace headings or body to look "technical" | Mono only for code, data and measurements |
| 13 | Reflex fonts | Inter as display, Roboto, Open Sans, Lato, Montserrat, Poppins, Space Grotesk, Plus Jakarta Sans, DM Sans, Playfair Display: picked because they're familiar, not because they fit | Choose a face from the subject's world (the register table in [art-direction.md](art-direction.md) gives deliberate options); any font is fine when you can say why it fits this client |
| 14 | System face as display | Arial Black, Impact or the OS sans as the brand voice | Self-host a display face that has the character you need |
| 15 | The four default looks | (a) cream ground + high-contrast serif + terracotta; (b) near-black + one neon accent + glowing edges; (c) editorial hairlines + italic serif + small tracked mono labels; (d) flat ink + black boxes + hard shadows + condensed type | If someone could guess the look from the category alone, rework from the subject's real materials |
| 16 | Emoji or Unicode icons | ✨ 🚀 ✓ → used as the icon system | One real icon set (Lucide, Phosphor, Heroicons or authored SVG), one stroke weight |
| 17 | Grey on colour | Neutral grey text over a coloured fill | Tint the secondary text from the fill's hue |
| 18 | Same entrance everywhere | Every section fades up on scroll | One authored focal moment; content visible by default |
| 19 | Bounce and elastic easing | `cubic-bezier` overshoot or spring wobble on everyday UI | Exponential ease-out, e.g. `cubic-bezier(0.16, 1, 0.3, 1)`. Small celebratory moments are the exception (see [motion.md](motion.md)) |
| 20 | Untouched browser surfaces | Default blue selection, caret, scrollbar, focus outline, link underline | Theme `::selection`, `caret-color`, `accent-color`, scrollbars, focus ring and `text-underline-offset` from the palette |
| 21 | Fake geometry for organic edges | Circle or many-point `clip-path` approximating a photo subject | A real cut-out asset or alpha mask, or no effect |
| 22 | Chrome standing in for content | Sparklines, progress rings, blurred blobs and gradient tiles where real material belongs | Author the real content (copy, data, imagery); label demo data as sample |
| 23 | Modal first | Dialog for a short edit or a choice | Inline edit, popover or a new view |
| 24 | Vague CTAs | "Get started", "Learn more" repeated | Specific verb + object |
| 25 | Typewriter punctuation | `...`, straight quotes, "Loading..." | `…`, curly quotes, "Loading…" |
| 26 | Light/dark by category | Dark because "developer", cream because "books" | Decide from the physical use scene |

## 10. Audit procedure

Run two passes and keep them separate so the mechanical findings don't anchor your judgment.

**Pass A: design judgment (first).** Look at desktop and mobile screenshots and the source. Answer with evidence, not "yes":
1. Specificity: could an unrelated product ship this screen unchanged? If yes, that is the top finding.
2. Hierarchy and squint test; cognitive load (≤4 options per decision, nothing to remember across steps).
3. Score Nielsen's 10 heuristics 0–4 each (4 = genuinely excellent; most real UIs land 20–32/40). Heuristics that cannot apply to a marketing page (flexibility, help) may be `n/a`; then score out of 4 × the number scored and read the band by percentage.
4. Walk 2–3 personas through the primary action: power user (keyboard, speed), first-timer (jargon, no help), screen-reader/keyboard user, edge-case tester (long, empty, emoji, refresh mid-flow), one-handed mobile user on a slow connection. Pick by surface: marketing → first-timer, tester, mobile; dashboard → power user, screen-reader; checkout or forms → mobile, tester, first-timer.

**Pass B: mechanical (second).** Grep and inspect for every tell in section 9 and the Vercel rules: `transition: all`, `outline: none` without a replacement, `<div onClick>`, images without `width`/`height`, icon buttons without names, `user-scalable=no`, blocked paste, hard-coded date or number formats, hard-coded colours outside tokens, physical `left/right` properties on RTL pages. Confirm each hit in context; drop false positives and say so.

**Technical score (0–4 each, total /20):** accessibility, performance, theming (tokens, dark mode), responsive, implementation integrity (coherent product-specific system vs drift and slop). Bands: 18–20 excellent, 14–17 good, 10–13 acceptable, 6–9 poor, 0–5 critical.

**Critique bands (/40):** 36+ excellent, 28–35 good, 20–27 acceptable, 12–19 poor, under 12 critical (or 90/70/50/30% when renormalised).

**Severity for every finding:**
- **P0** blocks the task or loses data. Fix now.
- **P1** major difficulty or a WCAG AA failure. Fix before release. Tie-breaker: anything likely to generate a support ticket ranks P1 or higher.
- **P2** annoying, workaround exists. Next pass.
- **P3** polish. Keep these few; a long tail buries what matters.

**Report:** score table first, then a one-line specificity verdict, then 3–5 priority issues (what, why it matters to users, concrete fix), systemic patterns ("hard-coded colours in 15 components"), 2–3 things that work and must be kept. For code-level findings use terse `file:line - issue` lines grouped by file, `✓ pass` for clean files. Be direct; "consider exploring" is not a fix.

## 11. Polish procedure

Polish refines what exists. When the underlying idea doesn't work, tell the user it needs a redesign; don't pass a redesign off as polish.

1. Read the system first (tokens, shared components, neighbouring screens). Classify each inconsistency: missing token, one-off that should use a shared component, conceptual mismatch with neighbouring flows, or plain local defect. Fix at the narrowest correct level.
2. Fix in this order: broken tasks, data loss and inaccessible paths → missing states → flow, hierarchy and responsive drift → visual and motion inconsistency → code and asset cleanup. Don't perfect one corner while the rest sits below the bar.
3. Align to the grid and spacing scale, then correct optically (icons and caps often need 1–2px nudges that the numbers don't show).
4. Walk the whole path again with mouse, keyboard and touch, at every supported width.
5. Review your own diff: remove churn, debug output, dead styles and values you duplicated.

## 12. Pre-ship checklist

- [ ] The surface's mode is named and the type scale, colour strategy, motion and density match it
- [ ] Squint test passes on desktop and mobile; one primary action per screen
- [ ] No decision point shows more than 4 equal-weight options
- [ ] Body ≥ 16px, prose 45–75ch, display ≤ 6rem, tracking ≥ −0.04em, headings balanced
- [ ] Only used font files load; fallbacks are metric-matched; no visible reflow on font swap
- [ ] Colour tokens are semantic roles; no raw hex in components; no grey text on colour
- [ ] Dark mode composed separately and checked in every state; `color-scheme` and `theme-color` set
- [ ] Spacing from the scale; tight within groups, generous between; more space above headings
- [ ] Every button says what it does; every error says how to recover; every empty state offers a next step
- [ ] Forms: labels, `autocomplete`, correct `type`, paste allowed, first error focused on submit, input preserved
- [ ] URL reflects filters, tabs and pagination; links are anchors
- [ ] Phone layout restructured (not shrunk); input-method queries used for hover and target size
- [ ] Zero items from the section 9 table unless the brief asked for them
- [ ] Browser surfaces themed: selection, caret, focus ring, scrollbars, underline offset, tabular numerals
- [ ] Typographic punctuation: `…`, curly quotes, non-breaking spaces before units
- [ ] Audit scored and P0/P1 findings fixed; anything left is reported with its reason
