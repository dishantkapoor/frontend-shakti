# Edge-case catalogue

Pick the categories that fit the surface you're testing. Each line is a case to try and, after the dash, what usually breaks.

## 1. Text input
1. Empty, then only spaces, then leading and trailing spaces — trimmed? accepted as valid?
2. One character, then exactly the max length, then max + 1 — counter, truncation, server limit mismatch
3. A 5,000-character paste — layout, performance, server 413
4. A single 80-character word with no spaces (`Donaudampfschifffahrtsgesellschaft…`) — overflow, broken wrapping
5. Emoji, including multi-codepoint ones (👩🏽‍💻, 🇮🇳) — length counting, cursor jumps, cut in half by truncation
6. Accented and combining characters (é vs e + ◌́) — search and duplicate checks
7. Right-to-left text (Arabic, Hebrew) mixed with numbers — alignment, punctuation order
8. CJK text and full-width digits (１２３) — font fallback, number parsing
9. Zero-width characters and non-breaking spaces — invisible duplicates, failed validation
10. Line breaks in single-line fields (paste multi-line text) — lost data, broken layout
11. Quotes and apostrophes (`O'Brien`, `"quoted"`, `’`) — escaping, broken JSON
12. HTML and script text (`<b>hi</b>`, `<img src=x onerror=alert(1)>`) — rendered as markup = XSS
13. Markdown or template syntax (`**bold**`, `{{name}}`, `${x}`) — unintended rendering
14. SQL-ish and path-ish strings (`'; DROP`, `../../etc`) — server errors exposed in the UI
15. Very long email (64-char local part), plus-addressing (`a+b@x.io`), subdomains, uppercase — rejected valid emails
16. Phone numbers with `+`, spaces, dashes, extensions — over-strict validation
17. Names with one letter, hyphens, spaces, apostrophes, no surname — "invalid name"
18. Password with spaces, emoji, 100+ characters, paste blocked? — lockout, silent truncation
19. Autofill (browser and password manager) — fields filled but validation or state not updated
20. Undo and redo (Cmd-Z) inside custom inputs and rich-text editors — state desync

## 2. Numbers, money, dates and time
21. Zero, negative, decimal, very large (1e21), `NaN`-producing input — wrong totals, `NaN` on screen
22. Comma vs dot decimals (`1,5` in de-DE) — wrong parsing
23. Leading zeros and plus signs (`007`, `+5`) — rejected or changed
24. Currency with no minor unit (JPY) or three (KWD) — rounding errors
25. Totals that need rounding (`0.1 + 0.2`) — off-by-one-cent
26. Discount larger than the total, stacked coupons, coupon then removing items — negative totals
27. Dates: Feb 29, Dec 31 → Jan 1, 1 Jan 1970, year 2038, far future — off-by-one, crashes
28. Time zones: user in UTC+5:30, UTC-12 and UTC+14; DST change day — wrong day shown, duplicate or missing hour
29. 12h vs 24h clock and week starting on Monday vs Sunday — locale ignored
30. Relative times ("in 0 minutes", "1 days ago") — grammar and pluralisation
31. Date pickers: typing instead of picking, min/max bounds, keyboard navigation — invalid dates accepted
32. Durations over 24h, countdowns that cross zero — negative timers
33. Large counts (1,000 / 1M / 1B) — formatting, overflow in badges
34. Percentages over 100% or under 0% — broken progress bars
35. Units and conversions (kg/lb, km/mi) — mixed units on one screen

## 3. Forms and submission
36. Submit with Enter in each field — nothing happens, or the wrong button fires
37. Double-click and rapid-fire submit — duplicate records or charges
38. Submit, then press Back, then submit again — duplicates, stale form
39. Submit while offline, then go online — lost data, no retry
40. Server validation error after client validation passed — error not shown or not linked to field
41. Required fields hidden behind a collapsed section or tab — impossible to fix the error
42. Error on a field far down the page — focus doesn't move there
43. Fix the error — does the message clear immediately?
44. Leave a half-filled form (navigate away, close tab) — no warning, data lost
45. Refresh mid-form — data restored or lost (and is losing it acceptable?)
46. Multi-step form: Back, edit step 1, Forward — later steps keep stale values
47. Conditional fields: show, fill, hide, submit — hidden values still sent
48. File input plus other fields: change the file after an error — file lost
49. Very slow submit (5–10s) — no pending state, user submits again
50. Disabled submit button with no explanation — user stuck

## 4. Lists, tables, search and pagination
51. Zero items — empty state with a next step, not a blank area
52. Exactly one item — singular copy ("1 items")
53. Many items (1,000+) — scroll performance, memory, virtualisation gaps
54. Last page with one item, then delete it — stranded on an empty page
55. Page beyond the end via URL (`?page=999`) — crash or blank
56. Sort on columns with nulls, mixed case, numbers stored as strings — wrong order
57. Filter combinations that return nothing — "no results" with a way back
58. Search: empty query, one character, special characters (`%`, `_`, `*`, quotes) — errors, everything returned
59. Search: typing fast (race between responses) — results for an old query shown last
60. Search: paste a URL or a 500-character query — layout, server error
61. Infinite scroll: reach the end, go back, scroll position restored?
62. Select all, then change filters — selection applies to hidden items
63. Bulk action on mixed permissions — partial failure reported?
64. Table on a phone — readable, or the page scrolls sideways?
65. Sticky header and first column with long content — overlap, misalignment

## 5. Network and async
66. Slow 3G (throttle) — no loading state, layout jumps when data lands
67. API returns 500 — friendly error, retry, nothing broken around it
68. API returns 401/403 mid-session — sent to login, work preserved?
69. API returns 404 for a deleted item opened from a stale link
70. API returns 429 (rate limit) — retry storm?
71. API returns an empty body, `null`, or an unexpected shape — crash on `undefined`
72. Very slow response (30s+), then the user navigates away — late response overwrites the new page
73. Request times out — infinite spinner?
74. Go offline mid-action, then back online — queued, retried or lost?
75. Two requests that finish out of order — stale data wins
76. Optimistic update that fails — UI rolls back and tells the user
77. Websocket or SSE disconnect and reconnect — duplicate or missing events
78. Third-party script blocked (ad blocker, CSP) — page still works
79. Image CDN down — broken image icons, layout collapse
80. Font fails to load — fallback readable, no invisible text

## 6. Auth, sessions and permissions
81. Session expires while the user is typing — submit fails, work lost
82. Log out in one tab, act in another — stale actions accepted?
83. Log in as a different user in another tab — mixed data shown
84. Open a protected URL logged out — redirect, then back to the original page after login
85. Role without permission opens a direct URL — server enforces, UI explains
86. Hidden buttons for actions the user can't do — still reachable by keyboard or URL?
87. Password reset link used twice or after expiry — clear message
88. Sign-up with an email that already exists — leaks account existence? clear next step?
89. OAuth popup blocked or closed early — stuck spinner
90. Remember-me off, browser restart — session ends as promised
91. Invite links for a deleted team or used invite
92. Multi-factor prompt: wrong code, expired code, resend spam

## 7. Navigation, history and URLs
93. Back and Forward through every step of a flow — state matches the URL
94. Refresh on every route — deep links work, no 404 on client routes
95. Open in new tab (Cmd-click, middle-click) on every link and card — works, or is it a `div`?
96. Copy the URL of a filtered, sorted, paged view and open it elsewhere — same view?
97. Malformed URL params (`?id=abc`, `?page=-1`, encoded junk) — graceful
98. Hash links and scroll-to-anchor under a sticky header — target hidden behind header
99. Trailing slashes, uppercase paths, old URLs — redirects
100. Modal with its own URL: refresh, back button closes it?
101. External links: open where expected, `rel="noopener"` set
102. Route change keeps scroll position from the previous page — should reset (except Back)
103. Unsaved-changes guard on in-app navigation and on tab close
104. 404 and 500 pages — styled, helpful, with a way home

## 8. Layout, responsive and zoom
105. 320px wide — no sideways scroll, nothing cut off
106. Between breakpoints (e.g. 900px, 1100px) — awkward in-between layouts
107. Landscape phone (e.g. 844×390) — modals and sticky bars eat the screen
108. 2560px and ultrawide — content stretched, lines too long
109. Browser zoom 200% and 400% — content reflows, no overlap
110. Text-only zoom / large default font size — fixed-height boxes clip text
111. Long translated strings (German, Finnish) — buttons overflow
112. Missing, slow, very tall and very wide images — aspect ratio, layout shift
113. Content changes height after load (ads, embeds, fonts) — CLS
114. Sticky and fixed elements stacked (header, cookie banner, chat, toast) — covering content and focus
115. Safe areas on notched phones (`env(safe-area-inset-*)`) — controls under the home bar
116. Virtual keyboard open on mobile — input hidden behind it, fixed footer jumps
117. Scrollable areas inside scrollable pages — scroll trapping
118. Print (Cmd-P) of key pages — readable, no nav, links visible
119. Dynamic content: one line vs five lines of description in the same card grid — uneven rows

## 9. Accessibility and input methods
120. Keyboard only: reach and operate everything; Tab order matches visual order
121. Focus visible on every interactive element, on every background
122. Escape closes overlays and focus returns to the trigger
123. Focus trapped inside open modals; not trapped anywhere else
124. Skip link present and works on long pages
125. Screen reader (VoiceOver / NVDA) on the core flow — names, roles, states, announcements
126. Errors and toasts announced (`aria-live`), not only shown
127. Icon-only buttons have accessible names
128. Images: meaningful alt or `alt=""`; no "image of image123.png"
129. Colour-only signals (red border only) — also an icon or text
130. Touch: targets at least 24×24px, no hover-only actions
131. Drag-and-drop has a keyboard or button alternative
132. Custom selects, comboboxes, sliders, tabs follow keyboard patterns (arrows, Home/End)
133. Autoplaying or moving content can be paused
134. Time limits can be extended
135. Headings form an outline; one `h1`; landmarks present

## 10. Preferences and environment
136. Dark mode (system) and the app's own theme toggle — both, and switching live
137. Reduced motion — no stuck-invisible content, no parallax or autoplay
138. Forced colors / high contrast (Windows) — borders and icons survive
139. Increased contrast preference
140. Locale: `ar` (RTL), `de` (long words), `ja` (CJK), `hi` (Devanagari) — layout and formats
141. Browser language differs from account language — which wins?
142. Time zone of the device vs the account
143. Cookies blocked, third-party cookies blocked — login and embeds
144. JavaScript disabled (for public content pages) — something useful renders
145. Battery saver / reduced data (`prefers-reduced-data`) — heavy media still forced?
146. Very slow CPU (4–6× throttle) — interactions still respond within ~200ms
147. Ad blocker and privacy extensions on — layout holes, broken buttons

## 11. Browser, device and storage
148. Safari (WebKit), Firefox and Chromium — date inputs, `:has()`, scroll behaviour, autofill styles
149. iOS Safari: 100vh with the toolbar, input zoom under 16px, rubber-band scroll
150. Android Chrome: back gesture, keyboard resize behaviour
151. Private / incognito mode — `localStorage` throws or is empty each time
152. Storage full (quota exceeded) — writes fail silently?
153. Old stored data from a previous version (schema changed) — crash on load
154. Cleared cookies and storage mid-session
155. Service worker serving a stale version after deploy — mixed old and new assets
156. Multiple windows of different sizes on the same session
157. Clipboard: copy buttons work without permission prompts; paste of rich text into plain fields
158. Browser back-forward cache — page restored with stale data or dead listeners
159. Touch laptop: hover and touch both present

## 12. Media, files and uploads
160. Upload: 0-byte file, huge file, wrong type with the right extension, right type with the wrong extension
161. Filenames with spaces, emoji, very long names, duplicates
162. Many files at once, cancel mid-upload, retry after failure
163. Image orientation (EXIF rotation), HEIC from iPhone, transparent PNG on dark background
164. Drag a file onto the page but outside the drop zone — browser navigates away?
165. Video and audio: autoplay blocked, captions present, controls keyboard-accessible
166. Download links: correct filename and type
167. Copy and paste images into editors
168. Camera/microphone permission denied — clear fallback
169. Very slow upload with progress — accurate and cancellable

## 13. Concurrency and real-time
170. Same record edited in two tabs — last write wins silently?
171. Another user deletes the item you're viewing
172. Notifications or live updates arriving while a menu or modal is open — focus stolen, layout jumps
173. Two quick toggles on the same switch — final state matches the server
174. Drag reorder while a save is pending
175. Clock skew between client and server — "posted in the future"
176. Long-lived tab (hours) — expired tokens, memory growth
177. Rapid navigation between routes — leaked timers, duplicated listeners, double requests

## 14. Performance and resilience
178. First load on a cold cache, throttled — LCP element and its time
179. Interactions under CPU throttle — INP
180. Memory: open and close a heavy modal 20 times — heap keeps growing?
181. Long session scrolling an infinite feed — page gets sluggish?
182. Huge DOM pages (big tables) — typing lag in nearby inputs
183. Animations dropping frames on a mid-range phone
184. Bundle: a route pulls in a heavy library it doesn't use
185. An exception inside one widget — does an error boundary contain it, or does the page go blank?

## 15. Frontend security checks
186. User content rendered as HTML anywhere (names, comments, filenames, URLs)
187. `javascript:` URLs accepted in link fields
188. Open redirects via `?next=` or `?returnTo=` parameters
189. Secrets, tokens or internal URLs in the JS bundle, HTML or source maps
190. Sensitive data in `localStorage`, URLs or analytics events
191. Clickjacking: the app can be framed by another origin
192. Autocomplete on payment and one-time-code fields set correctly; not cached in history
193. Error messages leaking stack traces or SQL
194. Client-only permission checks (hidden button, but the API allows it)
195. Mixed content (http assets on https pages)
