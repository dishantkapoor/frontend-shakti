# React Bits: animated components for signature moments

[React Bits](https://reactbits.dev) is an open-source library of animated React components (text effects, backgrounds, cursors, menus, cards, galleries, loaders). If a dedicated `react-bits` skill is installed, follow that skill. Otherwise use these notes.

## Install

React Bits publishes every component to a shadcn-compatible registry:

```bash
npx shadcn@latest add @react-bits/<Component>-<TS|JS>-<TW|CSS>
# e.g. npx shadcn@latest add @react-bits/SplitText-TS-TW
```

- `TS` or `JS`: does the project have a `tsconfig.json`?
- `TW` or `CSS`: does the project use Tailwind CSS?
- The shadcn CLI needs a `components.json`. If the project doesn't have one, run `npx shadcn@latest init` first, with the user's agreement.
- Check exact component names on reactbits.dev. If an install 404s, the name is wrong.

## Use them well

- **One or two per page**, on moments that matter: the hero headline, the hero background, one feature grid. A page where everything moves feels like a template.
- **Re-theme to the tokens.** Replace demo colours, fonts and radii with the project's tokens before showing anyone.
- **Client only.** Components use hooks, so wrap them in a `"use client"` boundary in the Next.js App Router.
- **WebGL and canvas backgrounds** (aurora, particles, shaders) are heavy. Load them with `next/dynamic` and `{ ssr: false }` (or `React.lazy`), show a static gradient or image fallback, and keep them out of the LCP element.
- **Reduced motion.** When `prefers-reduced-motion: reduce` is set, render the static end state. Text must stay readable without the animation.
- **Check the bundle.** Many components pull in `gsap`, `motion`, `three` or `ogl`. Mention any big new dependency to the user.
