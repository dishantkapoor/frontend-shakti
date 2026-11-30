# Component checklist: every component, every time

Go through this for each component you build or change. Skip a line only when it truly doesn't apply (a static footer has no loading state), not because it's inconvenient.

## States
- [ ] Default
- [ ] Hover (on pointer devices only: `@media (hover: hover)`)
- [ ] Focus-visible, with a clearly visible ring that has 3:1 contrast against what's around it
- [ ] Active or pressed
- [ ] Disabled: looks disabled, can't be activated, and explains why if it isn't obvious
- [ ] Loading: a skeleton or spinner that keeps the layout stable, and `aria-busy` where it fits
- [ ] Empty: says what to do next, not just "No data"
- [ ] Error: says what happened and how to fix it, and is linked to the field with `aria-describedby`
- [ ] Success or confirmation, where the action needs one
- [ ] Selected, checked or expanded state, exposed to assistive tech (`aria-selected`, `aria-checked`, `aria-expanded`)

## Content
- [ ] Very long text: a 60-character name, a German word, a URL. It wraps or truncates on purpose.
- [ ] Very short or missing text
- [ ] Many items and zero items
- [ ] Images that are slow, missing, very tall or very wide
- [ ] Numbers, dates and currency formatted for the locale (`Intl.*`)
- [ ] Copy is real, specific and in the product's voice. No lorem ipsum.

## Layout and responsive
- [ ] Works from 320 px to 1920 px+ with no horizontal scroll
- [ ] Touch targets are at least 24 × 24 px (aim for 44 × 44 on primary actions)
- [ ] Uses tokens for spacing, colour, radius and type, with no magic numbers
- [ ] Container queries or fluid sizing where the component can live in different widths
- [ ] Dark mode, if the project supports it, checked separately and not just inverted
- [ ] Right-to-left safe where the product needs it (logical properties: `margin-inline`, `inset-inline`)

## Accessibility
- [ ] Semantic element first (`button`, `a`, `nav`, `dialog`, `label`); ARIA only to fill gaps
- [ ] Accessible name on every control; icon-only buttons have `aria-label`
- [ ] Fully keyboard operable: Tab, Shift+Tab, Enter, Space, Escape, and arrow keys inside composite widgets
- [ ] Focus is managed: moves into dialogs, returns on close, is never lost to `<body>`
- [ ] Not conveyed by colour alone
- [ ] Changes are announced when needed (`aria-live` for toasts and async results)
- [ ] Images have useful `alt` text, or `alt=""` when decorative

## Motion
- [ ] Animates only `transform`, `opacity` (and `filter` sparingly)
- [ ] Durations and easings come from the motion tokens
- [ ] Exits are faster than entrances
- [ ] `prefers-reduced-motion: reduce` gets an instant or cross-fade version
- [ ] Nothing loops forever unless it shows progress

## Performance
- [ ] No layout shift: images and embeds have `width`/`height` or `aspect-ratio`
- [ ] Heavy parts (charts, editors, WebGL) are lazy-loaded
- [ ] Lists of 100+ items are virtualised or paginated
- [ ] No unnecessary re-renders from unstable props or context (React)

## Code
- [ ] Typed props with sensible defaults; no `any`
- [ ] Composition over configuration: slots or `children` instead of 15 boolean props
- [ ] Matches the project's file, naming and styling conventions
- [ ] Has a test covering its main behaviour and at least one edge state
