# React engineering playbook

Distilled from Vercel's [agent skills](https://github.com/vercel-labs/agent-skills) (React best practices, composition patterns, View Transitions, React Native) and the official [shadcn/ui skill](https://github.com/shadcn-ui/ui). If one of those skills is installed, follow it; this playbook is the baseline when it isn't.

Sections run from highest to lowest impact. Fix waterfalls and bundle weight before you touch memoization. First check the project's React and Next.js versions (`package.json`, `next.config.*`), and check whether React Compiler is on. Several rules below depend on those answers.

## 1. Eliminate waterfalls (critical)

A waterfall is one `await` waiting for another when the two don't depend on each other. Each one adds a full round trip, and they hurt more than anything else on this page.

- **Run independent async work together with `Promise.all`.** Three sequential awaits cost three round trips; run in parallel they cost one.
- **Start promises early and await them late.** In route handlers, Server Actions and pages, kick off every fetch you can at the top, then await each one only where its value is needed.
- **Chain dependent work per promise, not per batch.** If `profile` needs `user` but `settings` doesn't, start `settings` right away and hang `profile` off `user` with `.then`. Don't wait for the whole first batch to finish.
- **For lists, chain the nested fetch inside each item's promise.** `ids.map(id => getOrder(id).then(o => getCustomer(o.customerId)))` stops one slow order from holding up every customer lookup.
- **Put `await` inside the branch that uses the value.** An early return shouldn't pay for data it never reads. Check cheap synchronous conditions (props, request data) before you await a flag or a remote check.
- **Stream with Suspense instead of awaiting at the top of the page.** An `await` at the top of a page blocks the whole layout. Move the fetch into the component that needs it and wrap that component in `<Suspense>` with a skeleton the same size as the content. Keep above-the-fold, SEO-critical or layout-deciding data outside Suspense.
- **Split async Server Components into siblings.** A parent that awaits before rendering an async child makes the child wait. Two async siblings, or an async child passed in as `children`, fetch at the same time.

```ts
const userP = getUser(id);                        // starts now
const settingsP = getSettings();                  // starts now, independent
const profileP = userP.then((u) => getProfile(u.handle));
const [user, settings, profile] = await Promise.all([userP, settingsP, profileP]);
```

## 2. Keep the client bundle small (critical)

- **Start every component as a Server Component.** Add `"use client"` only to the smallest leaf that needs state, effects, event handlers or browser APIs. Everything that file imports ships to the browser.
- **Pass server-rendered UI into client components as `children` or other props.** A client `Tabs` or `Modal` can wrap server-rendered content without turning that content into client code.
- **Avoid barrel imports from large libraries.** A package's index file can pull in thousands of modules. In Next.js, list the package in `experimental.optimizePackageImports` (many popular icon and UI libraries are already optimized by default). Elsewhere, import from the specific subpath, after checking the subpath ships types.
- **Lazy-load heavy, below-the-fold or on-demand UI** (editors, charts, maps, WebGL) with `next/dynamic` or `React.lazy`. `ssr: false` only works inside a client component file. Calling it from a Server Component throws.
- **Load analytics, chat widgets and error trackers after hydration.** Use `next/script` with `strategy="afterInteractive"` or `"lazyOnload"`, or a dynamic import. Plain `<script>` tags need `async` or `defer`.
- **Import feature code only when the feature switches on.** Call `import()` when the user opens the panel or the flag is true, and also on hover or focus of the trigger so the click feels instant.
- **Keep import and file paths static.** `import(map[key])` with a variable string, or `path.join(cwd, variable)`, makes the bundler and Next.js file tracing include everything that might match. Use a map of `() => import('./x')` functions, or literal paths in each branch.

## 3. The server boundary: safety and payload (high)

- **Authenticate and authorize inside every Server Action.** A `"use server"` function is a public POST endpoint. Middleware, layout checks and hidden buttons don't protect it. Validate the input (for example with zod), check the session, check ownership, and only then write.
- **Send client components only the fields they render.** Every prop that crosses into a client component is serialized into the HTML and the RSC payload. Pass `name`, not the 40-field `user` row. Never pass secrets.
- **Don't send the same data twice under different props.** Serialization deduplicates by reference, so `items` and `items.filter(...)` both go over the wire. Send the source once and derive the rest on the client, unless the derivation is expensive.
- **Never keep request data in module-level variables on the server.** Concurrent renders share the module, so one user's data can leak into another user's response. Pass request data down as props, or read it through `React.cache` helpers.
- **Mark server-only modules with `import 'server-only'`.** The build then fails if a database client or secret-reading file gets pulled into a client bundle.
- **Load static assets once at module level.** Fonts for OG images, templates and config files can be read when the module first loads. Don't read them on every request.
- **Move logging, analytics and webhooks out of the response path with `after()` from `next/server`.** The user gets the response first and the side work runs afterwards.

## 4. Data fetching and caching (high)

- **Wrap repeated server reads in `React.cache()`** (the current user, a DB lookup, an auth check) so they run once per request. Call cached functions with primitive arguments, because a new object literal on each call never hits the cache. Plain `fetch` calls with the same URL and options are already deduplicated inside one Next.js render.
- **Know that `React.cache` lasts for one request only.** For data reused across requests, use the framework cache (`"use cache"` with `cacheLife`/`cacheTag` under Next.js Cache Components, or `fetch` with `next: { revalidate }`) or an LRU or Redis cache with a TTL.
- **Don't assume Next.js caches for you.** From Next.js 15, `fetch` and route handlers are uncached by default. Decide for each data source whether it is static, revalidated on a timer, or dynamic.
- **Invalidate after mutations.** After a Server Action writes, call `revalidatePath` or `revalidateTag` (or `updateTag` in Next.js 16 when the user must see their own write straight away). Otherwise the UI shows stale data.
- **Await the request APIs.** From Next.js 15, `params`, `searchParams`, `cookies()` and `headers()` are async. Calling one of them makes the route dynamic, so call it only where you need it.
- **On the client, fetch through a cache layer** (SWR or TanStack Query), not `useEffect` plus `useState`. You get deduplication across components, revalidation and race-condition safety. Prefer server fetching when the data doesn't depend on client state.
- **Hand a promise from the server to the client and unwrap it with `use()`.** Start the fetch in the Server Component without awaiting it, pass the promise as a prop, and read it with `use(promise)` inside `<Suspense>`. Never create the promise during a client render, because a new promise every render suspends forever.
- **Make global listeners passive and shared.** Add `{ passive: true }` to scroll, touch and wheel listeners that never call `preventDefault()`. When many component instances need the same `keydown` or `resize` listener, register one listener and fan out to the callbacks.
- **Version `localStorage` keys, store only what you need, and wrap every read and write in try/catch.** Storage throws in private mode and when the quota is full.

## 5. Re-render control (medium)

Skip manual `memo`, `useMemo` and `useCallback` when React Compiler is enabled, and focus on the structural rules here.

- **Never define a component inside another component.** Each render creates a new component type, so React remounts it: inputs lose focus, state resets and effects run again. Move it to module scope and pass props.
- **Derive values during render; don't sync them with effects.** Values computed from props or state are plain `const`s. A `useEffect` that only calls `setState` means an extra render and a chance for the two to drift apart.
- **Put event logic in event handlers.** "Submit was clicked, so post and show a toast" belongs in `onSubmit`, not in a state flag that an effect watches.
- **Use the functional form of `setState` when the next value depends on the previous one.** This avoids stale closures and lets callbacks stay stable with empty dependency lists.
- **Subscribe to the coarsest value you need.** Use `matchMedia('(max-width: 767px)')` instead of the window width in pixels, a boolean instead of a counter, and `user.id` instead of `user` in effect dependencies.
- **Don't subscribe to things you only read inside callbacks.** If `searchParams` is only used in a click handler, read `window.location.search` in the handler instead of calling `useSearchParams()`.
- **Keep high-frequency values (pointer position, scroll offset, timers) in refs** and write them to the DOM directly. `useState` there re-renders on every frame.
- **Keep typing responsive.** Wrap non-urgent updates in `startTransition`, or render expensive results from `useDeferredValue(query)` and memoize the work on the deferred value.
- **Pass a function to `useState` when the initial value is expensive** (parsing storage, building an index). Without the function it runs on every render.
- **When memoizing by hand, hoist non-primitive defaults** (`const EMPTY: Item[] = []`) so a default `[]` or `() => {}` doesn't break `memo`. Don't wrap simple boolean or number expressions in `useMemo`. Split a memo or effect that does two unrelated jobs into two.
- **Use `useEffectEvent` (React 19.2+) for "latest callback" logic inside effects.** Leave the effect event out of the dependency array.
- **Run app-wide initialization once per page load,** using a module-level guard or the entry file. `useEffect(() => ..., [])` runs again on remount and twice in dev Strict Mode.

## 6. Rendering and hydration (medium)

- **Use a ternary or an explicit boolean before `&&`.** `{count && <Badge />}` renders a stray `0` on the web and crashes React Native.
- **Prevent the flash of the wrong theme with a tiny inline script in `<head>`** that sets the class before paint. Put `suppressHydrationWarning` on `<html>`, and use it only for mismatches you expect (theme class, local time). Never use it to hide real bugs.
- **Use `useTransition` for async loading states.** You get `isPending` for free and it resets on error. In React 19, `setState` calls that come after an `await` inside the transition need their own `startTransition` wrapper.
- **Hide-but-keep panels with `<Activity mode="hidden">`** (React 19.2+). Tabs and drawers that toggle often keep their state and DOM without re-mounting.
- **Defer off-screen work in long lists** with `content-visibility: auto` plus `contain-intrinsic-size`. Above a few hundred rows, virtualize.
- **Use React DOM resource hints** (`preconnect`, `prefetchDNS`, `preload`, `preinit`) in Server Components for critical third-party origins and assets.
- **Animate a wrapper `<div>` around an SVG, not the SVG itself,** so the browser can GPU-accelerate it. Run SVGs through SVGO at low precision.

## 7. Composition: components that scale (high for libraries)

- **Don't add a boolean prop to change behaviour.** `isEditing`, `isThread` and `showFooter` double the possible states with each flag and bury the logic in conditionals. Build explicit variants that compose shared parts: `<EditInvoiceForm>` and `<NewInvoiceForm>` instead of `<InvoiceForm isEdit>`.
- **Build complex widgets as compound components.** One provider holds the state, and the subcomponents (`Picker.Trigger`, `Picker.List`, `Picker.Item`) read it from context. Callers assemble only the parts they need.
- **Shape the context as `{ state, actions, meta }`.** The UI talks to that interface and never to `useState`, Zustand or a server-sync hook directly, so you can swap the provider (local draft or synced record) and keep the UI.
- **Lift state into a provider when a sibling needs it.** Anything inside the provider can read or act on the state, even outside the visual frame (a preview pane, a footer button). Don't use refs or `useEffect` to push state up to a parent.
- **Use `children` for structure and render props only for passing data back.** Use `renderItem={(row) => ...}` when the parent supplies the data, and plain JSX children everywhere else.
- **Keep the public API small.** If a component has more than about six props that toggle layout, split it.

```tsx
const Ctx = createContext<PickerCtx | null>(null);
function usePicker() {
  const ctx = use(Ctx);
  if (!ctx) throw new Error("Picker parts must sit inside <Picker>");
  return ctx;
}
function Picker({ value, onChange, children }: PickerProps) {
  const [open, setOpen] = useState(false);
  const ctx = { state: { open, value }, actions: { setOpen, select: onChange } };
  return <Ctx value={ctx}>{children}</Ctx>;
}
Picker.Item = function Item({ value, children }: ItemProps) {
  const { state, actions } = usePicker();
  return <button aria-pressed={state.value === value} onClick={() => actions.select(value)}>{children}</button>;
};
```

## 8. React 19 API changes (skip on React 18)

- **Take `ref` as a normal prop.** `forwardRef` is no longer needed. Ref callbacks can return a cleanup function.
- **Render a context directly as its provider:** `<ThemeCtx value={...}>`, not `<ThemeCtx.Provider>`.
- **Read context with `use(Ctx)`.** Unlike `useContext`, it can be called after an early return or inside a condition. `use(promise)` suspends until the promise resolves.
- **Handle forms with Actions.** Pass a function to `<form action={fn}>`, track the result and pending state with `useActionState`, read the parent form's state in a child button with `useFormStatus` (from `react-dom`), and show instant feedback with `useOptimistic`.
- **Render `<title>`, `<meta>` and `<link>` inside components;** React hoists them into `<head>`. In the Next.js App Router, prefer `metadata` or `generateMetadata`.

## 9. Working with shadcn/ui

- **Read the project config before writing anything.** Run `npx shadcn@latest info --json` (or read `components.json`), using the project's own runner (`pnpm dlx`, `bunx --bun`). It tells you the import aliases, the Tailwind version, the global CSS file, the primitive base (`radix` or `base`), the icon library and whether components are RSC.
- **Check what's installed before you add or import anything.** Don't import a component that hasn't been added, and don't re-add one that has. Use `npx shadcn@latest search` and `view` before writing custom UI, and `npx shadcn@latest docs <component>` to get the current API instead of guessing.
- **Ask which registry to use when the user doesn't name one.** For third-party items (`@namespace/item`, `owner/repo/item`), inspect them with `--view` or `--dry-run` first. After install, read the files, fix hard-coded `@/components/ui` imports to the project's alias, and swap icons to the project's icon library.
- **Never overwrite local edits without asking.** To update a component, run `add <name> --dry-run`, then `--diff <file>`, and merge by hand. Use `--overwrite` only with the user's explicit OK. Apply presets with `apply` or `init --preset` and never decode preset codes by hand.
- **Theme through tokens, not class overrides.** Colours are `--name` / `--name-foreground` pairs in `:root` and `.dark` (usually OKLCH) in the existing global CSS file. To add a colour, define both pairs and register them (`@theme inline { --color-warning: var(--warning); }` in Tailwind v4, `tailwind.config` in v3). `--radius` drives the radius scale.
- **Customize in this order:** built-in `variant` and `size`, then layout-only `className`, then a new `cva` variant in the component source, then a wrapper component. Don't recolour a component with `className`.
- **Use semantic utilities** (`bg-primary`, `text-muted-foreground`, `border-input`), never raw palette classes or manual `dark:` colour overrides. Use `cn()` for conditional classes, `gap-*` instead of `space-*`, `size-*` when width equals height, and leave overlay z-index alone.
- **Compose the full primitive.** Put items inside their group (`SelectGroup`, `DropdownMenuGroup`, `CommandGroup`), `TabsTrigger` inside `TabsList`, and use the whole Card anatomy. Every Dialog, Sheet and Drawer needs a title (visually hidden with `sr-only` if necessary). Every `Avatar` needs an `AvatarFallback`.
- **Use the right trigger API for the base.** Radix uses `asChild`. Base UI uses the `render` prop (and `nativeButton={false}` when a trigger isn't a `<button>`). Select, ToggleGroup, Slider and Accordion props also differ between the two bases, so check `docs`.
- **Prefer existing pieces to hand-rolled markup.** Use `Alert` for callouts, `Empty` for empty states, `Skeleton` for loading, `Badge` for status, `Separator` for rules, and `Spinner` plus `disabled` for a busy Button (Button has no `isLoading`). Lay out forms with `FieldGroup`/`Field`, and mark invalid fields with `data-invalid` on the `Field` and `aria-invalid` on the control.
- **Add `"use client"` to files that use hooks or handlers when `isRSC` is true.**

## 10. View Transitions for route and state changes

React's `<ViewTransition>` wraps the browser View Transition API. Next.js App Router supports it with no flag; outside Next.js it needs React 19.3 or newer. If `import { ViewTransition } from 'react'` fails, the installed React version doesn't have it, so fall back to CSS transitions.

- **Animate only what shows continuity.** In priority order: a shared element (thumbnail to detail), a Suspense reveal, list reorder, enter/exit, then the page change. If you can't say what an animation communicates, leave it out.
- **Trigger it through a transition.** Only `startTransition`, `useDeferredValue` and Suspense activate view transitions. A plain `setState` or `flushSync` doesn't animate. Never call `document.startViewTransition` yourself.
- **Make `<ViewTransition>` the outermost element of what it wraps.** A DOM element wrapped around it switches off its enter and exit animations.
- **Use `default="none"` on page-level and named boundaries,** then opt in to triggers one by one. Without it, every revalidation and deferred update cross-fades. Note that `"none"` also switches off `share` and `update` unless you set them explicitly.
- **Tag direction with types.** Call `addTransitionType('nav-forward')` inside the transition (in Next.js 16.2+, use `<Link transitionTypes={[...]}>` or `router.push(href, { transitionTypes })`) and give `enter`/`exit` objects that map each type to a CSS class, always with a `default` key. Back/forward buttons and `router.back()` carry no types.
- **Give shared elements unique names** (`name={"photo-" + id}`), and render only one element with each name at a time. Use string props for Suspense reveals, because types don't reach them.
- **Put route boundaries in pages, not in a layout around `{children}`.** Layouts persist across navigations, and an outer boundary swallows the page boundaries' enter and exit animations.
- **Always ship the reduced-motion override:** under `prefers-reduced-motion: reduce`, set the `::view-transition-*` animation duration to zero. Keep durations short, because scrolling freezes while a transition runs.

```tsx
<ViewTransition default="none"
  enter={{ "nav-forward": "slide-in-right", "nav-back": "slide-in-left", default: "none" }}
  exit={{ "nav-forward": "slide-out-left", "nav-back": "slide-out-right", default: "none" }}>
  <ProductPage />
</ViewTransition>
```

## 11. React Native and Expo (short)

- **Virtualize every list** with FlashList or LegendList, not `ScrollView` plus `map`. Pass primitive props to `memo`-ized row components, keep callbacks stable, give mixed lists an item type for recycling, and load thumbnail-sized images.
- **Animate only `transform` and `opacity` with Reanimated,** and drive press feedback with `GestureDetector`/`Gesture.Tap` so it runs on the UI thread.
- **Use native primitives:** native-stack or Expo Router's stack and native tabs, `Pressable` (not `Touchable*`), `expo-image`, native `Modal` with `presentationStyle="formSheet"`, and native menus (for example zeego).
- **Wrap every string in `<Text>`, and never use `&&` with a value that can be `0` or `""`.** Either one crashes in production.
- **Lay out with `gap`, use `contentInset` for dynamic scroll padding, and measure with `onLayout`.**
- **In monorepos, install native dependencies in the app package** and keep one version of each across the workspace. Autolinking only scans the app.

## Common mistakes

- An `await` at the top of `page.tsx` that blocks the whole layout for one slow widget.
- `"use client"` at the top of a page or layout "to make it work", which ships the whole tree to the browser.
- A Server Action that trusts the client: no session check, no ownership check, no input validation.
- Passing whole database rows, or secrets, as props to client components.
- `useEffect` + `fetch` + `useState` for data the server could have fetched, with no deduplication and race conditions on fast navigation.
- `next/dynamic(..., { ssr: false })` called from a Server Component, which fails the build.
- Expecting `fetch` to be cached in Next.js 15+, or forgetting to revalidate after a mutation.
- Components defined inside components, and effects that only copy props into state.
- Sprinkling `useMemo` and `useCallback` everywhere (or with React Compiler on) instead of fixing the structure.
- Ten boolean props on one component instead of compound parts or explicit variants.
- Still writing `forwardRef`, `useContext` and `<Ctx.Provider>` in a React 19 codebase.
- Restyling shadcn components with raw colours in `className`, running `--overwrite` over local edits, or guessing the registry.
- A layout-level `<ViewTransition>` that silently kills the page animations, or `default="none"` with no `share`, so the morph never fires.

## Pre-ship checklist

- [ ] No sequential awaits between independent requests. Slow sections stream behind sized Suspense fallbacks.
- [ ] `"use client"` sits only on interactive leaves. Server-only modules import `server-only`.
- [ ] Heavy and third-party code is lazy-loaded. The route's first-load JS is checked in the build output.
- [ ] Every Server Action validates input, authenticates and authorizes before it writes.
- [ ] Client props carry only the fields they render, and no secrets.
- [ ] Each data source has a decided caching policy, and mutations revalidate what they change.
- [ ] No components defined inside components, no state synced by effects, and no `&&` on a value that can be `0`.
- [ ] The component APIs use composition, not boolean modes. On React 19, the code uses `ref` as a prop and `use()`.
- [ ] shadcn components come from the CLI, are themed through tokens, are fully composed, and keep local edits.
- [ ] View transitions have a purpose, use `default="none"` where needed, honour reduced motion, and were checked in a production build.
- [ ] The browser console shows zero hydration warnings.
