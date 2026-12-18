# Rapiflix

Rapiflix is a route-driven movie and series discovery site built with vanilla JavaScript and Cloudflare Pages Functions.

## Experience

- The catalogue paints its local fallback content immediately, then enriches it with TMDB data.
- There is no full-screen startup splash, player loading overlay, animated custom pointer, or cursor-follow effect.
- Movie and series title pages include metadata, cast, trailers, and season/episode navigation.
- Watch rooms use a responsive 16:9 player stage and keep Rapiflix navigation in the same tab.
- Search, saved titles, theme switching, accent palettes, and responsive navigation remain available.

## Routes

- `/` — home and discovery rails
- `/movies` — movie catalogue
- `/series` — TV catalogue
- `/anime` — anime catalogue
- `/new` — recent movies and series
- `/search?q=...` — search
- `/title/:id` — title details
- `/watch/:id` — movie or episode player

## TMDB integration and secrets

The browser calls the same-origin `/api/tmdb/*` Pages Function. That function allowlists supported TMDB paths and query parameters and adds `TMDB_API_KEY` server-side from a Cloudflare Pages secret. Do not put a TMDB key in `app.js`, HTML, or `streams.json`. For local development, use a private `.dev.vars` file with Wrangler.

TMDB is a metadata and discovery provider. A TMDB ID does not grant permission to stream a movie.

## Playback and popup protection

`streams.json` contains the authorized VidCore movie and TV URL templates. Movie IDs are passed to `/embed/movie/{tmdb_id}`; TV episodes use `/embed/tv/{tmdb_id}/{season}/{episode}`. The frontend validates HTTPS and the VidCore hostname before creating the iframe. Per-title PeerTube mappings remain opt-in and require a real PeerTube video ID; a TMDB ID is not a PeerTube ID.

The player iframe is sandboxed without `allow-popups`, `allow-popups-to-escape-sandbox`, or `allow-top-navigation`. This prevents the embedded page and nested frames from opening ordinary popup/new-tab windows or navigating the top-level Rapiflix page. The standalone `player.html` uses the same restrictions. Rapiflix itself does not inject ad scripts or open external links in new tabs.

**Important limitation:** VidCore is cross-origin. Rapiflix cannot inspect or remove ad overlays that the provider renders inside its own iframe, nor can an iframe HTTP response prove that a particular title has playable media. The sandbox blocks popup/new-tab and top-level navigation attempts, but an in-frame provider overlay or navigation may still be displayed inside the player. If the sandbox prevents a provider feature it requires, that title may not play. Use a licensed, ad-free source to guarantee an entirely ad-free viewing experience.

When a VidCore title cannot be played, the watch room retains a same-tab link to official viewing options rather than claiming playback was verified.

## Development

Run the static site:

```bash
python3 -m http.server 8000
```

For Cloudflare Pages Functions, use Wrangler with a private `.dev.vars` file and run:

```bash
npx wrangler pages dev .
```

The repository's GitHub Actions workflow checks JavaScript syntax and runs the recovery/playback contract tests on pushes and pull requests to `main`.
