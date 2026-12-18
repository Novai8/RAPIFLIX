import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => readFile(path.join(root, file), 'utf8');
const files = [
  'index.html', 'app.js', 'routes.js', 'styles.css', '_redirects',
  'streams.json', 'functions/api/tmdb/[[path]].js',
  'functions/api/cinepro/[[path]].js', 'functions/api/health.js',
  'player.html', 'README.md', '_headers'
];
const [
  html, app, routes, css, redirects, streams, tmdb, cinepro,
  health, player, readme, headers
] = await Promise.all(files.map(read));

test('site shell mounts the app without a splash or loading overlay', () => {
  assert.match(html, /id="app"/);
  assert.doesNotMatch(html, /id="loader"|loader-signal|loaderStatus|pointer-dot|pointer-ring/);
  assert.match(html, /paletteToggle/);
  assert.match(html, /searchSuggestions/);
  assert.match(html, /styles\.css\?v=20261218-total-redesign-v2/);
  assert.match(html, /app\.js\?v=20261218-total-redesign-v2/);
});

test('frontend supports title, watch, catalogue, and episode routes', () => {
  assert.match(app, /p\.startsWith\('\/title\/'\)/);
  assert.match(app, /p\.startsWith\('\/watch\/'\)/);
  assert.match(app, /function titleView/);
  assert.match(app, /function watchView/);
  assert.match(app, /data-watch-episode/);
  assert.match(app, /season-browser/);
  assert.match(redirects, /\/title\/\* \/ 200/);
  assert.match(redirects, /\/watch\/\* \/ 200/);
});

test('valid TMDB title IDs can be opened directly without first appearing in a catalogue', () => {
  assert.ok(app.includes("rawId=String(id??'')"));
  assert.ok(app.includes("const candidates=preferred?[preferred]:['movie','tv']"));
  assert.ok(app.includes('api(`${candidate}/${rawId}?language=en-US`)'));
  assert.ok(app.includes("if(!/^[1-9][0-9]{0,19}$/.test(rawId))return null;"));
});

test('movie catalogue retains the 1995–2026 discovery range and pagination', () => {
  assert.match(app, /primary_release_date\.gte=1995-01-01/);
  assert.match(app, /primary_release_date\.lte=2026-12-31/);
  assert.match(app, /data-load-more/);
  assert.match(app, /loadMovieRange/);
});

test('title details retain budget, box office, cast, trailer, and TV seasons', () => {
  assert.match(app, /budget/);
  assert.match(app, /boxOffice/);
  assert.match(app, /THE CAST/);
  assert.match(app, /cast-list/);
  assert.match(app, /videos\?language=en-US/);
  assert.match(app, /seasons:detail\.seasons/);
});

test('VidCore remains the configured authorized movie and TV provider', () => {
  assert.match(streams, /"provider": "VidCore"/);
  assert.match(streams, /"authorized": true/);
  assert.match(streams, /movieUrlTemplate/);
  assert.match(streams, /tvUrlTemplate/);
  assert.match(app, /function providerEmbed\(m\)/);
  assert.match(app, /isVidCoreSource/);
  assert.match(app, /return providerEmbed\(m\)\|\|configured/);
  assert.match(streams, /https:\/\/vidcore\.org\/embed\/movie\/\{tmdb_id\}/);
  assert.match(streams, /https:\/\/vidcore\.org\/embed\/tv\/\{tmdb_id\}\/\{season\}\/\{episode\}/);
});

test('watch room provides a fullscreen control for embedded and native players', () => {
  assert.match(app, /id="playerFullscreen"/);
  assert.match(app, /function setupPlayerFullscreen\(\)/);
  assert.match(app, /stage\.requestFullscreen/);
  assert.match(app, /document\.exitFullscreen/);
  assert.match(app, /fullscreen \\*; picture-in-picture/);
  assert.match(css, /#playerStage:fullscreen/);
  assert.match(css, /\\.player-fullscreen/);
});

test('provider iframe blocks new tabs, popups, and top-level navigation', () => {
  assert.match(app, /sandbox="allow-scripts allow-same-origin allow-forms allow-presentation allow-pointer-lock allow-orientation-lock"/);
  assert.doesNotMatch(app, /allow-popups|allow-top-navigation/);
  assert.match(app, /referrerpolicy="strict-origin-when-cross-origin"/);
  assert.match(app, /allow="autoplay; encrypted-media; fullscreen \\*; picture-in-picture"/);
  assert.doesNotMatch(app, /window\.open\s*\(/);
  assert.doesNotMatch(app, /target="_blank"/);
});

test('the standalone player also has no loader and uses popup-restricted sandboxing', () => {
  assert.match(player, /aspect-ratio: 16 \/ 9/);
  assert.match(player, /sandbox="allow-scripts allow-same-origin allow-forms allow-presentation allow-pointer-lock allow-orientation-lock"/);
  assert.doesNotMatch(player, /loader|spinner|setTimeout|allow-popups|allow-top-navigation/);
});

test('no custom cursor or mouse-tracking script remains in the app shell', () => {
  assert.doesNotMatch(html, /pointer-dot|pointer-ring|mouse-interactions\.js/);
  assert.doesNotMatch(routes, /pointermove|pointerover|pointerout|mouse-x|mouse-y|tilt-x|tilt-y/);
  assert.doesNotMatch(app, /mouse-interactions/);
  assert.doesNotMatch(css, /pointer-dot|pointer-ring|#loader/);
});

test('initial render is called before asynchronous catalogue warm-up', () => {
  assert.match(app, /render\(\);\s*loadStreams\(\)\.then/);
  assert.match(app, /Paint the local catalogue immediately/);
});

test('HLS playback supports both native HLS and the HLS.js fallback', () => {
  assert.match(html, /hls\.js@1\.6\.13/);
  assert.match(app, /canPlayType\('application\/vnd\.apple\.mpegurl'\)/);
  assert.match(app, /window\.Hls\?\.isSupported\(\)/);
  assert.match(app, /hls\.loadSource\(source\.url\)/);
});

test('PeerTube remains opt-in and requires explicit per-title video mappings', () => {
  assert.match(streams, /"peerTube"/);
  assert.match(streams, /"enabled": false/);
  assert.match(app, /function peerTubeSource\(m\)/);
  assert.match(app, /const peerTube=peerTubeSource\(m\);if\(peerTube\)return peerTube/);
  assert.match(app, /new window\.PeerTubePlayer\(frame\)/);
  assert.match(app, /playbackStatusUpdate/);
  assert.match(app, /Playback confirmed/);
});

test('unavailable playback points to official options in the same tab', () => {
  assert.match(app, /Official viewing options/);
  assert.match(app, /https:\/\/www\.themoviedb\.org\/\$\{m\.type==='tv'\?'tv':'movie'\}\/\$\{m\.id\}\/watch/);
  assert.doesNotMatch(app, /target="_blank"/);
});

test('TMDB API key remains server-side behind an endpoint allowlist', () => {
  assert.match(tmdb, /const ALLOWED/);
  assert.match(tmdb, /Only GET requests are supported/);
  assert.match(tmdb, /env\.TMDB_API_KEY/);
  assert.match(tmdb, /upstream\.searchParams\.set\("api_key", env\.TMDB_API_KEY\)/);
  assert.doesNotMatch(html + app, /TMDB_API_KEY|api_key=/);
  assert.match(tmdb, /errorName: error instanceof Error/);
});

test('CinePro proxy keeps GET-only, allowlisted and HTTPS URL validation', () => {
  assert.match(cinepro, /ALLOWED_PATHS/);
  assert.match(cinepro, /Only GET requests are supported/);
  assert.match(cinepro, /configuredBase/);
  assert.match(cinepro, /redirect: "error"/);
  assert.match(cinepro, /url\.protocol !== "https:"/);
});

test('security headers protect the app shell and external embeds', () => {
  assert.match(headers, /X-Content-Type-Options: nosniff/);
  assert.match(headers, /Referrer-Policy: strict-origin-when-cross-origin/);
  assert.match(headers, /X-Frame-Options: DENY/);
  assert.match(headers, /Permissions-Policy/);
  assert.match(headers, /Strict-Transport-Security/);
});

test('theme, accent palette, search and saved-title controls remain available', () => {
  assert.match(routes, /rapiflix-theme/);
  assert.match(routes, /dataset\.theme/);
  assert.match(routes, /const palettes = \['lime', 'coral', 'cyan', 'violet'\]/);
  assert.match(routes, /rapiflix-palette/);
  assert.match(html, /id="searchInput"/);
  assert.match(app, /async function searchCatalog/);
  assert.match(app, /data-suggestion-id/);
  assert.match(app, /rapiflix-favorites/);
  assert.match(app, /data-sort="rating"/);
});

test('responsive catalogue and player layout use the redesigned system', () => {
  assert.match(css, /--accent:#d6fb52/);
  assert.match(css, /\.movie-grid\{display:grid/);
  assert.match(css, /\.watch-layout\{display:grid;grid-template-columns/);
  assert.match(css, /\.player-stage iframe,\.player-stage video\{display:block;width:100%;height:100%;min-height:250px;aspect-ratio:16\/9/);
  assert.match(css, /@media\(max-width:600px\)/);
  assert.match(css, /prefers-reduced-motion/);
});

test('README states player limitations instead of claiming universal playback', () => {
  assert.match(readme, /TMDB ID does not grant permission to stream/);
  assert.match(readme, /cannot inspect or remove ad overlays/);
  assert.match(readme, /cannot inspect or remove ad overlays/);
  assert.match(readme, /iframe HTTP response prove that a particular title has playable media/);
});

test('health endpoint remains a JSON health check', () => {
  assert.match(health, /service: "rapiflix-api"/);
  assert.match(health, /Content-Type/);
});


test('restricted iframe embeds expose a separate RapiFlix fullscreen action', async () => {
  const app = await readFile(new URL('../app.js', import.meta.url), 'utf8');
  const css = await readFile(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(app, /Open RapiFlix fullscreen/);
  assert.match(app, /Fullscreen the RapiFlix stage, not the provider's internal player/);
  assert.match(app, /frame\?\.requestFullscreen/);
  assert.match(css, /\.player-fullscreen-label/);
});
