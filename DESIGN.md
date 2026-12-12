# Bridge Design System (`DESIGN.md`)

> **Aesthetic Direction:** *Warm Civic Print-Shop & Community Guidebook* — approachable, phone-first, offline-printable learning cards with warm sunlit accents (peach, gold, mint) on forest-ink paper. Designed so first-time AI learners and community organizers can scan any page in 5 seconds.

---

## 1. Visual Identity & Surfaces

Bridge serves organizers, teachers, librarians, clinic volunteers, and small businesses on phones and printed handouts. Every surface must feel welcoming, human, and instantly legible with zero client-side JavaScript.

| Token | Value | Role |
| :--- | :--- | :--- |
| `--paper` | `#faf9f5` | Primary warm paper canvas |
| `--white` | `#ffffff` | Elevated example cards & prompt blocks |
| `--ink` | `#193d32` | Deep forest headings and primary wordmark |
| `--text` | `#344c43` | High-contrast readable body copy |
| `--muted` | `#5b6a62` | Durations, metadata, and secondary hints |
| `--green` | `#174d3d` | Primary interactive links and CTA buttons |
| `--green-dark` | `#103b2e` | Primary CTA hover state |
| `--mint` | `#e5ede2` | Values strip, subtle badges, positive checks |
| `--peach` | `#f7e5d9` | Warm highlight notes & caution callouts |
| `--orange` | `#e79b6a` | Brand dot, friendly accent strokes |
| `--gold` | `#f1d48b` | Sun/example badge highlight |
| `--line` | `#d8dfd5` | Hairline card borders and section dividers |

---

## 2. Typography

- **Body & UI Chrome:** `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`, `17px / 1.65` (generous phone-readable base size, zero webfont latency).
- **Headings (`h1`, `h2`):** Medium weight (`500`), tight tracking (`-0.045em`), fluid scale (`clamp(2.7rem, 6.5vw, 5.8rem)` for `h1`).
- **Editorial Emphasis (`em`, quotes):** `Georgia, "Times New Roman", serif` for tactile contrast on hero highlights and illustrative examples.

---

## 3. Icon-First Navigation & Low-Text Rules

Bridge uses a single zero-dependency 27-icon inline SVG system (`src/components/Icon.astro`, `24x24` viewBox, `stroke-width="1.7"`, `aria-hidden="true"`).

### Primary Path Anchors
| Path | Icon | Max Card Copy |
| :--- | :--- | :--- |
| **Learn** (`/learn/`) | `book` | 1 short action sentence + `12 lessons · 20 min or less` |
| **Tools** (`/build/`) | `tools` | 1 short action sentence + `3 templates · No code` |
| **Groups** (`/playbook/`) | `people` | 1 short action sentence + `Session plan · Slides · Guides` |
| **Start here** (`/start-here/`) | `play` | `Start · 10 min` |
| **Offline kit** (`/downloads/`) | `download` / `package` | Zip + SHA-256 + printable option |

### Copy Discipline
- **Navigation labels:** 1 word + 19px icon (`Learn`, `Tools`, `Groups`, `About`).
- **Values strip:** 4 icon + 2-word chips (`Free lessons`, `Editable templates`, `Paper options`, `Offline reading`).
- **Lesson rows:** 2-digit number + title + `clock` icon + duration (`min`). No paragraph blurbs in list rows.
- **Privacy guarantee:** Always pair `shield` icon with concise `No account · No tracking`.
- **Every tool blueprint** must visibly surface a privacy risk badge + redaction checklist before any prompt block.

---

## 4. Print, Offline & Accessibility

- Works with **zero client-side JS** to read every lesson, blueprint, and playbook page.
- Printable handouts and offline ZIP kit (`releases/bridge-offline-kit-*.zip`) stay first-class outputs.
- Build-failing SEO/GEO audit (`scripts/audit-seo.mjs`) enforces canonical URLs, `<title>`, `<meta description>`, `<h1>`, JSON-LD, and `noindex` hygiene.
- Verify after any UI change: `npm run check && npm run build` (plus `scripts/audit-seo.mjs`).
