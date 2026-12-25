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

  function playWishChord() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.09);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.032, now + idx * 0.09 + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.09 + 1.8);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.09);
        osc.stop(now + idx * 0.09 + 1.85);
      });
    } catch (_) {}
  }

  function spawnWishEmber(x, y) {
    const ember = document.createElement('span');
    ember.className = 'hub-wish-ember';
    ember.style.left = x.toFixed(1) + 'px';
    ember.style.top = y.toFixed(1) + 'px';
    document.body.appendChild(ember);
    window.setTimeout(() => ember.remove(), 1150);
  }

  function spawnWishFlare(x, y) {
    const flare = document.createElement('span');
    flare.className = 'hub-wish-flare';
    flare.style.left = x.toFixed(1) + 'px';
    flare.style.top = y.toFixed(1) + 'px';
    document.body.appendChild(flare);
    window.setTimeout(() => flare.remove(), 1200);
  }

  function launchWishMeteors() {
    const vw = window.innerWidth || 1200;
    const vh = window.innerHeight || 800;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile = vw <= 768;

    playWishChord();

    // 1. Cinematic twilight veil so the shower blazes against the sky
    const veil = document.createElement('div');
    veil.className = 'hub-wish-veil';
    document.body.appendChild(veil);
    window.setTimeout(() => veil.remove(), 6350);

    // 2. Hero comet streaking majestically across the upper sky
    const heroStartX = vw * 0.06;
    const heroStartY = vh * 0.22;
    const hero = document.createElement('span');
    hero.className = 'hub-wish-meteor is-hero';
    hero.style.left = heroStartX.toFixed(0) + 'px';
    hero.style.top = heroStartY.toFixed(0) + 'px';
    document.body.appendChild(hero);
    window.setTimeout(() => hero.remove(), 5550);

    // 3. Companion meteor wave staggered across the sky
    const count = reduced ? 2 : (mobile ? 5 : 8);
    for (let i = 0; i < count; i += 1) {
      const delay = 220 + i * 320;
      const sx = vw * (0.04 + ((i * 0.13) % 0.56));
      const sy = vh * (0.05 + ((i * 0.09) % 0.42));
      window.setTimeout(() => {
        const star = document.createElement('span');
        star.className = 'hub-wish-meteor';
        star.style.left = sx.toFixed(0) + 'px';
        star.style.top = sy.toFixed(0) + 'px';
        document.body.appendChild(star);
        window.setTimeout(() => star.remove(), 3550);
      }, delay);
    }

    // 4. Send Echo flying & SPIRALING around the hero comet's glowing tail!
    if (window.sanctuaryEcho && typeof window.sanctuaryEcho.chaseStarPoint === 'function') {
      if (typeof window.sanctuaryEcho.whisper === 'function') {
        window.sanctuaryEcho.whisper('Catch that tail — your wish is crossing the sky! 🌠', 5600);
      }
      const duration = reduced ? 1200 : 5150;
      const t0 = performance.now();
      let emberTick = 0;

      const orbitStep = (ts) => {
        const p = Math.min(1, (ts - t0) / duration);
        // Smooth ease matching the hero comet's slow majestic diagonal arc
        const ease = 1 - Math.pow(1 - p, 1.55);
        const cx = heroStartX + vw * 0.78 * ease;
        const cy = heroStartY + vh * 0.34 * ease;

        // Playful fast spiraling orbit right around the comet's glowing tail!
        const angle = p * Math.PI * 9.0;
        const radiusX = mobile ? 36 : 64;
        const radiusY = mobile ? 26 : 42;
        const ox = cx - 44 + Math.cos(angle) * radiusX;
        const oy = cy - 18 + Math.sin(angle) * radiusY;

        window.sanctuaryEcho.chaseStarPoint(ox, oy, 260);

        emberTick += 1;
        if (!reduced && emberTick % (mobile ? 6 : 3) === 0) {
          spawnWishEmber(cx - 22, cy - 8);
        }
        if (emberTick % 14 === 0 && typeof window.sanctuaryEcho.burst === 'function') {
          window.sanctuaryEcho.burst(6);
        }

        if (p < 1) {
          window.requestAnimationFrame(orbitStep);
        } else {
          spawnWishFlare(cx, cy);
          if (typeof window.sanctuaryEcho.burst === 'function') {
            window.sanctuaryEcho.burst(24);
          }
        }
      };

      window.requestAnimationFrame(orbitStep);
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
