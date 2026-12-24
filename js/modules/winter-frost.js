/**
 * Inner Sanctuary — Winter Frost Ice-Glass Controller (v1.1)
 * Pure frosted ice-glass card rims & scalloped snow crests (no snowfall loop).
 * Toggleable anytime via bottom-left pill; remembered in localStorage.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'sanctuary_winter_frost_v1';

  function getSavedState() {
    try {
      const val = localStorage.getItem(STORAGE_KEY);
      if (val === '0' || val === 'false') return false;
      if (val === '1' || val === 'true') return true;
    } catch (_) {}
    // Default ON during winter/holiday months (Nov, Dec, Jan)
    const m = new Date().getMonth();
    return m === 10 || m === 11 || m === 0;
  }

  function setFrostState(on, btn) {
    document.body.classList.toggle('winter-frost-active', on);
    if (btn) {
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.innerHTML = on ? '<span>❄️</span><span>Frost On</span>' : '<span>❄️</span><span>Frost Off</span>';
    }
    try {
      localStorage.setItem(STORAGE_KEY, on ? '1' : '0');
    } catch (_) {}
  }

  function initFrost() {
    if (!document.body || document.getElementById('winterFrostToggle')) return;

    const btn = document.createElement('button');
    btn.id = 'winterFrostToggle';
    btn.type = 'button';
    btn.title = 'Toggle seasonal winter frost ice-glass borders';
    btn.addEventListener('click', () => {
      const next = !document.body.classList.contains('winter-frost-active');
      setFrostState(next, btn);
    });
    document.body.appendChild(btn);

    setFrostState(getSavedState(), btn);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFrost);
  } else {
    initFrost();
  }
})();
