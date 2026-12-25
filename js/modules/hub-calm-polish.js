/**
 * Inner Sanctuary — Community Hub Calm Polish (Option A)
 * Slide-open Gratitude Wall composer + Tabbed Cypher / Pass-the-Verse / Vinyl deck.
 * Zero theme hijacking, zero layout thrash, zero mobile jitter.
 */
(function () {
  'use strict';

  function initGratitudeDrawer() {
    const form = document.getElementById('clubhouseGratitudeForm');
    if (!form || document.getElementById('hubCalmComposeBtn')) return;

    const bar = document.createElement('div');
    bar.className = 'hub-calm-compose-bar';
    const btn = document.createElement('button');
    btn.id = 'hubCalmComposeBtn';
    btn.type = 'button';
    btn.className = 'hub-calm-compose-btn';
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span>✦</span><span class="hub-calm-compose-label">Share a Gratitude Note or Photo</span>';
    bar.appendChild(btn);

    form.parentNode.insertBefore(bar, form);
    form.classList.add('hub-calm-collapsed');

    btn.addEventListener('click', () => {
      const open = !form.classList.contains('hub-calm-open');
      form.classList.toggle('hub-calm-collapsed', !open);
      form.classList.toggle('hub-calm-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      const label = btn.querySelector('.hub-calm-compose-label');
      if (label) label.textContent = open ? 'Close Note Composer' : 'Share a Gratitude Note or Photo';
      if (open) {
        const input = document.getElementById('gratitudeAuthorInput');
        if (input) window.setTimeout(() => input.focus({ preventScroll: true }), 140);
      }
    });
  }

  function initStudioDeck() {
    const cypher = document.getElementById('clubhouse-cypher');
    const verse = document.getElementById('clubhouse-pass-the-verse');
    if (!cypher || !verse || document.getElementById('hubCalmStudioTabs')) return;

    const tabs = document.createElement('div');
    tabs.id = 'hubCalmStudioTabs';
    tabs.className = 'hub-calm-studio-tabs';
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', 'Wing 02 Creative Studio');

    tabs.innerHTML = `
      <button type="button" class="hub-calm-studio-tab is-active" role="tab" aria-selected="true" data-calm-tab="cypher">🎤 Cypher Studio</button>
      <button type="button" class="hub-calm-studio-tab" role="tab" aria-selected="false" data-calm-tab="verse">✍️ Pass-the-Verse</button>
      <button type="button" class="hub-calm-studio-tab hub-calm-studio-tab--vinyl" role="tab" aria-selected="false" data-calm-tab="vinyl">💽 Throwback Vinyl</button>
    `;

    cypher.parentNode.insertBefore(tabs, cypher);
    verse.classList.add('hub-calm-studio-hidden');

    tabs.querySelectorAll('.hub-calm-studio-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const mode = tab.dataset.calmTab;
        if (mode === 'vinyl') {
          if (window.sanctuaryHubWings && window.sanctuaryHubWings.openThrowbacksVinyl) {
            window.sanctuaryHubWings.openThrowbacksVinyl('rnb');
          }
          return;
        }
        tabs.querySelectorAll('.hub-calm-studio-tab').forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        cypher.classList.toggle('hub-calm-studio-hidden', mode !== 'cypher');
        verse.classList.toggle('hub-calm-studio-hidden', mode !== 'verse');
      });
    });
  }

  function launchWishMeteors() {
    const vw = window.innerWidth || 1200;
    const vh = window.innerHeight || 800;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = reduced ? 1 : 5;
    let lastX = vw * 0.65;
    let lastY = vh * 0.35;

    for (let i = 0; i < count; i += 1) {
      const delay = i * 150;
      const startX = vw * (0.08 + Math.random() * 0.46);
      const startY = vh * (0.06 + Math.random() * 0.34);
      if (i === 0) {
        lastX = Math.min(vw - 80, startX + 360);
        lastY = Math.min(vh - 100, startY + 190);
      }
      window.setTimeout(() => {
        const star = document.createElement('span');
        star.className = 'hub-wish-meteor';
        star.style.left = startX.toFixed(0) + 'px';
        star.style.top = startY.toFixed(0) + 'px';
        document.body.appendChild(star);
        window.setTimeout(() => star.remove(), 1250);
      }, delay);
    }

    if (window.sanctuaryEcho) {
      if (typeof window.sanctuaryEcho.chaseStarPoint === 'function') {
        window.sanctuaryEcho.chaseStarPoint(lastX, lastY, 1200);
      }
      if (typeof window.sanctuaryEcho.burst === 'function') {
        window.sanctuaryEcho.burst(14);
      }
      if (typeof window.sanctuaryEcho.whisper === 'function') {
        window.sanctuaryEcho.whisper('Wish sent into the sky. Breathe in — and let it travel. 🌠', 5200);
      }
    }
  }

  function initWishButton() {
    if (document.getElementById('hubMakeWishBtn')) return;
    const row = document.querySelector('.hub-lodge-cta-row');
    if (!row) return;
    const btn = document.createElement('button');
    btn.id = 'hubMakeWishBtn';
    btn.type = 'button';
    btn.className = 'hub-wish-btn';
    btn.innerHTML = '<span>🌠</span><span>Make a Wish</span>';
    btn.addEventListener('click', launchWishMeteors);
    row.appendChild(btn);
    window.sanctuaryLaunchWish = launchWishMeteors;
  }

  function init() {
    initGratitudeDrawer();
    initStudioDeck();
    initWishButton();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
