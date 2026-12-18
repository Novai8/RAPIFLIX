# RapiFlix complete interface redesign

## Scope
Replace the visual language across every existing route while retaining the vanilla JavaScript application, Cloudflare Pages architecture, TMDB metadata proxy, and authorized VidCore integration.

## Routes covered
- `/` discovery home and editorial rails
- `/movies`, `/series`, `/anime` catalogue pages
- `/new` recent releases
- `/search?q=...` search results and suggestions
- `/title/:id` detail page, cast, trailer and TV episode guide
- `/watch/:id` watch room and provider state

## Design system
Editorial cinema journal: graphite canvas, warm-white typography, restrained acid-lime accent, cinematic backdrop imagery, strong display typography, compact uppercase metadata, crisp poster grids, thin separators, responsive layouts, light theme, alternate accent palettes and reduced-motion support.

## Frontend
Keep existing route-driven rendering, search, saved titles, sorting, pagination, season selection and playback initialization. Replace the old visual system across the shared header, home hero, catalogue cards, listing headers, detail pages, watch room, footer, mobile navigation and overlays.

## Backend and security
No backend changes. Preserve same-origin TMDB proxy and server-side `TMDB_API_KEY`; preserve VidCore templates, URL validation and iframe sandbox. Do not add ad scripts, popup permissions or top-level navigation permissions. Escape TMDB-derived text. TMDB IDs do not guarantee stream availability.

## Acceptance
Every existing route uses the new visual system; all existing controls and API integrations remain intact; mobile layout avoids horizontal overflow; reduced-motion preference is honored; syntax and regression tests pass.
