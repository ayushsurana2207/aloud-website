# Decisions

## 2026-11-01 — Static HTML/CSS/JS, no framework
**Decision:** Hand-convert the "01 · Website" artboard from the Sounding prototype (Claude Design canvas) into one `public/index.html` + `styles.css` + `main.js`.
**Why:** It's a single landing page with one form. No build step means nothing to break and instant loads.
**Alternatives considered:** Next.js/Astro — adds a build pipeline and dependencies for no gain on one page. Exporting the `.dc.html` as-is — it depends on the prototype tool's runtime and can't be served standalone.

## 2026-11-01 — Cloudflare Pages + Pages Functions + D1
**Decision:** Host on Cloudflare Pages; `functions/api/early-access.js` handles the form; emails are stored in D1 table `early_access`.
**Why:** Free plan with unlimited bandwidth and commercial use, database included, and the same stack as `gtm-copilot`, so one provider to manage.
**Alternatives considered:** Vercel — Hobby plan is non-commercial and needs a separate database (Neon/Supabase). Netlify — also needs a separate database.

## 2026-11-01 — Resend for the thank-you email, called via fetch
**Decision:** Send the thank-you mail through Resend's REST API with plain `fetch` (no SDK).
**Why:** Simplest transactional email API, free tier of 3,000/month, and fetch avoids a dependency.
**Alternatives considered:** SendGrid/Postmark — heavier setup; MailChannels — free Workers integration ended.

## 2026-11-01 — Store first, mail once
**Decision:** Insert with `ON CONFLICT(email) DO NOTHING`; only a newly inserted email gets a thank-you mail; a mail failure is logged but the request still succeeds.
**Why:** No signup is ever lost to an email-provider outage, and the form can't be used to repeatedly mail someone's inbox.
**Alternatives considered:** Mailing on every submit — abusable. Failing the request when mail fails — loses signups.

## 2026-11-01 — Honeypot instead of CAPTCHA
**Decision:** A hidden `website` field; submissions that fill it get a fake success and are not stored.
**Why:** Stops simple bots with zero friction for professors.
**Alternatives considered:** Cloudflare Turnstile — add it if spam appears.

## 2026-11-01 — Wrangler 3.x pinned
**Decision:** Pin `wrangler@3.114.17`.
**Why:** Wrangler 4 needs Node 22; the dev machine has Node 20. Upgrade to Wrangler 4 after upgrading Node.
**Alternatives considered:** Upgrading system Node — not done without the owner's go-ahead.

## 2026-11-01 — Privacy Policy and Terms of Use pages
**Decision:** Add static `public/privacy.html` and `public/terms.html` in the site's design, written to match what the site actually does (email + user agent stored in D1, Resend for mail, Google Fonts, no cookies or analytics). The popup links to both; legal-page CTAs link to `/#access`, which opens the form on the home page.
**Why:** The site collects emails, so it needs a privacy policy before launch. Describing only real data flows keeps the policy accurate.
**Alternatives considered:** Generated boilerplate from a policy generator — generic and lists practices we don't have. Not lawyer-reviewed; no governing-law clause until the company's legal entity and jurisdiction are set.

## 2026-11-01 — Send from support@aloudedu.com
**Decision:** Thank-you mail is sent from `Aloud <support@aloudedu.com>` with reply-to `support@aloudedu.com`, and that address replaces the temporary Gmail contact on all pages. Supersedes the temporary Resend test sender (`onboarding@resend.dev`) noted in "Resend for the thank-you email".
**Why:** The owner bought aloudedu.com; a verified own-domain sender delivers to anyone and lets professors reply straight to support.
**Alternatives considered:** A separate `noreply@`/`hello@` sender — the owner has one support mailbox, and replies to the thank-you mail should reach it.

## 2026-11-01 — Hero cards in normal flow instead of a fixed 700px box
**Decision:** The hero's two mockup cards are stacked in normal flow (viva card top-right, class card overlapping its bottom-left padding by 14px), and the hero stays two-column down to ~900px (columns min 400px, was 480px).
**Why:** The prototype pinned the cards to a fixed 700px-tall box, which left ~125px of empty space above and below the text, a gap between the cards, and a lone narrow column on 1024px screens.
**Alternatives considered:** Keeping absolute positioning with a smaller min-height — breaks whenever text wraps differently; a deeper overlap — covers the examiner's reply bubble.

## 2026-11-01 — Deploy with `wrangler pages deploy`; DNS stays at Network Solutions
**Decision:** The Pages project `aloud-website` (address `aloud-website-9e1.pages.dev`) is deployed from the CLI (`npm run deploy`), not via the Cloudflare GitHub integration. The site lives at `www.aloudedu.com` via a CNAME at Network Solutions; the bare `aloudedu.com` uses Network Solutions forwarding to `https://www.aloudedu.com`.
**Why:** Simplest setup for the owner: no nameserver move, so the existing support@ mailbox and Resend DNS records are untouched.
**Alternatives considered:** Moving DNS to Cloudflare — enables HTTPS on the bare domain and git-push deploys, but risks email records during the move. Git integration — can be added later.

## 2026-11-21 — Show grant supporters as text, not logos
**Decision:** Added a "Supported by grants from NVIDIA, Cartesia, AWS Activate" strip directly under the hero, rendered as plain text wordmarks.
**Why:** Social proof belongs near the top; text needs no asset files and avoids breaching each company's logo-usage rules until we have their approved assets.
**Alternatives considered:** Official logos (need brand approval/assets per program); placing it in the footer (too low to be seen).

## 2026-11-21 — Supporter strip now uses logos (supersedes "Show grant supporters as text, not logos")
**Decision:** Replaced the text wordmarks with SVG logos in `public/logos/`, rendered monochrome (black at 60% opacity) via CSS filter.
**Why:** User asked for logos. Monochrome keeps three different brand palettes from clashing with the site's teal/ink palette — the standard "supported by" treatment.
**Sources:** NVIDIA and AWS SVGs from Wikimedia Commons (`Nvidia_logo.svg`, `Amazon_Web_Services_Logo.svg`); Cartesia SVG taken from the header of cartesia.ai.
**Alternatives considered:** Full-colour logos (clash with the palette); Simple Icons set (NVIDIA/AWS icons only, no Cartesia).

## 2026-11-21 — Supporter logos in original brand colours (supersedes the monochrome entry above)
**Decision:** Removed the monochrome filter; logos now show brand colours — NVIDIA green eye (#76B900) + black wordmark, Cartesia verdant mark (#309D4B, from cartesia.ai CSS) + black wordmark, AWS navy/orange as published.
**Why:** User asked for original colours. Program-specific badges (NVIDIA Inception member badge, AWS Activate) are not publicly downloadable — Inception's is in the member portal, AWS's via Partner Central — so company logos are used until those files are supplied.
**Alternatives considered:** Third-party "AWS Activate" architecture icon (not an official program mark).

## 2026-11-21 — Technical SEO baseline
**Decision:** Added robots.txt, sitemap.xml, a real 404.html (Pages otherwise serves index.html with 200 for every unknown path — soft 404s), canonical links on every page, OG/Twitter image tags with a generated og.png, Organization JSON-LD, real favicon/touch icons, and `functions/_middleware.js` that 301s `aloudedu.com` → `www.aloudedu.com` and sends `X-Robots-Tag: noindex` on `*.pages.dev`.
**Why:** The same page was indexable at three hosts and crawlers saw no robots/sitemap. Visible copy left unchanged on purpose — only machine-facing tags were added.
**Alternatives considered:** Apex redirect via Cloudflare/Network Solutions dashboard rules (works, but lives outside the repo and isn't tested); keyword rewrites of title/H1 (deferred — changes the copy's meaning, needs owner input). Middleware runs on every request, costing a Functions invocation per hit; fine for current traffic, revisit with `_routes.json` or a dashboard redirect if Functions quotas matter.

## 2026-11-21 — Homepage title targets search terms; visible copy unchanged
**Decision:** Title/og:title changed from "Aloud: spoken checks for every student" to "Aloud: spoken viva and oral assessment for every student". No on-page copy changed.
**Why:** "Spoken checks" is not a searched phrase; "viva" and "oral assessment" are what professors search. Body copy already uses viva/exam/university, so rewriting headings wasn't worth changing the voice.
**Alternatives considered:** Keyword rewrites of the H1/H2s (rejected: changes tone, little gain); revisit once Search Console shows real queries.

## 2026-11-29 — FAQ section, FAQPage schema and llms.txt for AI search visibility
**Decision:** Added a visible 10-question FAQ to the homepage (`#faq`), matching FAQPage JSON-LD, a `description` on the Organization JSON-LD, and `public/llms.txt`. Every answer restates claims already on the page; nothing new (pricing, customers, stats) was invented. `test/faq.test.js` fails if the JSON-LD and visible text drift apart.
**Why:** AI assistants (ChatGPT, Claude, Gemini, Perplexity) and search engines quote pages that answer questions directly; the site had only marketing copy. FAQ schema must match visible text, hence the test.
**Alternatives considered:** Separate FAQ/topic pages (better long-term, but need owner-written content); JSON-LD generated by main.js at runtime (most AI crawlers don't run JS); collapsible `<details>` answers (hidden text is weighted less by crawlers).

## 2026-11-29 — SEO audit quick fixes
**Decision:** Meta description shortened to 154 chars; hero pill changed from "Spoken checks…" to "Oral assessment for university courses" (H1 untouched); SoftwareApplication JSON-LD linked to the Organization via `@id`; `<lastmod>` in sitemap; header logo links to `/`; `public/_headers` sends HSTS (1 year, no includeSubDomains/preload).
**Why:** From the SEO/GEO audit: description was truncated in results, no searched term sat near the H1, and "Aloud" is an ambiguous name that needs an explicit software entity. HSTS lives in the repo rather than the Cloudflare dashboard so it's versioned.
**Alternatives considered:** Rewriting the H1 (keeps being rejected — changes the voice; see "Homepage title targets search terms"); includeSubDomains/preload (hard to undo, and not needed for SEO); self-hosting Google Fonts (skipped — performance wasn't measured, pages are already ~12 KB).

## 2026-11-29 — Guide pages and About page (no names)
**Decision:** Added three question-answering guides (`/viva-vs-written-exam`, `/check-understanding-ai-written-work`, `/oral-exams-large-classes`) and `/about`, as static HTML using the existing `.legal` article layout, with Article/AboutPage JSON-LD. Linked from a homepage "Guides" section, cross-linked between guides, About added to every footer, all in sitemap and llms.txt. `test/sitemap.test.js` checks every sitemap URL has a page with a matching canonical and valid JSON-LD, and that the homepage links every guide.
**Why:** The audit found only one indexable content page; search engines and AI assistants cite pages that answer a specific question. Owner chose not to publish founder or professor names, so the About page describes the product, principles and grant backers only. Content makes no claims beyond the homepage plus general, verifiable facts (e.g. OpenAI withdrawing its AI-text classifier in 2023) — no invented statistics or customers.
**Alternatives considered:** A blog/CMS or static-site generator (overkill for 4 pages; pages were generated once by a throwaway script and committed as plain HTML like privacy/terms); a /guides hub page (not needed with 3 guides linked from the homepage).

## 2026-12-06 — Sign in link, student guide and results guide
**Decision:** Every page's header gets a plain "Sign in" link to `https://app.aloudedu.com/sign-in` (kept visible on phones, where the other text links hide). Two new guides: `/taking-an-oral-checkpoint` (for students) and `/reading-oral-assessment-results` (for professors and students), plus a "Taking a checkpoint?" line under the hero, one FAQ entry for students (mirrored in the FAQPage JSON-LD), homepage guide cards, sitemap and llms.txt entries. Pages built from the existing guide layout as plain HTML, like the earlier guides.
**Why:** Production is live on `app.aloudedu.com`; professors and returning students need a way in from the site. One "Sign in" for everyone, because the app knows each person's role and there is no open sign-up. Students mostly arrive through their professor's link, so the site gets a pointer and a what-to-expect page, not a separate student flow. The results guide copies the app's real rules (per-question Understood/Partly/Gap from core points, must-cover topics counting double, flags for weak evidence) so what the site says matches what users see.
**Alternatives considered:** Merging the app into the website (couples marketing changes to live exams; separate deploys on Cloudflare and Vercel); "Sign in as professor" plus a student entry (students can't do anything without a professor's course, and a role-specific label confuses the other group); a hidden mobile Sign in behind a menu (the site has no menu; one visible link is simpler).

## 2026-12-06 — Site copy matches the product: transcripts, no voice recordings
**Decision:** Every "recordings" claim (homepage Trust section and FAQ, weak-wifi fact, About, the large-classes guide, Privacy, llms.txt) now says what the app does: spoken answers are transcribed, no voice recording is kept, transcripts are kept to the end of the term and deleted on a date agreed with the university (or sooner on request). The weak-wifi fact now says the viva pauses and resumes where the student stopped.
**Why:** The app's consent screen tells students "Aloud doesn't keep a recording of your voice", and the retention rule is in the app repo's `docs/student-data.md`. The old copy promised instructor-set retention with automatic deletion, which isn't built, and described recordings that don't exist.
**Alternatives considered:** Leaving the old copy until retention controls exist (the site would contradict the consent screen students agree to).
