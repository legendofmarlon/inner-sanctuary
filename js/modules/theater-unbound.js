/**
 * Inner Sanctuary — Unbound Theater Mode Enhancer
 * Non-destructive upgrade for #cinemaTheaterStage:
 *  - Auto-hide cinema HUD after 4s stillness
 *  - Optional Live 3D WebGL Freedom Sky backdrop
 *  - Interactive Quote Drift deck (click quote or ← / → keys)
 *  - Playful golden spark ripple on tap/click
 *  - 1-Tap Pure Presence Zen Mode
 */
(function () {
  'use strict';

  const QUOTES = [
    { q: 'Come Home to Yourself.', sub: 'No cover charge. No mask. Just open sky and breath.' },
    { q: 'Rest Is Revolutionary.', sub: 'Softening your shoulders is a quiet act of freedom.' },
    { q: 'Leave Lighter Than You Arrived.', sub: 'You never had to carry every heavy season alone.' },
    { q: 'Plant the Seed. Water Yourself.', sub: 'Small honest moments quietly rewrite everything.' },
    { q: 'Every Voice Deserves Room to Shine.', sub: 'Real art. Real warmth. Real community.' },
    { q: 'Breathe Like You Belong Here.', sub: 'Because you already do — just as you are.' },
    { q: 'As Within, So Without.', sub: 'Quiet clarity inside builds kinder rooms outside.' }
  ];

  let skyInst = null;
  let idleTimer = null;
  let quoteIdx = 0;
  let skyOn = false;
  let zenOn = false;

  function qs(id) {
    return document.getElementById(id);
  }

  function isStageOpen(stage) {
    if (!stage) return false;
    return (
      document.body.classList.contains('cinema-theater-mode') ||
      stage.classList.contains('is-open') ||
      stage.classList.contains('active') ||
      stage.getAttribute('aria-hidden') === 'false'
    );
  }

  function initUnboundTheater() {
    const stage = qs('cinemaTheaterStage');
    const dock = qs('cinemaTheaterDock');
    const quoteEl = qs('theaterMainQuote');
    const subEl = qs('theaterSubQuote');
    if (!stage) return;

    // 1. Mount Live 3D Sky canvas + Ripple layer inside stage
    let skyCanvas = qs('theaterSky3dCanvas');
    if (!skyCanvas) {
      skyCanvas = document.createElement('canvas');
      skyCanvas.id = 'theaterSky3dCanvas';
      skyCanvas.setAttribute('aria-hidden', 'true');
      stage.prepend(skyCanvas);
    }

    const rippleLayer = document.createElement('div');
    rippleLayer.className = 'tu-ripple-layer';
    rippleLayer.setAttribute('aria-hidden', 'true');
    stage.appendChild(rippleLayer);

    // 2. Add concise quote hint under subline
    if (quoteEl && !stage.querySelector('.tu-quote-hint')) {
      const hint = document.createElement('div');
      hint.className = 'tu-quote-hint';
      hint.textContent = '✦ Tap quote or ← → to drift';
      const anchor = subEl || quoteEl;
      anchor.insertAdjacentElement('afterend', hint);
    }

    // 3. Inject 3D Sky & Zen chips into Theater Dock (before Exit button)
    let skyBtn = qs('tuSky3dBtn');
    let zenBtn = qs('tuZenBtn');
    if (dock && !skyBtn) {
      const exitBtn = dock.querySelector('.cinema-theater-exit');

      skyBtn = document.createElement('button');
      skyBtn.type = 'button';
      skyBtn.id = 'tuSky3dBtn';
      skyBtn.className = 'cinema-theater-chip tu-dock-chip';
      skyBtn.title = 'Toggle Live 3D Volumetric Freedom Sky';
      skyBtn.textContent = '🌌 3D Sky';
      skyBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleSky3D();
      });

      zenBtn = document.createElement('button');
      zenBtn.type = 'button';
      zenBtn.id = 'tuZenBtn';
      zenBtn.className = 'cinema-theater-chip tu-dock-chip';
      zenBtn.title = 'Pure Presence Zen Mode';
      zenBtn.textContent = '🕊️ Zen';
      zenBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        zenOn = !zenOn;
        stage.classList.toggle('is-zen-mode', zenOn);
        zenBtn.classList.toggle('is-active', zenOn);
        if (skyInst) skyInst.setSpeed(zenOn ? 0.4 : 1.0);
      });

      if (exitBtn) {
        dock.insertBefore(skyBtn, exitBtn);
        dock.insertBefore(zenBtn, exitBtn);
      } else {
        dock.appendChild(skyBtn);
        dock.appendChild(zenBtn);
      }
    }

    function toggleSky3D(forceState) {
      skyOn = typeof forceState === 'boolean' ? forceState : !skyOn;
      stage.classList.toggle('is-sky3d-on', skyOn);
      if (skyBtn) skyBtn.classList.toggle('is-active', skyOn);
      if (skyOn && !skyInst && typeof window.mountAirSky3D === 'function') {
        skyInst = window.mountAirSky3D('theaterSky3dCanvas');
        if (skyInst) skyInst.setSpeed(zenOn ? 0.4 : 1.0);
      } else if (!skyOn && skyInst) {
        skyInst.destroy();
        skyInst = null;
      }
    }

    // 4. Interactive Quote Drift
    function driftQuote(dir) {
      if (!quoteEl) return;
      quoteIdx = (quoteIdx + dir + QUOTES.length) % QUOTES.length;
      const next = QUOTES[quoteIdx];
      quoteEl.classList.add('is-drifting');
      setTimeout(() => {
        quoteEl.textContent = next.q;
        if (subEl) subEl.textContent = next.sub;
        quoteEl.classList.remove('is-drifting');
      }, 420);
    }

    quoteEl?.addEventListener('click', (e) => {
      e.stopPropagation();
      driftQuote(1);
    });

    // 5. Auto-Hide HUD after 4s stillness
    function wakeHud() {
      stage.classList.remove('is-idle-cinema');
      if (idleTimer) clearTimeout(idleTimer);
      if (isStageOpen(stage)) {
        idleTimer = setTimeout(() => {
          if (isStageOpen(stage)) stage.classList.add('is-idle-cinema');
        }, 4000);
      }
    }

    stage.addEventListener('pointermove', wakeHud, { passive: true });
    stage.addEventListener('keydown', (e) => {
      wakeHud();
      if (e.key === 'ArrowRight') driftQuote(1);
      if (e.key === 'ArrowLeft') driftQuote(-1);
    });

    // 6. Playful Golden Ripple on open-sky tap/click
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    stage.addEventListener('click', (e) => {
      wakeHud();
      if (reduced) return;
      if (e.target.closest('button, a, input, textarea, select, .cinema-theater-dock, .cinema-theater-top-hud')) {
        return;
      }
      const x = e.clientX;
      const y = e.clientY;
      const ring = document.createElement('span');
      ring.className = 'tu-ring';
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      rippleLayer.appendChild(ring);
      setTimeout(() => ring.remove(), 1000);

      for (let i = 0; i < 10; i++) {
        const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.4;
        const dist = 34 + Math.random() * 52;
        const sp = document.createElement('span');
        sp.className = 'tu-spark';
        sp.style.left = `${x}px`;
        sp.style.top = `${y}px`;
        sp.style.setProperty('--tx', `${Math.round(Math.cos(angle) * dist)}px`);
        sp.style.setProperty('--ty', `${Math.round(Math.sin(angle) * dist - 14)}px`);
        rippleLayer.appendChild(sp);
        setTimeout(() => sp.remove(), 1150);
      }
    });

    // 7. Auto-start cleanup ONLY on real open/close transitions (prevents MutationObserver loops!)
    let lastOpen = isStageOpen(stage);
    const handleStateChange = () => {
      const nowOpen = isStageOpen(stage);
      if (nowOpen === lastOpen) return;
      lastOpen = nowOpen;

      if (nowOpen) {
        wakeHud();
      } else {
        if (idleTimer) clearTimeout(idleTimer);
        if (skyInst) {
          skyInst.destroy();
          skyInst = null;
        }
        skyOn = false;
        zenOn = false;
        if (stage.classList.contains('is-idle-cinema')) stage.classList.remove('is-idle-cinema');
        if (stage.classList.contains('is-zen-mode')) stage.classList.remove('is-zen-mode');
        if (stage.classList.contains('is-sky3d-on')) stage.classList.remove('is-sky3d-on');
        if (skyBtn) skyBtn.classList.remove('is-active');
        if (zenBtn) zenBtn.classList.remove('is-active');
      }
    };
    const mo = new MutationObserver(handleStateChange);
    mo.observe(stage, { attributes: true, attributeFilter: ['class', 'aria-hidden'] });
    const bodyMo = new MutationObserver(handleStateChange);
    bodyMo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUnboundTheater);
  } else {
    initUnboundTheater();
  }
})();
