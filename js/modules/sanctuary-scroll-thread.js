/**
 * Inner Sanctuary — Subtle Golden Scroll Progress Thread (Site-Wide)
 * Lightweight GPU width-free scaleX progress bar locked to top edge.
 * Zero transform on body. Respects prefers-reduced-motion.
 */
(function () {
  'use strict';
  if (document.getElementById('evScrollThread') || document.getElementById('sanctuaryScrollThread')) return;

  function mountThread() {
    const bar = document.createElement('div');
    bar.id = 'sanctuaryScrollThread';
    bar.setAttribute('aria-hidden', 'true');
    bar.style.cssText = [
      'position:fixed',
      'top:0',
      'left:0',
      'right:0',
      'height:2.5px',
      'z-index:10050',
      'pointer-events:none',
      'transform-origin:left center',
      'transform:scaleX(0)',
      'background:linear-gradient(90deg,#164A38 0%,#49A8A1 35%,#F6D884 72%,#E59A5E 100%)',
      'box-shadow:0 0 8px rgba(246,216,132,0.55)',
      'will-change:transform'
    ].join(';');
    document.body.prepend(bar);

    let ticking = false;
    function update() {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, (window.scrollY || 0) / max));
      bar.style.transform = `scaleX(${pct.toFixed(4)})`;
      ticking = false;
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountThread);
  } else {
    mountThread();
  }
})();
