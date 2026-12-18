(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const root = document.documentElement;
  const readPreference = (key, fallback) => {
    try { return localStorage.getItem(key) || fallback; }
    catch (_) { return fallback; }
  };
  const savePreference = (key, value) => {
    try { localStorage.setItem(key, value); } catch (_) {}
  };

  const theme = readPreference('rapiflix-theme', 'dark');
  root.dataset.theme = theme === 'light' ? 'light' : 'dark';

  const palettes = ['lime', 'coral', 'cyan', 'violet'];
  const savedPalette = readPreference('rapiflix-palette', 'lime');
  root.dataset.palette = palettes.includes(savedPalette) ? savedPalette : 'lime';

  document.addEventListener('keydown', event => {
    const target = event.target;
    const typing = target && /input|textarea|select/i.test(target.tagName);
    if (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      $('#searchInput')?.focus();
    }
  });

  $('#paletteToggle')?.addEventListener('click', () => {
    const current = palettes.indexOf(root.dataset.palette);
    const next = palettes[(current + 1) % palettes.length];
    root.dataset.palette = next;
    savePreference('rapiflix-palette', next);
  });

  window.RapiflixUI = {
    reduce: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
    $
  };
})();
