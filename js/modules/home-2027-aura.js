/**
 * Inner Sanctuary — Cinematic Foil Sheen & Subtle 3D Card Tilt (v1.0)
 * Adds cursor-tracking warm golden specular sheen across frosted glass cards
 * and gentle 3D perspective tilt to the 2027 Season poster cards.
 * Zero dependency, skips touch-only & prefers-reduced-motion automatically.
 */
(function () {
  'use strict';

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reduced || !finePointer) return;

  function attachAura(card, enableTilt) {
    let raf = 0;
    let lastX = 50;
    let lastY = 25;
    let tx = 0;
    let ty = 0;

    function apply() {
      raf = 0;
      card.style.setProperty('--mx', lastX.toFixed(1) + '%');
      card.style.setProperty('--my', lastY.toFixed(1) + '%');
      if (enableTilt) {
        card.style.setProperty('--tilt-x', tx.toFixed(2) + 'deg');
        card.style.setProperty('--tilt-y', ty.toFixed(2) + 'deg');
      }
    }

    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      const ny = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
      lastX = nx * 100;
      lastY = ny * 100;
      if (enableTilt) {
        tx = (0.5 - ny) * 5.2; // subtle max ~2.6deg vertical
        ty = (nx - 0.5) * 6.0; // subtle max ~3.0deg horizontal
      }
      if (!raf) raf = window.requestAnimationFrame(apply);
    }, { passive: true });

    card.addEventListener('pointerleave', () => {
      if (enableTilt) {
        tx = 0;
        ty = 0;
        if (!raf) raf = window.requestAnimationFrame(apply);
      }
    }, { passive: true });
  }

  function init() {
    document.querySelectorAll('section#season-2027 .home-season-card').forEach((el) => attachAura(el, true));
    document.querySelectorAll('.hero-manifesto-v2, .lsd-focus-card').forEach((el) => attachAura(el, false));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
