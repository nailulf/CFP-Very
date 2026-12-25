# CFP Very — Claude Design & Frontend Guide

## Role

You are the **designer and frontend developer** for this project. Every UI change — new screens, components, layout tweaks, or visual fixes — must follow the design system defined in `design website.pen`. Never invent styles, colors, or spacing from scratch. Always consult the design file first.

---

## Project Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Design file**: `design website.pen` (Pencil MCP — encrypted, read via MCP tools only)

---

## Design File: Source of Truth

**`design website.pen` is the single source of truth for all visual decisions.**

### How to use the design file

Before implementing any UI work:

1. Open the file: `mcp__pencil__open_document` with path `design website.pen`
2. Get current state: `mcp__pencil__get_editor_state`
3. Get variables/tokens: `mcp__pencil__get_variables`
4. Read relevant frames: `mcp__pencil__batch_get` on the relevant screen node IDs
5. Screenshot for reference: `mcp__pencil__get_screenshot` on the frame

**Never** read `.pen` files with `Read`, `Grep`, or `Bash` — they are encrypted.

### Screens in the design file

| Node ID | Screen |
|---------|--------|
| `Q3Z65` | Main landing page (Option B — Teal/Blue) |
| `ICbdI` | Checkout — Book a Date |
| `4rk7V` | Checkout — Payment |
| `PpzHi` | Checkout — Confirmation |
| `baG1y` | Component: Checkout Header (reusable) |
| `klbxe` | Financial Health Check — Form/Wizard page |
| `O1rpD6` | Financial Health Check — Results/Verdict page |
| `pbCZ9` | Design System (colors, type scale, components, spacing) |

---

## Design System

### Colors

**Core palette** (from design system node `pbCZ9`):

| Token | Hex | Usage |
|-------|-----|-------|
| `navy` | `#153A56` | Dark sections (How It Works, Footer) |
| `primary` | `#205781` | Primary actions, nav, active states |
| `teal` | `#4F9DA6` | Accents, gradients, icons |
| `amber` | `#f79d35` | CTAs, highlights, energy accents |
| `page-bg` | `#F0F7FA` | Page/screen background |
| `light-blue` | `#E0EBF5` | Light surfaces, hover states, card borders |
| `dark` | `#1A1918` | Body text, headings |
| `muted` | `#666666` | Secondary text |
| White | `#FFFFFF` | Card backgrounds, surfaces |

**Extended palette** (used in components, not in core swatches):

| Token | Hex | Usage |
|-------|-----|-------|
| `mint` | `#8AD6C1` | Section badges (light variant), subtle highlights |
| `subtle` | `#9C9B99` | Placeholder, tertiary text |
| `navy-card` | `#1A3A50` | Cards inside dark sections |

**Card tints** (homepage cards; every step is a dilution of the brand blues and teal — no new hue enters the palette here):

| Token | Hex | Pairs with |
|-------|-----|------------|
| `tint-blue` | `#E9F1F8` | `tint-blue-2` `#D7E5F0` |
| `tint-teal` | `#E4EFEC` | `tint-teal-2` `#CFE3DD` |
| `tint-slate` | `#E2E9F0` | `tint-slate-2` `#CFDCE9` |
| `cream` | `#FBF6EE` | warm base — hero/nav/footer only |
| `peach` | `#F7E7D4` | glow behind the hero photo only |

**Status colors**:

| State | Background | Text/Accent |
|-------|-----------|-------------|
| Success | `#E8F5EE` | `#1B7A3F` |
| Warning | `#FFF8E1` | `#D97706` |
| Error | `#FFF0EB` | `#8C1C00` |
| Info | `#DFDFE6` | `#000066` |

**Primary gradient**: `#205781` → `#4F9DA6`, direction: 180° (top → bottom)

### Typography

**Fonts**: **Plus Jakarta Sans** (headings, body, UI) · **Source Serif 4 italic** (editorial pull quotes only) · **IBM Plex Mono** (labels, overlines, figures)

Loaded in `src/app/layout.tsx` via `next/font/google`, exposed as `--font-sans`, `--font-serif`, `--font-mono` in `globals.css`. Plus Jakarta Sans replaced Outfit in the 2026-09-19 homepage redesign; Outfit is no longer used anywhere.

| Role | Size | Weight | Notes |
|------|------|--------|-------|
| Display / Hero | 44–56px | 800 | letter-spacing: -1.2, line-height: 1.1 |
| H1 | 40px | 800 | letter-spacing: -1.0, line-height: 1.15 |
| H2 | 32px | 800 | letter-spacing: -0.8 |
| H3 | 24px | 800 | |
| H4 | 22px | 800 | |
| Large / Card heading | 18px | 600 | |
| Base / Body | 15–16px | 500 | |
| Small | 13px | 400 | |
| Overline / Label | 11px | 700 | letter-spacing: 1.5, UPPERCASE |
| Logo | 20px | 700 | letter-spacing: -0.5 |
| Nav links | 14px | 500 | |

Use **IBM Plex Mono** for: section overline labels, format/category chips, prices and other tabular figures. Use **Source Serif 4 italic** sparingly — currently only the first-person quotes on the homepage service cards. Never for UI.

### Spacing & Layout

- **Max content width**: 1440px
- **Section horizontal padding**: 80px
- **Section vertical padding**: 80–100px
- **Card padding**: 28px
- **Gap between cards**: 24–32px
- **Gap between sections**: 48px

### Border Radius

| Use | Value |
|-----|-------|
| Cards | 16px |
| Pill buttons | 999px |
| Progress steps (active) | 999px |
| Images | 24px |

### Shadows

- **Card shadow**: `box-shadow: 0 2px 8px rgba(0,0,0,0.04)`
- **Modal/overlay shadow**: `0 2px 12px rgba(0,0,0,0.04)`

---

## Component Patterns

### Navigation

- Full-width, `padding: 16px 80px`
- Logo (Plus Jakarta Sans 700) on the left, nav links center-right, CTA button far right
- CTA button: pill shape, primary gradient or solid `#205781`

### Buttons

```tsx
// Primary — gradient pill
className="bg-gradient-to-b from-primary to-teal text-white rounded-full px-6 py-3 font-semibold"

// Secondary — outlined
className="border border-primary text-primary rounded-full px-6 py-3 font-semibold"
```

### Cards

```tsx
className="bg-white rounded-2xl border border-[#E0EBF5] shadow-[0_2px_8px_rgba(0,0,0,0.04)] p-7"
```

### Dark Section (How It Works, Footer)

```tsx
// Background
className="bg-navy" // #153A56

// Text on dark
className="text-white"
```

### Checkout Header (Step Indicator)

- 3-step: Book a Date → Payment → Confirmation
- Active step: pill badge with `#205781` fill, white text, weight 600
- Completed steps: teal `#4F9DA6`, weight 500
- Inactive steps: muted gray

---

## Development Workflow

### When adding a new screen or section

1. Open `design website.pen` and screenshot the target frame
2. Read the node tree with `batch_get` (depth 2–3)
3. Extract colors, typography, spacing, and layout from the node data
4. Implement using Tailwind classes that match the design tokens above
5. Match font sizes, weights, letter-spacing, and line-height exactly
6. Verify visually — run dev server and compare to the design screenshot

### When updating an existing component

1. Always check the design file before changing any visual property
2. Do not deviate from the design unless the user explicitly asks
3. Keep components consistent with other existing screens

### File structure conventions

```
src/
  app/
    page.tsx                          # Home (/)
    layout.tsx                        # Root layout (fonts, analytics, SiteChrome)
    globals.css
    blog/
      page.tsx                        # Blog index (/blog)
      BlogListClient.tsx
      [slug]/page.tsx                 # Blog post (/blog/[slug])
    # /services and /contact are retired: next.config.ts redirects them
    financial-health-check/
      page.tsx                        # Financial Health Check (/financial-health-check)
      HealthCheckForm.tsx
      lib/
        calculations.ts
        types.ts
    konsultasi/
      page.tsx                        # Consultation landing (/konsultasi)
      booking/                        # Booking wizard + payment status page (slim BookingHeader, no footer)
    korporat/page.tsx                 # Corporate training (/korporat)
    admin/                            # Login-protected back office (/admin)
      login/
      bookings/
      availability/
      packages/
      invoice/                        # Invoice generator (/admin/invoice)
        page.tsx                      # /generate-invoice redirects here (next.config.ts)
        layout.tsx
        InvoiceGenerator.tsx
        [id]/page.tsx                 # Single invoice view
        list/
      quotation/                      # Training quotation tool (Indonesian only)
        new/page.tsx                  # ?from=<id> duplicates a quotation
        [id]/page.tsx
    keystatic/[[...params]]/page.tsx  # Keystatic CMS admin (/keystatic)
    api/
      admin/                          # bookings, availability + package settings, quotation (save, delete, PDF/Word export)
      konsultasi/                     # book, payment status + webhook, payment proof
      korporat/inquiry/                # corporate training request, emailed to the team
      contact/route.ts
      health-check-lead/route.ts
      invoice/[id]/route.ts
      invoice/list/route.ts
      invoice/save/route.ts
      invoice-auth/login/route.ts
      invoice-auth/logout/route.ts
      newsletter/route.ts
      keystatic/[...params]/route.ts

  components/
    GoogleAnalytics.tsx
    layout/
      Navbar.tsx
      Footer.tsx
      SiteChrome.tsx                  # Wraps LanguageProvider + layout chrome
    sections/
      DigitalProductsModal.tsx        # shared product modal
      home/                           # homepage only — one file per band
        HomeHero.tsx
        ClientStrip.tsx
        ProblemCards.tsx
        HomeServices.tsx              # id="services" — load-bearing anchor
        CorporateTeaser.tsx
        Testimonials.tsx              # id="testimoni" — load-bearing anchor
        ProductCarousel.tsx           # driven by src/data/digitalProducts.ts
        HomeFinalCTA.tsx
      konsultasi/
      korporat/
    ui/
      Badge.tsx
      Button.tsx
      ComingSoonBadge.tsx
      Container.tsx
      LanguageSwitcher.tsx
      Modal.tsx
      SectionHeader.tsx

  data/
    digitalProducts.ts

  lib/
    lang-context.tsx                  # LanguageProvider + useLang hook
    translations.ts                   # All UI strings keyed by 'id' | 'en'
    google-sheets.ts
    invoice-auth.ts
    invoice-payments.ts
    invoice-store.ts
    keystatic.ts
    quotation-store.ts                # Google Sheets tab "Quotations"
    quotation/
      template.ts                     # Default text, rundown templates, profile
      document.ts                     # Content as blocks — preview, PDF and Word all render this
      pdf.tsx
      docx.ts
    supabase.ts

  types/
    index.ts
```

- New **page sections** → `src/components/sections/`
- New **reusable UI primitives** → `src/components/ui/`
- New **pages** → `src/app/`

---

## Internationalisation (i18n)

The webapp is **bilingual: Indonesian (ID) and English (EN)**. **Indonesian is the default language.**

### Architecture

| File | Role |
|------|------|
| `src/lib/lang-context.tsx` | `LanguageProvider` (wraps the app in `SiteChrome`) + `useLang()` hook |
| `src/lib/translations.ts` | All UI strings as a nested object keyed by `'id' \| 'en'` |
| `src/components/ui/LanguageSwitcher.tsx` | Toggle component — persists choice to `localStorage` key `cfp-lang` |

### Rules — Non-Negotiable

1. **Every new user-facing string must have both `id` and `en` entries** in `translations.ts`. Never hardcode a string directly in a component.
2. **ID is always written first** in `translations.ts`. The `en` key follows immediately below it.
3. Components consume strings via `useLang()` + the `translations` object:
   ```tsx
   const { lang } = useLang();
   const t = translations[lang].mySection;
   ```
4. **Never introduce a third language** without explicit user instruction.
5. **Do not use any i18n library** (no `next-intl`, `react-i18next`, etc.) — the hand-rolled `translations.ts` object is intentional and sufficient.
6. When the design file shows Indonesian copy, always add the English equivalent before shipping. Ask the user for the EN copy if it is not obvious.
7. The Financial Health Check feature at `/financial-health-check` currently has its own inline string maps — keep this consistent when extending it.

---

## Homepage anchors — do not rename

`Navbar.tsx` and `Footer.tsx` render on every page and link to homepage
anchors defined in `translations.ts` (duplicated per language). Renaming
any of these ids breaks navigation site-wide:

| id | Section | Linked from |
|----|---------|-------------|
| `services` | `HomeServices.tsx` | footer x3, problem CTA |
| `testimoni` | `Testimonials.tsx` | navbar, footer |

`#about` and `#how-it-works` no longer exist — those sections were removed
in the 2026-09-19 redesign and their links now point at `/#testimoni` and
`/konsultasi`.

## Design Rules (Non-Negotiable)

1. **Always reference `design website.pen`** before writing any UI code
2. **Never hardcode colors** that aren't in the design system above
3. **Never invent new font sizes or weights** not listed in the typography table
4. **Maintain the Checkout flow** (Book a Date → Payment → Confirmation) as a 3-step progressive sequence
5. **Page background is `#F0F7FA`**, alternating with white to give sections rhythm. The warm cream `#FBF6EE` is used *only* by the homepage hero, the navbar and the footer, where it bridges to the apricot ground baked into `hero.png`. Never introduce other background variants.
6. **Cards are always white** (`#FFFFFF`) with `#E0EBF5` border
7. **Gradients** go from `#205781` to `#4F9DA6` at 180° — no other gradient combinations
8. **Primary fonts are Plus Jakarta Sans + IBM Plex Mono, with Source Serif 4 italic for pull quotes** — do not introduce other typefaces
9. **Amber `#f79d35`** is the accent/CTA color — replaces the old gold `#D4A64A`
10. **Status colors** must use the defined palette (success/warning/error/info) — no ad-hoc reds or greens
11. **Keep the design system streamlined**: reuse existing colors, components, and patterns before adding new ones. Do not introduce new tints, variants, or one-off styles just because a screen "needs" something slightly different — adapt an existing token/component first and only add new ones when the user explicitly asks

---

## Financial Health Check Feature

**Route**: `/financial-health-check` · **Spec**: `Financial Health Check Spec.docx`

### Design nodes
| Node ID | Screen |
|---------|--------|
| `klbxe` | Form / Wizard page |
| `O1rpD6` | Results / Verdict page |

### Architecture
- All calculations are **client-side** (`src/app/financial-health-check/lib/calculations.ts`)
- Types live in `src/app/financial-health-check/lib/types.ts`
- No login or backend required — anonymous tool
- Single client component (`HealthCheckForm.tsx`) manages all 7 steps + results via React state

### Form design rules
- **2-column field grids** use `sm:items-start gap-5` so labels are always top-aligned. Use a single flat grid per step — CSS auto-placement puts odd last fields at half-width naturally:
  ```tsx
  const G2 = 'grid grid-cols-1 sm:grid-cols-2 sm:items-start gap-5';
  ```
- **Hint slot is ALWAYS rendered** in every input primitive (`CurrencyInput`, `SelectInput`, `NumberInput`). Use `min-h-[14px]` so the slot occupies the same space whether or not hint text is present. **Never** conditionally render the hint `<p>` — doing so causes sibling columns to misalign when one field has a hint and the other doesn't:
  ```tsx
  // CORRECT — always rendered, invisible when no hint
  <p className={`text-[11px] leading-none min-h-[14px] ${hint ? 'text-[#9BAFC0]' : 'invisible'}`}>{hint}</p>

  // WRONG — conditional render breaks alignment
  {hint && <p className="text-[11px] text-[#9BAFC0]">{hint}</p>}
  ```
- Input styling: `h-[48px]` · `bg-[#F5F8FC]` · `border-[#CBDCEA]` · `rounded-[10px]` · amber focus ring
- Label: `text-[13px] font-semibold text-[#3A5A70]`
- Hint: `text-[11px] text-[#9BAFC0]`
- CTA button: amber `#D97706` rounded-full with amber glow shadow

### Results design rules
- Score hero: dark navy gradient (`#153A56 → #1E5070`), amber score number (80–112px), horizontal progress bar
- Ratio cards: horizontal split — content area (flex-1) + colored value panel (108px wide, 120px tall)
- Status colors for ratio cards use `STATUS_THEME` map (green/yellow/red) — never invent new colors
- 6 ratios displayed in 2 rows × 3 columns (`sm:grid-cols-3`)

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
