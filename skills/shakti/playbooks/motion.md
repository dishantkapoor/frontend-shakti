# Motion playbook

Distilled from the official [GSAP skills](https://github.com/greensock/gsap-skills) and the motion principles of [transitions.dev](https://transitions.dev). If one of those skills is installed, follow it; this playbook is the baseline when it isn't.

Durations and easings below refer to the fallback tokens in [../references/routing.md](../references/routing.md) (`--dur-instant` 100ms, `--dur-fast` 150ms, `--dur-base` 220ms, `--dur-slow` 320ms, `--ease-out`, `--ease-in`, `--ease-in-out`). If the project already has motion tokens, use those instead.

## 1. Decide whether it should move at all

Motion earns its place when it does one of these jobs:
- **Explains a change of state**: where the menu came from, where the deleted row went, which tab is now active.
- **Confirms an action**: a press, a save, a successful payment.
- **Directs attention once**: a new toast, a validation error, the hero headline on first load.
- **Keeps continuity**: the same object moving between two layouts or pages.

Motion hurts when it:
- Delays a task. Nothing the user waits on repeatedly (menus, tabs, route changes) should take more than ~300ms.
- Moves things the user is trying to read or click.
- Loops forever in the reading area. Anything that moves for more than 5 seconds on its own needs a pause control (WCAG 2.2.2).
- Is applied to every element. Pick one or two signature moments per page; everything else gets quiet state transitions.
- Flashes more than 3 times a second (WCAG 2.3.1). Never.

Frequency rule: the more often a user sees an animation, the shorter and smaller it must be. A hero reveal seen once can take 600–900ms; a dropdown opened 50 times a day gets 150–220ms.

## 2. Pick the tool

| Need | Use | Why |
|---|---|---|
| Hover, focus, press, open/close of one element, colour change | **CSS transitions** on a class or data attribute | Zero JS, interruptible by default, runs off the main thread for transform/opacity |
| Entry from `display: none` (popover, `<dialog>`, toast) | CSS `@starting-style` + `transition-behavior: allow-discrete` | Native enter and exit without timers (Baseline 2024) |
| Looping loaders, shimmer, spinners | CSS `@keyframes` | No JS, easy to disable under reduced motion |
| Sequences of 3+ steps, choreography, runtime control (pause, reverse, seek), values computed in JS | **GSAP timeline** | Position parameter, labels, reversible |
| Scroll-linked progress, pinning, scrub, parallax | **GSAP ScrollTrigger** | CSS `animation-timeline: view()` is not in every engine yet; use it only behind `@supports` with a static fallback |
| Layout changes (reorder, grid ↔ list, expand into detail) | **GSAP Flip** or a View Transition | Animates between two layouts without animating width/height |
| Route changes and shared-element moves | **View Transitions API** (`document.startViewTransition`, `view-transition-name`) | The browser snapshots old and new states; same-document works in current engines, cross-document is progressive enhancement |
| Pointer followers, drag, inertia | `gsap.quickTo`, Draggable + InertiaPlugin | Reuses one tween instead of creating one per event |

- If the project already uses a motion library (Motion/Framer Motion, React Spring, Vue `<Transition>`), use it. The timing rules below still apply.
- Don't add GSAP for a single fade. Don't hand-roll timelines with chained `setTimeout` or CSS `transition-delay` when GSAP is already present.

## 3. Timing and easing rules

**Durations by surface size and frequency**
- Press feedback, hover colour: 80–120ms (`--dur-instant`).
- Tooltips, toggles, small icon swaps, any close: 120–160ms (`--dur-fast`).
- Dropdowns, tabs, popovers, cards: 180–250ms (`--dur-base`).
- Modals, drawers, sheets, page sections: 250–350ms (`--dur-slow`).
- One-off emphasis (hero text, success moment): 400–700ms. Above ~800ms only for scroll-scrubbed or ambient motion.

**Open/close asymmetry**
- Entrances can take their time; exits should be quick so the user can move on. Make a close 30–40% shorter than its open (dropdown 220ms in, 150ms out).
- The entrance carries the travel, scale and blur. The exit can drop the travel and just fade and shrink slightly, so dismissed content doesn't fly across the screen.
- Overshoot (`back.out`, bouncy cubic-beziers) belongs to small, celebratory entrances only: a badge, a like, a toggle thumb. Never on a close, never on large surfaces, never on text.
- Some motions are one reversible gesture, not an open/close pair: sliding tab indicators, accordions, side-by-side page slides, icon and text swaps. Give them the same duration and easing both ways.

**Hover in vs hover out**
- Hover-in is quick and direct (100–200ms, ease-out) so the UI feels responsive.
- Hover-out may be slightly longer and softer, so the element settles back rather than snapping. It is the one case where the return can be the more elaborate half.
- Never delay a hover-out or a close. Dismissal must start on the next frame.
- Gate hover effects with `@media (hover: hover) and (pointer: fine)` so touch devices don't get stuck hover states.

**Stagger**
- 30–60ms per item for small items, up to ~80ms for a handful of large ones.
- Keep the total stagger (offset × items) under ~300ms. For long lists, stagger only the first 6–8 visible items and show the rest together, or use GSAP's `stagger: { amount: 0.3 }` so the total is fixed regardless of count.
- Don't stagger menu items or table rows the user wants to read immediately.

**Intent delays**
- Use a delay only to filter accidental triggers (a tooltip waits 80–300ms so a passing cursor doesn't fire it) or to sequence two related things.
- Once one tooltip in a group is open, show its neighbours with no delay and move the bubble rather than re-popping it.
- If something feels late, shorten the duration before you add or remove delay. Never use delay to pad a slow animation.

**Easing**
- Entering: a strong ease-out (`--ease-out`, `power3.out` in GSAP). Leaving: `--ease-in`, or the same ease-out at a shorter duration. Moving from A to B on screen: ease-in-out.
- Linear only for loops (spinners, shimmer) and anything scrubbed to scroll.
- Avoid the browser default `ease` and `ease-in` on entrances; they feel sluggish at the start.
- Share one curve between CSS and GSAP: `CustomEase.create("ui-out", "0.22, 1, 0.36, 1")` so both match `--ease-out`.

**Distance, scale, blur**
- Travel small: 4–8px for in-place swaps and page slides, 8–16px for toasts and reveals. Above ~40px reads as sluggish for anything but a full drawer or sheet, which should travel its own width.
- Start scale for surfaces is 0.95–0.98 (bigger surface, further from 1). Below 0.9 reads as a zoom, not a UI surface appearing.
- A 2–4px blur can soften a swap or slide. Never blur a plain fade or a colour change, and never blur large areas (blur is expensive to paint).
- Set `transform-origin` to where the surface comes from: the trigger corner for a dropdown, the centre for a modal, the bottom edge for a toast.

**Audit by purpose, not by number.** When tuning an existing value, first name what the motion does (modal close, tab slide, tooltip appear), then apply the rule for that job. A 300ms modal close is wrong because closes should be fast, not because it is near some token. If a value's job matches no rule, leave it alone.

## 4. Recipes in words

Each recipe: honour reduced motion (see section 7), animate only `transform`, `opacity` and (sparingly) `filter`, and make it interruptible: re-opening mid-close must start from the current state, not jump.

- **Dropdown / popover**: grows from the trigger. Origin at the trigger's corner (Radix and similar libraries expose a transform-origin CSS variable; use it). Open: opacity 0→1, scale ~0.97→1, 4px travel toward the trigger, `--dur-base`, ease-out. Close: `--dur-fast`, less scale change, no travel. Keep the element mounted until the exit ends (a `closing` state removed after the close duration), and reset to the pre-open values afterwards so the next open doesn't start from the closing pose.
- **Modal / dialog**: backdrop and panel are separate layers. Backdrop fades only. Panel scales from ~0.96 and fades, centred origin, `--dur-slow` in, about 60% of that out. Move focus into the dialog when the open starts, not when it finishes, and return focus to the trigger on close. With native `<dialog>`, use `@starting-style` and `allow-discrete` on `display` and `overlay`.
- **Toast**: enters from the screen edge it lives on, 8–16px travel plus fade, slower in than out. Stack new toasts on top and push older ones back with a small scale and offset. Auto-dismiss after at least 5s, pause the timer on hover and focus, announce with `aria-live="polite"`, and allow swipe-to-dismiss on touch.
- **Tabs / segmented control**: one indicator element slides with `translateX` plus width or `scaleX`, same timing both directions (`--dur-base`). Write the indicator's first position with transitions disabled (set, force a reflow, restore), and again on resize, or it animates in from 0. Swap panel content instantly or with a 100–150ms fade; don't slide panels sideways for tabs.
- **Accordion / disclosure**: animate `grid-template-rows: 0fr → 1fr` on a wrapper whose single child has `overflow: hidden` and `min-height: 0`. Put padding on the inner child, never the grid track, or a strip stays visible when closed. Rotate or flip the chevron with `transform`, not by morphing its path. Same duration both ways. Avoid animating `height: auto` with JS measuring.
- **Page / route transition**: short (200–300ms), small offset (≤ 8–12px) plus fade, direction meaningful (forward slides left, back slides right). Animate the page sections, not the scrolling container. Use the View Transitions API where supported; give shared elements (a card that becomes the detail header) a unique `view-transition-name`. Never block navigation on the animation, and reset scroll before the new page animates in.
- **Skeleton and shimmer**: the skeleton has the exact size and slot of the real content, so the swap causes zero layout shift. Pulse opacity slowly (1–1.5s loop, ease-in-out) or sweep a gradient with `transform`/`background-position`, linear. Don't show a skeleton for loads under ~200ms. When data arrives, cross-fade skeleton out and content in over 250–400ms. Set `aria-busy="true"` on the region while loading. Reduced motion: a static placeholder, no shimmer.
- **Number change**: use `font-variant-numeric: tabular-nums` so the width doesn't jitter. For frequent updates (dashboards, tickers) animate only the digits that changed, a small fade plus 0.1–0.2em shift up when the value rises and down when it falls. Reserve rolling counters and bounce for rare, meaningful events (a reward, a milestone). Count-ups on marketing stats play once, when scrolled into view, and the final number must be in the HTML for crawlers and screen readers.
- **Error feedback**: one short horizontal shake (a few px, under ~400ms total) plus a colour change and a visible message. The shake is never the only signal. Keep the shake class separate from the error class so it can replay without flickering the error state.
- **Text swap and icon swap**: cross-fade the old and new in the same slot with a tiny 2–4px vertical offset or a slight scale and blur; ~150ms for text, ~200–250ms for icons.
- **"AI is generating" reveals**: a special moment, not a loading state. Use it once, when a result arrives, on a component larger than ~120px. Run it after fonts and images have loaded and the element has its final size. Show a normal skeleton while waiting. Reduced motion: a plain 200ms fade.

## 5. GSAP essentials (3.13+, every plugin free from the public `gsap` package)

**Setup.** `npm install gsap` (plus `@gsap/react` for React). Never add a GreenSock auth token, `.npmrc` or private registry: those instructions are obsolete. Register every plugin once, at app level, before first use:

```js
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
```

**Tweens.** `to` (current → target), `from` (target → current, good for entrances), `fromTo` (explicit, safest for replays), `set` (instant). Use transform aliases (`x`, `y`, `xPercent`, `scale`, `rotation`), not `left`/`top` or a raw `transform` string. Use `autoAlpha` instead of `opacity` so hidden elements also get `visibility: hidden` and stop catching clicks. Use `clearProps` when CSS should take over after the tween. Set `overwrite: "auto"` on tweens that can fire repeatedly on the same property (hover handlers).

**Timelines and the position parameter.** Sequence with a timeline, never with chained `delay`s. Put shared duration and ease in `defaults`.

```js
const intro = gsap.timeline({ defaults: { duration: 0.5, ease: "power3.out" } });
intro
  .from(".hero-title", { y: 24, autoAlpha: 0 })
  .from(".hero-sub", { y: 16, autoAlpha: 0 }, "-=0.3")   // overlap the previous by 0.3s
  .from(".hero-cta", { y: 8, autoAlpha: 0 }, "<0.1")     // 0.1s after the previous one starts
  .addLabel("ready");
```

Position cheat sheet: `1` absolute second; `"+=0.2"` after the end; `"-=0.2"` overlap; `"<"` with the previous start; `">"` at the previous end; `"label+=0.1"`. For open/close UI, build one paused timeline and drive it: `open ? tl.timeScale(1).play() : tl.timeScale(1.6).reverse()` gives a faster close and handles interruption for free.

**ScrollTrigger.**
- Attach `scrollTrigger` to a timeline or a top-level tween, never to a tween nested inside a timeline.
- Use `scrub` (true, or 0.3–1 for smoothing) or `toggleActions`, not both. Scrubbed tweens use `ease: "none"`; a fake horizontal scroll must use `ease: "none"` or scroll and position drift apart.
- Pin a wrapper and animate its children; never animate the pinned element itself. Keep `pinSpacing` on unless you handle layout. A pinned element inside a transformed ancestor breaks `position: fixed`; remove the transform or use `pinReparent`.
- Create triggers in page order (top to bottom). When they are created out of order (async sections), set `refreshPriority` so they refresh in page order.
- Positions are measured once. Call `ScrollTrigger.refresh()` after anything that changes layout above or around a trigger: fonts loaded (`document.fonts.ready`), images without reserved size, data-driven content, accordions. Resize is handled automatically (debounced); don't add your own resize refresh.
- Use function values plus `invalidateOnRefresh: true` for distances that depend on viewport size.
- For many reveal-on-enter items, use one `ScrollTrigger.batch()` with a stagger instead of one trigger per element. Use `once: true` for reveals that shouldn't replay.
- Remove `markers: true` before shipping.

```js
const track = document.querySelector(".story-track");
gsap.timeline({
  defaults: { ease: "none" },
  scrollTrigger: { trigger: ".story", pin: true, start: "top top", end: "+=150%", scrub: 0.5, invalidateOnRefresh: true },
}).to(track, { x: () => -(track.scrollWidth - window.innerWidth) });
```

**Plugins worth knowing.** Flip (`Flip.getState()` → change the DOM → `Flip.from(state, { duration, ease, absolute: true })`) for reorders and layout changes. SplitText (`SplitText.create(el, { type: "lines,words", mask: "lines", autoSplit: true, onSplit: self => gsap.from(self.lines, {...}) })`): split only what you animate, split after fonts load, return the animation from `onSplit`, keep the default `aria: "auto"`, revert when done. Draggable + InertiaPlugin for drag with momentum. Observer for swipe and wheel gestures. ScrollToPlugin for animated anchor scrolling (jump instantly under reduced motion). DrawSVG and MorphSVG for strokes and shape morphs. CustomEase to share token curves. ScrollSmoother only when explicitly asked: it changes native scrolling, so disable it on touch and reduced motion. GSDevTools is for development only; never ship it. Useful `gsap.utils`: `toArray`, `clamp`, `mapRange`, `snap`, `wrap`, `selector(scope)`.

**matchMedia for breakpoints and reduced motion.** Everything created inside a handler is reverted automatically when its query stops matching. Don't nest `gsap.context()` inside it.

```js
const mm = gsap.matchMedia();
// The handler runs when ANY condition matches, so include one that covers every default visitor.
mm.add({ motionOK: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 768px)" }, (ctx) => {
  const { motionOK, wide } = ctx.conditions;
  if (!motionOK) { gsap.set(".reveal", { autoAlpha: 1 }); return; } // final state, no movement
  gsap.from(".reveal", { y: wide ? 32 : 16, autoAlpha: 0, stagger: 0.05,
    scrollTrigger: { trigger: ".reveal-group", start: "top 80%", once: true } });
});
// on teardown: mm.revert();
```

**React and Next.js.** Use `useGSAP` from `@gsap/react`, not bare `useEffect`. Always pass `scope` so class selectors stay inside the component. Animations created inside the hook are reverted on unmount (ScrollTriggers and SplitText included). Wrap anything created later, in event handlers or callbacks, with `contextSafe`, and remove listeners you add. Pass `dependencies` (plus `revertOnUpdate: true` if the whole setup should rebuild). GSAP runs only on the client: in the App Router, put it in a `"use client"` component and never call `gsap` or `ScrollTrigger` at module top level during server render.

```jsx
const root = useRef(null);
const { contextSafe } = useGSAP(() => {
  gsap.from(".card", { y: 16, autoAlpha: 0, stagger: 0.04 });
}, { scope: root });
const nudge = contextSafe((e) => gsap.to(e.currentTarget, { scale: 0.97, yoyo: true, repeat: 1, duration: 0.1 }));
```

If you must use `useEffect`, create a `gsap.context(() => {...}, rootRef)` and return `() => ctx.revert()`.

**Vue, Nuxt, Svelte, Astro.** Same rule everywhere: create after the DOM exists, scope to the component root, revert on destroy.
- Vue 3: in `onMounted`, `ctx = gsap.context(() => {...}, rootRef.value)`; in `onUnmounted`, `ctx?.revert()`. Refresh ScrollTrigger after `nextTick` when async content lands. Nuxt: register plugins once in a plugin or composable, client side only, and lazy-load rarely used plugins with dynamic `import()`.
- Svelte: `bind:this={root}`, then in `onMount` create the context and return `() => ctx.revert()` (in Svelte 5 an `$effect` with a returned cleanup works the same way).
- Astro with view transitions: set up on `astro:page-load` and revert on `astro:before-swap`, or animations pile up across navigations.

## 6. Performance

- Animate only `transform` and `opacity` for anything that moves. `width`, `height`, `top`, `left`, `margin`, `padding` trigger layout every frame. For size changes use Flip, a scale transform, or the grid-rows trick.
- To animate a shadow, fade the opacity of a pseudo-element that carries the larger shadow instead of animating `box-shadow`.
- Never write `transition: all`. List the exact properties so unrelated style changes don't animate.
- `will-change: transform` only on elements that are about to animate or animate constantly; remove it when done. Applying it everywhere wastes GPU memory and can blur text.
- Batch DOM reads before writes. Reading `offsetWidth` or `getBoundingClientRect()` between style writes forces a layout each time (layout thrashing). Measure everything first, then animate.
- Reuse tweens: `gsap.quickTo` for pointer followers, one timeline per component rather than new tweens per frame, `stagger` instead of many tweens with manual delays.
- Pause or kill what isn't visible: off-screen loops, inactive tabs, unmounted routes. Use `toggleActions` or an IntersectionObserver.
- Keep heavy work (WebGL, canvas, large SplitText runs) out of the LCP element, lazy-load it, and give it a static fallback.
- Never block input: a click handler should start its animation in the same frame and do any heavy work after (INP ≤ 200ms).
- Test with 4× CPU throttling and on a mid-range phone. If it drops frames there, simplify before you optimise.

## 7. Reduced motion

- Honour `prefers-reduced-motion: reduce` in every CSS file that animates and in every GSAP setup (`gsap.matchMedia`).
- Reduced means **less**, not **broken**. Replace travel, scale, parallax, scrub and pinning with an instant change or a short opacity fade (≤ 150ms). Keep state feedback (a checked box still looks checked).
- Turn off autoplaying loops, shimmer, parallax, smooth-scroll libraries and animated scrolling. Render scroll stories as static stacked sections.
- Content must be fully visible and readable without JS and without animation. If CSS pre-hides elements for a reveal, scope that rule to a class JS adds, so a script failure doesn't leave the page blank.

## 8. Auditing and polishing existing motion

1. **Inventory.** Search for `transition`, `animation`, `@keyframes`, `cubic-bezier`, Tailwind `duration-`/`ease-`/`animate-` classes and arbitrary values, inline styles, `gsap.`, `ScrollTrigger`, `motion.` and `startViewTransition`.
2. **Classify each by job** (dropdown open, modal close, tab slide, hover, reveal, loader). Then check it against section 3: open vs close, hover in vs out, stagger total, delays, distance, scale, easing.
3. **Unify.** Replace scattered literal values with the project's motion tokens. Same job, same value, everywhere.
4. **Watch it slowly.** Use the DevTools Animations panel at 10–25% speed. Look for jumps at the start, a pop at the end, elements animating from the wrong origin, and content shifting.
5. **Abuse it.** Toggle fast, double-click, open while closing, resize mid-animation, navigate away mid-animation. Nothing should jump, stack or leak.
6. **Check accessibility.** Emulate reduced motion, tab through with a keyboard (focus must move with the surface), check CLS stays ≤ 0.1.
7. **Report** each change as `file:line — job: old → new — reason`. Keep the diff to motion values only.

## Common mistakes

- `transition: all`, or animating `width`/`height`/`top`/`left` for movement.
- Closes as slow as opens; bouncing a close; delaying a dismissal.
- Staggering 20 items at 100ms each (2s before the last one shows).
- Removing the closing state too early or never resetting it, so the next open starts from the wrong pose.
- Forgetting a forced reflow (`void el.offsetWidth`) between removing and re-adding a class, so the animation doesn't replay.
- Animating the container instead of its parts (the trigger instead of the badge dot, the scroller instead of the pages).
- Tabs indicator animating in from 0 on first paint.
- Padding on an accordion's grid track; morphing SVG paths with CSS `d:` (Chromium only).
- GSAP: ScrollTrigger on a nested tween; scrub plus toggleActions; animating the pinned element; easing on a scrubbed horizontal scroll; no `refresh()` after fonts, images or async content; triggers created out of order without `refreshPriority`; `markers` or GSDevTools left in production.
- GSAP: unscoped selectors in components; no cleanup on unmount; running GSAP during SSR; registering plugins inside a component that re-renders; stacking several `from()` tweens on one property without `immediateRender: false` on the later ones.
- SplitText before fonts load, splitting into chars when you animate lines, never reverting.
- Skeletons that don't match the final layout (CLS), or that flash for 50ms on fast loads.
- Reduced motion handled by deleting the content's visibility, or not handled at all.

## Pre-ship motion checklist

- [ ] Every animation has a job (explain, confirm, direct, connect); at most one or two signature moments per page.
- [ ] Durations fit the surface and frequency; repeated UI is ≤ 250ms; closes are faster than opens; reversible gestures are symmetric.
- [ ] Easing: ease-out in, faster or ease-in out, linear only for loops and scrub, no overshoot on closes or large surfaces.
- [ ] Stagger total ≤ ~300ms; no delay on closes or hover-out; intent delays only on tooltips and deliberate sequences.
- [ ] Only `transform`, `opacity` (and small `filter` blurs) animate; no `transition: all`; `will-change` is temporary.
- [ ] Interrupting any animation (reopen mid-close, fast toggles, resize) causes no jump.
- [ ] `prefers-reduced-motion` handled in CSS and in `gsap.matchMedia`; content readable with no JS and no motion; auto-moving content over 5s has a pause control.
- [ ] GSAP: plugins registered once, scoped and cleaned up (`useGSAP` / `ctx.revert()` / `mm.revert()`), client-only, triggers refreshed after layout changes, no markers or GSDevTools.
- [ ] No layout shift from skeletons, reveals or pins (CLS ≤ 0.1); heavy effects lazy-loaded and out of the LCP element.
- [ ] Checked in a real browser at 10–25% speed, with 4× CPU throttling, on mobile width, and with reduced motion emulated; console clean.
