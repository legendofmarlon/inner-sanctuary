/**
 * Inner Sanctuary — The Sky Vault Controller
 * Lazily mounts/pauses the live 3D WebGL volumetric sky when #speakeasyModal opens/closes.
 * Powers: Let It Go (particle release), Open Breath (4-4-6 orb), and Dream Spark (sky lantern).
 */
(function () {
  'use strict';

  let skyInstance = null;
  let breathTimer = null;
  let breathRunning = false;
  let bowlAudio = null;

  function qs(id) {
    return document.getElementById(id);
  }

  /* 1. Lazy 3D WebGL Sky Lifecycle (edge-triggered to prevent loops) */
  let lastVaultOpen = false;
  function syncSkyState() {
    const modal = qs('speakeasyModal');
    if (!modal) return;
    const isOpen = modal.style.display !== 'none' && modal.getAttribute('aria-hidden') !== 'true';
    if (isOpen === lastVaultOpen) return;
    lastVaultOpen = isOpen;

    if (isOpen && !skyInstance && typeof window.mountAirSky3D === 'function') {
      skyInstance = window.mountAirSky3D('skyVaultCanvas');
    } else if (!isOpen && skyInstance) {
      skyInstance.destroy();
      skyInstance = null;
      stopBreath();
    }
  }

  function initSkyObserver() {
    const modal = qs('speakeasyModal');
    if (!modal) return;
    const mo = new MutationObserver(syncSkyState);
    mo.observe(modal, { attributes: true, attributeFilter: ['style', 'class', 'aria-hidden'] });
    syncSkyState();
  }

  /* 2. Let It Go — Dissolve Heavy Thoughts Into Rising Golden Sparks */
  function spawnReleaseSparks(layer) {
    if (!layer) return;
    for (let i = 0; i < 22; i++) {
      const sp = document.createElement('span');
      sp.className = 'sv-spark';
      sp.style.left = `${22 + Math.random() * 56}%`;
      sp.style.bottom = `${24 + Math.random() * 20}%`;
      sp.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 140)}px`);
      sp.style.animationDelay = `${(Math.random() * 0.45).toFixed(2)}s`;
      const size = 5 + Math.random() * 8;
      sp.style.width = `${size}px`;
      sp.style.height = `${size}px`;
      layer.appendChild(sp);
      setTimeout(() => sp.remove(), 2400);
    }
  }

  function initLetItGo() {
    const input = qs('svReleaseInput');
    const btn = qs('svReleaseBtn');
    const feedback = qs('svReleaseFeedback');
    const layer = qs('svSparksLayer');
    if (!btn || !input) return;

    const AFFIRMATIONS = [
      'Released into the open sky. You don’t have to carry that here.',
      'Lighter already. Breathe in the space that just opened.',
      'Gone with the breeze. Take one calm second for yourself.'
    ];

    btn.addEventListener('click', () => {
      const text = input.value.trim();
      if (!text) {
        if (feedback) feedback.textContent = 'Write anything you’re ready to put down — even one word.';
        input.focus();
        return;
      }
      input.classList.add('is-dissolving');
      spawnReleaseSparks(layer);
      setTimeout(() => {
        input.value = '';
        input.classList.remove('is-dissolving');
        if (feedback) {
          feedback.textContent = AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)];
        }
      }, 820);
    });
  }

  /* 3. Open Breath — 4 · 4 · 6 Freedom Breathwork Orb */
  function stopBreath() {
    breathRunning = false;
    if (breathTimer) {
      clearTimeout(breathTimer);
      breathTimer = null;
    }
    const orb = qs('svBreathOrb');
    const label = qs('svBreathLabel');
    const count = qs('svBreathCount');
    const toggle = qs('svBreathToggle');
    if (orb) orb.className = 'sv-orb';
    if (label) label.textContent = 'Ready';
    if (count) count.textContent = '✦';
    if (toggle) toggle.textContent = '🕊️ Begin Open Breath';
  }

  function runBreathPhase(phaseIdx) {
    if (!breathRunning) return;
    const phases = [
      { cls: 'phase-inhale', label: 'Inhale', secs: 4 },
      { cls: 'phase-float', label: 'Float', secs: 4 },
      { cls: 'phase-release', label: 'Release', secs: 6 }
    ];
    const p = phases[phaseIdx % phases.length];
    const orb = qs('svBreathOrb');
    const label = qs('svBreathLabel');
    const count = qs('svBreathCount');
    if (orb) orb.className = `sv-orb ${p.cls}`;
    if (label) label.textContent = p.label;

    let rem = p.secs;
    const tick = () => {
      if (!breathRunning) return;
      if (count) count.textContent = String(rem);
      rem -= 1;
      if (rem >= 0) {
        breathTimer = setTimeout(tick, 1000);
      } else {
        runBreathPhase(phaseIdx + 1);
      }
    };
    tick();
  }

  function initOpenBreath() {
    const toggle = qs('svBreathToggle');
    const chimeBtn = qs('svBowlChimeBtn');
    if (toggle) {
      toggle.addEventListener('click', () => {
        if (breathRunning) {
          stopBreath();
        } else {
          breathRunning = true;
          toggle.textContent = '⏸ Pause Breath';
          runBreathPhase(0);
        }
      });
    }
    if (chimeBtn) {
      chimeBtn.addEventListener('click', () => {
        try {
          if (!bowlAudio) bowlAudio = new Audio('audio/singingbowl.mp3');
          bowlAudio.currentTime = 0;
          bowlAudio.play().catch(() => {});
        } catch (_) {}
      });
    }
  }

  /* 4. Dream Spark — Floating Sky Lantern */
  function initDreamSpark() {
    const input = qs('svDreamInput');
    const btn = qs('svDreamBtn');
    const copyBtn = qs('svDreamCopyBtn');
    const stage = qs('svLanternStage');
    const feedback = qs('svDreamFeedback');
    if (!btn || !input || !stage) return;

    let latestDream = '';

    btn.addEventListener('click', () => {
      const text = input.value.trim();
      if (!text) {
        if (feedback) feedback.textContent = 'Name one spark — a song, poem, gathering, or quiet leap.';
        input.focus();
        return;
      }
      latestDream = text;
      const card = document.createElement('div');
      card.className = 'sv-lantern-card';
      card.textContent = `“${text}”`;
      stage.innerHTML = '';
      stage.appendChild(card);
      if (copyBtn) copyBtn.hidden = false;
      if (feedback) feedback.textContent = 'Floating right above the horizon. Whenever you’re ready, bring it to life.';
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        if (!latestDream) return;
        try {
          await navigator.clipboard.writeText(latestDream);
          copyBtn.textContent = '✓ Copied!';
          setTimeout(() => { copyBtn.textContent = '📋 Copy Spark'; }, 2200);
        } catch (_) {}
      });
    }
  }

  function init() {
    initSkyObserver();
    initLetItGo();
    initOpenBreath();
    initDreamSpark();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
