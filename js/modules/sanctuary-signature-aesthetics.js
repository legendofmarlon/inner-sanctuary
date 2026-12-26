/**
 * Inner Sanctuary — Signature Aesthetics Live Preview Controller (v1.0)
 * Toggle independently or blend all 3 together:
 *   1. Herbarium  — Gold-foil botanical margins & heirloom photo mats
 *   2. Clockwork  — Real-time California sky tint + distant lanterns
 *   3. Resonance  — Concentric golden sound-wave halos & measure rules
 */
(function () {
  'use strict';

  const STORE_KEY = 'sanctuary_aesthetics_v1';

  function getTimeOfDay() {
    const h = new Date().getHours();
    if (h >= 5 && h < 11) return 'morning';
    if (h >= 11 && h < 17) return 'afternoon';
    if (h >= 17 && h < 22) return 'sunset';
    return 'night';
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    // Default all 3 ON so user previews the full magic right away!
    return { herbarium: true, clockwork: true, resonance: true };
  }

  function saveState(state) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  function applyState(state) {
    document.body.classList.toggle('sa-herbarium', !!state.herbarium);
    document.body.classList.toggle('sa-clockwork', !!state.clockwork);
    document.body.classList.toggle('sa-resonance', !!state.resonance);
    document.body.dataset.saTod = getTimeOfDay();
  }

  function init() {
    if (!document.body || document.getElementById('saPreviewDock')) return;

    // 1. Margin Botanicals
    const leftBot = document.createElement('div');
    leftBot.className = 'sa-botanical-left';
    leftBot.setAttribute('aria-hidden', 'true');
    const rightBot = document.createElement('div');
    rightBot.className = 'sa-botanical-right';
    rightBot.setAttribute('aria-hidden', 'true');

    // 2. Clockwork Sky Veil + 3 Far Lanterns
    const veil = document.createElement('div');
    veil.className = 'sa-clockwork-veil';
    veil.setAttribute('aria-hidden', 'true');
    const lanterns = document.createElement('div');
    lanterns.className = 'sa-lantern-layer';
    lanterns.setAttribute('aria-hidden', 'true');
    lanterns.innerHTML = '<span class="sa-lantern"></span><span class="sa-lantern"></span><span class="sa-lantern"></span>';

    document.body.appendChild(leftBot);
    document.body.appendChild(rightBot);
    document.body.appendChild(veil);
    document.body.appendChild(lanterns);

    const state = loadState();
    applyState(state);

    // 3. Compact Live Toggle Dock (try each solo or blend all 3!)
    const dock = document.createElement('div');
    dock.id = 'saPreviewDock';
    dock.className = 'sa-preview-dock';
    dock.setAttribute('role', 'group');
    dock.setAttribute('aria-label', 'Preview aesthetic layers');

    const items = [
      { key: 'herbarium', label: '🌿 Herbarium' },
      { key: 'clockwork', label: '🌅 Sky' },
      { key: 'resonance', label: '🎵 Resonance' }
    ];

    items.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sa-chip-btn' + (state[item.key] ? ' is-on' : '');
      btn.setAttribute('aria-pressed', state[item.key] ? 'true' : 'false');
      btn.textContent = item.label;
      btn.addEventListener('click', () => {
        state[item.key] = !state[item.key];
        btn.classList.toggle('is-on', !!state[item.key]);
        btn.setAttribute('aria-pressed', state[item.key] ? 'true' : 'false');
        saveState(state);
        applyState(state);
      });
      dock.appendChild(btn);
    });

    document.body.appendChild(dock);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
