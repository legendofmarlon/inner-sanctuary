/**
 * Inner Sanctuary — Signature Aesthetics & Unified Vibe Controller (v1.1)
 * Merges Frost, Herbarium, Sky & Resonance into ONE sleek collapsible "✨ Vibe" pill
 * so every screen stays calm, spacious, and clutter-free.
 */
(function () {
  'use strict';

  const STORE_KEY = 'sanctuary_aesthetics_v1';
  const FROST_KEY = 'sanctuary_winter_frost_v1';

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
    if (!document.body || document.getElementById('saVibeWrap')) return;

    const leftBot = document.createElement('div');
    leftBot.className = 'sa-botanical-left';
    leftBot.setAttribute('aria-hidden', 'true');
    const rightBot = document.createElement('div');
    rightBot.className = 'sa-botanical-right';
    rightBot.setAttribute('aria-hidden', 'true');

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
    document.body.classList.add('sa-vibe-unified');

    // Unified collapsible ✨ Vibe pill
    const wrap = document.createElement('div');
    wrap.id = 'saVibeWrap';
    wrap.className = 'sa-vibe-wrap';

    const dock = document.createElement('div');
    dock.id = 'saPreviewDock';
    dock.className = 'sa-preview-dock';
    dock.setAttribute('role', 'group');
    dock.setAttribute('aria-label', 'Atmosphere & Frost controls');

    // 1. Frost toggle inside ✨ Vibe
    const frostBtn = document.createElement('button');
    frostBtn.type = 'button';
    frostBtn.className = 'sa-chip-btn';
    const syncFrostBtn = () => {
      const on = document.body.classList.contains('winter-frost-active');
      frostBtn.classList.toggle('is-on', on);
      frostBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      frostBtn.textContent = on ? '❄️ Frost: On' : '❄️ Frost: Off';
    };
    frostBtn.addEventListener('click', () => {
      const legacy = document.getElementById('winterFrostToggle');
      if (legacy) {
        legacy.click();
      } else {
        const next = !document.body.classList.contains('winter-frost-active');
        document.body.classList.toggle('winter-frost-active', next);
        try { localStorage.setItem(FROST_KEY, next ? '1' : '0'); } catch (_) {}
      }
      syncFrostBtn();
    });
    dock.appendChild(frostBtn);
    window.setTimeout(syncFrostBtn, 120);

    // 2. Signature Aesthetic toggles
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

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'sa-vibe-trigger';
    trigger.setAttribute('aria-expanded', 'false');
    trigger.innerHTML = '<span>✨</span><span>Vibe</span>';
    trigger.addEventListener('click', (ev) => {
      ev.stopPropagation();
      syncFrostBtn();
      const open = wrap.classList.toggle('is-open');
      trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    document.addEventListener('click', (ev) => {
      if (!wrap.contains(ev.target)) {
        wrap.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
      }
    });

    wrap.appendChild(dock);
    wrap.appendChild(trigger);
    document.body.appendChild(wrap);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
