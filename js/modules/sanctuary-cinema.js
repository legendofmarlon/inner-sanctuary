/**
 * Inner Sanctuary Wellness Foundation — Cinema Atmosphere & Documentary Reel
 * Coordinates Ken Burns documentary reel playback, gentle background scroll
 * parallax, and staggered below-the-fold scroll reveals.
 */
(function () {
  'use strict';

  const REEL_INTERVAL_MS = 7000;
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const SCENES = [
    {
      index: 0,
      chapter: 0,
      durationMs: 7500,
      tag: '01 • COMMUNITY — THE LIVING CIRCLE',
      title: 'Come As You Are, Together',
      desc: '“In a room full of strangers, I felt safer than I have in months. No pressure, no substances—just pure voice, breath, and neighborhood warmth.”',
      attrib: '— Elena S., Orange County • Nov 15 Sanctuary Clubhouse (52 Neighbors)',
      type: 'image'
    },
    {
      index: 1,
      chapter: 0,
      durationMs: 8500,
      tag: '01 • COMMUNITY — NOV 15 LIVE HEARTH CLIP',
      title: 'Live Stone Hearth Rhythm',
      desc: '“Drums, spoken word, and unhurried joy echoing before the stone hearth—zero alcohol, 100% human presence.”',
      attrib: '— Live Gathering Clip • Nov 15 Sanctuary Clubhouse Open Mic',
      type: 'video'
    },
    {
      index: 2,
      chapter: 1,
      durationMs: 8000,
      tag: '02 • EXPRESSION — ACOUSTIC OPEN MIC',
      title: 'Raw Voices, Zero Competition',
      desc: '“An unhurried microphone where poets, musicians, and first-timers are witnessed with care.”',
      attrib: '— The Unplugged Playground • Substance-Free Stage',
      type: 'image'
    },
    {
      index: 3,
      chapter: 1,
      durationMs: 11000,
      tag: '02 • EXPRESSION — CHILL MUSIC VIDEO REEL',
      title: 'Unplugged Voices & Guitar',
      desc: '“Original acoustic guitar, youth spoken word, and community song woven over calm 432Hz warmth.”',
      attrib: '— Inner Sanctuary Clubhouse Session • Chill Ambient Cut',
      type: 'video'
    },
    {
      index: 4,
      chapter: 2,
      durationMs: 8500,
      tag: '03 • KEEPSAKE — INTENTION BRACELETS',
      title: 'Intention Woven by Hand',
      desc: '“The 60-second breathing orb stopped me in my tracks in the middle of a hectic art walk. It literally changed the tone of my entire weekend.”',
      attrib: '— Marcus T., Santa Ana Resident • Nov 8 Artists Village Pause Booth (68 Neighbors)',
      type: 'image'
    },
    {
      index: 5,
      chapter: 3,
      durationMs: 8500,
      tag: '04 • BELONGING — UNHURRIED CIRCLE',
      title: 'Because No One Should Heal Alone',
      desc: '“Come laugh, sing, share, listen, cry, create, or simply be—because no one in Orange County should heal alone.”',
      attrib: '— Inner Sanctuary Wellness Foundation • Black-Founded 501(c)(3)',
      type: 'image'
    }
  ];

  const REEL_SUBTITLE_DELAY = prefersReducedMotion ? 40 : 600;
  const REEL_STILLNESS_MS = prefersReducedMotion ? 250 : 2000;

  let activeScene = 0;
  let isPlaying = !prefersReducedMotion;
  let reelRaf = null;
  let reelLastTs = 0;
  let reelElapsedMs = 0;
  let reelSubtitleTimer = null;
  let reelStillnessTimer = null;
  let isReelStillness = false;
  let isReelCurtain = false;
  let reelAudioDucked = false;
  let reelBaseVol = 0.65;

  function syncReelScrubber() {
    const meta = SCENES[activeScene] || SCENES[0];
    const activeChapter = meta.chapter;

    document.querySelectorAll('#reelScrubberSegments .reel-seg-btn').forEach((btn) => {
      const ch = Number(btn.getAttribute('data-chapter'));
      btn.classList.toggle('is-active', ch === activeChapter && !isReelCurtain && !isReelStillness);
    });

    for (let chIdx = 0; chIdx < 4; chIdx++) {
      const fill = document.getElementById(`reelSegFill${chIdx}`);
      if (!fill) continue;
      let pct = 0;
      if (isReelStillness || isReelCurtain || chIdx < activeChapter) {
        pct = 100;
      } else if (chIdx === activeChapter) {
        const chScenes = SCENES.filter((s) => s.chapter === chIdx);
        const totalMs = chScenes.reduce((sum, s) => sum + s.durationMs, 0) || 1;
        let doneMs = 0;
        for (let i = 0; i < SCENES.length; i++) {
          if (SCENES[i].chapter === chIdx && i < activeScene) doneMs += SCENES[i].durationMs;
        }
        pct = Math.min(100, Math.max(0, ((doneMs + reelElapsedMs) / totalMs) * 100));
      }
      fill.style.width = `${pct.toFixed(1)}%`;
    }
  }

  function updateReelSoundUI() {
    const btn = document.getElementById('reelAudioBtn');
    const ssPlaying = Boolean(window.soundscape && window.soundscape.isPlaying);
    if (btn) {
      btn.setAttribute('aria-pressed', ssPlaying ? 'true' : 'false');
      btn.innerHTML = ssPlaying ? '<span>🔊</span><span>432Hz On</span>' : '<span>🔈</span><span>432Hz</span>';
    }
  }

  function setInlineReelDucking(duck) {
    const ss = window.soundscape;
    if (!ss || !ss.isPlaying || !ss.activeAudio) return;
    if (duck && !reelAudioDucked) {
      reelBaseVol = Number(ss.volume) || 0.65;
      reelAudioDucked = true;
      if (typeof ss.rampVolume === 'function') {
        ss.rampVolume(ss.activeAudio, Math.max(0.1, reelBaseVol * 0.7), 400);
      } else {
        ss.setVolume(Math.max(0.1, reelBaseVol * 0.7));
      }
    } else if (!duck && reelAudioDucked) {
      reelAudioDucked = false;
      if (typeof ss.rampVolume === 'function') {
        ss.rampVolume(ss.activeAudio, reelBaseVol, 500);
      } else {
        ss.setVolume(reelBaseVol);
      }
    }
  }

  function triggerReelCurtainCall() {
    isPlaying = false;
    stopReelTimer();
    const viewport = document.getElementById('cinemaReelViewport');
    const reel = document.getElementById('sanctuary-cinema-reel');
    const lower = document.getElementById('reelLowerThird');
    const curtain = document.getElementById('reelCurtainCall');

    if (lower) lower.classList.remove('is-subtitle-visible');
    if (reel) {
      reel.querySelectorAll('.cinema-reel-slide').forEach((sl) => {
        sl.classList.remove('active');
        sl.setAttribute('aria-hidden', 'true');
        const vid = sl.querySelector('video');
        if (vid) {
          vid.pause();
          vid.muted = true;
        }
      });
    }
    setInlineReelDucking(false);

    isReelStillness = true;
    isReelCurtain = false;
    if (viewport) {
      viewport.classList.add('is-stillness-active');
      viewport.classList.remove('is-curtain-active');
    }
    if (curtain) curtain.setAttribute('aria-hidden', 'true');
    updatePlayToggleUI();
    syncReelScrubber();

    if (reelStillnessTimer) clearTimeout(reelStillnessTimer);
    reelStillnessTimer = setTimeout(() => {
      isReelStillness = false;
      isReelCurtain = true;
      if (viewport) {
        viewport.classList.remove('is-stillness-active');
        viewport.classList.add('is-curtain-active');
      }
      if (curtain) curtain.setAttribute('aria-hidden', 'false');
      syncReelScrubber();
    }, REEL_STILLNESS_MS);
  }

  function updateReelUI(nextIndex) {
    const reel = document.getElementById('sanctuary-cinema-reel');
    if (!reel) return;

    if (nextIndex >= SCENES.length) {
      triggerReelCurtainCall();
      return;
    }

    isReelStillness = false;
    isReelCurtain = false;
    reelElapsedMs = 0;
    if (reelStillnessTimer) {
      clearTimeout(reelStillnessTimer);
      reelStillnessTimer = null;
    }

    const viewport = document.getElementById('cinemaReelViewport');
    const curtain = document.getElementById('reelCurtainCall');
    if (viewport) viewport.classList.remove('is-stillness-active', 'is-curtain-active');
    if (curtain) curtain.setAttribute('aria-hidden', 'true');

    const slides = reel.querySelectorAll('.cinema-reel-slide');
    const chapters = reel.querySelectorAll('.cinema-chapter-btn');
    const tagEl = document.getElementById('cinemaReelTag');
    const titleEl = document.getElementById('cinemaReelHeading');
    const descEl = document.getElementById('cinemaReelDesc');
    const attribEl = document.getElementById('reelQuoteAttrib');
    const lowerEl = document.getElementById('reelLowerThird');

    activeScene = ((nextIndex % SCENES.length) + SCENES.length) % SCENES.length;
    const meta = SCENES[activeScene];

    slides.forEach((slide, idx) => {
      const active = idx === activeScene;
      slide.classList.toggle('active', active);
      slide.setAttribute('aria-hidden', active ? 'false' : 'true');
      const vid = slide.querySelector('video');
      if (vid) {
        if (active) {
          vid.currentTime = 0;
          const soundActive = Boolean(window.soundscape && window.soundscape.isPlaying);
          vid.muted = !soundActive;
          vid.play().then(() => {
            if (!vid.muted) setInlineReelDucking(true);
          }).catch(() => {
            vid.muted = true;
            vid.play().catch(() => {});
            setInlineReelDucking(false);
          });
        } else {
          vid.pause();
          vid.muted = true;
        }
      }
      if (active && !prefersReducedMotion) {
        const img = slide.querySelector('img');
        if (img) {
          img.style.animation = 'none';
          void img.offsetWidth;
          img.style.animation = '';
        }
      }
    });

    if (meta.type !== 'video') {
      setInlineReelDucking(false);
    }

    chapters.forEach((btn, idx) => {
      const active = idx === meta.chapter;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    if (lowerEl) lowerEl.classList.remove('is-subtitle-visible');
    if (reelSubtitleTimer) {
      clearTimeout(reelSubtitleTimer);
      reelSubtitleTimer = null;
    }
    if (tagEl) tagEl.textContent = meta.tag;
    if (titleEl) titleEl.textContent = meta.title;
    if (descEl) descEl.textContent = meta.desc;
    if (attribEl) attribEl.textContent = meta.attrib || '';

    reelSubtitleTimer = setTimeout(() => {
      if (lowerEl && !isReelStillness && !isReelCurtain) {
        lowerEl.classList.add('is-subtitle-visible');
      }
    }, REEL_SUBTITLE_DELAY);

    syncReelScrubber();
  }

  function updatePlayToggleUI() {
    const btn = document.getElementById('reelPlayBtn');
    if (!btn) return;
    btn.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
    btn.innerHTML = isPlaying
      ? '<span>⏸</span><span>Pause</span>'
      : '<span>▶</span><span>Play</span>';
  }

  function stopReelTimer() {
    if (reelRaf) {
      window.cancelAnimationFrame(reelRaf);
      reelRaf = null;
    }
  }

  function stepReelLoop(now) {
    if (!isPlaying || prefersReducedMotion || isReelStillness || isReelCurtain) {
      reelRaf = null;
      return;
    }
    if (!reelLastTs) reelLastTs = now;
    const dt = Math.min(120, Math.max(0, now - reelLastTs));
    reelLastTs = now;
    reelElapsedMs += dt;

    const meta = SCENES[activeScene] || SCENES[0];
    if (reelElapsedMs >= meta.durationMs) {
      updateReelUI(activeScene + 1);
      reelLastTs = performance.now();
      if (isReelStillness || isReelCurtain) {
        reelRaf = null;
        return;
      }
    } else {
      syncReelScrubber();
    }
    reelRaf = window.requestAnimationFrame(stepReelLoop);
  }

  function startReelTimer() {
    stopReelTimer();
    if (!isPlaying || prefersReducedMotion || isReelStillness || isReelCurtain) return;
    reelLastTs = performance.now();
    reelRaf = window.requestAnimationFrame(stepReelLoop);
  }

  function initReel() {
    const reel = document.getElementById('sanctuary-cinema-reel');
    if (!reel) return;

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopReelTimer();
      else startReelTimer();
    });

    updateReelUI(0);
    updatePlayToggleUI();
    updateReelSoundUI();
    startReelTimer();
  }

  function initScrollParallax() {
    if (prefersReducedMotion) return;
    // Keep background & hero emblem locked on mobile so momentum scroll never shakes
    if (window.innerWidth <= 768) {
      document.documentElement.style.setProperty('--cinema-bg-shift', '0px');
      document.documentElement.style.setProperty('--cinema-emblem-shift', '0px');
      return;
    }

    let ticking = false;
    const updateParallax = () => {
      if (window.innerWidth <= 768) {
        document.documentElement.style.setProperty('--cinema-bg-shift', '0px');
        document.documentElement.style.setProperty('--cinema-emblem-shift', '0px');
        ticking = false;
        return;
      }
      const y = window.scrollY || 0;
      const bgShift = Math.max(-24, Math.min(24, -(y * 0.018)));
      const emblemShift = Math.max(-18, Math.min(18, y * 0.05));
      document.documentElement.style.setProperty('--cinema-bg-shift', `${bgShift.toFixed(2)}px`);
      document.documentElement.style.setProperty('--cinema-emblem-shift', `${emblemShift.toFixed(2)}px`);
      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateParallax);
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  function initStaggeredReveals() {
    const targets = document.querySelectorAll(
      [
        'main#main-content > section .section-header',
        '.cinema-reel-shell',
        '.impact-story-card',
        '.core-activation-card',
        '.lsd-focus-card',
        '.program-spotlight-card',
        '.horizon-card',
        '.pathway-card',
        '.tier-box'
      ].join(', ')
    );

    if (!targets.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    const foldThreshold = window.innerHeight * 0.92;
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    // Group siblings for crisp 0..3 stagger cadence
    const parentCounts = new WeakMap();
    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= foldThreshold) {
        // Above or near fold: keep immediately visible
        return;
      }
      const parent = el.parentElement || document.body;
      const order = parentCounts.get(parent) || 0;
      parentCounts.set(parent, (order + 1) % 4);
      el.style.setProperty('--reveal-order', String(order));
      el.classList.add('cinema-reveal');
      observer.observe(el);
    });
  }

  window.sanctuaryCinema = {
    goToScene: function (idx) {
      updateReelUI(idx);
      if (isPlaying) startReelTimer();
    },
    goToChapter: function (chIdx) {
      const targetIdx = SCENES.findIndex((s) => s.chapter === Number(chIdx));
      if (targetIdx < 0) return;
      isPlaying = true;
      updatePlayToggleUI();
      updateReelUI(targetIdx);
      startReelTimer();
    },
    nextScene: function () {
      updateReelUI(activeScene + 1);
      if (isPlaying) startReelTimer();
    },
    prevScene: function () {
      updateReelUI(Math.max(0, activeScene - 1));
      if (isPlaying) startReelTimer();
    },
    togglePlay: function () {
      if (isReelCurtain) {
        window.sanctuaryCinema.replayInlineReel();
        return;
      }
      isPlaying = !isPlaying;
      updatePlayToggleUI();
      if (isPlaying) startReelTimer();
      else stopReelTimer();
    },
    replayInlineReel: function () {
      isPlaying = true;
      updatePlayToggleUI();
      updateReelUI(0);
      startReelTimer();
    },
    toggleReelSound: function () {
      if (window.soundscape) {
        window.soundscape.toggle();
        reelAudioDucked = false;
        updateReelSoundUI();
        const activeSlide = document.querySelector('#sanctuary-cinema-reel .cinema-reel-slide.active');
        const vid = activeSlide ? activeSlide.querySelector('video') : null;
        if (vid && window.soundscape.isPlaying) {
          vid.muted = false;
          setInlineReelDucking(true);
        } else if (vid) {
          vid.muted = true;
        }
      }
    }
  };

  function initSubnavScrollSpy() {
    const links = Array.from(document.querySelectorAll('#sanctuarySubnavBar .subnav-pill-link[href^="#"]'));
    if (!links.length || !('IntersectionObserver' in window)) return;

    const map = new Map();
    links.forEach((link) => {
      const id = link.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (target) map.set(target, link);
    });

    if (!map.size) return;

    const setActive = (activeLink) => {
      links.forEach((l) => {
        const match = l === activeLink;
        l.classList.toggle('is-active', match);
        if (match) l.setAttribute('aria-current', 'location');
        else l.removeAttribute('aria-current');
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length) {
          const link = map.get(visible[0].target);
          if (link) setActive(link);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.05, 0.25, 0.5] }
    );

    map.forEach((_, section) => observer.observe(section));
  }

  function initStoryProgressAndAudioPulse() {
    let ticking = false;
    const updateProgress = () => {
      const doc = document.documentElement;
      const scrollMax = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.max(0, Math.min(1, (window.scrollY || 0) / scrollMax));
      doc.style.setProperty('--cinema-scroll-pct', pct.toFixed(4));
      ticking = false;
    };

    updateProgress();
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateProgress);
          ticking = true;
        }
      },
      { passive: true }
    );

    if (prefersReducedMotion) return;

    const pulseLoop = () => {
      if (!document.hidden) {
        const energy =
          typeof window.getSanctuaryAudioEnergy === 'function'
            ? window.getSanctuaryAudioEnergy()
            : 0;
        document.documentElement.style.setProperty('--cinema-audio-energy', energy.toFixed(3));
      }
      window.requestAnimationFrame(pulseLoop);
    };
    window.requestAnimationFrame(pulseLoop);
  }

  function initCursorLanternLit() {
    if (prefersReducedMotion || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) {
      return;
    }

    const cards = document.querySelectorAll(
      '.cinema-reel-shell, .core-activation-card, .impact-story-card, .program-spotlight-card, .horizon-card, .photo-wheel-card'
    );
    cards.forEach((card) => {
      card.classList.add('cinema-lantern-lit');
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
        const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
        card.style.setProperty('--mx', `${x.toFixed(1)}%`);
        card.style.setProperty('--my', `${y.toFixed(1)}%`);
      });
    });
  }

  function initHubCabinParallax() {
    if (prefersReducedMotion || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) {
      return;
    }
    const hero = document.querySelector('.hub-lodge-hero');
    if (!hero) return;

    hero.addEventListener('pointermove', (e) => {
      const rect = hero.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      hero.style.setProperty('--hub-cam-x', `${(-nx * 14).toFixed(2)}px`);
      hero.style.setProperty('--hub-cam-y', `${(-ny * 10).toFixed(2)}px`);
    });

    hero.addEventListener('pointerleave', () => {
      hero.style.setProperty('--hub-cam-x', '0px');
      hero.style.setProperty('--hub-cam-y', '0px');
    });
  }

  function initTheaterMode() {
    let isTheater = false;
    let isStargaze = false;
    let currentEl = document.body.getAttribute('data-element') || 'fire';
    let promptCursor = { fire: 0, water: 0, earth: 0, air: 0, ether: 0 };
    let zCounter = 20;
    let idleTimer = null;
    let particleRaf = null;
    let particles = [];
    let breathPlumes = [];
    let ripples = [];
    let pulseStars = [];
    let pulseCount24h = 0;
    let pulsesLastFetchedAt = 0;
    let audioEnergySmooth = 0;
    let lastFocusedBeforeTheater = null;
    let ambientCycleStart = typeof performance !== 'undefined' ? performance.now() : Date.now();
    let guidedCycleStart = typeof performance !== 'undefined' ? performance.now() : Date.now();
    let bowlCtx = null;
    let hasShownWelcomePop = false;
    let touchChimesEnabled = true;
    let whispersEnabled = true;
    let whisperTimer = null;
    let whisperIdx = 0;

    // Breathing Box & Guided Cadence state inside Breath & Sound pop-up and Theater HUD
    let breathTimer = null;
    let breathRunning = false;
    let breathStepIdx = 0;
    let breathTick = 4;
    let breathCadence = 'box';
    let breathChimesEnabled = true;
    let breathHapticsEnabled = true;
    let breathSessionMins = 0; // 0 = Open, 1 / 3 / 5 = Timed Session
    let breathTargetCycles = 0;
    let breathCompletedCycles = 0;
    let lastCuePhaseIdx = -1;
    let lastPipSignature = '';

    // 432Hz Layered Harmonic Drone state
    let droneActive = false;
    let droneVolume = 0.18;
    let droneNodes = null;
    let activeSoundbedKey = null;

    // Mini-Cinema Reel state
    let miniReelIdx = 0;

    // Hearth & Notes subtab state
    let notesTab = 'note';
    let showTheaterSpotify = false;
    let cachedNotes = [];

    const ELEMENT_ORDER = ['fire', 'water', 'earth', 'air', 'ether'];
    const SOUNDBED_OPTIONS = [
      { key: 'fire', label: '🔥 Fireplace', src: 'audio/fireplace.mp3' },
      { key: 'water', label: '🌊 Creek', src: 'audio/creek.ogg' },
      { key: 'rain', label: '🌧️ Rain', src: 'audio/rain.mp3' },
      { key: 'ocean', label: '🏖️ Ocean', src: 'audio/ocean.mp3' },
      { key: 'earth', label: '🌿 Birds', src: 'audio/birds.mp3' },
      { key: 'air', label: '🌬️ Wind', src: 'audio/wind.mp3' },
      { key: 'ether', label: '✨ Chimes', src: 'audio/ether.ogg' }
    ];
    const PENTATONIC_432 = [216, 288, 324, 432, 528, 648];

    function ensureTheaterStageStructure() {
      const stage = document.getElementById('cinemaTheaterStage');
      if (!stage) return;
      if (!stage.hasAttribute('tabindex')) stage.setAttribute('tabindex', '-1');

      if (!stage.querySelector('.theater-entrance-veil')) {
        const veil = document.createElement('div');
        veil.id = 'theaterEntranceVeil';
        veil.className = 'theater-entrance-veil';
        veil.setAttribute('aria-hidden', 'true');
        stage.appendChild(veil);
      }

      if (!stage.querySelector('.theater-letterbox-bar--top')) {
        const topBar = document.createElement('div');
        topBar.className = 'theater-letterbox-bar theater-letterbox-bar--top';
        topBar.setAttribute('aria-hidden', 'true');
        const botBar = document.createElement('div');
        botBar.className = 'theater-letterbox-bar theater-letterbox-bar--bottom';
        botBar.setAttribute('aria-hidden', 'true');
        const vig = document.createElement('div');
        vig.className = 'theater-hearth-vignette';
        vig.setAttribute('aria-hidden', 'true');
        const grain = document.createElement('div');
        grain.className = 'theater-film-grain';
        grain.setAttribute('aria-hidden', 'true');
        stage.insertBefore(grain, stage.firstChild);
        stage.insertBefore(vig, stage.firstChild);
        stage.insertBefore(botBar, stage.firstChild);
        stage.insertBefore(topBar, stage.firstChild);
      }

      const topHud = stage.querySelector('.cinema-theater-top-hud');
      if (topHud) {
        topHud.classList.add('theater-auto-hide-chrome');
        const pill = document.getElementById('theaterElementHudPill');
        if (pill && !pill.parentElement.classList.contains('theater-hud-pill-group')) {
          const group = document.createElement('div');
          group.className = 'theater-hud-pill-group';
          pill.parentNode.insertBefore(group, pill);
          group.appendChild(pill);
          const pulseBadge = document.createElement('div');
          pulseBadge.id = 'theaterPulseBadge';
          pulseBadge.className = 'theater-pulse-badge is-hidden';
          pulseBadge.setAttribute('aria-live', 'polite');
          group.appendChild(pulseBadge);
        }
        if (pill && !pill.dataset.cycleBound) {
          pill.dataset.cycleBound = 'true';
          pill.setAttribute('role', 'button');
          pill.setAttribute('tabindex', '0');
          pill.setAttribute('title', 'Click to cycle sanctuary element (Hotkey: E)');
          pill.setAttribute('aria-label', 'Cycle sanctuary element');
          const handleCycle = () => {
            if (backdropMode === 'screening') return;
            window.sanctuaryCinema.cycleTheaterElement();
          };
          pill.addEventListener('click', handleCycle);
          pill.addEventListener('keydown', (ev) => {
            if (ev.key === 'Enter' || ev.key === ' ') {
              ev.preventDefault();
              handleCycle();
            }
          });
        }
        const actions = topHud.querySelector('.theater-hud-actions');
        if (actions && !document.getElementById('theaterHotkeysBtn')) {
          const hkBtn = document.createElement('button');
          hkBtn.type = 'button';
          hkBtn.id = 'theaterHotkeysBtn';
          hkBtn.className = 'theater-hud-btn';
          hkBtn.title = 'Keyboard shortcuts (?)';
          hkBtn.setAttribute('aria-label', 'Show keyboard shortcuts');
          hkBtn.textContent = '?';
          hkBtn.addEventListener('click', () => window.sanctuaryCinema.toggleHotkeyOverlay());
          actions.appendChild(hkBtn);
        }
        if (actions && !document.getElementById('theaterTopExitBtn')) {
          const exitBtn = document.createElement('button');
          exitBtn.type = 'button';
          exitBtn.id = 'theaterTopExitBtn';
          exitBtn.className = 'theater-hud-btn theater-exit-pill';
          exitBtn.title = 'Exit Theater Mode (Esc)';
          exitBtn.textContent = '✕ Exit';
          exitBtn.addEventListener('click', () => window.sanctuaryCinema.toggleTheater(false));
          actions.appendChild(exitBtn);
        }
      }

      if (!document.getElementById('theaterLowerThird')) {
        const lt = document.createElement('div');
        lt.id = 'theaterLowerThird';
        lt.className = 'theater-lower-third';
        lt.setAttribute('aria-live', 'polite');
        lt.innerHTML = `
          <div class="theater-lower-chapter" id="theaterLowerChapter">01 • COMMUNITY — THE LIVING CIRCLE</div>
          <blockquote class="theater-lower-quote" id="theaterLowerQuote"></blockquote>
          <div class="theater-lower-attribution" id="theaterLowerAttribution"></div>
        `;
        stage.appendChild(lt);
      }

      if (!document.getElementById('theaterCurtainCall')) {
        const cc = document.createElement('div');
        cc.id = 'theaterCurtainCall';
        cc.className = 'theater-curtain-call';
        cc.setAttribute('aria-hidden', 'true');
        cc.innerHTML = `
          <div class="theater-curtain-inner">
            <div class="theater-medallion-wrap theater-curtain-medallion-wrap">
              <div class="theater-breath-halo" aria-hidden="true"></div>
              <img src="emblem.png" width="996" height="1024" alt="Inner Sanctuary Sacred Medallion" class="cinema-theater-emblem" onerror="this.src='emblem.jpg'" />
            </div>
            <div class="cinema-theater-kicker">Pause. Breathe. Remember.</div>
            <h2 class="cinema-theater-quote">Come Home to Yourself.</h2>
            <p class="theater-curtain-sub">Four rooms of stillness and voice — now open in person across Santa Ana &amp; Orange County.</p>
            <div class="theater-curtain-ctas">
              <a href="https://www.meetup.com/socal-creatives-collective/events/317462800/" target="_blank" rel="noopener noreferrer" class="btn btn-gold theater-curtain-cta-primary">
                <span>🎟️ Step Into the Room</span>
                <span class="theater-curtain-cta-note">Dec 10 Unplugged Playground RSVP ↗</span>
              </a>
              <button type="button" onclick="window.sanctuaryCinema && window.sanctuaryCinema.openCurtainSeed(event)" class="btn btn-outline theater-curtain-cta-secondary">
                <span>🌱 Plant a $1 Seed</span>
              </button>
            </div>
            <div class="theater-curtain-secondary-links">
              <button type="button" class="theater-text-link" onclick="window.sanctuaryCinema && window.sanctuaryCinema.startCuratedBreathSession(1)">🌬️ Breathe for 60s</button>
              <span aria-hidden="true">·</span>
              <button type="button" class="theater-text-link" onclick="window.sanctuaryCinema && window.sanctuaryCinema.replayScreening()">↺ Replay Screening</button>
              <span aria-hidden="true">·</span>
              <button type="button" class="theater-text-link" onclick="window.sanctuaryCinema && window.sanctuaryCinema.toggleTheater(false)">Exit Theater</button>
            </div>
          </div>
        `;
        stage.appendChild(cc);
      } else {
        const links = document.querySelector('#theaterCurtainCall .theater-curtain-secondary-links');
        if (links && !links.querySelector('[data-curtain-breathe]')) {
          const bBtn = document.createElement('button');
          bBtn.type = 'button';
          bBtn.className = 'theater-text-link';
          bBtn.setAttribute('data-curtain-breathe', '1');
          bBtn.textContent = '🌬️ Breathe for 60s';
          bBtn.addEventListener('click', () => window.sanctuaryCinema && window.sanctuaryCinema.startCuratedBreathSession(1));
          const sep = document.createElement('span');
          sep.setAttribute('aria-hidden', 'true');
          sep.textContent = '·';
          links.insertBefore(sep, links.firstChild);
          links.insertBefore(bBtn, sep);
        }
      }

      if (!document.getElementById('theaterScreeningBar')) {
        const sb = document.createElement('div');
        sb.id = 'theaterScreeningBar';
        sb.className = 'theater-screening-bar theater-auto-hide-chrome';
        sb.setAttribute('role', 'region');
        sb.setAttribute('aria-label', 'Documentary Screening Controls');
        sb.innerHTML = `
          <div class="theater-scrubber-segments" role="tablist" aria-label="Screening Chapters">
            <button type="button" class="theater-seg-btn is-active" data-chapter-idx="0" role="tab" aria-selected="true" onclick="window.sanctuaryCinema && window.sanctuaryCinema.jumpToChapter(0)">
              <span class="theater-seg-track"><span class="theater-seg-fill" id="theaterSegFill0"></span></span>
              <span class="theater-seg-label">01 Community</span>
            </button>
            <button type="button" class="theater-seg-btn" data-chapter-idx="1" role="tab" aria-selected="false" onclick="window.sanctuaryCinema && window.sanctuaryCinema.jumpToChapter(1)">
              <span class="theater-seg-track"><span class="theater-seg-fill" id="theaterSegFill1"></span></span>
              <span class="theater-seg-label">02 Expression</span>
            </button>
            <button type="button" class="theater-seg-btn" data-chapter-idx="2" role="tab" aria-selected="false" onclick="window.sanctuaryCinema && window.sanctuaryCinema.jumpToChapter(2)">
              <span class="theater-seg-track"><span class="theater-seg-fill" id="theaterSegFill2"></span></span>
              <span class="theater-seg-label">03 Keepsake</span>
            </button>
            <button type="button" class="theater-seg-btn" data-chapter-idx="3" role="tab" aria-selected="false" onclick="window.sanctuaryCinema && window.sanctuaryCinema.jumpToChapter(3)">
              <span class="theater-seg-track"><span class="theater-seg-fill" id="theaterSegFill3"></span></span>
              <span class="theater-seg-label">04 Belonging</span>
            </button>
          </div>
          <div class="theater-transport-row">
            <div class="theater-transport-left">
              <button type="button" id="theaterDocPlayBtn" class="theater-whisper-btn" onclick="window.sanctuaryCinema && window.sanctuaryCinema.toggleDocPlay()" aria-pressed="true" title="Play / Pause Screening (Space)">⏸ Pause</button>
              <button type="button" id="theaterDocMuteBtn" class="theater-whisper-btn" onclick="window.sanctuaryCinema && window.sanctuaryCinema.toggleDocMute()" aria-pressed="false" title="Mute / Unmute 432Hz Soundscape (M)">🔊 432Hz On</button>
              <button type="button" id="theaterDocVoiceBtn" class="theater-whisper-btn" onclick="window.sanctuaryCinema && window.sanctuaryCinema.toggleVoiceGrounding()" aria-pressed="false" title="Play 20s Guided Voice Reset">🎙️ Voice Reset</button>
            </div>
            <div class="theater-transport-right">
              <span class="theater-chapter-counter" id="theaterChapterCounter">01 / 04</span>
              <button type="button" class="theater-whisper-btn" onclick="window.sanctuaryCinema && window.sanctuaryCinema.toggleStageDrawer()" title="More Sanctuary Backdrops &amp; Tools">✦ Tools</button>
            </div>
          </div>
        `;
        stage.appendChild(sb);
      }

      const breathHud = document.getElementById('theaterBreathGuideHud');
      if (breathHud && !document.getElementById('theaterBreathSessionRow')) {
        const row = document.createElement('div');
        row.id = 'theaterBreathSessionRow';
        row.className = 'breath-session-row';
        row.innerHTML = `
          <span id="theaterBreathCycleBadge" class="breath-cycle-badge" hidden>Cycle 1 / 4</span>
          <button type="button" class="breath-cadence-btn active" data-session-mins="0" onclick="window.sanctuaryCinema && window.sanctuaryCinema.setBreathSessionMins(0)">∞ Open</button>
          <button type="button" class="breath-cadence-btn" data-session-mins="1" onclick="window.sanctuaryCinema && window.sanctuaryCinema.setBreathSessionMins(1)">1m</button>
          <button type="button" class="breath-cadence-btn" data-session-mins="3" onclick="window.sanctuaryCinema && window.sanctuaryCinema.setBreathSessionMins(3)">3m</button>
          <button type="button" class="breath-cadence-btn" data-session-mins="5" onclick="window.sanctuaryCinema && window.sanctuaryCinema.setBreathSessionMins(5)">5m</button>
          <button type="button" id="theaterBreathHapticToggle" class="breath-cadence-btn active" onclick="window.sanctuaryCinema && window.sanctuaryCinema.toggleBreathHaptics()" title="Gentle mobile vibration cue on phase change">📳 Haptics</button>
        `;
        breathHud.appendChild(row);
      }

      if (!document.getElementById('theaterAmbientWhisper')) {
        const w = document.createElement('div');
        w.id = 'theaterAmbientWhisper';
        w.className = 'theater-ambient-whisper';
        w.setAttribute('aria-live', 'polite');
        stage.appendChild(w);
      }

      if (!document.getElementById('theaterSessionCompleteBar')) {
        const sc = document.createElement('div');
        sc.id = 'theaterSessionCompleteBar';
        sc.className = 'theater-session-complete-card';
        sc.hidden = true;
        sc.innerHTML = `
          <div class="theater-card-label">✦ Pause Session Complete ✦</div>
          <div style="font-family:var(--font-serif,'Fraunces',serif);font-size:1.1rem;color:#FFFDF7;margin-bottom:6px;">How does your nervous system feel right now?</div>
          <div class="theater-action-row" style="justify-content:center;margin:10px 0 8px;">
            <button type="button" class="theater-mini-btn theater-mini-btn--green" onclick="window.sanctuaryCinema.recordPostBreathPulse('peace')">🕊️ Peaceful</button>
            <button type="button" class="theater-mini-btn" onclick="window.sanctuaryCinema.recordPostBreathPulse('battery')">⚡ Lighter</button>
            <button type="button" class="theater-mini-btn" onclick="window.sanctuaryCinema.recordPostBreathPulse('processing')">🌊 Processing</button>
            <button type="button" class="theater-mini-btn" onclick="window.sanctuaryCinema.recordPostBreathPulse('tension')">🌿 Releasing</button>
          </div>
          <div id="theaterSessionPulseStatus" style="font-size:0.74rem;color:#86EFAC;min-height:18px;"></div>
          <div style="margin-top:6px;">
            <button type="button" class="theater-text-link" onclick="window.sanctuaryCinema.dismissSessionComplete()">Continue Resting</button>
          </div>
        `;
        stage.appendChild(sc);
      }

      if (!document.getElementById('theaterHotkeyOverlay')) {
        const hk = document.createElement('div');
        hk.id = 'theaterHotkeyOverlay';
        hk.className = 'theater-hotkey-overlay';
        hk.hidden = true;
        hk.setAttribute('role', 'dialog');
        hk.setAttribute('aria-label', 'Theater Keyboard Shortcuts');
        hk.innerHTML = `
          <div class="theater-hotkey-card">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span class="theater-card-label" style="margin:0;">✦ Sanctuary Theater Controls</span>
              <button type="button" class="theater-win-btn theater-win-btn--close" onclick="window.sanctuaryCinema.toggleHotkeyOverlay(false)" aria-label="Close shortcuts">✕</button>
            </div>
            <div class="theater-hotkey-grid">
              <kbd class="theater-hotkey-kbd">B</kbd><span>Start / Pause Guided Breath</span>
              <kbd class="theater-hotkey-kbd">S</kbd><span>Toggle Stargaze Dimming</span>
              <kbd class="theater-hotkey-kbd">E</kbd><span>Cycle Element &amp; Soundscape</span>
              <kbd class="theater-hotkey-kbd">Space</kbd><span>Play / Pause Media or Screening</span>
              <kbd class="theater-hotkey-kbd">← / →</kbd><span>Step Slides or Documentary Chapters</span>
              <kbd class="theater-hotkey-kbd">1 – 4</kbd><span>Jump Screening Chapters 1–4</span>
              <kbd class="theater-hotkey-kbd">M</kbd><span>Mute / Unmute Audio</span>
              <kbd class="theater-hotkey-kbd">Esc / F</kbd><span>Close Drawer, Popups, or Exit Theater</span>
            </div>
          </div>
        `;
        hk.addEventListener('click', (ev) => {
          if (ev.target === hk) window.sanctuaryCinema.toggleHotkeyOverlay(false);
        });
        stage.appendChild(hk);
      }
    }

    ensureTheaterStageStructure();

    // 4-Mode Backdrop & Unified Screening Engine ('screening' DEFAULT | 'living' | 'video' | 'nature')
    const SLIDE_INTERVAL_MS = 8500;
    const SUBTITLE_DELAY_MS = prefersReducedMotion ? 40 : 600;
    const CURTAIN_STILLNESS_MS = prefersReducedMotion ? 250 : 2000;
    const IDLE_AUTOHIDE_MS = 3000;

    const SCREENING_CHAPTERS = [
      { id: 0, label: '01 Community', shortTitle: 'The Living Circle' },
      { id: 1, label: '02 Expression', shortTitle: 'Acoustic Open Mic' },
      { id: 2, label: '03 Keepsake', shortTitle: 'Intention Bracelets' },
      { id: 3, label: '04 Belonging', shortTitle: 'Unhurried Circle' }
    ];

    const SCREENING_BEATS = [
      {
        chapter: 0,
        type: 'image',
        durationMs: 7500,
        src: 'images/openmic/community-sanctuary-family.jpg',
        eyebrow: '01 • COMMUNITY — THE LIVING CIRCLE',
        quote: '“In a room full of strangers, I felt safer than I have in months. No pressure, no substances—just pure voice, breath, and neighborhood warmth.”',
        attribution: '— Elena S., Orange County • Nov 15 Sanctuary Clubhouse (52 Neighbors)'
      },
      {
        chapter: 0,
        type: 'video',
        durationMs: 8500,
        poster: 'images/openmic/openmic-nov15-living-room-sanctuary.jpg',
        webm: 'images/openmic/openmic-nov15-stone-hearth-celebration.webm',
        mp4: 'images/openmic/openmic-nov15-stone-hearth-celebration.mp4',
        hasLiveAudio: true,
        eyebrow: '01 • COMMUNITY — NOV 15 LIVE HEARTH CLIP',
        quote: '“Drums, spoken word, and unhurried joy echoing before the stone hearth—zero alcohol, 100% human presence.”',
        attribution: '— Live Gathering Film Clip • Nov 15 Sanctuary Clubhouse Open Mic'
      },
      {
        chapter: 1,
        type: 'image',
        durationMs: 8000,
        src: 'images/video-frame-acoustic-stage.jpg',
        eyebrow: '02 • EXPRESSION — ACOUSTIC OPEN MIC',
        quote: '“An unhurried stage where poets, guitarists, and first-time voices are heard without competition or rush.”',
        attribution: '— The Unplugged Playground • Substance-Free Creative Sanctuary'
      },
      {
        chapter: 1,
        type: 'video',
        durationMs: 11000,
        poster: 'images/openmic/sanctuary-clubhouse-chill-reel.jpg',
        mp4: 'images/openmic/sanctuary-clubhouse-chill-reel.mp4',
        hasLiveAudio: true,
        eyebrow: '02 • EXPRESSION — CHILL MUSIC VIDEO',
        quote: '“Original acoustic guitar, youth spoken word, and community song woven over calm 432Hz warmth.”',
        attribution: '— Inner Sanctuary Clubhouse Session • Chill Ambient Cut'
      },
      {
        chapter: 2,
        type: 'image',
        durationMs: 8500,
        src: 'images/video-frame-bead-weaver.jpg',
        eyebrow: '03 • KEEPSAKE — INTENTION BRACELETS',
        quote: '“The 60-second breathing orb stopped me in my tracks in the middle of a hectic art walk. It literally changed the tone of my entire weekend.”',
        attribution: '— Marcus T., Santa Ana Resident • Nov 8 Artists Village Pause Booth (68 Neighbors)'
      },
      {
        chapter: 3,
        type: 'image',
        durationMs: 8500,
        src: 'images/video-frame-unhurried-circle.jpg',
        eyebrow: '04 • BELONGING — UNHURRIED CIRCLE',
        quote: '“Come laugh, sing, share, listen, cry, create, or simply be—because no one in Orange County should have to heal alone.”',
        attribution: '— Inner Sanctuary Wellness Foundation • Black-Founded 501(c)(3)'
      }
    ];

    const BACKDROP_MODES = [
      { key: 'screening', label: '🎬 4-Chapter Doc' },
      { key: 'living', label: '✨ Living Sky' },
      { key: 'video', label: '🎥 Hearth Reel' },
      { key: 'slideshow', label: '📷 Circle Gallery' },
      { key: 'nature', label: '🏔️ 8K Horizons' }
    ];

    const BACKDROP_PLAYLISTS = {
      video: [
        {
          type: 'video',
          tag: 'Film 01 • Stone Hearth Gathering',
          title: 'Nov 15 Stone Hearth Circle',
          poster: 'images/openmic/openmic-nov15-living-room-sanctuary.jpg',
          webm: 'images/openmic/openmic-nov15-stone-hearth-celebration.webm',
          mp4: 'images/openmic/openmic-nov15-stone-hearth-celebration.mp4',
          thumb: 'images/openmic/openmic-nov15-living-room-sanctuary.jpg'
        },
        {
          type: 'video',
          tag: 'Film 02 • Chill Music Video',
          title: 'Clubhouse Unplugged Mix',
          poster: 'images/openmic/sanctuary-clubhouse-chill-reel.jpg',
          mp4: 'images/openmic/sanctuary-clubhouse-chill-reel.mp4',
          thumb: 'images/openmic/sanctuary-clubhouse-chill-reel.jpg'
        },
        {
          type: 'image',
          tag: 'Scene 02 • Candlelit Room',
          title: 'Acoustic Strings & Presence',
          src: 'images/video-frame-acoustic-stage.jpg',
          thumb: 'images/video-frame-acoustic-stage.jpg'
        },
        {
          type: 'image',
          tag: 'Scene 03 • 432Hz Resonance',
          title: 'Warm Sound Bowl Immersion',
          src: 'images/video-frame-sound-bowl.jpg',
          thumb: 'images/video-frame-sound-bowl.jpg'
        },
        {
          type: 'image',
          tag: 'Scene 04 • Handwoven Intentions',
          title: 'Anchor Gemstone Circle',
          src: 'images/video-frame-bead-weaver.jpg',
          thumb: 'images/video-frame-bead-weaver.jpg'
        },
        {
          type: 'image',
          tag: 'Scene 05 • The Unhurried Circle',
          title: 'Shared Sanctuary Warmth',
          src: 'images/video-frame-unhurried-circle.jpg',
          thumb: 'images/video-frame-unhurried-circle.jpg'
        }
      ],
      slideshow: [
        { type: 'image', tag: 'Chapter 01 • Hearth Warmth', title: '52 Neighbors Finding Home in One Room', src: 'images/openmic/community-sanctuary-family.jpg', thumb: 'images/openmic/community-sanctuary-family.jpg' },
        { type: 'image', tag: 'Chapter 02 • Acoustic Harmony', title: 'Unplugged Strings & Pure Breath', src: 'images/openmic/openmic-nov15-acoustic-duo-harmony.jpg', thumb: 'images/openmic/openmic-nov15-acoustic-duo-harmony.jpg' },
        { type: 'image', tag: 'Chapter 03 • Stone Hearth', title: 'Where Nobody Has to Wear a Mask', src: 'images/openmic/openmic-nov15-living-room-sanctuary.jpg', thumb: 'images/openmic/openmic-nov15-living-room-sanctuary.jpg' },
        { type: 'image', tag: 'Chapter 04 • Twilight Stillness', title: 'Poolside Dusk & Gathering', src: 'images/openmic/openmic-nov15-clubhouse-pool-dusk.jpg', thumb: 'images/openmic/openmic-nov15-clubhouse-pool-dusk.jpg' },
        { type: 'image', tag: 'Chapter 05 • Spoken Word', title: 'Honoring the Sacred Voice', src: 'images/openmic/openmic-nov15-spoken-word-circle.jpg', thumb: 'images/openmic/openmic-nov15-spoken-word-circle.jpg' },
        { type: 'image', tag: 'Chapter 06 • Storytelling', title: 'Stories That Mend the Spirit', src: 'images/openmic/openmic-nov15-storyteller-reflection.jpg', thumb: 'images/openmic/openmic-nov15-storyteller-reflection.jpg' },
        { type: 'image', tag: 'Chapter 07 • Ancestral Drum', title: 'Poolside Djembe Rhythm', src: 'images/openmic/openmic-acoustic-band.jpg', thumb: 'images/openmic/openmic-acoustic-band.jpg' },
        { type: 'image', tag: 'Chapter 08 • Belonging', title: 'Tender Presence & Sisterhood', src: 'images/openmic/community-sanctuary-family.jpg', thumb: 'images/openmic/community-sanctuary-family.jpg' }
      ],
      nature: [
        { type: 'image', tag: '8K Horizon • Fire', title: 'Warm Ember Hearth', src: 'images/nature-fire-8k.jpg', thumb: 'images/nature-fire-8k.jpg' },
        { type: 'image', tag: '8K Horizon • Water', title: 'Mountain Creek Stillness', src: 'images/nature-water-8k.jpg', thumb: 'images/nature-water-8k.jpg' },
        { type: 'image', tag: '8K Horizon • Ocean', title: 'Endless Ocean Horizon', src: 'images/sky-ocean-infinite-8k.jpg', thumb: 'images/sky-ocean-infinite-8k.jpg' },
        { type: 'image', tag: '8K Horizon • Earth', title: 'Ancient Forest Canopy', src: 'images/nature-earth-8k.jpg', thumb: 'images/nature-earth-8k.jpg' },
        { type: 'image', tag: '8K Horizon • Air', title: 'Open Sky Clarity', src: 'images/sky-air-8k.jpg', thumb: 'images/sky-air-8k.jpg' },
        { type: 'image', tag: '8K Horizon • Ether', title: 'Celestial Twilight', src: 'images/nature-ether-8k.jpg', thumb: 'images/nature-ether-8k.jpg' },
        { type: 'image', tag: '8K Horizon • Sanctuary', title: 'Twilight Cabin Lodge', src: 'images/clubhouse-cabin-speakeasy.jpg', thumb: 'images/clubhouse-cabin-speakeasy.jpg' }
      ]
    };

    let backdropMode = 'living'; // Preserve beloved Living Sky & Medallion Theater Mode by default
    let currentSlideIdx = 0;
    let isSlideshowPlaying = !prefersReducedMotion;
    let slideTimer = null;
    let stageDrawerOpen = false;
    let mountedPlaylistKey = null;

    // Documentary Screening Timeline & Soundstage Ducking State
    let docBeatIdx = 0;
    let docElapsedMs = 0;
    let docLastTickTs = 0;
    let docRaf = null;
    let isDocPlaying = true;
    let isDocMuted = false;
    let isCurtainStillness = false;
    let isCurtainVisible = false;
    let subtitleRevealTimer = null;
    let curtainStillnessTimer = null;
    let volumeRampRaf = null;
    const activeSpeechSources = new Set();
    const preTheaterAudio = { wasPlaying: false, volume: 0.7, activeTarget: 0.56 };

    function getActivePlaylist() {
      if (backdropMode === 'screening') return SCREENING_BEATS;
      return BACKDROP_PLAYLISTS[backdropMode] || [];
    }

    function rampSoundscapeVolume(targetVol, durationMs = 400, onDone) {
      if (volumeRampRaf) {
        window.cancelAnimationFrame(volumeRampRaf);
        volumeRampRaf = null;
      }
      const ss = window.soundscape;
      const clamped = Math.max(0, Math.min(1, Number(targetVol) || 0));
      if (!ss || !ss.activeAudio) {
        if (ss && typeof ss.setVolume === 'function') ss.setVolume(clamped);
        if (typeof onDone === 'function') onDone();
        return;
      }
      const audio = ss.activeAudio;
      const startVol = Number(audio.volume) || 0;
      if (Math.abs(clamped - startVol) < 0.01 || durationMs <= 0) {
        audio.volume = clamped;
        ss.volume = clamped;
        if (typeof onDone === 'function') onDone();
        return;
      }
      const startTs = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - startTs) / durationMs);
        const eased = 1 - Math.pow(1 - t, 2);
        const next = Math.max(0, Math.min(1, startVol + (clamped - startVol) * eased));
        audio.volume = next;
        ss.volume = next;
        if (t < 1) {
          volumeRampRaf = window.requestAnimationFrame(step);
        } else {
          volumeRampRaf = null;
          if (typeof onDone === 'function') onDone();
        }
      };
      volumeRampRaf = window.requestAnimationFrame(step);
    }

    function applyTheaterAudioLevel(durationMs = 400) {
      const ss = window.soundscape;
      if (!ss) return;
      if (isDocMuted) {
        rampSoundscapeVolume(0, durationMs);
        return;
      }
      const base = preTheaterAudio.activeTarget;
      const target = activeSpeechSources.size > 0 ? Math.max(0.08, base * 0.7) : base;
      rampSoundscapeVolume(target, durationMs);
    }

    function setSpeechDucking(sourceKey, isDucking, durationMs = 400) {
      if (!sourceKey) return;
      if (isDucking) activeSpeechSources.add(sourceKey);
      else activeSpeechSources.delete(sourceKey);
      if (isTheater) applyTheaterAudioLevel(durationMs);
    }

    function clearScreeningTimers() {
      if (docRaf) {
        window.cancelAnimationFrame(docRaf);
        docRaf = null;
      }
      if (subtitleRevealTimer) {
        clearTimeout(subtitleRevealTimer);
        subtitleRevealTimer = null;
      }
      if (curtainStillnessTimer) {
        clearTimeout(curtainStillnessTimer);
        curtainStillnessTimer = null;
      }
    }

    function pauseAllScreeningVideos() {
      document.querySelectorAll('#theaterBackdropSlides video').forEach((vid) => {
        try {
          vid.pause();
          vid.muted = true;
        } catch (_) {}
      });
      setSpeechDucking('video', false, 450);
    }

    function syncScreeningTransportUI() {
      const playBtn = document.getElementById('theaterDocPlayBtn');
      const muteBtn = document.getElementById('theaterDocMuteBtn');
      const counterEl = document.getElementById('theaterChapterCounter');
      const stageEl = document.getElementById('cinemaTheaterStage');
      const curtainEl = document.getElementById('theaterCurtainCall');

      const beat = SCREENING_BEATS[docBeatIdx] || SCREENING_BEATS[0];
      const activeChapter = beat ? beat.chapter : 0;

      if (stageEl) {
        stageEl.classList.toggle('is-screening-mode', backdropMode === 'screening');
        stageEl.classList.toggle('is-stillness-active', backdropMode === 'screening' && isCurtainStillness);
        stageEl.classList.toggle('is-curtain-active', backdropMode === 'screening' && isCurtainVisible);
      }
      if (curtainEl) {
        curtainEl.setAttribute('aria-hidden', backdropMode === 'screening' && isCurtainVisible ? 'false' : 'true');
      }
      if (playBtn) {
        playBtn.setAttribute('aria-pressed', isDocPlaying ? 'true' : 'false');
        playBtn.classList.toggle('is-on', isDocPlaying);
        playBtn.textContent = isDocPlaying ? '⏸ Pause' : '▶ Play';
      }
      if (muteBtn) {
        muteBtn.setAttribute('aria-pressed', isDocMuted ? 'true' : 'false');
        muteBtn.classList.toggle('is-on', !isDocMuted);
        muteBtn.textContent = isDocMuted ? '🔇 Muted' : '🔊 432Hz On';
      }
      if (counterEl) {
        counterEl.textContent = `0${activeChapter + 1} / 0${SCREENING_CHAPTERS.length}`;
      }

      document.querySelectorAll('.theater-seg-btn').forEach((btn) => {
        const segIdx = Number(btn.getAttribute('data-chapter-idx'));
        const isCurrent = segIdx === activeChapter && !isCurtainVisible && !isCurtainStillness;
        btn.classList.toggle('is-active', isCurrent);
        btn.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      });

      SCREENING_CHAPTERS.forEach((_, chIdx) => {
        const fill = document.getElementById(`theaterSegFill${chIdx}`);
        if (!fill) return;
        let pct = 0;
        if (isCurtainVisible || isCurtainStillness || chIdx < activeChapter) {
          pct = 100;
        } else if (chIdx === activeChapter) {
          const chapterBeats = SCREENING_BEATS.filter((b) => b.chapter === chIdx);
          const totalChapterMs = chapterBeats.reduce((sum, b) => sum + b.durationMs, 0) || 1;
          let completedBeforeBeat = 0;
          for (let i = 0; i < SCREENING_BEATS.length; i++) {
            if (SCREENING_BEATS[i].chapter !== chIdx) continue;
            if (i < docBeatIdx) completedBeforeBeat += SCREENING_BEATS[i].durationMs;
          }
          pct = Math.min(100, Math.max(0, ((completedBeforeBeat + docElapsedMs) / totalChapterMs) * 100));
        }
        fill.style.width = `${pct.toFixed(1)}%`;
      });
    }

    function updateLowerThirdForBeat(beat) {
      const box = document.getElementById('theaterLowerThird');
      const chapterEl = document.getElementById('theaterLowerChapter');
      const quoteEl = document.getElementById('theaterLowerQuote');
      const attrEl = document.getElementById('theaterLowerAttribution');
      if (!box || !beat) return;

      box.classList.remove('is-subtitle-visible');
      if (subtitleRevealTimer) {
        clearTimeout(subtitleRevealTimer);
        subtitleRevealTimer = null;
      }

      if (chapterEl) chapterEl.textContent = beat.eyebrow;
      if (quoteEl) quoteEl.textContent = beat.quote;
      if (attrEl) attrEl.textContent = beat.attribution;

      subtitleRevealTimer = setTimeout(() => {
        if (isTheater && backdropMode === 'screening' && !isCurtainStillness && !isCurtainVisible) {
          box.classList.add('is-subtitle-visible');
        }
      }, SUBTITLE_DELAY_MS);
    }

    function triggerCurtainCallFinale() {
      isDocPlaying = false;
      if (docRaf) {
        window.cancelAnimationFrame(docRaf);
        docRaf = null;
      }
      pauseAllScreeningVideos();
      isCurtainStillness = true;
      isCurtainVisible = false;
      const box = document.getElementById('theaterLowerThird');
      if (box) box.classList.remove('is-subtitle-visible');

      document.querySelectorAll('#theaterBackdropSlides .cinema-theater-slide').forEach((sl) => {
        sl.classList.remove('active');
        sl.setAttribute('aria-hidden', 'true');
      });

      syncScreeningTransportUI();
      wakeDockIdleTimer();

      if (curtainStillnessTimer) clearTimeout(curtainStillnessTimer);
      curtainStillnessTimer = setTimeout(() => {
        if (!isTheater || backdropMode !== 'screening') return;
        isCurtainStillness = false;
        isCurtainVisible = true;
        syncScreeningTransportUI();
        document.body.classList.remove('cinema-theater-idle');
        if (idleTimer) clearTimeout(idleTimer);
      }, CURTAIN_STILLNESS_MS);
    }

    function activateScreeningBeat(nextBeatIdx, resetElapsed = true) {
      if (nextBeatIdx >= SCREENING_BEATS.length) {
        triggerCurtainCallFinale();
        return;
      }

      isCurtainStillness = false;
      isCurtainVisible = false;
      if (curtainStillnessTimer) {
        clearTimeout(curtainStillnessTimer);
        curtainStillnessTimer = null;
      }

      docBeatIdx = Math.max(0, Math.min(SCREENING_BEATS.length - 1, nextBeatIdx));
      currentSlideIdx = docBeatIdx;
      if (resetElapsed) docElapsedMs = 0;

      const beat = SCREENING_BEATS[docBeatIdx];
      const slides = document.querySelectorAll('#theaterBackdropSlides .cinema-theater-slide');
      slides.forEach((slide, idx) => {
        const active = idx === docBeatIdx;
        slide.classList.toggle('active', active);
        slide.setAttribute('aria-hidden', active ? 'false' : 'true');
        const vid = slide.querySelector('video');
        if (vid) {
          if (active) {
            vid.currentTime = 0;
            vid.muted = isDocMuted;
            vid.volume = isDocMuted ? 0 : 0.85;
            const playRes = vid.play();
            if (playRes && typeof playRes.then === 'function') {
              playRes.then(() => {
                if (beat.hasLiveAudio && !isDocMuted) {
                  setSpeechDucking('video', true, 400);
                }
              }).catch(() => {
                vid.muted = true;
                vid.play().catch(() => {});
                setSpeechDucking('video', false, 450);
              });
            }
          } else {
            vid.pause();
            vid.muted = true;
          }
        }
        if (active && !prefersReducedMotion) {
          const img = slide.querySelector('.theater-slide-img');
          if (img) {
            img.style.animation = 'none';
            void img.offsetWidth;
            img.style.animation = '';
          }
        }
      });

      if (beat.type !== 'video') {
        // Swell 432Hz bed back smoothly on non-video crossfades
        setSpeechDucking('video', false, 500);
      }

      updateLowerThirdForBeat(beat);
      syncScreeningTransportUI();
    }

    function runScreeningLoop(now) {
      if (!isTheater || backdropMode !== 'screening' || !isDocPlaying || isCurtainStillness || isCurtainVisible) {
        docRaf = null;
        return;
      }
      if (!docLastTickTs) docLastTickTs = now;
      const dt = Math.min(120, Math.max(0, now - docLastTickTs));
      docLastTickTs = now;
      docElapsedMs += dt;

      const beat = SCREENING_BEATS[docBeatIdx];
      if (!beat || docElapsedMs >= beat.durationMs) {
        activateScreeningBeat(docBeatIdx + 1, true);
        docLastTickTs = performance.now();
        if (isCurtainStillness || isCurtainVisible) {
          docRaf = null;
          return;
        }
      } else {
        syncScreeningTransportUI();
      }
      docRaf = window.requestAnimationFrame(runScreeningLoop);
    }

    function startScreeningPlayback() {
      if (docRaf) window.cancelAnimationFrame(docRaf);
      docRaf = null;
      if (!isTheater || backdropMode !== 'screening' || !isDocPlaying || isCurtainStillness || isCurtainVisible) return;
      docLastTickTs = performance.now();
      docRaf = window.requestAnimationFrame(runScreeningLoop);
    }

    function mountTheaterSlides(forceRebuild) {
      const container = document.getElementById('theaterBackdropSlides');
      if (!container) return;

      if (backdropMode === 'living') {
        container.classList.add('is-hidden-media');
        container.innerHTML = '';
        mountedPlaylistKey = 'living';
        updateSlideUI();
        renderStageDrawer();
        return;
      }

      container.classList.remove('is-hidden-media');
      const list = getActivePlaylist();

      if (mountedPlaylistKey !== backdropMode || forceRebuild) {
        const startIdx = backdropMode === 'screening' ? docBeatIdx : currentSlideIdx;
        const safeIdx = ((startIdx % list.length) + list.length) % list.length;
        if (backdropMode !== 'screening') currentSlideIdx = safeIdx;
        container.innerHTML = list.map((s, idx) => `
          <div class="cinema-theater-slide${idx === safeIdx ? ' active' : ''}" data-slide-idx="${idx}" aria-hidden="${idx === safeIdx ? 'false' : 'true'}">
            ${
              s.type === 'video'
                ? `<video class="theater-slide-video" ${backdropMode === 'screening' ? 'playsinline' : 'autoplay muted loop playsinline'} poster="${s.poster}">${s.webm ? `<source src="${s.webm}" type="video/webm" />` : ''}${s.mp4 ? `<source src="${s.mp4}" type="video/mp4" />` : ''}</video>`
                : `<img src="${s.src}" alt="${escapeHtml(s.title || s.eyebrow || '')}" class="theater-slide-img ken-burns-${(idx % 2) + 1}" loading="${idx === 0 ? 'eager' : 'lazy'}" />`
            }
            <div class="theater-slide-overlay" aria-hidden="true"></div>
          </div>
        `).join('');
        mountedPlaylistKey = backdropMode;
      }

      if (backdropMode === 'screening') {
        syncScreeningTransportUI();
      } else {
        updateSlideUI();
      }
      renderStageDrawer();
    }

    function renderStageDrawer() {
      const drawer = document.getElementById('theaterStageDrawer');
      if (!drawer) return;

      const list = getActivePlaylist();
      const modeMeta = BACKDROP_MODES.find((m) => m.key === backdropMode) || BACKDROP_MODES[0];

      drawer.innerHTML = `
        <div class="theater-stage-header">
          <div>
            <div class="theater-card-label" style="margin-bottom:2px;">Visual Sanctuary Backdrop</div>
            <div style="font-size:0.74rem;color:#CBD7D0;">${
              backdropMode === 'living'
                ? 'Displaying your original 8K Living Sky, Constellations & Ambient Particles.'
                : `${modeMeta.label} • Playing item ${(currentSlideIdx % Math.max(1, list.length)) + 1} of ${list.length}`
            }</div>
          </div>
          <button type="button" class="theater-win-btn theater-win-btn--close" onclick="window.sanctuaryCinema.toggleStageDrawer(false)" aria-label="Close backdrop panel">✕</button>
        </div>

        <div class="theater-mode-tabs" role="tablist" aria-label="Backdrop Display Modes">
          ${BACKDROP_MODES.map((m) => `
            <button type="button" class="theater-mode-tab${backdropMode === m.key ? ' active' : ''}" role="tab" aria-selected="${backdropMode === m.key ? 'true' : 'false'}" onclick="window.sanctuaryCinema.setBackdropMode('${m.key}')">${m.label}</button>
          `).join('')}
        </div>

        ${
          backdropMode !== 'living' && backdropMode !== 'screening' && list.length
            ? `
              <div class="theater-stage-transport">
                <div class="theater-action-row">
                  <button type="button" class="theater-mini-btn" onclick="window.sanctuaryCinema.stepSlide(-1)">‹ Prev</button>
                  <button type="button" class="theater-mini-btn ${isSlideshowPlaying ? 'active' : ''}" onclick="window.sanctuaryCinema.toggleAutoPlaySlides()">${isSlideshowPlaying ? '⏸ Pause Auto' : '▶ Auto-Play'}</button>
                  <button type="button" class="theater-mini-btn" onclick="window.sanctuaryCinema.stepSlide(1)">Next ›</button>
                </div>
                <button type="button" class="theater-mini-btn ${isStargaze ? 'active' : ''}" onclick="window.sanctuaryCinema.toggleStargaze()">${isStargaze ? '👁️ Show Text' : '👁️ Hide Center Text'}</button>
              </div>
              <div class="theater-stage-thumbs">
                ${list.map((s, idx) => `
                  <button type="button" class="theater-chapter-chip${idx === currentSlideIdx ? ' active' : ''}" onclick="window.sanctuaryCinema.selectSlide(${idx})">
                    <img src="${s.thumb || s.src}" alt="" class="theater-chapter-thumb" loading="lazy" />
                    <div class="theater-chapter-meta">
                      <span class="theater-chapter-tag">${s.type === 'video' ? '🎬 Film' : escapeHtml(s.tag.split('•')[0].trim())}</span>
                      <span class="theater-chapter-name">${escapeHtml(s.title)}</span>
                    </div>
                  </button>
                `).join('')}
              </div>
            `
            : ''
        }
      `;
    }

    function updateSlideUI() {
      const progressBar = document.getElementById('theaterSlideProgressBar');
      const captionBox = document.getElementById('theaterStoryCaption');
      const stageBtn = document.getElementById('theaterStageDrawerBtn');
      const isMedia = backdropMode !== 'living';

      if (progressBar) progressBar.classList.toggle('is-hidden', !isMedia);
      if (captionBox) captionBox.classList.toggle('is-hidden', !isMedia);
      if (stageBtn) {
        const modeMeta = BACKDROP_MODES.find((m) => m.key === backdropMode);
        stageBtn.textContent = isMedia && modeMeta ? modeMeta.label.split(' ')[0] + ' Backdrop' : '🖼️ Backdrop';
        stageBtn.classList.toggle('active', stageDrawerOpen || isMedia);
      }

      if (!isMedia) return;
      const list = getActivePlaylist();
      if (!list.length) return;

      const slides = document.querySelectorAll('.cinema-theater-slide');
      slides.forEach((slide, idx) => {
        const active = idx === currentSlideIdx;
        slide.classList.toggle('active', active);
        slide.setAttribute('aria-hidden', active ? 'false' : 'true');
        const vid = slide.querySelector('video');
        if (vid) {
          if (active) {
            vid.play().catch(() => {});
          } else {
            vid.pause();
          }
        }
        if (active && !prefersReducedMotion) {
          const img = slide.querySelector('.theater-slide-img');
          if (img) {
            img.style.animation = 'none';
            void img.offsetWidth;
            img.style.animation = '';
          }
        }
      });

      const fill = document.getElementById('theaterSlideProgressFill');
      if (fill) {
        fill.style.width = `${((currentSlideIdx + 1) / list.length) * 100}%`;
      }

      const s = list[currentSlideIdx];
      const tagEl = document.getElementById('theaterCaptionTag');
      const titleEl = document.getElementById('theaterCaptionTitle');
      if (tagEl && s) tagEl.textContent = s.tag;
      if (titleEl && s) titleEl.textContent = s.title;

      if (stageDrawerOpen) renderStageDrawer();
    }

    function stopSlideTimer() {
      if (slideTimer) {
        clearInterval(slideTimer);
        slideTimer = null;
      }
    }

    function startSlideTimer() {
      stopSlideTimer();
      if (backdropMode === 'living' || !isSlideshowPlaying || prefersReducedMotion || !isTheater) return;
      const list = getActivePlaylist();
      if (!list.length) return;
      slideTimer = setInterval(() => {
        if (!isTheater || backdropMode === 'living') {
          stopSlideTimer();
          return;
        }
        const activeList = getActivePlaylist();
        if (!activeList.length) return;
        currentSlideIdx = (currentSlideIdx + 1) % activeList.length;
        updateSlideUI();
      }, SLIDE_INTERVAL_MS);
    }

    const SUPABASE_URL = 'https://xleadnehhbzjltykhtsn.supabase.co';
    const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_QbXx1RuAukuz7M-fgCXH7w_fBOj25wm';

    const ELEMENT_LORE = {
      fire: {
        badge: '🔥 FIRE • HEARTH WARMTH & COURAGE',
        kicker: 'Warmth Without Performance',
        quote: 'Come Warm Your Hands by the Fire.',
        intention: 'Courageous belonging & creative release',
        affirmation: 'You do not have to earn rest, warmth, or a seat by the fire.',
        colors: ['#FBBF24', '#F97316', '#FDE68A'],
        prompts: [
          'Where in your chest could use a little more warmth tonight?',
          'If you could lay down one heavy expectation before midnight, what is it?',
          'What song, poem, or truth has been waiting for a safe room to land in?'
        ]
      },
      water: {
        badge: '🌊 WATER • FLOW & EXHALE',
        kicker: 'Wash Away the Hurry',
        quote: 'Let Everything Rush Past Except This Breath.',
        intention: 'Unforced rhythm & emotional softness',
        affirmation: 'Even slow rivers reach the ocean without forcing a single wave.',
        colors: ['#38BDF8', '#7DD3FC', '#BAE6FD'],
        prompts: [
          'What rushing thought can you hand back to the creek tonight?',
          'Notice your jaw and shoulders—can they drop half an inch right now?',
          'What does unhurried peace feel like inside your ribs?'
        ]
      },
      earth: {
        badge: '🌿 EARTH • ROOTS & STILLNESS',
        kicker: 'Held by Living Ground',
        quote: 'Feel Your Feet Upon the Living Soil.',
        intention: 'Grounded safety & steady presence',
        affirmation: 'You are held right where you stand; nothing needs to be rushed.',
        colors: ['#4ADE80', '#86EFAC', '#FDE68A'],
        prompts: [
          'Notice three places where your body is supported by the chair or floor.',
          'What small quiet win from today deserves to be honored?',
          'Who in your community is an anchor stone you are grateful for?'
        ]
      },
      air: {
        badge: '🌬️ AIR • CLARITY & SPACE',
        kicker: 'Open Sky Inside You',
        quote: 'Make Room for a Weightless Peace.',
        intention: 'Mental spaciousness & gentle release',
        affirmation: 'You are allowed more sky than noise inside your own mind.',
        colors: ['#93C5FD', '#E0F2FE', '#FFFFFF'],
        prompts: [
          'Exhale a second slower than you inhaled—what opens up in your chest?',
          'Which headline or worry can gently wait until tomorrow morning?',
          'If calm had a color moving through the room right now, what shade is it?'
        ]
      },
      ether: {
        badge: '🌌 ETHER • STARLIGHT & MEMORY',
        kicker: 'The Sanctuary Within',
        quote: 'Pause. Breathe. Remember Who You Are.',
        intention: 'Awe, memory & shared humanity',
        affirmation: 'The sanctuary you spent years looking for is already breathing inside you.',
        colors: ['#C084FC', '#F8D98C', '#E9D5FF'],
        prompts: [
          'What quiet part of you still remembers how to create without fear?',
          'Imagine fifty neighbors breathing slowly together in one candlelit room.',
          'What memory brings you straight home to yourself in five seconds?'
        ]
      }
    };

    const MINI_REEL_CLIPS = [
      {
        type: 'video',
        chip: '🎬 Stone Hearth Loop',
        title: 'Nov 15 • Stone Hearth Celebration',
        desc: 'Candlelight, laughter, and unplugged instruments in our Orange County circle.',
        poster: 'images/openmic/openmic-nov15-living-room-sanctuary.jpg',
        webm: 'images/openmic/openmic-nov15-stone-hearth-celebration.webm',
        mp4: 'images/openmic/openmic-nov15-stone-hearth-celebration.mp4'
      },
      {
        type: 'image',
        chip: '🏡 Community Family',
        title: 'Come As You Are, Together',
        desc: 'Artists, elders, and youth sharing substance-free warmth side by side.',
        src: 'images/openmic/community-sanctuary-family.jpg'
      },
      {
        type: 'image',
        chip: '🎸 Unplugged Stage',
        title: 'Acoustic Harmony Under String Lights',
        desc: 'Zero competition, zero pressure—just raw human voices witnessed with care.',
        src: 'images/openmic/openmic-nov15-acoustic-duo-harmony.jpg'
      },
      {
        type: 'image',
        chip: '🥁 Dusk Circle',
        title: 'Poolside Djembe & Rhythm Circle',
        desc: 'Drums, spoken word, and sunset breath across Orange County.',
        src: 'images/openmic/openmic-acoustic-band.jpg'
      },
      {
        type: 'image',
        chip: '📿 Anchor Keepsakes',
        title: 'Intention Woven by Hand',
        desc: 'Every attendee weaves an anchor-word gemstone bracelet to carry home.',
        src: 'images/video-frame-bead-weaver.jpg'
      }
    ];

    // Locked Air sky-blue / cloud-white palette for breath mist, ribbons, ring & cues
    const AIR_BREATH = {
      coreRgb: '59, 130, 246',
      rgb: '147, 197, 253',
      mistRgb: '224, 242, 254',
      hex: '#93C5FD',
      softHex: '#E0F2FE',
      deepHex: '#60A5FA'
    };

    const BREATH_CADENCES = {
      box: {
        label: '4·4·4·4 Box',
        shortLabel: '4·4·4·4',
        title: 'Ready for 4-4-4-4 Breath',
        phases: [
          { key: 'inhale', label: 'Inhale', secs: 4, color: '#93C5FD', badgeBg: 'rgba(147, 197, 253, 0.22)', badgeBorder: 'rgba(147, 197, 253, 0.62)', badgeText: '#E0F2FE', hint: 'Breathe in slowly through the nose' },
          { key: 'hold', label: 'Hold', secs: 4, color: '#BAE6FD', badgeBg: 'rgba(56, 189, 248, 0.22)', badgeBorder: 'rgba(186, 230, 253, 0.64)', badgeText: '#F0F9FF', hint: 'Rest softly at the top' },
          { key: 'exhale', label: 'Exhale', secs: 4, color: '#E0F2FE', badgeBg: 'rgba(224, 242, 254, 0.24)', badgeBorder: 'rgba(224, 242, 254, 0.70)', badgeText: '#FFFFFF', hint: 'Let shoulders fall as you release' },
          { key: 'settle', label: 'Settle', secs: 4, color: '#60A5FA', badgeBg: 'rgba(59, 130, 246, 0.22)', badgeBorder: 'rgba(96, 165, 250, 0.56)', badgeText: '#DBEAFE', hint: 'Quiet stillness before the next wave' }
        ]
      },
      relax: {
        label: '4·7·8 Deep',
        shortLabel: '4·7·8',
        title: 'Ready for 4-7-8 Deep Calm',
        phases: [
          { key: 'inhale', label: 'Inhale', secs: 4, color: '#93C5FD', badgeBg: 'rgba(147, 197, 253, 0.22)', badgeBorder: 'rgba(147, 197, 253, 0.62)', badgeText: '#E0F2FE', hint: 'Quiet, steady inhale through the nose' },
          { key: 'hold', label: 'Hold', secs: 7, color: '#BAE6FD', badgeBg: 'rgba(56, 189, 248, 0.22)', badgeBorder: 'rgba(186, 230, 253, 0.64)', badgeText: '#F0F9FF', hint: 'Let the nervous system soften & anchor' },
          { key: 'exhale', label: 'Slow Release', secs: 8, color: '#E0F2FE', badgeBg: 'rgba(224, 242, 254, 0.24)', badgeBorder: 'rgba(224, 242, 254, 0.70)', badgeText: '#FFFFFF', hint: 'Long, unhurried sigh out through the lips' }
        ]
      },
      coherent: {
        label: '5·5 Flow',
        shortLabel: '5·5',
        title: 'Ready for 5-5 Coherent Flow',
        phases: [
          { key: 'inhale', label: 'Inhale', secs: 5, color: '#93C5FD', badgeBg: 'rgba(147, 197, 253, 0.22)', badgeBorder: 'rgba(147, 197, 253, 0.62)', badgeText: '#E0F2FE', hint: 'Smooth rise expanding chest & ribs' },
          { key: 'exhale', label: 'Exhale', secs: 5, color: '#E0F2FE', badgeBg: 'rgba(224, 242, 254, 0.24)', badgeBorder: 'rgba(224, 242, 254, 0.70)', badgeText: '#FFFFFF', hint: 'Even wave out like an ocean tide' }
        ]
      }
    };

    function getActiveCadence() {
      return BREATH_CADENCES[breathCadence] || BREATH_CADENCES.box;
    }

    function getGuidedBreathState(now) {
      const cadence = getActiveCadence();
      const phases = cadence.phases;
      const totalMs = phases.reduce((sum, ph) => sum + ph.secs * 1000, 0) || 16000;
      const elapsedMs = (((now - guidedCycleStart) % totalMs) + totalMs) % totalMs;
      let cursorMs = 0;
      for (let i = 0; i < phases.length; i++) {
        const durMs = phases[i].secs * 1000;
        if (elapsedMs < cursorMs + durMs || i === phases.length - 1) {
          const inPhaseMs = Math.max(0, elapsedMs - cursorMs);
          const progress = Math.min(1, inPhaseMs / durMs);
          const secsLeft = Math.max(1, Math.ceil((durMs - inPhaseMs) / 1000));
          const beatIdx = Math.min(phases[i].secs - 1, Math.floor(inPhaseMs / 1000));
          return { cadence, phases, phaseIdx: i, phase: phases[i], progress, secsLeft, beatIdx };
        }
        cursorMs += durMs;
      }
      return { cadence, phases, phaseIdx: 0, phase: phases[0], progress: 0, secsLeft: phases[0].secs, beatIdx: 0 };
    }

    const POPUP_META = {
      ritual: { title: '✨ Element Lore & Prompt', wide: false, defaultPos: { x: 18, y: 18 } },
      mixer: { title: '🌬️ Breath & Sound Studio', wide: false, defaultPos: { x: -18, y: 18 } },
      reel: { title: '🎬 Sanctuary Mini-Cinema', wide: true, defaultPos: { x: 18, y: -18 } },
      notes: { title: '🌻 Hearth Notes & Dec 10', wide: false, defaultPos: { x: -18, y: -18 } }
    };

    const escapeHtml = (str) =>
      String(str || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

    function getActiveElementKey() {
      return document.body.getAttribute('data-element') || currentEl || 'fire';
    }

    function wakeDockIdleTimer() {
      document.body.classList.remove('cinema-theater-idle');
      if (idleTimer) clearTimeout(idleTimer);
      if (!isTheater || isCurtainVisible) return;
      idleTimer = setTimeout(() => {
        if (isTheater && !isCurtainVisible && !document.body.classList.contains('cinema-theater-typing')) {
          document.body.classList.add('cinema-theater-idle');
        }
      }, IDLE_AUTOHIDE_MS);
    }

    function syncElementCopy() {
      const key = getActiveElementKey();
      currentEl = key;
      const lore = ELEMENT_LORE[key] || ELEMENT_LORE.fire;

      const hudText = document.getElementById('theaterHudElementText');
      if (hudText) hudText.textContent = lore.badge;

      const kickerEl = document.getElementById('theaterKickerText');
      const quoteEl = document.getElementById('theaterMainQuote');
      const subEl = document.getElementById('theaterSubQuote');
      if (kickerEl && !breathRunning) kickerEl.textContent = lore.kicker;
      if (quoteEl) quoteEl.textContent = lore.quote;
      if (subEl) subEl.textContent = `${lore.intention} • Choose Living Sky, Video, or Slides from Backdrop below.`;

      document.querySelectorAll('.theater-el-chip[data-theater-el]').forEach((btn) => {
        const match = btn.getAttribute('data-theater-el') === key;
        btn.classList.toggle('active', match);
        btn.setAttribute('aria-pressed', match ? 'true' : 'false');
      });

      const ritualWin = document.getElementById('theaterWin-ritual');
      if (ritualWin) renderPopupBody('ritual', ritualWin.querySelector('.theater-pop-body'));
    }

    function syncDockPopupButtons() {
      let hasAnyOpen = false;
      document.querySelectorAll('.theater-pop-trigger[data-theater-pop]').forEach((btn) => {
        const key = btn.getAttribute('data-theater-pop');
        const isOpen = !!document.getElementById(`theaterWin-${key}`);
        if (isOpen) hasAnyOpen = true;
        btn.classList.toggle('active', isOpen);
        btn.setAttribute('aria-pressed', isOpen ? 'true' : 'false');
      });
      document.body.classList.toggle('cinema-theater-has-popup', hasAnyOpen);
    }

    const syncTheaterUI = () => {
      document.body.classList.toggle('cinema-theater-mode', isTheater);
      document.body.classList.toggle('cinema-theater-stargaze', isTheater && isStargaze);
      document.body.classList.toggle('cinema-theater-breathing', isTheater && breathRunning);
      const stage = document.getElementById('cinemaTheaterStage');
      if (stage) {
        stage.setAttribute('aria-hidden', isTheater ? 'false' : 'true');
        stage.classList.toggle('is-screening-mode', backdropMode === 'screening');
        if (backdropMode !== 'screening') {
          stage.classList.remove('is-stillness-active', 'is-curtain-active');
        }
      }

      const toggleBtn = document.getElementById('cinemaTheaterToggleBtn');
      if (toggleBtn) toggleBtn.setAttribute('aria-pressed', isTheater ? 'true' : 'false');

      const dockQuickTheater = document.getElementById('dockTheaterQuickBtn');
      if (dockQuickTheater) dockQuickTheater.setAttribute('aria-pressed', isTheater ? 'true' : 'false');

      const stargazeBtn = document.getElementById('theaterStargazeBtn');
      if (stargazeBtn) {
        stargazeBtn.classList.toggle('active', isStargaze);
        stargazeBtn.setAttribute('aria-pressed', isStargaze ? 'true' : 'false');
        stargazeBtn.textContent = isStargaze ? '👁️ Exit Stargaze' : '👁️ Stargaze';
      }

      const stargazeDockBtn = document.getElementById('theaterStargazeDockBtn');
      if (stargazeDockBtn) {
        stargazeDockBtn.classList.toggle('active', isStargaze);
        stargazeDockBtn.setAttribute('aria-pressed', isStargaze ? 'true' : 'false');
        stargazeDockBtn.textContent = isStargaze ? '👁️ Exit Stargaze' : '👁️ Stargaze';
      }

      const audioBtn = document.getElementById('theaterAudioBtn');
      if (audioBtn && window.soundscape) {
        audioBtn.classList.toggle('sound-active', !!window.soundscape.isPlaying);
      }

      const mixerSoundBtn = document.getElementById('theaterMixerSoundBtn');
      if (mixerSoundBtn && window.soundscape) {
        mixerSoundBtn.textContent = window.soundscape.isPlaying ? '🔊 Sound Playing (Pause)' : '🔈 Start Nature Soundscape';
        mixerSoundBtn.classList.toggle('active', !!window.soundscape.isPlaying);
      }

      const hudText = document.getElementById('theaterHudElementText');
      const activeKey = getActiveElementKey();
      const modeMeta = BACKDROP_MODES.find((m) => m.key === backdropMode);
      if (hudText) {
        if (backdropMode === 'screening') {
          hudText.textContent = 'FOUR ROOMS OF STILLNESS & VOICE';
        } else {
          const elLabel = (ELEMENT_LORE[activeKey] || ELEMENT_LORE.fire).badge.split('•')[0].trim();
          hudText.textContent = `${elLabel} • ${(modeMeta ? modeMeta.label.replace(/^[^A-Za-z]+/, '') : 'Living Sky').toUpperCase()} ↻`;
        }
      }

      syncElementCopy();
      syncDockPopupButtons();
      if (backdropMode === 'screening') {
        syncScreeningTransportUI();
      } else {
        updateSlideUI();
      }
    };

    // Ambient Element-Reactive Theater Particles
    function initParticles(canvas) {
      particles = [];
      const count = 42;
      const w = canvas.width || window.innerWidth;
      const h = canvas.height || window.innerHeight;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 1.2 + Math.random() * 2.8,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          phase: Math.random() * Math.PI * 2,
          colorIdx: i % 3
        });
      }
    }

    function startParticleLoop() {
      if (prefersReducedMotion || particleRaf) return;
      const canvas = document.getElementById('theaterAmbienceCanvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const resize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      };
      resize();
      if (!particles.length) initParticles(canvas);

      const handleResize = () => {
        if (!isTheater) return;
        if (Math.abs(canvas.width - window.innerWidth) > 2 || Math.abs(canvas.height - window.innerHeight) > 48) {
          resize();
        }
      };
      if (!canvas.dataset.resizeBound) {
        canvas.dataset.resizeBound = 'true';
        window.addEventListener('resize', handleResize, { passive: true });
      }

      const easeCos = (u) => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, u)));

      const hexToRgb = (hex) => {
        const clean = String(hex || '#F5D77F').replace('#', '');
        if (clean.length !== 6) return '245, 215, 127';
        const n = parseInt(clean, 16);
        return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
      };

      let medallionWasActive = false;

      const getBreathKinematics = (now) => {
        if (!breathRunning) {
          return { scale: 1, exhaleIntensity: 0, isExhaling: false, inhaleIntensity: 0 };
        }
        const st = getGuidedBreathState(now);
        const k = st.phase.key;
        if (k === 'inhale') {
          const e = easeCos(st.progress);
          return { scale: 0.91 + 0.23 * e, exhaleIntensity: 0, isExhaling: false, inhaleIntensity: Math.sin(Math.PI * st.progress), guided: st };
        }
        if (k === 'hold') {
          return { scale: 1.14, exhaleIntensity: 0, isExhaling: false, inhaleIntensity: 0, guided: st };
        }
        if (k === 'exhale') {
          const e = easeCos(st.progress);
          const env = Math.pow(Math.max(0, Math.sin(Math.PI * st.progress)), 0.55);
          return { scale: 1.14 - 0.23 * e, exhaleIntensity: env, isExhaling: true, inhaleIntensity: 0, guided: st };
        }
        return { scale: 0.91, exhaleIntensity: 0, isExhaling: false, inhaleIntensity: 0, guided: st };
      };

      const emitMouthPlume = (x, y, dirX, dirY, intensity, isMobile) => {
        const cap = isMobile ? 48 : 105;
        if (breathPlumes.length >= cap) return;
        const speed = (1.85 + Math.random() * 1.45) * (0.7 + intensity * 0.65);
        breathPlumes.push({
          isSpark: false,
          x,
          y,
          vx: dirX * speed + (Math.random() - 0.5) * 0.24,
          vy: dirY * speed + (Math.random() - 0.5) * 0.32,
          r: 6 + Math.random() * 4.5,
          grow: 0.42 + Math.random() * 0.28,
          alpha: (0.34 + Math.random() * 0.18) * Math.min(1, 0.5 + intensity * 0.65),
          age: 0,
          life: 64 + Math.random() * 28,
          seed: Math.random() * Math.PI * 2
        });

        if (Math.random() < 0.72 * intensity && breathPlumes.length < cap) {
          breathPlumes.push({
            isSpark: true,
            x: x + (Math.random() - 0.5) * 4,
            y: y + (Math.random() - 0.5) * 4,
            vx: dirX * (speed * 1.2) + (Math.random() - 0.5) * 0.35,
            vy: dirY * (speed * 1.08) + (Math.random() - 0.5) * 0.35,
            r: 1.5 + Math.random() * 2.0,
            grow: 0,
            alpha: 0.74 + Math.random() * 0.24,
            age: 0,
            life: 54 + Math.random() * 26,
            seed: Math.random() * Math.PI * 2
          });
        }
      };

      const drawBreathRibbons = (bCtx, mx, my, dirX, dirY, reach, now, intensity) => {
        const ribbonOffsets = [-0.26, 0, 0.24];
        const phase = now * 0.0042;
        ribbonOffsets.forEach((spread, idx) => {
          const sx = mx + dirX * 2;
          const sy = my + dirY * 2;
          const ex = mx + dirX * reach * (0.82 + idx * 0.12);
          const ey = my + (dirY + spread) * reach * 0.78 - Math.sin(phase + idx) * 14;
          const c1x = sx + dirX * (reach * 0.35);
          const c1y = sy + (dirY + spread * 0.4) * (reach * 0.25) + Math.sin(phase + idx * 1.7) * 9;
          const c2x = sx + dirX * (reach * 0.7);
          const c2y = sy + (dirY + spread * 0.85) * (reach * 0.58) - Math.cos(phase + idx * 1.3) * 12;

          const grad = bCtx.createLinearGradient(sx, sy, ex, ey);
          // Crisp azure-blue Air stream at lips (visible over cream emblem) -> luminous sky-white mist
          grad.addColorStop(0, `rgba(${AIR_BREATH.coreRgb}, ${(0.64 * intensity).toFixed(3)})`);
          grad.addColorStop(0.28, `rgba(${AIR_BREATH.rgb}, ${(0.74 * intensity).toFixed(3)})`);
          grad.addColorStop(0.64, `rgba(${AIR_BREATH.mistRgb}, ${(0.48 * intensity).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${AIR_BREATH.rgb}, 0)`);

          bCtx.save();
          bCtx.strokeStyle = grad;
          bCtx.lineWidth = idx === 1 ? 3.4 : 2.2;
          bCtx.lineCap = 'round';
          bCtx.beginPath();
          bCtx.moveTo(sx, sy);
          bCtx.bezierCurveTo(c1x, c1y, c2x, c2y, ex, ey);
          bCtx.stroke();
          bCtx.restore();
        });
      };

      const updateMedallionBreath = (now, audioEnergy = 0) => {
        const stageEl = document.getElementById('cinemaTheaterStage');
        const emblem = document.getElementById('theaterCenterEmblem');
        const bCanvas = document.getElementById('theaterMedallionBreathCanvas');
        if (!stageEl || !emblem) return;

        const hasAudioHalo = audioEnergy > 0.015 && backdropMode !== 'screening';

        // Stay calm and zero-overhead when guided breathing and audio halo are inactive
        if (!breathRunning && breathPlumes.length === 0 && !hasAudioHalo) {
          if (medallionWasActive) {
            medallionWasActive = false;
            stageEl.style.setProperty('--theater-breath-scale', '1');
            stageEl.style.setProperty('--theater-breath-glow', '0');
            stageEl.style.setProperty('--theater-halo-opacity', '0.52');
            const ringArc = document.getElementById('theaterBreathRingArc');
            if (ringArc) ringArc.style.strokeDashoffset = '691.15';
            if (bCanvas) {
              const bCtx = bCanvas.getContext('2d');
              if (bCtx) bCtx.clearRect(0, 0, bCanvas.width, bCanvas.height);
            }
          }
          return;
        }
        medallionWasActive = true;

        const kin = getBreathKinematics(now);
        const audioScaleBoost = breathRunning ? 0 : audioEnergy * 0.032;
        const effectiveScale = kin.scale + audioScaleBoost;
        stageEl.style.setProperty('--theater-breath-scale', effectiveScale.toFixed(4));
        stageEl.style.setProperty('--theater-breath-glow', (Math.max(0, (kin.scale - 0.91) * 5) + audioEnergy * 0.65).toFixed(3));
        stageEl.style.setProperty('--theater-halo-opacity', Math.min(0.95, 0.45 + Math.max(0, kin.scale - 0.91) * 2.4 + audioEnergy * 0.35).toFixed(3));

        // 60fps synchronized Air SVG progress ring hugging the sacred medallion
        const ringArc = document.getElementById('theaterBreathRingArc');
        if (ringArc) {
          const circumference = 691.15;
          if (breathRunning && kin.guided) {
            const offset = circumference * (1 - kin.guided.progress);
            const ringColor = kin.guided.phase.color || AIR_BREATH.hex;
            ringArc.style.strokeDashoffset = offset.toFixed(2);
            ringArc.style.stroke = ringColor;
          } else {
            ringArc.style.strokeDashoffset = String(circumference);
          }
        }

        if (!bCanvas) return;
        const bCtx = bCanvas.getContext('2d');
        if (!bCtx) return;

        const cw = bCanvas.clientWidth || 540;
        const ch = bCanvas.clientHeight || 430;
        if (Math.abs(bCanvas.width - cw) > 24 || Math.abs(bCanvas.height - ch) > 24) {
          bCanvas.width = cw;
          bCanvas.height = ch;
        }

        bCtx.clearRect(0, 0, bCanvas.width, bCanvas.height);

        const baseD = Math.max(96, (emblem.offsetWidth || 180) - 16);
        const liveD = baseD * effectiveScale;
        const cx = bCanvas.width * 0.5;
        const cy = bCanvas.height * 0.5;

        // Subtle Audio-Reactive Horizon Ring around the sacred medallion
        if (hasAudioHalo) {
          const ringR = liveD * 0.56 + audioEnergy * 22;
          const lore = ELEMENT_LORE[getActiveElementKey()] || ELEMENT_LORE.fire;
          bCtx.save();
          bCtx.strokeStyle = lore.colors[0] || '#F5D77F';
          bCtx.globalAlpha = Math.min(0.42, 0.08 + audioEnergy * 0.36);
          bCtx.lineWidth = 1.6 + audioEnergy * 1.8;
          bCtx.beginPath();
          bCtx.arc(cx, cy, ringR, 0, Math.PI * 2);
          bCtx.stroke();
          bCtx.restore();
        }

        // Exact coordinates verified from emblem.png artwork (996x1024):
        // Left profile lips at (~19.5%, ~32.5%); Right lifted chin lips at (~74.0%, ~35.5%)
        const mxL = cx + (-0.305) * liveD;
        const myL = cy + (-0.175) * liveD;
        const mxR = cx + (0.240) * liveD;
        const myR = cy + (-0.145) * liveD;

        const isMob = window.innerWidth <= 768;
        const reach = isMob ? 105 : 155;

        if (kin.isExhaling && kin.exhaleIntensity > 0.04) {
          // Silk Air breath ribbons & sky-blue/cloud mist emerging directly from both mouths ONLY on Exhale
          drawBreathRibbons(bCtx, mxL, myL, -1.0, -0.18, reach * (0.65 + kin.exhaleIntensity * 0.45), now, kin.exhaleIntensity);
          drawBreathRibbons(bCtx, mxR, myR, 0.96, -0.44, reach * (0.65 + kin.exhaleIntensity * 0.45), now, kin.exhaleIntensity);

          [
            [mxL, myL, -1, -0.18],
            [mxR, myR, 0.96, -0.44]
          ].forEach(([mx, my, dx, dy]) => {
            const ox = mx + dx * 12;
            const oy = my + dy * 8;
            const lipGrad = bCtx.createRadialGradient(mx, my, 0, ox, oy, 32);
            lipGrad.addColorStop(0, `rgba(${AIR_BREATH.coreRgb}, ${(0.46 * kin.exhaleIntensity).toFixed(3)})`);
            lipGrad.addColorStop(0.5, `rgba(${AIR_BREATH.mistRgb}, ${(0.38 * kin.exhaleIntensity).toFixed(3)})`);
            lipGrad.addColorStop(1, `rgba(${AIR_BREATH.rgb}, 0)`);
            bCtx.fillStyle = lipGrad;
            bCtx.beginPath();
            bCtx.arc(ox, oy, 32, 0, Math.PI * 2);
            bCtx.fill();
          });

          if (Math.random() < (isMob ? 0.68 : 0.96) * Math.max(0.35, kin.exhaleIntensity)) {
            emitMouthPlume(mxL, myL, -1.0, -0.18, kin.exhaleIntensity, isMob);
            emitMouthPlume(mxR, myR, 0.96, -0.44, kin.exhaleIntensity, isMob);
          }
        }

        const ageStep = kin.isExhaling ? 1 : 5.5;
        for (let i = breathPlumes.length - 1; i >= 0; i--) {
          const p = breathPlumes[i];
          p.age += ageStep;
          if (p.age >= p.life) {
            breathPlumes.splice(i, 1);
            continue;
          }

          const progress = p.age / p.life;
          p.x += p.vx;
          p.y += p.vy + Math.sin(p.age * 0.14 + p.seed) * 0.34;
          p.vx *= 0.992;
          p.vy -= 0.012; // Air breath rises gently into open sky
          p.r += p.grow;

          const env = progress < 0.15 ? (progress / 0.15) : (1 - (progress - 0.15) / 0.85);
          const alpha = Math.max(0, p.alpha * env);

          // Crisp azure inside bright medallion cream; luminous sky-blue & cloud-white mist outside rim
          const distFromCenter = Math.hypot(p.x - cx, p.y - cy);
          const isOutsideRim = distFromCenter > liveD * 0.46;

          if (p.isSpark) {
            bCtx.fillStyle = isOutsideRim
              ? `rgba(${AIR_BREATH.mistRgb}, ${alpha.toFixed(3)})`
              : `rgba(${AIR_BREATH.coreRgb}, ${(alpha * 0.88).toFixed(3)})`;
            bCtx.beginPath();
            bCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            bCtx.fill();
          } else {
            const grad = bCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
            if (isOutsideRim) {
              grad.addColorStop(0, `rgba(${AIR_BREATH.mistRgb}, ${(alpha * 0.68).toFixed(3)})`);
              grad.addColorStop(0.5, `rgba(${AIR_BREATH.rgb}, ${(alpha * 0.44).toFixed(3)})`);
              grad.addColorStop(1, `rgba(${AIR_BREATH.rgb}, 0)`);
            } else {
              grad.addColorStop(0, `rgba(${AIR_BREATH.coreRgb}, ${(alpha * 0.56).toFixed(3)})`);
              grad.addColorStop(0.55, `rgba(${AIR_BREATH.rgb}, ${(alpha * 0.34).toFixed(3)})`);
              grad.addColorStop(1, `rgba(${AIR_BREATH.rgb}, 0)`);
            }
            bCtx.fillStyle = grad;
            bCtx.beginPath();
            bCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            bCtx.fill();
          }
        }
      };

      const PULSE_COLORS = {
        peace: '#86EFAC',
        processing: '#7DD3FC',
        tension: '#FDE047',
        battery: '#FBBF24'
      };

      const frame = () => {
        if (!isTheater) {
          particleRaf = null;
          return;
        }
        const ts = typeof performance !== 'undefined' ? performance.now() : Date.now();
        if (breathRunning) {
          syncGuidedBreathStep(ts, false);
        }
        const key = getActiveElementKey();
        const lore = ELEMENT_LORE[key] || ELEMENT_LORE.fire;

        const rawEnergy = typeof window.getSanctuaryAudioEnergy === 'function' ? window.getSanctuaryAudioEnergy() : 0;
        audioEnergySmooth += (rawEnergy - audioEnergySmooth) * 0.14;
        if (stageEl) {
          stageEl.style.setProperty('--theater-audio-react', audioEnergySmooth.toFixed(3));
        }

        updateMedallionBreath(ts, audioEnergySmooth);

        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        // Co-Presence Living Pulse Constellation Stars (upper/outer sky perimeter)
        if (pulseStars.length && backdropMode !== 'screening') {
          for (let i = 0; i < pulseStars.length; i++) {
            const st = pulseStars[i];
            const sx = st.nx * w;
            const sy = st.ny * h;
            const twinkle = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(ts * 0.0014 + st.phase));
            ctx.globalAlpha = twinkle * (0.55 + audioEnergySmooth * 0.45);
            ctx.fillStyle = PULSE_COLORS[st.state] || '#F8D98C';
            ctx.beginPath();
            ctx.arc(sx, sy, st.r + audioEnergySmooth * 1.1, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        const speedBoost = 1 + audioEnergySmooth * 0.75;
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.phase += 0.02;

          if (key === 'fire') {
            p.y -= (0.48 + (i % 3) * 0.14) * speedBoost;
            p.x += Math.sin(p.phase) * 0.35;
          } else if (key === 'water') {
            p.y -= 0.28 * speedBoost;
            p.x += Math.sin(p.phase * 0.8) * 0.45;
          } else if (key === 'earth') {
            p.x += Math.cos(p.phase * 0.6) * 0.32 * speedBoost;
            p.y += Math.sin(p.phase * 0.5) * 0.28;
          } else if (key === 'air') {
            p.x += (0.58 + (i % 2) * 0.25) * speedBoost;
            p.y += Math.sin(p.phase) * 0.22;
          } else {
            p.x += Math.cos(p.phase * 0.3) * 0.12;
            p.y += Math.sin(p.phase * 0.3) * 0.12;
          }

          if (p.y < -12) p.y = h + 12;
          if (p.y > h + 12) p.y = -12;
          if (p.x < -12) p.x = w + 12;
          if (p.x > w + 12) p.x = -12;

          const alpha = Math.min(0.95, (0.25 + (Math.sin(p.phase) + 1) * 0.28) * (1 + audioEnergySmooth * 0.45));
          ctx.globalAlpha = alpha;
          ctx.fillStyle = lore.colors[p.colorIdx] || '#F5D77F';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * (1 + audioEnergySmooth * 0.35), 0, Math.PI * 2);
          ctx.fill();
        }

        // Interactive Touch / Click Ripples
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.r += rp.vr;
          rp.alpha *= 0.962;
          if (rp.alpha <= 0.02 || rp.r >= rp.maxR) {
            ripples.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = rp.alpha;
          ctx.strokeStyle = rp.color;
          ctx.lineWidth = rp.lineW;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.globalAlpha = 1;
        particleRaf = window.requestAnimationFrame(frame);
      };

      particleRaf = window.requestAnimationFrame(frame);
    }

    function stopParticleLoop() {
      if (particleRaf) {
        window.cancelAnimationFrame(particleRaf);
        particleRaf = null;
      }
      breathPlumes = [];
      ripples = [];
      audioEnergySmooth = 0;
      const bCanvas = document.getElementById('theaterMedallionBreathCanvas');
      if (bCanvas) {
        const bCtx = bCanvas.getContext('2d');
        if (bCtx) bCtx.clearRect(0, 0, bCanvas.width, bCanvas.height);
      }
      const stageEl = document.getElementById('cinemaTheaterStage');
      if (stageEl) {
        stageEl.style.removeProperty('--theater-breath-scale');
        stageEl.style.removeProperty('--theater-breath-glow');
        stageEl.style.removeProperty('--theater-halo-opacity');
        stageEl.style.removeProperty('--theater-audio-react');
        stageEl.style.removeProperty('--theater-px');
        stageEl.style.removeProperty('--theater-py');
      }
    }

    // 432Hz Warm Singing Bowl Synthesizer (zero external audio required)
    window.sanctuaryCinema.playBowl = function () {
      if (isDocMuted) return;
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        if (!bowlCtx) bowlCtx = new Ctx();
        if (bowlCtx.state === 'suspended') bowlCtx.resume();

        const now = bowlCtx.currentTime;
        const master = bowlCtx.createGain();
        master.gain.setValueAtTime(0.0001, now);
        master.gain.linearRampToValueAtTime(0.22, now + 0.04);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);
        master.connect(bowlCtx.destination);

        const partials = [
          { freq: 216, gain: 0.45, decay: 4.3 },
          { freq: 432, gain: 0.6, decay: 4.0 },
          { freq: 648, gain: 0.22, decay: 3.1 },
          { freq: 1084, gain: 0.08, decay: 2.1 }
        ];

        partials.forEach((p) => {
          const osc = bowlCtx.createOscillator();
          const g = bowlCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(p.freq, now);
          g.gain.setValueAtTime(p.gain, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + p.decay);
          osc.connect(g);
          g.connect(master);
          osc.start(now);
          osc.stop(now + p.decay + 0.05);
        });

        const btn = document.getElementById('theaterBowlBtn');
        if (btn) {
          btn.classList.add('active');
          setTimeout(() => btn.classList.remove('active'), 1600);
        }
      } catch (_) {}
    };

    // Soft 432Hz-tuned pentatonic touch chime on empty-sky ripples
    function playTouchChime() {
      if (!touchChimesEnabled || isDocMuted) return;
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        if (!bowlCtx) bowlCtx = new Ctx();
        if (bowlCtx.state === 'suspended') bowlCtx.resume().catch(() => {});

        const now = bowlCtx.currentTime;
        const freq = PENTATONIC_432[Math.floor(Math.random() * PENTATONIC_432.length)];
        const osc = bowlCtx.createOscillator();
        const gain = bowlCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.05, now + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
        osc.connect(gain);
        gain.connect(bowlCtx.destination);
        osc.start(now);
        osc.stop(now + 1.65);
      } catch (_) {}
    }

    function spawnSkyRipple(clientX, clientY) {
      const canvas = document.getElementById('theaterAmbienceCanvas');
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const key = getActiveElementKey();
      const lore = ELEMENT_LORE[key] || ELEMENT_LORE.fire;
      const color = (lore.colors && lore.colors[0]) || '#F8D98C';
      ripples.push(
        { x, y, r: 6, vr: 1.55, maxR: 130, alpha: 0.62, lineW: 1.8, color },
        { x, y, r: 2, vr: 1.05, maxR: 92, alpha: 0.42, lineW: 1.1, color: (lore.colors && lore.colors[1]) || '#FFFDF7' }
      );
      if (ripples.length > 18) ripples.splice(0, ripples.length - 18);
      playTouchChime();
    }

    // Layered 432Hz Sacred Harmonic Drone (216Hz + 432Hz low-passed pad)
    function stopDrone() {
      droneActive = false;
      if (!droneNodes) return;
      try {
        const ctx = droneNodes.ctx;
        const now = ctx.currentTime;
        droneNodes.master.gain.cancelScheduledValues(now);
        droneNodes.master.gain.setValueAtTime(droneNodes.master.gain.value, now);
        droneNodes.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
        const old = droneNodes;
        droneNodes = null;
        setTimeout(() => {
          try {
            old.osc1.stop();
            old.osc2.stop();
          } catch (_) {}
        }, 650);
      } catch (_) {
        droneNodes = null;
      }
    }

    function startDrone() {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        if (!bowlCtx) bowlCtx = new Ctx();
        if (bowlCtx.state === 'suspended') bowlCtx.resume().catch(() => {});
        if (droneNodes) stopDrone();

        const now = bowlCtx.currentTime;
        const filter = bowlCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(540, now);

        const master = bowlCtx.createGain();
        const targetGain = isDocMuted ? 0.0001 : Math.max(0.02, droneVolume * 0.18);
        master.gain.setValueAtTime(0.0001, now);
        master.gain.linearRampToValueAtTime(targetGain, now + 1.2);

        const osc1 = bowlCtx.createOscillator();
        const osc2 = bowlCtx.createOscillator();
        osc1.type = 'sine';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(216, now);
        osc2.frequency.setValueAtTime(432, now);

        const g2 = bowlCtx.createGain();
        g2.gain.setValueAtTime(0.28, now);

        osc1.connect(filter);
        osc2.connect(g2);
        g2.connect(filter);
        filter.connect(master);
        master.connect(bowlCtx.destination);

        osc1.start(now);
        osc2.start(now);
        droneNodes = { ctx: bowlCtx, osc1, osc2, master };
        droneActive = true;
      } catch (_) {}
    }

    // Whisper-soft WebAudio harmonic chimes so visitors can follow transitions with eyes closed
    function playPhaseTransitionChime(phaseKey) {
      if (!breathChimesEnabled || isDocMuted) return;
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        if (!bowlCtx) bowlCtx = new Ctx();
        if (bowlCtx.state === 'suspended') bowlCtx.resume().catch(() => {});

        const now = bowlCtx.currentTime;
        const notes = phaseKey === 'inhale'
          ? [396, 528]
          : phaseKey === 'exhale'
            ? [432, 288]
            : phaseKey === 'settle'
              ? [216]
              : [528];

        notes.forEach((freq, idx) => {
          const osc = bowlCtx.createOscillator();
          const gain = bowlCtx.createGain();
          const t0 = now + idx * 0.08;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t0);
          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.linearRampToValueAtTime(idx === 0 ? 0.055 : 0.038, t0 + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.95);
          osc.connect(gain);
          gain.connect(bowlCtx.destination);
          osc.start(t0);
          osc.stop(t0 + 1.0);
        });
      } catch (_) {}
    }

    function computeTargetCycles(mins) {
      if (!mins || mins <= 0) return 0;
      const cadence = getActiveCadence();
      const cycleSecs = cadence.phases.reduce((sum, ph) => sum + ph.secs, 0) || 16;
      return Math.max(2, Math.round((mins * 60) / cycleSecs));
    }

    // Box Breath & Cadence Controller inside Mixer Pop-Up & Sacred Medallion HUD
    function updateBreathWidgetUI(guidedState) {
      const orb = document.getElementById('theaterBreathOrb');
      const title = document.getElementById('theaterBreathPhaseName');
      const hint = document.getElementById('theaterBreathPhaseHint');
      const btn = document.getElementById('theaterBreathToggleBtn');
      const dockBreathBtn = document.getElementById('theaterBreathDockBtn');
      const kickerEl = document.getElementById('theaterKickerText');
      const guideHud = document.getElementById('theaterBreathGuideHud');
      const badgeEl = document.getElementById('theaterBreathPhaseBadge');
      const timerBigEl = document.getElementById('theaterBreathTimerBig');
      const pipsEl = document.getElementById('theaterBreathBeatPips');
      const chimeBtn = document.getElementById('theaterBreathChimeToggle');
      const hapticBtn = document.getElementById('theaterBreathHapticToggle');
      const cycleBadge = document.getElementById('theaterBreathCycleBadge');

      const st = guidedState || getGuidedBreathState(typeof performance !== 'undefined' ? performance.now() : Date.now());
      const cadence = st.cadence;
      const phase = breathRunning ? st.phase : cadence.phases[0];
      const displaySecs = breathRunning ? st.secsLeft : phase.secs;

      document.body.classList.toggle('cinema-theater-breathing', isTheater && breathRunning);
      if (guideHud) {
        guideHud.setAttribute('aria-hidden', (isTheater && breathRunning) ? 'false' : 'true');
      }

      if (badgeEl) {
        badgeEl.textContent = phase.label.toUpperCase();
        badgeEl.style.background = phase.badgeBg;
        badgeEl.style.borderColor = phase.badgeBorder;
        badgeEl.style.color = phase.badgeText;
      }
      if (timerBigEl) {
        timerBigEl.textContent = String(displaySecs);
      }
      if (pipsEl) {
        const activeCount = breathRunning ? st.beatIdx + 1 : 0;
        const pipSig = `${phase.secs}:${activeCount}:${phase.color}`;
        if (pipSig !== lastPipSignature) {
          lastPipSignature = pipSig;
          let html = '';
          for (let i = 0; i < phase.secs; i++) {
            const filled = i < activeCount;
            const styleAttr = filled ? ` style="background:${phase.color};box-shadow:0 0 8px ${phase.color};"` : '';
            html += `<span class="breath-beat-pip${filled ? ' is-filled' : ''}"${styleAttr}></span>`;
          }
          pipsEl.innerHTML = html;
        }
      }

      document.querySelectorAll('.breath-cadence-btn[data-cadence]').forEach((cadBtn) => {
        cadBtn.classList.toggle('active', cadBtn.getAttribute('data-cadence') === breathCadence);
      });
      document.querySelectorAll('.breath-cadence-btn[data-session-mins]').forEach((sBtn) => {
        sBtn.classList.toggle('active', Number(sBtn.getAttribute('data-session-mins')) === breathSessionMins);
      });
      if (cycleBadge) {
        if (breathRunning && breathTargetCycles > 0) {
          cycleBadge.hidden = false;
          cycleBadge.textContent = `Cycle ${Math.min(breathTargetCycles, breathCompletedCycles + 1)} / ${breathTargetCycles}`;
        } else {
          cycleBadge.hidden = true;
        }
      }
      if (chimeBtn) {
        chimeBtn.classList.toggle('active', breathChimesEnabled);
        chimeBtn.textContent = breathChimesEnabled ? '🔔 Chimes' : '🔕 Muted';
      }
      if (hapticBtn) {
        hapticBtn.classList.toggle('active', breathHapticsEnabled);
        hapticBtn.textContent = breathHapticsEnabled ? '📳 Haptics' : '📴 Quiet';
      }

      if (orb) {
        orb.setAttribute('data-phase', breathRunning ? (phase.key === 'settle' ? 'hold' : phase.key) : 'idle');
        orb.textContent = breathRunning ? `${displaySecs}s` : cadence.shortLabel;
      }
      if (title) {
        title.textContent = breathRunning ? `${phase.label} (${displaySecs}s)` : cadence.title;
      }
      if (hint) {
        hint.textContent = breathRunning ? phase.hint : 'Pace your inhale, hold, release & settle.';
      }
      if (btn) {
        btn.textContent = breathRunning ? '⏸ Pause Breath' : '▶ Start Breath';
        btn.classList.toggle('active', breathRunning);
      }
      if (dockBreathBtn) {
        dockBreathBtn.classList.toggle('active', breathRunning);
        dockBreathBtn.textContent = breathRunning ? `🌬️ ${phase.label} ${displaySecs}s` : '🌬️ Breathe';
      }
      if (kickerEl) {
        if (breathRunning) {
          kickerEl.textContent = `✦ ${cadence.label.toUpperCase()} • ${phase.hint.toUpperCase()} ✦`;
        } else {
          const lore = ELEMENT_LORE[getActiveElementKey()] || ELEMENT_LORE.fire;
          kickerEl.textContent = lore.kicker;
        }
      }
    }

    function stopBreathTimer() {
      breathRunning = false;
      lastCuePhaseIdx = -1;
      lastPipSignature = '';
      breathCompletedCycles = 0;
      ambientCycleStart = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (breathTimer) {
        clearInterval(breathTimer);
        breathTimer = null;
      }
      const ringArc = document.getElementById('theaterBreathRingArc');
      if (ringArc) ringArc.style.strokeDashoffset = '691.15';
      updateBreathWidgetUI();
    }

    function finishTimedBreathSession() {
      stopBreathTimer();
      window.sanctuaryCinema.playBowl();
      if (breathHapticsEnabled && navigator.vibrate) {
        try { navigator.vibrate([30, 60, 40]); } catch (_) {}
      }
      isStargaze = true;
      syncTheaterUI();
      const completeCard = document.getElementById('theaterSessionCompleteBar');
      const status = document.getElementById('theaterSessionPulseStatus');
      if (status) status.textContent = '';
      if (completeCard) completeCard.hidden = false;
    }

    function syncGuidedBreathStep(nowOverride, forceImmediate) {
      const now = typeof nowOverride === 'number'
        ? nowOverride
        : (typeof performance !== 'undefined' ? performance.now() : Date.now());
      const st = getGuidedBreathState(now);
      const changedPhase = st.phaseIdx !== lastCuePhaseIdx;
      const changedTick = st.secsLeft !== breathTick;

      if (changedPhase || forceImmediate) {
        if (!forceImmediate && lastCuePhaseIdx > 0 && st.phaseIdx === 0) {
          breathCompletedCycles += 1;
          if (breathTargetCycles > 0 && breathCompletedCycles >= breathTargetCycles) {
            finishTimedBreathSession();
            return;
          }
        }
        lastCuePhaseIdx = st.phaseIdx;
        breathStepIdx = st.phaseIdx;
        breathTick = st.secsLeft;
        playPhaseTransitionChime(st.phase.key);
        if (breathHapticsEnabled && navigator.vibrate && !forceImmediate) {
          try { navigator.vibrate(st.phase.key === 'inhale' ? 22 : 12); } catch (_) {}
        }
        try {
          if (window.soundscape && window.soundscape.isPlaying && typeof window.soundscape.syncBreath === 'function') {
            const syncKey = st.phase.key === 'settle' ? 'hold' : st.phase.key;
            window.soundscape.syncBreath(syncKey, st.phase.secs);
          }
        } catch (_) {}
        updateBreathWidgetUI(st);
      } else if (changedTick) {
        breathTick = st.secsLeft;
        updateBreathWidgetUI(st);
      }
    }

    window.sanctuaryCinema.setBreathCadence = function (cadenceKey) {
      if (!BREATH_CADENCES[cadenceKey]) return;
      breathCadence = cadenceKey;
      lastPipSignature = '';
      lastCuePhaseIdx = -1;
      breathCompletedCycles = 0;
      breathTargetCycles = computeTargetCycles(breathSessionMins);
      breathPlumes = [];
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      guidedCycleStart = now;
      if (breathRunning) {
        syncGuidedBreathStep(now, true);
      } else {
        updateBreathWidgetUI();
      }
      wakeDockIdleTimer();
    };

    window.sanctuaryCinema.setBreathSessionMins = function (mins) {
      breathSessionMins = Number(mins) || 0;
      breathCompletedCycles = 0;
      breathTargetCycles = computeTargetCycles(breathSessionMins);
      updateBreathWidgetUI();
      wakeDockIdleTimer();
    };

    window.sanctuaryCinema.toggleBreathHaptics = function () {
      breathHapticsEnabled = !breathHapticsEnabled;
      updateBreathWidgetUI();
      wakeDockIdleTimer();
    };

    window.sanctuaryCinema.toggleBreathChimes = function () {
      breathChimesEnabled = !breathChimesEnabled;
      if (breathChimesEnabled && breathRunning) {
        const st = getGuidedBreathState(typeof performance !== 'undefined' ? performance.now() : Date.now());
        playPhaseTransitionChime(st.phase.key);
      }
      updateBreathWidgetUI();
      wakeDockIdleTimer();
    };

    window.sanctuaryCinema.toggleTheaterBreath = function () {
      if (breathRunning) {
        stopBreathTimer();
        return;
      }
      const completeCard = document.getElementById('theaterSessionCompleteBar');
      if (completeCard) completeCard.hidden = true;
      breathRunning = true;
      breathCompletedCycles = 0;
      breathTargetCycles = computeTargetCycles(breathSessionMins);
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      guidedCycleStart = now;
      lastCuePhaseIdx = -1;
      lastPipSignature = '';
      breathPlumes = [];
      syncGuidedBreathStep(now, true);
      // Fallback timer only if rAF stage loop is paused (e.g. background tab); otherwise frame() drives exact 60fps sync
      breathTimer = setInterval(() => {
        if (!particleRaf && breathRunning) syncGuidedBreathStep(null, false);
      }, 200);
      wakeDockIdleTimer();
    };

    window.sanctuaryCinema.startCuratedBreathSession = function (mins = 1) {
      if (!isTheater) {
        window.sanctuaryCinema.toggleTheater(true, { mode: 'living' });
      } else if (backdropMode !== 'living') {
        window.sanctuaryCinema.setBackdropMode('living');
      }
      isStargaze = false;
      syncTheaterUI();
      window.sanctuaryCinema.setBreathSessionMins(mins);
      if (!breathRunning) window.sanctuaryCinema.toggleTheaterBreath();
    };

    window.sanctuaryCinema.dismissSessionComplete = function () {
      const completeCard = document.getElementById('theaterSessionCompleteBar');
      if (completeCard) completeCard.hidden = true;
      isStargaze = false;
      syncTheaterUI();
    };

    window.sanctuaryCinema.recordPostBreathPulse = async function (state) {
      const statusEl = document.getElementById('theaterSessionPulseStatus');
      if (statusEl) statusEl.textContent = 'Adding your light to the circle...';
      try {
        const res = await fetch('/.netlify/functions/pulse-checkin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ state, origin: 'web' })
        });
        const data = await res.json().catch(() => ({}));
        if (statusEl) {
          statusEl.textContent = data && data.totalActive24h
            ? `✓ Held in the circle (${data.totalActive24h} active pulses today)`
            : '✓ Held in the circle';
        }
        pulsesLastFetchedAt = 0;
        fetchTheaterPulses();
      } catch (_) {
        if (statusEl) statusEl.textContent = '✓ Held softly in your sanctuary.';
      }
      setTimeout(() => {
        const completeCard = document.getElementById('theaterSessionCompleteBar');
        if (completeCard) completeCard.hidden = true;
        isStargaze = false;
        syncTheaterUI();
      }, 1800);
    };

    // Co-Presence: Fetch 24h Pulse Constellation Stars
    async function fetchTheaterPulses() {
      const now = Date.now();
      if (pulseStars.length && now - pulsesLastFetchedAt < 60000) return;
      pulsesLastFetchedAt = now;
      try {
        const res = await fetch('/.netlify/functions/pulse-stream');
        if (!res.ok) throw new Error('pulse fetch failed');
        const data = await res.json();
        const nodes = Array.isArray(data.nodes) ? data.nodes.slice(0, 24) : [];
        pulseCount24h = Number(data.totalCheckins24h) || nodes.length;
        pulseStars = nodes.map((n, idx) => {
          const angle = (idx / Math.max(1, nodes.length)) * Math.PI * 2 + (idx % 3) * 0.25;
          const dist = 0.34 + ((idx * 17) % 14) * 0.01;
          return {
            state: n.state || 'peace',
            nx: Math.min(0.95, Math.max(0.05, 0.5 + Math.cos(angle) * dist)),
            ny: Math.min(0.88, Math.max(0.10, 0.46 + Math.sin(angle) * (dist * 0.78))),
            r: n.isLive ? 2.4 : 1.7,
            phase: idx * 0.9
          };
        });
        const badge = document.getElementById('theaterPulseBadge');
        if (badge && pulseCount24h > 0) {
          badge.textContent = `✦ ${pulseCount24h} paused today`;
          badge.classList.remove('is-hidden');
        }
      } catch (_) {}
    }

    // Co-Presence: Gentle Ambient Gratitude Whispers
    function stopWhispers() {
      if (whisperTimer) {
        clearInterval(whisperTimer);
        whisperTimer = null;
      }
      const el = document.getElementById('theaterAmbientWhisper');
      if (el) el.classList.remove('is-visible');
    }

    function showNextWhisper() {
      const el = document.getElementById('theaterAmbientWhisper');
      if (!el || !isTheater || !whispersEnabled || backdropMode !== 'living') return;
      const pool = Array.isArray(cachedNotes) && cachedNotes.length
        ? cachedNotes
        : [
            { author_name: 'Elena S.', message: 'In a room full of strangers, I felt safer than I have in months.' },
            { author_name: 'Marcus T.', message: 'The 60-second breathing orb stopped me in my tracks.' },
            { author_name: 'Sanctuary Circle', message: 'Go easy on yourself. It is okay to pause.' }
          ];
      const item = pool[whisperIdx % pool.length];
      whisperIdx += 1;
      el.innerHTML = `“${escapeHtml(String(item.message || '').slice(0, 120))}”<span class="whisper-author">— ${escapeHtml(item.author_name || 'Neighbor')}</span>`;
      el.classList.add('is-visible');
      setTimeout(() => {
        if (el) el.classList.remove('is-visible');
      }, 9000);
    }

    function startWhispers() {
      stopWhispers();
      if (!isTheater || !whispersEnabled || backdropMode !== 'living') return;
      if (!cachedNotes.length) loadRecentTheaterNotes();
      setTimeout(() => {
        if (isTheater && whispersEnabled && backdropMode === 'living') showNextWhisper();
      }, 6500);
      whisperTimer = setInterval(showNextWhisper, 21000);
    }

    window.sanctuaryCinema.toggleWhispers = function () {
      whispersEnabled = !whispersEnabled;
      if (whispersEnabled) startWhispers();
      else stopWhispers();
      const win = document.getElementById('theaterWin-notes');
      if (win) renderPopupBody('notes', win.querySelector('.theater-pop-body'));
    };

    window.sanctuaryCinema.cycleTheaterElement = function () {
      const cur = getActiveElementKey();
      const next = ELEMENT_ORDER[(ELEMENT_ORDER.indexOf(cur) + 1) % ELEMENT_ORDER.length];
      window.sanctuaryCinema.selectTheaterElement(next);
      wakeDockIdleTimer();
    };

    window.sanctuaryCinema.selectTheaterSoundbed = function (bedKey) {
      const opt = SOUNDBED_OPTIONS.find((s) => s.key === bedKey);
      if (!opt) return;
      activeSoundbedKey = bedKey;
      if (window.soundscape && window.soundscape.tracks) {
        if (!window.soundscape.tracks[bedKey]) {
          window.soundscape.tracks[bedKey] = opt.src;
        }
        window.soundscape.setElement(bedKey);
        if (!window.soundscape.isPlaying) {
          window.soundscape.start();
        }
      }
      syncTheaterUI();
      const win = document.getElementById('theaterWin-mixer');
      if (win) renderPopupBody('mixer', win.querySelector('.theater-pop-body'));
      wakeDockIdleTimer();
    };

    window.sanctuaryCinema.toggleDrone = function () {
      if (droneActive) stopDrone();
      else startDrone();
      const win = document.getElementById('theaterWin-mixer');
      if (win) renderPopupBody('mixer', win.querySelector('.theater-pop-body'));
      wakeDockIdleTimer();
    };

    window.sanctuaryCinema.toggleHotkeyOverlay = function (force) {
      const el = document.getElementById('theaterHotkeyOverlay');
      if (!el) return;
      el.hidden = typeof force === 'boolean' ? !force : !el.hidden;
    };

    // Fetch latest 3 Gratitude notes from Supabase for Hearth & Notes pop-up
    async function loadRecentTheaterNotes() {
      const listEl = document.getElementById('theaterNotesRecentList');
      if (!listEl) return;
      try {
        const res = await fetch(
          `${SUPABASE_URL}/rest/v1/clubhouse_gratitude_posts?select=author_name,neighborhood,message,created_at&order=created_at.desc&limit=3`,
          {
            headers: {
              apikey: SUPABASE_PUBLISHABLE_KEY,
              Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`
            }
          }
        );
        if (!res.ok) throw new Error('Unable to load notes');
        cachedNotes = await res.json();
        renderRecentTheaterNotes();
      } catch (_) {
        if (listEl) {
          listEl.innerHTML = '<div class="theater-note-item">Community notes will appear live once online.</div>';
        }
      }
    }

    function renderRecentTheaterNotes() {
      const listEl = document.getElementById('theaterNotesRecentList');
      if (!listEl) return;
      if (!Array.isArray(cachedNotes) || !cachedNotes.length) {
        listEl.innerHTML = '<div class="theater-note-item">Be the first tonight to leave a gratitude spark.</div>';
        return;
      }
      listEl.innerHTML = cachedNotes
        .slice(0, 3)
        .map(
          (n) => `
          <div class="theater-note-item">
            <div class="theater-note-meta">${escapeHtml(n.author_name || 'Neighbor')} • ${escapeHtml(n.neighborhood || 'OC')}</div>
            <div>"${escapeHtml(n.message)}"</div>
          </div>`
        )
        .join('');
    }

    async function submitTheaterNote(e) {
      if (e && e.preventDefault) e.preventDefault();
      const nameIn = document.getElementById('theaterNoteName');
      const msgIn = document.getElementById('theaterNoteMsg');
      const statusEl = document.getElementById('theaterNoteStatus');
      const submitBtn = document.getElementById('theaterNoteSubmit');
      if (!msgIn) return;

      const message = msgIn.value.trim().slice(0, 260);
      if (message.length < 3) {
        if (statusEl) statusEl.textContent = 'Write at least a few words to share.';
        msgIn.focus();
        return;
      }
      const authorName = (nameIn && nameIn.value.trim().slice(0, 50)) || 'Theater Guest';
      if (submitBtn) submitBtn.disabled = true;
      if (statusEl) statusEl.textContent = 'Sending spark to Sanctuary Wall...';

      try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/clubhouse_gratitude_posts`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
            Prefer: 'return=representation'
          },
          body: JSON.stringify({
            author_name: authorName,
            neighborhood: 'Sanctuary Theater',
            category: 'gratitude',
            message: message,
            warmth_base: 1
          })
        });
        if (!res.ok) throw new Error('Could not save note right now');
        msgIn.value = '';
        if (statusEl) statusEl.textContent = '✓ Pinned live to the Gratitude Wall!';
        await loadRecentTheaterNotes();
        if (window.sanctuaryCommunitySync && typeof window.sanctuaryCommunitySync.refresh === 'function') {
          window.sanctuaryCommunitySync.refresh();
        }
      } catch (err) {
        if (statusEl) statusEl.textContent = `⚠️ ${err.message || 'Please try again.'}`;
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    }

    // Pop-Up Window Renderer
    function renderPopupBody(key, bodyEl) {
      if (!bodyEl) return;
      const elKey = getActiveElementKey();
      const lore = ELEMENT_LORE[elKey] || ELEMENT_LORE.fire;

      if (key === 'ritual') {
        const pIdx = (promptCursor[elKey] || 0) % lore.prompts.length;
        bodyEl.innerHTML = `
          <div class="theater-card-box">
            <div class="theater-card-label">${lore.badge}</div>
            <p style="margin:0;color:#CBD7D0;font-size:0.78rem;">${lore.intention}</p>
          </div>
          <div class="theater-card-box">
            <div class="theater-card-label">Somatic Check-In Prompt (${pIdx + 1}/${lore.prompts.length})</div>
            <p class="theater-prompt-text">${lore.prompts[pIdx]}</p>
          </div>
          <div class="theater-card-box">
            <div class="theater-card-label">Sanctuary Affirmation</div>
            <p class="theater-affirmation-quote">“${lore.affirmation}”</p>
          </div>
          <div class="theater-action-row">
            <button type="button" class="theater-mini-btn" onclick="window.sanctuaryCinema.nextTheaterPrompt()">✨ Next Prompt</button>
            <button type="button" class="theater-mini-btn" onclick="window.sanctuaryCinema.playBowl()">🔔 Chime Bowl</button>
          </div>
          <div class="theater-action-row">
            ${['fire', 'water', 'earth', 'air', 'ether']
              .map(
                (k) =>
                  `<button type="button" class="theater-mini-btn ${k === elKey ? 'active' : ''}" onclick="window.sanctuaryCinema.selectTheaterElement('${k}')">${ELEMENT_LORE[k].badge.split(' ')[0]} ${k.charAt(0).toUpperCase() + k.slice(1)}</button>`
              )
              .join('')}
          </div>
        `;
      } else if (key === 'mixer') {
        const currentVol = window.soundscape ? Math.round((window.soundscape.volume || 0.5) * 100) : 50;
        const soundPlaying = !!(window.soundscape && window.soundscape.isPlaying);
        const currentBed = (window.soundscape && window.soundscape.currentElement) || activeSoundbedKey || getActiveElementKey();
        const curCadence = getActiveCadence();
        const dronePct = Math.round(droneVolume * 100);
        bodyEl.innerHTML = `
          <div class="theater-breath-orb-stage">
            <div class="theater-breath-orb" id="theaterBreathOrb" data-phase="idle">${curCadence.shortLabel}</div>
            <div style="flex:1;min-width:0;">
              <div id="theaterBreathPhaseName" style="font-weight:800;font-size:0.84rem;color:#FCE6A2;">${curCadence.title}</div>
              <div id="theaterBreathPhaseHint" style="font-size:0.74rem;color:#CBD7D0;margin:2px 0 8px;">Pace your inhale, hold, release &amp; settle.</div>
              <div class="theater-action-row">
                <button type="button" id="theaterBreathToggleBtn" class="theater-mini-btn" onclick="window.sanctuaryCinema.toggleTheaterBreath()">▶ Start Breath</button>
                <button type="button" class="theater-mini-btn" onclick="window.sanctuaryCinema.startCuratedBreathSession(3)" title="Start a guided 3-minute session">🕯️ 3-Min Pause</button>
              </div>
            </div>
          </div>
          <div class="theater-card-box">
            <div class="theater-card-label">Nature Soundbed Layer</div>
            <div class="theater-soundbed-grid" style="margin-bottom:8px;">
              ${SOUNDBED_OPTIONS.map(
                (opt) => `<button type="button" class="theater-soundbed-chip ${currentBed === opt.key && soundPlaying ? 'active' : ''}" onclick="window.sanctuaryCinema.selectTheaterSoundbed('${opt.key}')">${opt.label}</button>`
              ).join('')}
            </div>
            <div class="theater-action-row" style="margin-bottom:8px;">
              <button type="button" id="theaterMixerSoundBtn" class="theater-mini-btn ${soundPlaying ? 'active' : ''}" onclick="window.sanctuaryCinema.theaterToggleSound()">${soundPlaying ? '🔊 Sound Playing (Pause)' : '🔈 Start Nature Soundscape'}</button>
              <button type="button" id="theaterDroneToggleBtn" class="theater-mini-btn ${droneActive ? 'active' : ''}" onclick="window.sanctuaryCinema.toggleDrone()">✨ 432Hz Drone ${droneActive ? 'On' : 'Off'}</button>
            </div>
            <label for="theaterVolumeRange" style="display:flex;justify-content:space-between;font-size:0.72rem;color:#CBD7D0;margin-bottom:4px;">
              <span>Nature Volume</span><span id="theaterVolReadout">${currentVol}%</span>
            </label>
            <input id="theaterVolumeRange" class="theater-slider" type="range" min="0" max="100" value="${currentVol}" />
            ${
              droneActive
                ? `<label for="theaterDroneRange" style="display:flex;justify-content:space-between;font-size:0.72rem;color:#BAE6FD;margin:8px 0 4px;">
                     <span>432Hz Harmonic Pad</span><span id="theaterDroneReadout">${dronePct}%</span>
                   </label>
                   <input id="theaterDroneRange" class="theater-slider" type="range" min="5" max="100" value="${dronePct}" />`
                : ''
            }
          </div>
          <div class="theater-action-row">
            <button type="button" class="theater-mini-btn" onclick="window.sanctuaryCinema.toggleVoiceGrounding()">🎙️ 20s Voice Grounding</button>
            <button type="button" class="theater-mini-btn" onclick="window.sanctuaryCinema.playBowl()">🔔 432Hz Bowl</button>
            <button type="button" class="theater-mini-btn theater-mini-btn--green" id="theaterSpotifyEmbedBtn" onclick="window.sanctuaryCinema.toggleTheaterSpotify()">🎧 ${showTheaterSpotify ? 'Hide Spotify' : 'Spotify 432Hz'}</button>
          </div>
          ${
            showTheaterSpotify
              ? `<iframe title="Sanctuary 432Hz Spotify Mini Player" style="border-radius:12px;width:100%;height:80px;border:0;" src="https://open.spotify.com/embed/playlist/37i9dQZF1DX4sWSpwq3LiO?utm_source=generator&theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`
              : ''
          }
        `;
        const slider = bodyEl.querySelector('#theaterVolumeRange');
        const readout = bodyEl.querySelector('#theaterVolReadout');
        if (slider) {
          slider.addEventListener('input', (ev) => {
            const pct = Number(ev.target.value);
            if (readout) readout.textContent = `${pct}%`;
            if (window.soundscape && typeof window.soundscape.setVolume === 'function') {
              window.soundscape.setVolume(pct / 100);
            }
            const mainSlider = document.getElementById('soundscape-volume');
            if (mainSlider) mainSlider.value = String(pct);
          });
        }
        const droneSlider = bodyEl.querySelector('#theaterDroneRange');
        const droneReadout = bodyEl.querySelector('#theaterDroneReadout');
        if (droneSlider) {
          droneSlider.addEventListener('input', (ev) => {
            const pct = Number(ev.target.value);
            droneVolume = pct / 100;
            if (droneReadout) droneReadout.textContent = `${pct}%`;
            if (droneNodes && droneNodes.master && droneNodes.ctx) {
              droneNodes.master.gain.setTargetAtTime(isDocMuted ? 0.0001 : Math.max(0.02, droneVolume * 0.18), droneNodes.ctx.currentTime, 0.08);
            }
          });
        }
        updateBreathWidgetUI();
      } else if (key === 'reel') {
        const clip = MINI_REEL_CLIPS[miniReelIdx % MINI_REEL_CLIPS.length];
        bodyEl.innerHTML = `
          <div class="theater-reel-media-box">
            ${
              clip.type === 'video'
                ? `<video autoplay muted loop playsinline poster="${clip.poster}"><source src="${clip.webm}" type="video/webm" /><source src="${clip.mp4}" type="video/mp4" /></video>`
                : `<img src="${clip.src}" alt="${clip.title}" />`
            }
            <span class="theater-reel-chip">${clip.chip} (${(miniReelIdx % MINI_REEL_CLIPS.length) + 1}/${MINI_REEL_CLIPS.length})</span>
          </div>
          <div>
            <div style="font-family:var(--font-serif,'Fraunces',serif);font-size:0.96rem;color:#FFFDF7;font-weight:700;">${clip.title}</div>
            <p style="margin:3px 0 0;font-size:0.78rem;color:#CBD7D0;">${clip.desc}</p>
          </div>
          <div class="theater-action-row" style="justify-content:space-between;">
            <div class="theater-action-row">
              <button type="button" class="theater-mini-btn" onclick="window.sanctuaryCinema.stepMiniReel(-1)">‹ Prev</button>
              <button type="button" class="theater-mini-btn" onclick="window.sanctuaryCinema.stepMiniReel(1)">Next ›</button>
            </div>
            <button type="button" class="theater-mini-btn" onclick="window.sanctuaryCinema.openInviteFlyer && window.sanctuaryCinema.openInviteFlyer()">🎨 2027 Flyer</button>
          </div>
        `;
      } else if (key === 'notes') {
        bodyEl.innerHTML = `
          <div class="theater-subtabs" role="tablist">
            <button type="button" class="theater-subtab-btn ${notesTab === 'note' ? 'active' : ''}" onclick="window.sanctuaryCinema.setTheaterNotesTab('note')">🌻 Gratitude Notes</button>
            <button type="button" class="theater-subtab-btn ${notesTab === 'dec10' ? 'active' : ''}" onclick="window.sanctuaryCinema.setTheaterNotesTab('dec10')">✨ 2027 Season</button>
          </div>
          ${
            notesTab === 'note'
              ? `
                <form id="theaterQuickNoteForm" style="display:flex;flex-direction:column;gap:7px;">
                  <input id="theaterNoteName" class="theater-input" type="text" maxlength="50" placeholder="Your first name or nickname (optional)" />
                  <textarea id="theaterNoteMsg" class="theater-textarea" rows="2" maxlength="260" placeholder="Drop a gentle wish or gratitude spark for the wall..."></textarea>
                  <div class="theater-action-row" style="justify-content:space-between;">
                    <span id="theaterNoteStatus" style="font-size:0.72rem;color:#86EFAC;"></span>
                    <button type="submit" id="theaterNoteSubmit" class="theater-mini-btn theater-mini-btn--green">✨ Pin Live Note</button>
                  </div>
                </form>
                <div class="theater-card-label" style="margin-top:2px;">Latest Live Wall Sparks</div>
                <div id="theaterNotesRecentList" style="display:flex;flex-direction:column;gap:6px;">
                  <div class="theater-note-item">Loading recent sanctuary notes...</div>
                </div>
              `
              : `
                <div class="theater-card-box">
                  <div class="theater-card-label">2027 Season • Southern California</div>
                  <div style="font-family:var(--font-serif,'Fraunces',serif);font-size:0.96rem;color:#FFFDF7;font-weight:700;margin-bottom:4px;">Voices of SoCal (March 2027)</div>
                  <div style="font-size:0.76rem;color:#CBD7D0;">Live Talent Show &amp; FUN-raiser • Raising Voices &amp; Paying Local Artists Fairly</div>
                  <div style="font-family:var(--font-serif,'Fraunces',serif);font-size:0.96rem;color:#FFFDF7;font-weight:700;margin:9px 0 4px;">Rooted &amp; Rising (February 2027)</div>
                  <div style="font-size:0.76rem;color:#86EFAC;">Black History Month Wellness Day Retreat • Santa Ana / Orange County</div>
                </div>
                <div class="theater-action-row">
                  <a href="events.html" class="theater-mini-btn theater-mini-btn--green">🎟️ 2027 Events →</a>
                  <button type="button" class="theater-mini-btn" onclick="window.sanctuaryCinema.openInviteFlyer && window.sanctuaryCinema.openInviteFlyer()">🎨 2027 Share Flyer</button>
                  <button type="button" class="theater-mini-btn" onclick="if(typeof openZeffyModal==='function') openZeffyModal(event)">🌱 $1 Community Seed</button>
                </div>
              `
          }
          <div class="theater-action-row" style="padding-top:6px;border-top:1px solid rgba(245,215,127,0.18);">
            <button type="button" class="theater-mini-btn" onclick="window.sanctuaryEcho && window.sanctuaryEcho.dealSpark && window.sanctuaryEcho.dealSpark()">✨ Echo Spark Card</button>
            <button type="button" class="theater-mini-btn" onclick="if(window.sanctuaryPauseBooth){window.sanctuaryPauseBooth.open();}else if(typeof openPauseModal==='function'){openPauseModal(event);}">🍃 60s Pause Booth</button>
            <button type="button" class="theater-mini-btn ${whispersEnabled ? 'active' : ''}" onclick="window.sanctuaryCinema.toggleWhispers()">✨ Whispers ${whispersEnabled ? 'On' : 'Off'}</button>
          </div>
        `;
        if (notesTab === 'note') {
          const form = bodyEl.querySelector('#theaterQuickNoteForm');
          if (form) form.addEventListener('submit', submitTheaterNote);
          if (cachedNotes.length) renderRecentTheaterNotes();
          else loadRecentTheaterNotes();
        }
      }
    }

    function attachWindowDragging(win) {
      const header = win.querySelector('.theater-pop-header');
      if (!header) return;
      let startX = 0;
      let startY = 0;
      let baseLeft = 0;
      let baseTop = 0;
      let dragging = false;

      header.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        if (window.innerWidth <= 768) return;
        const stage = document.getElementById('theaterPopupStage');
        if (!stage) return;

        dragging = true;
        zCounter += 1;
        win.style.zIndex = String(zCounter);

        const stageRect = stage.getBoundingClientRect();
        const winRect = win.getBoundingClientRect();
        baseLeft = winRect.left - stageRect.left;
        baseTop = winRect.top - stageRect.top;
        win.style.left = `${baseLeft}px`;
        win.style.top = `${baseTop}px`;
        win.style.right = 'auto';
        win.style.bottom = 'auto';

        startX = e.clientX;
        startY = e.clientY;
        header.setPointerCapture(e.pointerId);
      });

      header.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const stage = document.getElementById('theaterPopupStage');
        if (!stage) return;
        const stageRect = stage.getBoundingClientRect();
        const maxLeft = Math.max(0, stageRect.width - win.offsetWidth);
        const maxTop = Math.max(0, stageRect.height - win.offsetHeight);
        const nextLeft = Math.min(maxLeft, Math.max(0, baseLeft + (e.clientX - startX)));
        const nextTop = Math.min(maxTop, Math.max(0, baseTop + (e.clientY - startY)));
        win.style.left = `${nextLeft}px`;
        win.style.top = `${nextTop}px`;
      });

      const endDrag = (e) => {
        if (!dragging) return;
        dragging = false;
        try {
          header.releasePointerCapture(e.pointerId);
        } catch (_) {}
      };
      header.addEventListener('pointerup', endDrag);
      header.addEventListener('pointercancel', endDrag);
    }

    function openTheaterPopup(key, forceOpen) {
      const stage = document.getElementById('theaterPopupStage');
      const meta = POPUP_META[key];
      if (!stage || !meta) return;

      if (isStargaze) {
        isStargaze = false;
        syncTheaterUI();
      }

      const existing = document.getElementById(`theaterWin-${key}`);
      if (existing) {
        if (forceOpen === true) {
          zCounter += 1;
          existing.style.zIndex = String(zCounter);
          existing.classList.remove('is-minimized');
          return;
        }
        existing.remove();
        syncDockPopupButtons();
        return;
      }

      if (forceOpen === false) return;

      const win = document.createElement('section');
      win.id = `theaterWin-${key}`;
      win.className = `theater-pop-window${meta.wide ? ' is-wide' : ''}`;
      win.setAttribute('aria-label', meta.title);
      zCounter += 1;
      win.style.zIndex = String(zCounter);

      // Position cleanly per corner on desktop
      if (meta.defaultPos.x >= 0) win.style.left = `${meta.defaultPos.x}px`;
      else win.style.right = `${Math.abs(meta.defaultPos.x)}px`;
      if (meta.defaultPos.y >= 0) win.style.top = `${meta.defaultPos.y}px`;
      else win.style.bottom = `${Math.abs(meta.defaultPos.y)}px`;

      win.innerHTML = `
        <header class="theater-pop-header">
          <div class="theater-pop-title-group">
            <span class="theater-pop-badge">${meta.title}</span>
          </div>
          <div class="theater-pop-win-btns">
            <button type="button" class="theater-win-btn" data-win-min aria-label="Minimize window" title="Minimize">―</button>
            <button type="button" class="theater-win-btn theater-win-btn--close" data-win-close aria-label="Close window" title="Close">✕</button>
          </div>
        </header>
        <div class="theater-pop-body"></div>
      `;

      win.addEventListener('pointerdown', () => {
        zCounter += 1;
        win.style.zIndex = String(zCounter);
      });

      win.querySelector('[data-win-min]').addEventListener('click', () => {
        win.classList.toggle('is-minimized');
      });
      win.querySelector('[data-win-close]').addEventListener('click', () => {
        win.remove();
        if (key === 'mixer') stopBreathTimer();
        syncDockPopupButtons();
      });

      renderPopupBody(key, win.querySelector('.theater-pop-body'));
      attachWindowDragging(win);
      stage.appendChild(win);
      syncDockPopupButtons();
    }

    window.sanctuaryCinema.toggleTheaterPopup = function (key, forceOpen) {
      openTheaterPopup(key, forceOpen);
    };

    window.sanctuaryCinema.selectTheaterElement = function (elKey) {
      if (window.switchElementTheme) window.switchElementTheme(elKey, true);
      syncElementCopy();
    };

    window.sanctuaryCinema.nextTheaterPrompt = function () {
      const elKey = getActiveElementKey();
      promptCursor[elKey] = ((promptCursor[elKey] || 0) + 1) % ELEMENT_LORE[elKey].prompts.length;
      const win = document.getElementById('theaterWin-ritual');
      if (win) renderPopupBody('ritual', win.querySelector('.theater-pop-body'));
    };

    window.sanctuaryCinema.stepMiniReel = function (delta) {
      miniReelIdx = (miniReelIdx + delta + MINI_REEL_CLIPS.length) % MINI_REEL_CLIPS.length;
      const win = document.getElementById('theaterWin-reel');
      if (win) renderPopupBody('reel', win.querySelector('.theater-pop-body'));
    };

    window.sanctuaryCinema.setTheaterNotesTab = function (tab) {
      notesTab = tab;
      const win = document.getElementById('theaterWin-notes');
      if (win) renderPopupBody('notes', win.querySelector('.theater-pop-body'));
    };

    window.sanctuaryCinema.toggleTheaterSpotify = function () {
      showTheaterSpotify = !showTheaterSpotify;
      const win = document.getElementById('theaterWin-mixer');
      if (win) renderPopupBody('mixer', win.querySelector('.theater-pop-body'));
    };

    window.sanctuaryCinema.toggleStargaze = function (force) {
      isStargaze = typeof force === 'boolean' ? force : !isStargaze;
      syncTheaterUI();
    };

    window.sanctuaryCinema.toggleTheater = function (forceState, opts) {
      const nextState = typeof forceState === 'boolean' ? forceState : !isTheater;
      if (nextState === isTheater && !(opts && opts.replay)) return;
      isTheater = nextState;
      const isMobileViewport = window.innerWidth <= 768;

      if (!isTheater) {
        isStargaze = false;
        stopBreathTimer();
        stopDrone();
        stopWhispers();
        stopParticleLoop();
        stopSlideTimer();
        clearScreeningTimers();
        pauseAllScreeningVideos();
        isCurtainStillness = false;
        isCurtainVisible = false;
        activeSpeechSources.clear();
        const completeCard = document.getElementById('theaterSessionCompleteBar');
        if (completeCard) completeCard.hidden = true;
        window.sanctuaryCinema.toggleHotkeyOverlay(false);
        if (idleTimer) {
          clearTimeout(idleTimer);
          idleTimer = null;
        }
        if (window.sanctuaryCinema.toggleStageDrawer) window.sanctuaryCinema.toggleStageDrawer(false);
        document.documentElement.classList.remove('cinema-theater-scroll-lock');
        document.body.classList.remove('cinema-theater-idle', 'cinema-theater-typing', 'cinema-theater-has-popup', 'cinema-theater-stage-drawer-open', 'cinema-theater-breathing');
        if (isPlaying && !isReelStillness && !isReelCurtain) startReelTimer();

        // Restore 432Hz Soundscape cleanly to pre-theater level
        if (window.soundscape) {
          if (preTheaterAudio.wasPlaying) {
            rampSoundscapeVolume(preTheaterAudio.volume, 500);
          } else if (window.soundscape.isPlaying) {
            rampSoundscapeVolume(0, 450, () => {
              if (!isTheater && window.soundscape && !preTheaterAudio.wasPlaying && window.soundscape.isPlaying) {
                window.soundscape.stop();
                window.soundscape.setVolume(preTheaterAudio.volume);
              }
            });
          } else {
            window.soundscape.setVolume(preTheaterAudio.volume);
          }
        }
        if (lastFocusedBeforeTheater && typeof lastFocusedBeforeTheater.focus === 'function') {
          try { lastFocusedBeforeTheater.focus({ preventScroll: true }); } catch (_) {}
          lastFocusedBeforeTheater = null;
        }
      } else {
        lastFocusedBeforeTheater = document.activeElement;
        stopReelTimer();
        document.documentElement.classList.add('cinema-theater-scroll-lock');
        backdropMode = (opts && opts.mode) || 'living';
        docBeatIdx = 0;
        docElapsedMs = 0;
        isDocPlaying = true;
        isDocMuted = false;
        isCurtainStillness = false;
        isCurtainVisible = false;
        activeSpeechSources.clear();

        const stageNode = document.getElementById('cinemaTheaterStage');
        if (stageNode && !prefersReducedMotion) {
          stageNode.classList.add('is-entering');
          requestAnimationFrame(() => {
            requestAnimationFrame(() => stageNode.classList.remove('is-entering'));
          });
        }

        if (window.soundscape) {
          preTheaterAudio.wasPlaying = Boolean(window.soundscape.isPlaying);
          preTheaterAudio.volume = Number(window.soundscape.volume ?? 0.7);
          preTheaterAudio.activeTarget = Math.max(0.5, Math.min(0.75, preTheaterAudio.volume || 0.58));
          try {
            if (!window.soundscape.isPlaying) {
              window.soundscape.setVolume(0.05);
              window.soundscape.start();
            }
            rampSoundscapeVolume(preTheaterAudio.activeTarget, 600);
          } catch (_) {}
        }

        ambientCycleStart = typeof performance !== 'undefined' ? performance.now() : Date.now();
        mountTheaterSlides(true);
        startParticleLoop();
        fetchTheaterPulses();
        if (backdropMode === 'screening') {
          activateScreeningBeat(0, true);
          startScreeningPlayback();
        } else {
          startSlideTimer();
          startWhispers();
        }
        wakeDockIdleTimer();
        setTimeout(() => {
          const exitTarget = document.getElementById('theaterTopExitBtn') || stageNode;
          if (exitTarget && typeof exitTarget.focus === 'function') {
            try { exitTarget.focus({ preventScroll: true }); } catch (_) {}
          }
        }, 80);
      }

      syncTheaterUI();

      if (!isMobileViewport && isTheater && document.documentElement.requestFullscreen && !document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else if (!isTheater && document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    };

    window.sanctuaryCinema.setBackdropMode = function (mode) {
      if (!['screening', 'living', 'video', 'slideshow', 'nature'].includes(mode)) return;
      backdropMode = mode;
      clearScreeningTimers();
      pauseAllScreeningVideos();
      stopWhispers();
      isCurtainStillness = false;
      isCurtainVisible = false;
      currentSlideIdx = 0;
      mountTheaterSlides(true);
      if (mode === 'living') {
        stopSlideTimer();
        startWhispers();
      } else if (mode === 'screening') {
        stopSlideTimer();
        isDocPlaying = true;
        activateScreeningBeat(0, true);
        startScreeningPlayback();
      } else {
        startSlideTimer();
      }
      syncTheaterUI();
      wakeDockIdleTimer();
    };

    window.sanctuaryCinema.jumpToChapter = function (chapterIdx) {
      if (!isTheater || backdropMode !== 'screening') return;
      const beatIndex = SCREENING_BEATS.findIndex((b) => b.chapter === Number(chapterIdx));
      if (beatIndex < 0) return;
      isDocPlaying = true;
      activateScreeningBeat(beatIndex, true);
      startScreeningPlayback();
      wakeDockIdleTimer();
    };

    window.sanctuaryCinema.toggleDocPlay = function () {
      if (!isTheater || backdropMode !== 'screening') return;
      if (isCurtainVisible) {
        window.sanctuaryCinema.replayScreening();
        return;
      }
      isDocPlaying = !isDocPlaying;
      const activeSlide = document.querySelector('#theaterBackdropSlides .cinema-theater-slide.active');
      const vid = activeSlide ? activeSlide.querySelector('video') : null;
      if (vid) {
        if (isDocPlaying) vid.play().catch(() => {});
        else vid.pause();
      }
      if (isDocPlaying) {
        startScreeningPlayback();
      } else if (docRaf) {
        window.cancelAnimationFrame(docRaf);
        docRaf = null;
      }
      syncScreeningTransportUI();
      wakeDockIdleTimer();
    };

    window.sanctuaryCinema.toggleDocMute = function () {
      isDocMuted = !isDocMuted;
      const activeSlide = document.querySelector('#theaterBackdropSlides .cinema-theater-slide.active');
      const vid = activeSlide ? activeSlide.querySelector('video') : null;
      if (vid) {
        vid.muted = isDocMuted;
        vid.volume = isDocMuted ? 0 : 0.85;
      }
      if (droneNodes && droneNodes.master && droneNodes.ctx) {
        droneNodes.master.gain.setTargetAtTime(isDocMuted ? 0.0001 : Math.max(0.02, droneVolume * 0.18), droneNodes.ctx.currentTime, 0.08);
      }
      applyTheaterAudioLevel(350);
      syncScreeningTransportUI();
      wakeDockIdleTimer();
    };

    window.sanctuaryCinema.replayScreening = function () {
      clearScreeningTimers();
      isCurtainStillness = false;
      isCurtainVisible = false;
      backdropMode = 'screening';
      isDocPlaying = true;
      activateScreeningBeat(0, true);
      startScreeningPlayback();
      syncTheaterUI();
      wakeDockIdleTimer();
    };

    window.sanctuaryCinema.openCurtainSeed = function (e) {
      if (e && e.preventDefault) e.preventDefault();
      if (typeof window.openZeffyModal === 'function') {
        window.openZeffyModal(e);
      }
    };

    window.sanctuaryCinema.setSpeechDucking = setSpeechDucking;

    window.sanctuaryCinema.stepSlide = function (delta) {
      const list = getActivePlaylist();
      if (!list.length) return;
      currentSlideIdx = (currentSlideIdx + delta + list.length) % list.length;
      updateSlideUI();
      if (isSlideshowPlaying) startSlideTimer();
      wakeDockIdleTimer();
    };

    window.sanctuaryCinema.selectSlide = function (idx) {
      const list = getActivePlaylist();
      if (!list.length) return;
      currentSlideIdx = ((idx % list.length) + list.length) % list.length;
      updateSlideUI();
      if (isSlideshowPlaying) startSlideTimer();
      wakeDockIdleTimer();
    };

    window.sanctuaryCinema.toggleAutoPlaySlides = function (force) {
      isSlideshowPlaying = typeof force === 'boolean' ? force : !isSlideshowPlaying;
      if (isSlideshowPlaying) {
        startSlideTimer();
      } else {
        stopSlideTimer();
      }
      updateSlideUI();
      wakeDockIdleTimer();
    };

    window.sanctuaryCinema.toggleStageDrawer = function (force) {
      stageDrawerOpen = typeof force === 'boolean' ? force : !stageDrawerOpen;
      document.body.classList.toggle('cinema-theater-stage-drawer-open', isTheater && stageDrawerOpen);
      if (stageDrawerOpen) renderStageDrawer();
      const drawer = document.getElementById('theaterStageDrawer');
      const trigger = document.getElementById('theaterStageDrawerBtn');
      if (drawer) {
        drawer.style.display = stageDrawerOpen ? 'flex' : 'none';
        drawer.setAttribute('aria-hidden', stageDrawerOpen ? 'false' : 'true');
      }
      if (trigger) {
        trigger.classList.toggle('active', stageDrawerOpen || backdropMode !== 'living');
        trigger.setAttribute('aria-pressed', stageDrawerOpen ? 'true' : 'false');
      }
      wakeDockIdleTimer();
    };

    window.sanctuaryCinema.toggleChaptersDrawer = window.sanctuaryCinema.toggleStageDrawer;

    window.sanctuaryCinema.theaterToggleSound = function () {
      if (window.soundscape) {
        window.soundscape.toggle();
        syncTheaterUI();
      }
    };

    // Track pointer/mouse/touch activity & input focus inside Theater stage
    const stageEl = document.getElementById('cinemaTheaterStage');
    if (stageEl) {
      stageEl.addEventListener('wheel', (e) => {
        if (!isTheater) return;
        if (e.target && e.target.closest && e.target.closest('.theater-stage-drawer, .theater-pop-window, .theater-curtain-call')) {
          return;
        }
        e.preventDefault();
      }, { passive: false });
      stageEl.addEventListener('mousemove', wakeDockIdleTimer, { passive: true });
      stageEl.addEventListener('pointermove', (e) => {
        wakeDockIdleTimer();
        if (!isTheater || prefersReducedMotion || window.innerWidth <= 768) return;
        const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
        stageEl.style.setProperty('--theater-px', `${(-nx * 10).toFixed(1)}px`);
        stageEl.style.setProperty('--theater-py', `${(-ny * 8).toFixed(1)}px`);
      }, { passive: true });
      stageEl.addEventListener('pointerdown', (e) => {
        wakeDockIdleTimer();
        if (!isTheater || backdropMode === 'screening') return;
        if (e.target && e.target.closest && e.target.closest('button, a, input, textarea, select, .theater-pop-window, .theater-stage-drawer, .cinema-theater-dock, .cinema-theater-top-hud, .theater-session-complete-card, .theater-hotkey-overlay')) {
          return;
        }
        spawnSkyRipple(e.clientX, e.clientY);
      }, { passive: true });
      stageEl.addEventListener('touchstart', wakeDockIdleTimer, { passive: true });
      stageEl.addEventListener('focusin', (e) => {
        if (/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) {
          document.body.classList.add('cinema-theater-typing');
        }
      });
      stageEl.addEventListener('focusout', (e) => {
        if (/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) {
          document.body.classList.remove('cinema-theater-typing');
          wakeDockIdleTimer();
        }
      });

      // Mobile touch swipe to transition photos or Documentary chapters
      let touchStartX = 0;
      let touchStartY = 0;
      stageEl.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches[0]) {
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
        }
      }, { passive: true });

      stageEl.addEventListener('touchend', (e) => {
        if (e.changedTouches && e.changedTouches[0]) {
          const deltaX = e.changedTouches[0].clientX - touchStartX;
          const deltaY = e.changedTouches[0].clientY - touchStartY;
          if (Math.abs(deltaX) > 44 && Math.abs(deltaX) > Math.abs(deltaY) * 1.4) {
            if (e.target && e.target.closest && e.target.closest('#cinemaTheaterDock, .theater-pop-window, #theaterStageDrawer, .theater-screening-bar')) {
              return;
            }
            if (backdropMode === 'screening') {
              const curCh = (SCREENING_BEATS[docBeatIdx] && SCREENING_BEATS[docBeatIdx].chapter) || 0;
              const nextCh = deltaX < 0
                ? Math.min(SCREENING_CHAPTERS.length - 1, curCh + 1)
                : Math.max(0, curCh - 1);
              window.sanctuaryCinema.jumpToChapter(nextCh);
            } else if (deltaX < 0) {
              window.sanctuaryCinema.stepSlide(1);
            } else {
              window.sanctuaryCinema.stepSlide(-1);
            }
          }
        }
      }, { passive: true });
    }

    // Keep Theater synced if visitor switches Element outside Theater or via voice
    const observer = new MutationObserver(() => {
      if (isTheater) syncElementCopy();
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ['data-element'] });

    document.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (/INPUT|TEXTAREA|SELECT/.test(tag) || (e.target && e.target.isContentEditable)) return;

      // Focus trap inside Theater modal dialog
      if (isTheater && e.key === 'Tab' && stageEl) {
        const focusables = [...stageEl.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
          .filter((el) => el.offsetParent !== null);
        if (focusables.length) {
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && (document.activeElement === first || !stageEl.contains(document.activeElement))) {
            e.preventDefault();
            last.focus();
            return;
          }
          if (!e.shiftKey && (document.activeElement === last || !stageEl.contains(document.activeElement))) {
            e.preventDefault();
            first.focus();
            return;
          }
        }
      }

      if (e.key === 'Escape' && isTheater) {
        const flyerModal = document.getElementById('inviteFlyerModal');
        if (flyerModal && flyerModal.style.display === 'flex') {
          window.sanctuaryCinema.closeInviteFlyer();
          return;
        }
        const hkOverlay = document.getElementById('theaterHotkeyOverlay');
        if (hkOverlay && !hkOverlay.hidden) {
          window.sanctuaryCinema.toggleHotkeyOverlay(false);
          return;
        }
        if (stageDrawerOpen) {
          window.sanctuaryCinema.toggleStageDrawer(false);
          return;
        }
        const openWins = [...document.querySelectorAll('.theater-pop-window')];
        if (openWins.length) {
          openWins.sort((a, b) => Number(b.style.zIndex || 0) - Number(a.style.zIndex || 0));
          const topWin = openWins[0];
          const winKey = topWin.id.replace('theaterWin-', '');
          topWin.remove();
          if (winKey === 'mixer') stopBreathTimer();
          syncDockPopupButtons();
          return;
        }
        if (isStargaze) {
          window.sanctuaryCinema.toggleStargaze(false);
          return;
        }
        window.sanctuaryCinema.toggleTheater(false);
      } else if ((e.key === 'f' || e.key === 'F') && !e.metaKey && !e.ctrlKey && !e.altKey) {
        if (document.getElementById('cinemaTheaterStage')) {
          window.sanctuaryCinema.toggleTheater();
        }
      } else if (isTheater && (e.key === '?' || (e.key === '/' && e.shiftKey))) {
        e.preventDefault();
        window.sanctuaryCinema.toggleHotkeyOverlay();
      } else if (isTheater && (e.key === 'b' || e.key === 'B') && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        if (backdropMode === 'screening') {
          window.sanctuaryCinema.startCuratedBreathSession(breathSessionMins || 1);
        } else {
          window.sanctuaryCinema.toggleTheaterBreath();
        }
      } else if (isTheater && (e.key === 's' || e.key === 'S') && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        window.sanctuaryCinema.toggleStargaze();
      } else if (isTheater && (e.key === 'e' || e.key === 'E') && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        window.sanctuaryCinema.cycleTheaterElement();
      } else if (isTheater && backdropMode === 'screening') {
        if (['1', '2', '3', '4'].includes(e.key)) {
          e.preventDefault();
          window.sanctuaryCinema.jumpToChapter(Number(e.key) - 1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          const curCh = (SCREENING_BEATS[docBeatIdx] && SCREENING_BEATS[docBeatIdx].chapter) || 0;
          window.sanctuaryCinema.jumpToChapter(Math.min(SCREENING_CHAPTERS.length - 1, curCh + 1));
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          const curCh = (SCREENING_BEATS[docBeatIdx] && SCREENING_BEATS[docBeatIdx].chapter) || 0;
          window.sanctuaryCinema.jumpToChapter(Math.max(0, curCh - 1));
        } else if (e.key === ' ' || e.code === 'Space') {
          e.preventDefault();
          window.sanctuaryCinema.toggleDocPlay();
        } else if (e.key === 'm' || e.key === 'M') {
          e.preventDefault();
          window.sanctuaryCinema.toggleDocMute();
        }
      } else if (isTheater && backdropMode !== 'living') {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          window.sanctuaryCinema.stepSlide(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          window.sanctuaryCinema.stepSlide(-1);
        } else if (e.key === ' ' || e.code === 'Space') {
          e.preventDefault();
          window.sanctuaryCinema.toggleAutoPlaySlides();
        }
      }
    });

    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement && isTheater) {
        syncTheaterUI();
      }
    });
  }

  function initInviteFlyer() {
    let lastBlob = null;
    let activeKey = 'voices';

    const FLYERS = {
      voices: {
        eyebrow: '2027 SEASON • LIVE TALENT SHOW & FUN-RAISER',
        title: 'Voices of SoCal',
        subtitle: 'Raising Voices. Raising the Frequency of FUN.',
        date: 'MARCH 2027',
        time: 'Southern California • Free Admission Planned',
        venue: 'Supporting Local Artists Fairly • $6,500 Goal',
        note1: 'Singers • Spoken Word • Musicians • Storytellers',
        note2: '0% Fee Giving via Zeffy • 501(c)(3) Public Charity',
        poster: 'images/events/voices-of-socal-poster.jpg',
        bgTop: '#2B1628',
        bgMid: '#1C1022',
        bgBot: '#0F0712',
        glow: 'rgba(245, 196, 86, 0.28)',
        filename: 'voices-of-socal-2027-flyer.png',
        modalTitle: 'Share Voices of SoCal',
        shareUrl: 'https://innersanctuarywellnessfoundation.org/voices-of-socal',
        shareText: 'Check out Voices of SoCal (March 2027) — a free community talent show & FUN-raiser by Inner Sanctuary Wellness Foundation paying local SoCal artists fairly! https://innersanctuarywellnessfoundation.org/voices-of-socal',
        copyText: 'Pull up to Voices of SoCal! 🎤\nMarch 2027 • Southern California\nFree community talent show & FUN-raiser paying local artists fairly.\nDetails & apply: https://innersanctuarywellnessfoundation.org/voices-of-socal'
      },
      rooted: {
        eyebrow: '2027 SEASON • BLACK HISTORY MONTH DAY RETREAT',
        title: 'Rooted & Rising',
        subtitle: 'Plant the Seed. Water Yourself. Allow Yourself to Rise.',
        date: 'FEBRUARY 2027',
        time: 'Santa Ana / Orange County, CA',
        venue: 'African-Centered Breath, Rest & Community',
        note1: 'Breathwork • Yoga • Ho’oponopono • Live Music',
        note2: 'Substance-Free Sanctuary • Join the Interest List',
        poster: 'images/events/rooted-and-rising-poster.jpg',
        bgTop: '#0B1F16',
        bgMid: '#153A2A',
        bgBot: '#07130D',
        glow: 'rgba(245, 196, 86, 0.24)',
        filename: 'rooted-and-rising-2027-flyer.png',
        modalTitle: 'Share Rooted & Rising',
        shareUrl: 'https://innersanctuarywellnessfoundation.org/rooted-and-rising',
        shareText: 'Join the interest list for Rooted & Rising (February 2027) — a Black History Month wellness day retreat in Santa Ana / Orange County hosted by Inner Sanctuary Wellness Foundation! https://innersanctuarywellnessfoundation.org/rooted-and-rising',
        copyText: 'Come breathe & rest with us at Rooted & Rising! 🌿\nFebruary 2027 • Santa Ana / Orange County, CA\nBlack History Month Day Retreat: breathwork, yoga, live music & community.\nInterest list: https://innersanctuarywellnessfoundation.org/rooted-and-rising'
      }
    };

    function loadImg(src) {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });
    }

    function wrapLines(ctx, text, maxWidth) {
      const words = text.split(' ');
      const lines = [];
      let cur = '';
      words.forEach((w) => {
        const test = cur ? `${cur} ${w}` : w;
        if (ctx.measureText(test).width > maxWidth && cur) {
          lines.push(cur);
          cur = w;
        } else {
          cur = test;
        }
      });
      if (cur) lines.push(cur);
      return lines;
    }

    async function renderInviteCanvas(key) {
      const cfg = FLYERS[key] || FLYERS.voices;
      const canvas = document.getElementById('inviteFlyerCanvas');
      const preview = document.getElementById('inviteFlyerPreviewImg');
      if (!canvas || !preview) return;
      const ctx = canvas.getContext('2d');
      const W = 1080;
      const H = 1920;

      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, cfg.bgTop);
      bg.addColorStop(0.48, cfg.bgMid);
      bg.addColorStop(1, cfg.bgBot);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      const glow = ctx.createRadialGradient(W / 2, 520, 40, W / 2, 520, 560);
      glow.addColorStop(0, cfg.glow);
      glow.addColorStop(0.5, 'rgba(197, 154, 63, 0.08)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = 'rgba(245, 215, 127, 0.55)';
      ctx.lineWidth = 4;
      ctx.strokeRect(42, 42, W - 84, H - 84);

      const [emblemImg, heroImg] = await Promise.all([
        loadImg('emblem.png'),
        loadImg(cfg.poster)
      ]);

      if (emblemImg) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(W / 2, 180, 82, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(emblemImg, W / 2 - 82, 98, 164, 164);
        ctx.restore();

        ctx.beginPath();
        ctx.arc(W / 2, 180, 86, 0, Math.PI * 2);
        ctx.strokeStyle = '#F5D77F';
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = '#F8D98C';
      ctx.font = '700 26px "Plus Jakarta Sans", Montserrat, sans-serif';
      ctx.fillText(cfg.eyebrow, W / 2, 330);

      ctx.fillStyle = '#FFFDF7';
      ctx.font = '700 84px Fraunces, Georgia, serif';
      const titleLines = wrapLines(ctx, cfg.title, W - 150);
      titleLines.forEach((ln, idx) => {
        ctx.fillText(ln, W / 2, 438 + idx * 92);
      });

      ctx.fillStyle = '#DCEEE2';
      ctx.font = '500 32px "Plus Jakarta Sans", Montserrat, sans-serif';
      ctx.fillText(cfg.subtitle, W / 2, 438 + titleLines.length * 92 + 12);

      if (heroImg) {
        const px = 120;
        const py = 620;
        const pw = W - 240;
        const ph = 590;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(px, py, pw, ph, 28);
        ctx.clip();
        const scale = Math.max(pw / heroImg.width, ph / heroImg.height);
        const dw = heroImg.width * scale;
        const dh = heroImg.height * scale;
        ctx.drawImage(heroImg, px + (pw - dw) / 2, py + (ph - dh) * 0.25, dw, dh);
        ctx.restore();
        ctx.strokeStyle = 'rgba(245, 215, 127, 0.7)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(px, py, pw, ph, 28);
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(9, 16, 14, 0.88)';
      ctx.strokeStyle = 'rgba(245, 215, 127, 0.5)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(96, 1265, W - 192, 390, 26);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#F5D77F';
      ctx.font = '700 50px Fraunces, Georgia, serif';
      ctx.fillText(cfg.date, W / 2, 1348);

      ctx.fillStyle = '#FFFDF7';
      ctx.font = '700 34px "Plus Jakarta Sans", Montserrat, sans-serif';
      ctx.fillText(cfg.time, W / 2, 1416);

      ctx.fillStyle = '#86EFAC';
      ctx.font = '600 31px "Plus Jakarta Sans", Montserrat, sans-serif';
      ctx.fillText(cfg.venue, W / 2, 1482);

      ctx.fillStyle = '#DCEEE2';
      ctx.font = '500 28px "Plus Jakarta Sans", Montserrat, sans-serif';
      ctx.fillText(cfg.note1, W / 2, 1554);
      ctx.fillText(cfg.note2, W / 2, 1602);

      ctx.fillStyle = '#F8D98C';
      ctx.font = '700 30px Fraunces, Georgia, serif';
      ctx.fillText('Inner Sanctuary Wellness Foundation', W / 2, 1745);
      ctx.fillStyle = '#CBD7D0';
      ctx.font = '600 26px "Plus Jakarta Sans", Montserrat, sans-serif';
      ctx.fillText('501(c)(3) • EIN 39-3757168 • innersanctuarywellnessfoundation.org', W / 2, 1805);

      preview.src = canvas.toDataURL('image/png');
      canvas.toBlob((blob) => {
        lastBlob = blob;
      }, 'image/png');
    }

    const setFlyerToast = (msg) => {
      const el = document.getElementById('inviteFlyerToast');
      if (el) el.textContent = msg;
    };

    const syncFlyerTabs = () => {
      const titleEl = document.querySelector('#inviteFlyerModal .invite-flyer-title');
      if (titleEl && FLYERS[activeKey]) titleEl.textContent = FLYERS[activeKey].modalTitle;
      document.querySelectorAll('[data-flyer-event]').forEach((btn) => {
        const isOn = btn.getAttribute('data-flyer-event') === activeKey;
        btn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
        btn.style.background = isOn ? 'linear-gradient(135deg, #FCE39A 0%, #D99B38 100%)' : 'transparent';
        btn.style.color = isOn ? '#161008' : '#FCE6A2';
        btn.style.borderColor = isOn ? 'transparent' : 'rgba(245, 215, 127, 0.45)';
      });
    };

    window.sanctuaryCinema.setInviteFlyerEvent = function (key) {
      if (!FLYERS[key]) return;
      activeKey = key;
      syncFlyerTabs();
      setFlyerToast('Rendering ' + FLYERS[key].title + ' flyer...');
      renderInviteCanvas(key).then(() => setFlyerToast('Ready to save or share!'));
    };

    window.sanctuaryCinema.openInviteFlyer = function (eventKey) {
      const modal = document.getElementById('inviteFlyerModal');
      if (!modal) return;
      if (eventKey && FLYERS[eventKey]) activeKey = eventKey;
      syncFlyerTabs();
      modal.style.display = 'flex';
      modal.setAttribute('aria-hidden', 'false');
      setFlyerToast('Rendering your ' + FLYERS[activeKey].title + ' flyer...');
      renderInviteCanvas(activeKey).then(() => setFlyerToast('Ready to save or text to a friend!'));
    };

    window.sanctuaryCinema.closeInviteFlyer = function () {
      const modal = document.getElementById('inviteFlyerModal');
      if (!modal) return;
      modal.style.display = 'none';
      modal.setAttribute('aria-hidden', 'true');
    };

    window.sanctuaryCinema.downloadInviteFlyer = function () {
      const canvas = document.getElementById('inviteFlyerCanvas');
      if (!canvas) return;
      const cfg = FLYERS[activeKey] || FLYERS.voices;
      const link = document.createElement('a');
      link.download = cfg.filename;
      link.href = canvas.toDataURL('image/png');
      link.click();
      setFlyerToast('✓ Flyer saved as PNG!');
    };

    window.sanctuaryCinema.shareInviteFlyer = async function () {
      const cfg = FLYERS[activeKey] || FLYERS.voices;
      try {
        if (navigator.share && lastBlob) {
          const file = new File([lastBlob], cfg.filename, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ title: cfg.title, text: cfg.shareText, files: [file] });
            setFlyerToast('✓ Shared invite flyer!');
            return;
          }
          await navigator.share({ title: cfg.title, text: cfg.shareText, url: cfg.shareUrl });
          setFlyerToast('✓ Invite shared!');
          return;
        }
      } catch (_) {}
      window.sanctuaryCinema.downloadInviteFlyer();
    };

    window.sanctuaryCinema.copyInviteText = function () {
      const cfg = FLYERS[activeKey] || FLYERS.voices;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(cfg.copyText).then(() => setFlyerToast('✓ Invite message copied—paste into a text!'));
      }
    };

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const modal = document.getElementById('inviteFlyerModal');
        if (modal && modal.style.display === 'flex') {
          e.stopImmediatePropagation();
          window.sanctuaryCinema.closeInviteFlyer();
        }
      }
    });
  }

  function initVoiceGrounding() {
    const STEPS = [
      { key: 'inhale', src: 'audio/voice_inhale.wav', prompt: 'Breathe in slowly...', stokeStep: 0 },
      { key: 'hold', src: 'audio/voice_hold.wav', prompt: 'Hold gently...', stokeStep: 0 },
      { key: 'exhale', src: 'audio/voice_exhale.wav', prompt: 'Exhale and soften...', stokeStep: 1 },
      { key: 'remember', src: 'audio/voice_remember.wav', prompt: 'Remember who you are.', stokeStep: 1 }
    ];

    let isPlaying = false;
    let currentStepIdx = -1;
    let currentAudio = null;
    let priorSoundscapeVol = null;

    function updateUI() {
      const btn = document.getElementById('voiceGroundingToggleBtn');
      const status = document.getElementById('voiceGroundingStatus');
      const theaterVoiceBtn = document.getElementById('theaterDocVoiceBtn');
      const dots = document.querySelectorAll('#voicePhaseDots .voice-phase-dot');

      if (btn) {
        btn.classList.toggle('is-playing', isPlaying);
        btn.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
        btn.innerHTML = isPlaying
          ? '<span>⏹</span><span>Stop Voice</span>'
          : '<span>🎙️</span><span>20s Voice Grounding</span>';
      }

      if (theaterVoiceBtn) {
        theaterVoiceBtn.classList.toggle('is-on', isPlaying);
        theaterVoiceBtn.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
        theaterVoiceBtn.textContent = isPlaying ? '⏹ Stop Voice' : '🎙️ Voice Reset';
      }

      if (status) {
        status.textContent =
          isPlaying && currentStepIdx >= 0 && STEPS[currentStepIdx]
            ? STEPS[currentStepIdx].prompt
            : 'Guided breath cue • Hear a 20-sec sanctuary reset';
      }

      dots.forEach((dot, idx) => {
        dot.classList.toggle('active', isPlaying && idx === currentStepIdx);
      });
    }

    function stopGrounding() {
      isPlaying = false;
      currentStepIdx = -1;
      if (currentAudio) {
        currentAudio.onended = null;
        currentAudio.onerror = null;
        currentAudio.pause();
        currentAudio.currentTime = 0;
        currentAudio = null;
      }
      if (window.sanctuaryBreathSync) {
        window.sanctuaryBreathSync.active = false;
      }
      if (window.sanctuaryCinema && typeof window.sanctuaryCinema.setSpeechDucking === 'function' && document.body.classList.contains('cinema-theater-mode')) {
        window.sanctuaryCinema.setSpeechDucking('voice', false, 500);
      } else if (priorSoundscapeVol !== null && window.soundscape && window.soundscape.isPlaying) {
        window.soundscape.setVolume(priorSoundscapeVol);
      }
      priorSoundscapeVol = null;
      updateUI();
    }

    function playStep(idx) {
      if (!isPlaying) return;
      if (idx >= STEPS.length) {
        stopGrounding();
        return;
      }

      currentStepIdx = idx;
      const step = STEPS[idx];
      if (window.sanctuaryBreathSync) {
        window.sanctuaryBreathSync.active = true;
        window.sanctuaryBreathSync.step = step.stokeStep;
        window.sanctuaryBreathSync.ease = 0.75;
      }
      updateUI();

      const audio = new Audio(step.src);
      audio.preload = 'auto';
      currentAudio = audio;

      audio.onended = () => {
        if (isPlaying) playStep(idx + 1);
      };
      audio.onerror = () => {
        if (isPlaying) playStep(idx + 1);
      };

      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => stopGrounding());
      }
    }

    window.sanctuaryCinema.toggleVoiceGrounding = function () {
      if (isPlaying) {
        stopGrounding();
        return;
      }
      isPlaying = true;
      if (window.sanctuaryCinema && typeof window.sanctuaryCinema.setSpeechDucking === 'function' && document.body.classList.contains('cinema-theater-mode')) {
        window.sanctuaryCinema.setSpeechDucking('voice', true, 400);
      } else if (window.soundscape && window.soundscape.isPlaying) {
        priorSoundscapeVol = window.soundscape.volume;
        window.soundscape.setVolume(Math.max(0.12, priorSoundscapeVol * 0.45));
      }
      playStep(0);
    };
  }

  function initLiveEventDayMode() {
    const EVENT_START = new Date('2026-12-10T18:00:00-08:00').getTime();
    const EVENT_END = new Date('2026-12-10T20:00:00-08:00').getTime();
    const DAY_START = new Date('2026-12-10T00:00:00-08:00').getTime();

    let previewMode = false;

    function syncEventState() {
      const now = Date.now();
      const card = document.querySelector('.event-featured-card');
      const liveBanner = document.getElementById('liveTonightStageBanner');
      const tag = document.getElementById('featuredEventTag');
      const previewBtn = document.getElementById('btnPreviewLiveTonight');
      const pillText = document.getElementById('liveTonightPillText');

      if (!card || !liveBanner) return;

      const isLiveWindow = now >= EVENT_START && now <= EVENT_END;
      const isEventDay = now >= DAY_START && now < EVENT_START;

      if (previewMode || isLiveWindow) {
        card.classList.add('is-live-tonight');
        liveBanner.hidden = false;
        if (pillText) {
          pillText.textContent = previewMode && !isLiveWindow
            ? 'LIVE TONIGHT PREVIEW • DOORS OPEN AT 6:00 PM'
            : 'LIVE TONIGHT • SANCTUARY DOORS ARE OPEN';
        }
        if (tag) tag.innerHTML = '<span>🔴</span> HAPPENING TONIGHT · DOORS OPEN 6–8 PM PST';
      } else if (isEventDay) {
        card.classList.remove('is-live-tonight');
        liveBanner.hidden = false;
        if (pillText) pillText.textContent = 'EVENT DAY • DOORS OPEN TONIGHT AT 6:00 PM PST';
        if (tag) tag.innerHTML = '<span>✦</span> TODAY · UNPLUGGED JAM SESSION AT 6:00 PM';
      } else {
        card.classList.remove('is-live-tonight');
        liveBanner.hidden = true;
        if (tag) tag.innerHTML = '<span>✦</span> NEXT UPCOMING · UNPLUGGED JAM SESSION';
      }

      if (previewBtn) {
        previewBtn.classList.toggle('btn-live-preview-active', previewMode);
        previewBtn.setAttribute('aria-pressed', previewMode ? 'true' : 'false');
        const label = previewBtn.querySelector('span');
        if (label) label.textContent = previewMode ? '🔴 Exit Live Preview' : '🔴 Preview Live Tonight';
      }
    }

    window.sanctuaryCinema.toggleLiveTonightPreview = function () {
      previewMode = !previewMode;
      syncEventState();
    };

    syncEventState();
    setInterval(syncEventState, 30000);
  }

  function checkUrlTheaterLaunch() {
    try {
      const params = new URLSearchParams(window.location.search || '');
      const mode = (params.get('theater') || '').toLowerCase();
      if (!mode || !window.sanctuaryCinema) return;
      const cadence = (params.get('cadence') || '').toLowerCase();
      const mins = Number(params.get('mins') || 0);
      if (mode === 'breathe') {
        if (cadence && typeof window.sanctuaryCinema.setBreathCadence === 'function') {
          window.sanctuaryCinema.setBreathCadence(cadence);
        }
        if (typeof window.sanctuaryCinema.startCuratedBreathSession === 'function') {
          window.sanctuaryCinema.startCuratedBreathSession(mins > 0 ? mins : 1);
        }
      } else if (['screening', 'living', 'video', 'slideshow', 'nature'].includes(mode)) {
        window.sanctuaryCinema.toggleTheater(true, { mode });
      }
    } catch (_) {}
  }

  function boot() {
    initReel();
    initScrollParallax();
    initStaggeredReveals();
    initSubnavScrollSpy();
    initStoryProgressAndAudioPulse();
    initCursorLanternLit();
    initHubCabinParallax();
    initTheaterMode();
    initInviteFlyer();
    initVoiceGrounding();
    initLiveEventDayMode();
    checkUrlTheaterLaunch();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
