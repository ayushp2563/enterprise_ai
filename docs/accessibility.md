# Accessibility audit

This app uses **axe-core** via **Playwright** (`npm run a11y:audit` in `frontend/`). The audit covers public routes: `/`, `/login`, and `/register` (authenticated dashboards need a live API session and are out of scope for automated checks in CI).

## Before (baseline)

Automated scan of `/`, `/login`, and `/register` on the pre-change UI found:

| Route | Rule | Impact | Issue |
| --- | --- | --- | --- |
| `/login` | `link-in-text-block` | serious | Footer link “Register your company” was only distinguished by color from surrounding muted text (contrast ~1.29:1; minimum 3:1 for inline links). |
| `/register` | `link-in-text-block` | serious | Footer link “Sign in” had the same color-only distinction problem. |
| All public routes | `region` / structure | moderate | No skip link or consistent `#main-content` landmark on marketing and auth pages. |
| `/` | landmarks / headings | moderate | Feature cards used icons without `aria-hidden`; feature block lacked a section heading for screen readers. |
| Components | `button-name` | serious | Icon-only controls (chat send, copy invitation link, account menu) lacked accessible names. |
| Auth / loading UI | status | moderate | Loading spinners had no `role="status"` or screen-reader text. |

**Repository note:** `frontend/lib/` had been omitted from git because the root `.gitignore` ignored every `lib/` directory, so the frontend could not be built from a clean clone until that was corrected.

## After (this change)

| Area | Fix |
| --- | --- |
| Inline links | Login/register footer links use `underline` plus `text-foreground` so they are not color-only. |
| Landmarks | `SkipToMain` link, `#main-content` on `/`, `/login`, `/register`, and a features `<section>` with visually hidden `<h2>` on the home page. |
| Labels | `aria-label` on chat submit, policy question field, account menu, and copy-invitation buttons; invite role `Select` wired with `id` / `aria-label`. |
| Loading | `role="status"` and visually hidden loading text on home and protected-route spinners. |
| Navigation | Dashboard header wrapped in `<nav aria-label="Main navigation">`. |

Latest CI-style run: **0 critical / 0 serious** violations on `/`, `/login`, `/register`.

## Running locally

```bash
cd frontend
npm ci
npm run build
npm run a11y:audit
```

Results are written to `frontend/a11y-results.json` (gitignored).