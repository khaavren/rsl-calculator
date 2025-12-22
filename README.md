# RSL Calculator

A lightweight Next.js App Router starter that projects an RSL band from a few inputs. It is configured for one-click deployment to Vercel.

## Getting started

```bash
cd rsl-calculator
npm install
npm run dev
```

## Deploying to Vercel

1. Push this repo to GitHub/GitLab/Bitbucket.
2. In Vercel, import the repo, pick the default settings (Next.js framework), and deploy.
3. The default build command is `npm run build` and output directory is `.vercel/output` (handled automatically by Next.js).

## Project structure

- `app/` — App Router entry points.
- `app/page.tsx` — RSL calculator UI (placeholder formula).
- `app/layout.tsx` — global shell and metadata.
- `app/globals.css` — minimal styling.
- `package.json` — scripts and dependencies for Next.js on Vercel.
