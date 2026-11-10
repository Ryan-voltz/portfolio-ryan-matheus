---
version: 1
slug: "src-app-locale-page-tsx"
primary_target: "src/app/[locale]/page.tsx"
related_targets: ["src/app/[locale]/work/[slug]/page.tsx"]
---

## Direction contract

THESIS: Every system Ryan ships is a cleared consignment: its manifest is stamped at each checkpoint, from requirements to handoff, by one hand. Refuses the category default (big name over gradient, logo wall, 3-up project cards).

OWN-WORLD: Slate night ground (#0a1120 / #101a30 / #13203c), ink #f8fafc, cobalt #3b82f6 as stamp ink and action only. Ruled manifest sheets with hairline rows, numbered edge codes (Martian Mono, tracked caps), Archivo display at heavy weight. Clearance stamps: rotated cobalt rectangles with double border, mono caps, a single permanent impression. Perforated tear edges between sections. Light theme = the same manifest on pale slate paper.

STORY: The visitor sees one person's name as the consignee of real shipped systems, watches each checkpoint stamped CLEARED, opens three cleared cases with live URLs, and dispatches a request (WhatsApp / email) at the end.

FIRST VIEWPORT: Full-screen manifest header. Left 7 cols: kicker "MANIFEST RM-2026 · CONSIGNEE", name in Archivo ~clamp(3.5rem,10vw,8rem), one plain HTML sentence of the offer, primary CTA "Dispatch a request" (WhatsApp) + email copy. Right 5 cols: checkpoint column of 5 numbered rows (Requirements, Architecture, Build, Hardening, Handoff) that stamp CLEARED in numbered sequence on load/first scroll. Header bar with locale + theme + CTA stays.

FORM: Customs manifest / bill of lading, position 4 of the ordered list. seed: 2a68e9b7 (seed key, no 16-hex reference printed).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.

INTERACTION THESIS: Hero assembles in 600-900ms (rows slide in 12px + fade, stagger 70ms, expo.out). Stamps hit with scale 1.15→1 + rotate settle in 180ms power4.out, in numbered sequence 120ms apart; a stamp is permanent once struck. Each of the 3 featured cases is pinned (ScrollTrigger) while its manifest rows scrub in and the live-site screenshot slides like a sheet being pulled; cases only pin on desktop ≥1024px, mobile gets plain reveals. Hover: rows lift 2px, cobalt border, 160ms. Scroll leaves a fading cobalt progress trace. Forbidden: bounce, elastic, decorative parallax, custom cursor, scroll-jacking outside the 3 cases, text that is invisible before animation. prefers-reduced-motion: everything static, stamps pre-struck.

ALLOWED PATTERNS: mono labels, hairline rules, numbered checkpoints and edge codes, cobalt clearance stamps, perforated dividers, one WebGL manifest sheet in the hero (existing three.js, desktop only, after first paint), dark ground with one cobalt accent.

RAISES: numbered timed stamp sequence (from the neon sign program); strict rows with edge codes (from 16mm film); stamp as irreversible single impression (from ebru); fading scroll trace (from plankton wake).
