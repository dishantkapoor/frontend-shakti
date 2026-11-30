# Art direction playbook

Distilled from [taste-skill](https://github.com/Leonxlnx/taste-skill), [frontend-design](https://github.com/anthropics/skills) and [designlang](https://github.com/Manavarya09/design-extract). If one of those skills is installed, follow it; this playbook is the baseline when it isn't.

Use it for step 3 of `SKILL.md` (Direction) on any public-facing page. Contrast, focus, motion tokens, screenshot widths and quality gates live in `SKILL.md` and `references/`; they are not repeated here.

## 1. The subject decides the direction

Before choosing a font or a colour, write down what the page sells, to whom, the one main action (a verb and an object: "Book a table", "Start a free trial") and what real material exists (logo, screenshots, photos, prices, address). Distinctive choices come from the subject's own world: its materials, trade vocabulary, shop paint, product finish. A page that could be re-skinned for any other client has no direction.

Classify the page, because the kind sets what is allowed:

| Kind | What leads every section | Effects (shaders, WebGL, grain, mesh gradients) | Dark page or dark hero | Default radius |
|---|---|---|---|---|
| Software, AI, dev tool, fintech | The product's real UI, at true size, showing its real subject | One, in the hero or one framed visual | Allowed | Sharp (4/6/8) for dev tools and fintech, soft (8/12/20) otherwise |
| Game | Its name, key art and world, full bleed | One, never in place of the art | Allowed | Soft |
| Hardware / tech device | Photographs of the device, big | One at most | Allowed | Soft |
| Other physical product | Photographs: the product, its use, its parts, people with it | None | No | Soft; round (10/16/24) for consumer apps and playful brands |
| Service (clinic, firm, agency, trade) | Photographs of the work, the team at work, the rooms | None | No | Soft |
| Place (cafe, shop, hotel, studio with a door) | Photographs of this place in daylight, 2 to 3 per screen | None | No | Square photos and cards, 2px buttons |

Off tech, creativity comes from photographs, their arrangement and one big type moment, never from an effect.

## 2. Choose the direction in two passes

1. **Draft the plan** (extends the 6-line brief in `SKILL.md`):
   - Kind, what is sold, main action.
   - Palette: 4 to 6 named hex values (ground, surface, ink, muted, accent, dark ground), plus one sentence on why it fits the trade.
   - Type: one or two families and the job of each.
   - Layout concept: one sentence plus a rough ASCII wireframe of the hero and two key sections. State the alignment (left by default).
   - Imagery: where every picture comes from (client, real UI, licensed stand-in, type only).
   - The one bold thing: the single element people should remember. Everything else stays quiet.
2. **Run the sameness test.** For each axis ask: "If I got a similar prompt for a different client, would I land here again?" If yes, that axis is a default, not a choice. Change it and write one line on what changed and why. The brief's explicit words always win, even when they ask for a look listed below as slop.
3. **Vary across projects.** Keep a one-line record of the direction in a comment at the top of the page (palette, pairing, hero type). On the next page in the same repo, change at least the hero type and the pairing.

## 3. Slop patterns and what to do instead

Each of these is fine when the brief asks for it. As an unasked default, it marks the page as generated.

| Slop default | Do instead |
|---|---|
| Warm cream ground (near `#F4F1EA`) + high-contrast serif + terracotta/clay accent (near `#D97757`) | Derive ground and accent from the client's own world; if it's a bakery, test cobalt on sand or tomato on chalk before clay |
| Near-black page with one acid-green or vermilion accent | Dark only for tech kinds; otherwise a light neutral with the client's accent |
| Broadsheet look: hairline rules everywhere, zero radius, dense columns | Separate sections by space or a full-width ground change; rules only to close rows in a list |
| SaaS card kit: identical rounded cards, one radius on everything, the same `rgba(0,0,0,.1)` shadow, gradient washes | Cards one step off the ground with a 1px line at 8–14% ink, no resting blur shadow; vary layouts between sections |
| Tracked ALL-CAPS eyebrow above every heading | No eyebrow; if a label is needed, 13px weight 500 in sentence case, and only where it carries information |
| Meta strings joined by middle dots, "WORD — fragment" labels, `→` on every link | Plain sentences; one arrow style per page, only on actions that go somewhere |
| Monospace for small labels on a non-technical site | Body face at 13–14px, weight 500 |
| One word in the headline italicised, bolded or coloured | Let size, weight and tracking carry the headline; colour inside a word at most once per page |
| 01 / 02 / 03 markers on parallel features | Numbers only when the content really is a sequence |
| Hero = huge number + small label + gradient accent | Lead with what only this client has: their product, their place, or their UI at work |
| Strip of three or four big stat figures under the hero | Put each real number in the sentence it proves; no strip unless the brief gives the facts |
| Customer-logo wall, check-icon feature lists, three polished testimonials | Proof as small exact objects from the brief: one named quote with a face, a sourced figure, real logos with permission |
| Fade-and-slide-up on every section, hover lift on every card | One orchestrated moment (load sequence or one reveal) plus hover feedback on things that link |
| Violet/lavender gradients, glassmorphism, blurred blobs | Flat grounds; colour from photos and the product. Avoid OKLCH hue ~270–330 unless it's the brand |
| Alternating left/right zigzag splits | Text left, visual right on every split, top-aligned |
| Everything centred | Left-aligned on one line; centre only a short hero head |
| Product mid-size inside a grey rounded panel on a grey ground | Product big: its long side 80–100% of the frame, or standing on the page ground at 8+ of 12 columns |
| Mood stock (forests, laptops, handshakes) instead of the subject | The real thing, or a licensed stand-in of the same kind of thing (section 7) |
| Captions under every image | No captions; credits in one footer line |
| Popups, chat bubbles, back-to-top buttons, award badges, glass nav that shrinks | One opaque fixed nav with a 1px hairline; nothing else fixed |
| Headings shaped "Short noun. Another noun." on every section | Vary: a plain sentence, a name with a claim, a verb and the thing |
| Invented figures ("3x faster", "10,000+ teams") and default names (Priya, Okafor, Acme, Lumen, Nimbus) | Only figures and names from the brief; otherwise a plainer line |

## 4. Typography

- **One family, or two that are clearly different** (one for display, one for text, each used only for its own role). No third family, and no more than four font files in total.
- **Avoid as defaults:** Inter, Roboto, Open Sans, Lato, Montserrat, Poppins, Space Grotesk, Plus Jakarta Sans, the system stack. Use them only if the project already does.
- **Pick by register** (all on Google Fonts):

| Register | Good choices |
|---|---|
| Exact, technical (dev tools, infra, security) | Geist (+ Geist Mono), IBM Plex Sans, Chivo, SUSE |
| Quiet, modern software or agency | Host Grotesk, Instrument Sans, Schibsted Grotesk, Onest, Familjen Grotesk |
| Clean geometric (fintech, data, apps) | Manrope, Urbanist, Outfit |
| Friendly consumer product or app | Bricolage Grotesque + Figtree, Gabarito + Figtree, Funnel Display + Funnel Sans |
| Broad and firm (hardware, vehicles, games) | Mona Sans (wide axis), Archivo, Sora + Figtree, Anybody + Onest |
| Trusted services (health, law, advice, schools) | Hanken Grotesk, Red Hat Display + Red Hat Text, Source Serif 4 + Libre Franklin |
| Refined editorial brand or studio | Instrument Serif + Instrument Sans, Newsreader + Hanken Grotesk |
| Warm food and homeware | Fraunces + Figtree, Lora + Nunito Sans, Besley + Albert Sans, Vollkorn + Work Sans |
| Classical (wine, bookshops, old hotels) | EB Garamond + Jost, Literata + Figtree |
| Workshops, outfitters, trades | Zilla Slab + Rethink Sans, Work Sans |

- **Weights:** headlines at 400 (product, service, place) or 500 (tech). Size and tight tracking carry them, not bold: -0.02em to -0.045em at 40px and up. Body text 400, emphasis 500. No 700/800 headlines. No light weights under 20px.
- **Scale (desktop / phone):** h1 72/38, h2 48/30, h3 28/24, lead 20/18, body 16 with 1.5–1.7 line height, small 14, labels 13. Nothing under 13px. Each level at least 1.3× the next on desktop, 1.2× on phone. One size per element type across the page.
- **Measure:** 45–75 characters, aim near 62. Serif body text gets a little more line height than sans.
- **h1:** at most three lines at every width. Test it with the longest plausible headline, not the demo one.
- **Case and emphasis:** sentence case everywhere, including labels and buttons. Italic for quotes and attributions only. Emphasise by contrast (size, weight, ink vs muted), never by marker highlights or coloured bars.
- **A heading in two tones:** one h2 may carry a muted second sentence (`Book a table tonight. <span class="muted">We hold it for 15 minutes.</span>`), but the grey part must be a full sentence, not a fragment.
- **Type as image:** when the headline is the hero, treat it as the design (very large, tight, maybe with a width axis), not as a neutral carrier.

## 5. Palette

- **Interface 90–95% neutral.** Colour comes from photographs, the product and real logos.
- **Token roles:** `--bg` (covers 55%+ of the page height), `--surface` (same hue within 20°, 6–15% darker in lightness), `--ink` (a tinted near-black, never `#000`), `--muted` (labels and meta only, 4.5:1+), `--accent` and `--accent-ink`, `--dark` (lightness ≤ 0.05 or the deepest brand shade). Body text ink at 7:1 or better.
- **One accent at most.** It marks the primary button (the only filled accent element), links, the focus ring and small state marks. Anywhere else it covers under 3% of a screen.
- **Source the accent from the client:** the logo, shopfront paint, product finish, packaging. Only invent one when there is nothing to take.
- **Choose a palette family on purpose:**

| Family | Shape | Fits | Examples (bg / ink / accent) |
|---|---|---|---|
| Light neutral, one accent | White or tinted white, near-black ink, one colour | SaaS, clinics, law, retail | `#ffffff / #111111 / #1a4be0`; `#f7f9fa / #1f3038 / #0d7480` |
| Earthy light | Warm paper or stone, brown-black ink, a muted natural accent | Cafes, hotels, wellness, workshops | `#efe9e0 / #22261f / #2e5b44`; `#f3f1ec / #1d2530 / #2c5877` |
| Two-tone | The ink is the colour; no third hue | Bakeries, restaurants, studios, law | `#e6dbc7 / #062b8a`; `#ecebe7 / #38450f`; `#e2e2e2 / #7d0c14` |
| Single field | One saturated colour as the whole ground | Agencies, consumer brands, launches | `#0034eb / #ffffff`; `#e1ac10 / #0b0b0b` |
| Flat loud | Primaries in poster blocks | Agencies, games, playful products | `#1423b8 / #ffffff / #1fc27a` |
| Dark neutral (tech only) | Near-black, off-white ink, one cool or metallic accent | AI, dev tools, hardware, games | `#0a0d14 / #e9edf3 / #5ab9fc`; `#18191b / #eff0f1 / #ff4a1f` |

- **Dark sections on light pages:** at most one, one screen tall, in the middle or later, never directly under the hero. The footer may be dark.
- **Brand band:** product and place pages may use one section in the brand's own saturated colour, in the second half, with every word on it at 7:1.
- **Grounds change only at section edges**, full width. No inset tinted box standing in for a section ground. Off tech: no gradients, grain, glass, textures or `backdrop-filter`.

## 6. Composition and layout

- **Plan the page as screens.** At 1440×900 the hero fills the first screen alone, with its main button inside it, and nothing of the next section peeks in. Size every other section to about one or two screens of content. A block under about half a screen (a quote, a logo row, a stat line, a short FAQ) merges into the section above it instead of standing alone as a strip.
- **One container for everything:** content up to 1200–1280px, side gutter 80px on desktop, 48px on tablet, 24px on phone. Header, sections and footer share the same left and right edges all the way down.
- **12-column grid, 24px gutters** (12px on phone). Every block starts on a column line; anything wider than half the container runs its full width. Card rows: first card on the left edge, last on the right, equal heights, every row full.
- **Two text lines at most:** the left edge and one split line (column 6, 7 or 8). Pick the split before building and reuse it for every split on the page.
- **Splits:** text left, visual right, tops aligned, the same way every time. On phone, text first, then the visual.
- **Spacing scale:** 4, 8, 12, 16, 24, 32, 48, 64, 96, 128. Section top padding about 120px (96 on phone); heading to content 48px (32 on phone); cards 24px apart.
- **Variety without chaos:** a card layout (2×2, bento, three-up, split card) appears at most twice per page and never in two neighbouring sections. After two visual-heavy sections, place a calm one (quote, pricing, FAQ). Keep the section scaffold (heading position, padding, ground logic) identical so readers learn it once.
- **Nesting:** two boxes deep at most (card > picture panel). Never text in a box in a box.
- **Buttons:** one primary (filled) and one secondary style per page; 44px tall (48px for the touch primary); at most two side by side; exactly one filled button per view. No ghost, gradient, shadowed or slanted buttons.
- **Nav:** fixed, opaque, one height at every scroll depth, 4–6 one-word nouns, logo on the left edge, the main action as the only button on the right edge.
- **Picture compositions** to rotate between sections (neighbours never repeat):
  - *Bleed*: heading row on the container, then one photograph across the full viewport (about 1440×560). Once per page, not right after the hero.
  - *Pair*: two photographs at the same ratio on 6+6 columns, tops level.
  - *Offset trio*: three sizes of one subject (5, 4 and 3 columns; 4:5, 1:1, 4:3), tops on one line.
  - *Detail strip*: four square close-ups on 3 columns each, hands, tools, materials.
  - *Tall and small*: a tall 4:5 photo on 6 columns, the heading top right and a small square bottom right, feet level.
  - *Split*: text beside one big picture, once per page besides any visit/contact block.
- **Hero types**, chosen by the material you actually have, not by taste:

| Hero | Use when | Rules |
|---|---|---|
| Full-bleed photograph | A strong photo with a calm, dark area | Words only on the calm part; no scrim over a busy area |
| Product on stage | A physical product with a cut-out or wide shot | Product spans about 80% of the container, no box behind it |
| Split | Software with a UI, a service with a portrait | Text on 5 columns, visual on 6, both top-aligned |
| App window | Software whose UI tells the story | Centred head, then one wide product window cut by a fade at its foot |
| Statement / type-led | No strong photograph exists | One plain sentence, very large; facts beneath |
| Editorial headline | Brand-led consumer or studio work | A 3-line headline across the container with small photo pills set into the line |
| Film frame | A real trailer or product film | Poster first; plays on click off tech, muted autoplay with a pause control on tech |

  Every hero: h1 first, at most two buttons, both above the fold at every width, no caption, nothing sliced by the fold (a picture either ends 24px above the hero's foot or clearly bleeds off it). Never a slider, an entry gate or a loader that hides the words.

## 7. Imagery

- **Source order:** the client's own → the product's real UI as live HTML → licensed stand-ins of the same kind of thing (Unsplash, Wikimedia Commons, with credits) → type alone. Never mood stock in place of the subject, never a drawn look-alike of a real logo, never AI-blob illustration as filler.
- **List every stand-in in your report** with the shot the client should replace it with. Nothing on the page apologises for missing assets; slots for a trailer, key art or screenshots look finished now.
- **Software:** one large app frame showing the product working on its own subject (a code-review tool shows a red/green diff with its Accept button). Not a generic dashboard, not only tiny fragments on coloured panels. Rewrite every name and number in a mock to the client's.
- **Physical product:** large in the hero, and large again in at least one later section. The product whole appears in at most three sections; other sections show its use (the setting fills the frame), parts close up, people with it, where it lives. Never the same view twice. Every promise in a headline is pictured ("takes four crates" shows four crates). If colours are offered, each colour appears somewhere on the page.
- **One object never carries the whole page.** Rotate the kinds of visual.
- **Photograph treatment:** one ratio per row (4:5, 4:3, 3:2 or 1:1), one light and grade across the set, no filters, duotone or halftone, nothing taller than one screen outside the hero. Text on a photo only in the hero or the closing band, on a calm dark area.
- **Icons:** third-party tools and platforms use their real marks in their own colours. Interface icons come from one set at one stroke weight.
- **Words stay live text**, never baked into images.

## 8. Section blueprints for landing pages

Tell it as a story: what it is, show it, prove it, let people explore, close with the action. Each section holds one idea, one h2 and a real picture; two picture-less sections are never neighbours. Use one label for the main action and repeat it exactly everywhere it appears: nav, hero, closing section and any mobile action bar.

| Kind | Section order (brackets = optional) |
|---|---|
| Software | Hero [docked logo row] · app frame (product big, section 2 or 3) · 2–3 feature sections in different layouts · [integrations as a hub diagram] · [one named quote] · [pricing] · FAQ · close + footer |
| Game | Hero (name + genre in the h1, launch status) · [trailer frame] · the world, full bleed · what you do (3–5 screenshots, one verb each) · platforms and editions with real store marks · [press lines] · close with wishlist/pre-order |
| Physical product | Hero (product big) · the range within the first three sections · 2–3 single-benefit sections, each a different composition · specs as rows · proof from the brief · [FAQ, ≤5] · order section · close |
| Service | Hero · services list (one line each, "from" prices if given) · work (3–6 project photos) · how it works (real steps) · people at work · proof · [prices] · booking form with address · close |
| Place | Hero (full-bleed daylight photo, words below) · visit block on screen two (address, hours, directions) · the offer (menu, rooms, goods as text with prices) · the place (a composition from section 6) · [booking] · close + footer with address |

- **Copy that belongs to the direction:** the h1 says what it is and who or where it's for, in 2–9 words ("Payroll app for restaurant teams", "Bakery on Mill Street, Leith"); one hard fact on the first screen; every heading contains a noun; buttons are a verb plus an object. Facts come from the brief only; an empty fact means a shorter page, not an invented one.
- **Cut on sight:** delve, elevate, unlock, seamless, effortless, cutting-edge, world-class, powerful, robust, "in today's fast-paced world", "say goodbye to", "join thousands of", "X made simple". Replace each with the fact it was standing in for.

## 9. Matching a reference site's design language

1. **Extract.** `npx designlang <url> --screenshots` (add `--dark` for the dark scheme, `--depth 3` to crawl several pages, `--wait 3000` for client-rendered apps). Read `design-extract-output/*-design-language.md` first; it summarises palette, type, spacing base, radii, shadows, components and a WCAG score.
2. **Import tokens, not markup.** Take `*-variables.css` or `*-tailwind.config.js` (or `*-shadcn-theme.css` for shadcn projects) into the project's token layer, then rename to semantic roles (`--bg`, `--ink`, `--accent`), not raw hex names.
3. **Clean the extraction:** merge near-duplicate colours, snap spacing to the nearest step of the scale, keep at most two families, and fix any failing contrast pair instead of inheriting it.
4. **Fallback without designlang:** open the page in `playwright-cli`, run `getComputedStyle` on `body`, `h1`–`h3`, `p`, `a`, `button`, the nav and two cards. Record family, size, weight, line height, letter spacing, colours, radius, shadow and padding. Count frequencies to find the real scale. Screenshot at 1440 and 390 for proportion.
5. **Take** tokens, proportions, rhythm, density and how type and colour behave. **Never take** the reference's code, copy, photographs, logo or signature effect.
6. **Compare your build** against the reference and close the gaps that matter (type scale, ground colours, radius, spacing rhythm). `npx designlang diff <url-a> <url-b>` compares two public URLs; for a local build, run designlang (or `getComputedStyle`) on both and compare the token files side by side.
7. A brand named without a URL: use its official site as the reference; if there is none, ask once.

## 10. The look-and-fix loop

1. Shoot each viewport in screen-sized tiles (scroll by one viewport height per shot), not only one full-page image, at 1440×900, 1024×768, 768×1024 and 390×844.
2. Read every tile against these questions:
   - Within five seconds, can you tell what is sold, to whom, and what to click?
   - Does each tile show one section? Does any heading or picture from the next section peek in?
   - Is anything sliced by a tile edge, cut by the fold, overlapping or off the container edges?
   - Is any section more than half empty, or a short block floating alone?
   - Do two neighbouring sections share a layout? Does one object appear in more than three sections?
   - Is text sitting on a busy part of a photo? Is the h1 more than three lines, or ending on one orphan word?
   - Is there more than one filled button in view, or a third button style?
   - Squint: does the hierarchy hold (h1, then main picture, then button)?
   - Which element looks like a template? Name it and change it.
   - Remove one accessory: which decoration can go without loss?
3. Stress the hero: replace the h1 with the longest plausible version and re-shoot.
4. Fix, re-shoot, re-read. Cap it at three rounds; anything still open goes in the report.

## Pre-ship checklist

- [ ] Page kind written down; effects and dark grounds only if the kind allows them
- [ ] Plan passed the sameness test, with the changed axes noted
- [ ] One or two families, none from the avoid list unless the project already uses them; headlines at 400–500 with tight tracking
- [ ] 4–6 colour tokens, one accent, interface 90–95% neutral, no unasked violet
- [ ] Hero alone on the first screen at every width, main button above the fold, h1 ≤ 3 lines
- [ ] Equal left and right edges everywhere; at most two text alignment lines
- [ ] No layout used in two neighbouring sections; no card layout more than twice
- [ ] Every section shows the real thing; stand-ins listed for the client
- [ ] None of the slop patterns in section 3 unless the brief asked for them
- [ ] Main action label identical everywhere; no invented figures, quotes or names
- [ ] Reference site (if any) matched by tokens, with nothing copied
- [ ] Every screenshot tile read and fixed, three rounds at most
