# Overflow Studio — website

Overflow is an execution company built around **plug-in departments**. The first
department is **Product**: product design + development, activated around a
defined outcome. The client keeps vision, strategy and ownership; Overflow takes
execution and delivery.

The site is written as an argument, not an agency brochure — each section answers
the next question in the visitor's mind, and one visual metaphor recurs
throughout: `[ organization ] [ capacity gap ] [ Overflow ] → complete system`.

## Stack

Static HTML, CSS and vanilla JS. No build step, no framework, no dependencies.

```
index.html    the full page — 18 sections, semantic and ordered as the argument
styles.css    design system (tokens, grid, type scale) + every diagram
main.js       diagram state machines, scroll progress, reveals, tabs
```

Run it locally with any static server:

```
python3 -m http.server 8000
# → http://localhost:8000
```

Deploy by uploading the three files (plus this README) to any static host —
Netlify, Vercel, Cloudflare Pages, S3, nginx.

## Before going live

**Set the CTA destination.** Every "Activate capacity" / "Talk to Overflow"
button currently scrolls to the final section. Set `CONTACT_URL` at the top of
`main.js` to a real destination (a `mailto:` address, an intake form, a
scheduling link) and every CTA on the page picks it up:

```js
var CONTACT_URL = 'mailto:you@example.com';
```

Nothing else is a placeholder. The only numbers on the site — eight weeks
compressed to three, and 8–10 founder hours recovered per week — are the two
verified proof points, presented as past results rather than promises. There are
no invented clients, logos, testimonials or metrics anywhere.

## Design system

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#0B0B0B` | page |
| `--text` | `#F4F1EA` | primary text |
| `--muted` | `#A7A39B` | secondary text |
| `--accent` | `#FF6A00` | **activated capacity only** |
| `--line` | `#242424` | structure |
| `--cream` | `#FFF3DC` | text on activated surfaces |

Orange is load-bearing: it marks activation, progress, CTAs and selected states,
and nothing else. Type is Inter (Google Fonts, with a system fallback stack).

## Motion

Animation carries meaning or it isn't there. Every moving thing communicates
capacity, activation, flow or progress:

- **Hero rail** — a state machine: `gap → approach → align → lock → stabilise → release`, looping. It pauses when scrolled out of view or the tab is hidden.
- **Capacity gap bars** — the need extends past what the team can execute.
- **Stack vs. swap** — permanent layers accumulating, against one socket that takes a module and releases it.
- **Roles → department** — individual chips recede, the department becomes the object.
- **Execution flow** — stages activate left to right and stay connected.
- **How it works** — a scroll-linked progress line. Scroll is never hijacked.
- **Proof** — eight weeks of work compressing into three; the hours counter rises once.

### Accessibility

- `prefers-reduced-motion: reduce` freezes every diagram at its **explained final state** (system complete) instead of removing the explanation.
- With JavaScript disabled, `html:not(.js)` rules render the same final states, so nothing is invisible and no meaning is lost.
- Keyboard: skip link, visible focus rings, arrow-key tabs on the capability selector, Escape closes the mobile menu.
- No horizontal overflow at any width; mobile simplifies the block diagram rather than shrinking it.

## If this later moves to Next.js

The structure is deliberately portable: each `<section>` in `index.html` maps to
one component, `styles.css` carries over as-is (it uses plain custom properties,
no preprocessor), and `main.js` splits into per-component `useEffect` hooks. The
usual reasons to port would be a CMS, a real intake form, or case-study pages —
none of which the single page needs today.
