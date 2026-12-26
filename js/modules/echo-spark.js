/**
 * Inner Sanctuary Wellness Foundation — "Echo" the Living Side Guide & Spark
 * Silent, smoked-glass Sanctuary host along the side margin (Zero chat box, zero voice TTS):
 *  1. Side-docked orbiting Ember-Star Sprite + Stardust Trails (element-reactive)
 *  2. Full Site Scroll Guide — walks visitors section-by-section in Left Eye's soulful cadence
 *  3. "Draw a Spark" pill right in Echo's card (works on every page + links/triggers Hub Sparks)
 *  4. Silent Visual Breath Pacer (3 × 4-4-6) + Double-Tap Element Shifter
 */
(function () {
  'use strict';

  const ELEMENTS = ['fire', 'water', 'earth', 'air', 'ether'];
  const ELEMENT_META = {
    fire: { emoji: '🔥', label: 'Fire', vibe: 'warm hearth & bold creative spark' },
    water: { emoji: '💧', label: 'Water', vibe: 'smooth tide & emotional release' },
    earth: { emoji: '🌿', label: 'Earth', vibe: 'cedar roots & steady ground' },
    air: { emoji: '🌬️', label: 'Air', vibe: 'fresh breath & clear perspective' },
    ether: { emoji: '🔮', label: 'Ether', vibe: 'twilight stillness & cosmic wonder' }
  };

  // Curated Sanctuary Spark Cards in Echo's soulful 90s R&B / Left Eye cadence
  const SPARK_DECK = [
    {
      kicker: '✦ SPARK • UNHURRIED',
      text: '"Drop your shoulders right now, love. Nothing real blooms when you’re running on fumes — let this breath belong only to tonight."',
      actionType: 'breathe',
      actionLabel: '🌬️ Breathe 3×'
    },
    {
      kicker: '✦ SPARK • WITNESS YOURSELF',
      text: '"You don’t need a spotlight to be heard here. Four honest lines, an acoustic chord, or pure silence in the room — all of it counts."',
      actionType: 'open_theater',
      actionLabel: '🎭 Theater Mode'
    },
    {
      kicker: '✦ SPARK • PAST GATHERINGS',
      text: '"Missed a circle or want to relive the warmth? Step into the Past Events Archive — every gathering lives there with photos, stories, and the moments that moved the room."',
      actionType: 'open_hub',
      actionLabel: '🏡 Community Hub'
    },
    {
      kicker: '✦ SPARK • EXPRESS',
      text: '"Hold nothing bottled up tonight. Speak what felt heavy this week and watch somebody across the circle nod like they lived it too."',
      actionType: 'open_hub',
      actionLabel: '🏡 Community Hub'
    },
    {
      kicker: '✦ SPARK • ELEMENT SHIFT',
      text: '"Feeling stuck in one headspace? Double-tap my spark and flip the whole room across Fire, Water, Earth, Air, or Ether."',
      actionType: 'cycle_element',
      actionLabel: '⚡ Shift Element'
    },
    {
      kicker: '✦ SPARK • ROOTED',
      text: '"One tiny $1 Seed on Zeffy carries 0% platform fees. Small roots still hold up entire gatherings when neighbors lock arms."',
      actionType: 'open_zeffy',
      actionLabel: '🌱 $1 Community Seed'
    },
    {
      kicker: '✦ SPARK • PERMISSION TO PAUSE',
      text: '"Before you answer another text or chase another deadline, take 60 quiet seconds in the Pause Booth. The world can wait one minute."',
      actionType: 'open_pause',
      actionLabel: '🍃 60s Pause'
    },
    {
      kicker: '✦ SPARK • SECRET ROOM',
      text: '"Psst… over in the Community Hub, knock 3 times on the main Sanctuary emblem. Curious souls always find the Greenroom 👀🗝️"',
      actionType: 'open_hub_sparks',
      actionLabel: '✨ Hub Sparks'
    }
  ];

  // Full website walkthrough chapters with real perch anchors where Echo lands beside helpful elements
  const GUIDE_SECTIONS = {
    home: [
      {
        selector: '#main-content',
        perchSelector: '.hero-cta-group, .hero-mission-actions',
        id: 'home_hero',
        topic: 'WELCOME HOME',
        text: "Welcome inside Inner Sanctuary! I'm Echo — walk down the page with me. We're a California 501(c)(3) built by Teshia & Marlon so folks can actually breathe without putting on a front.",
        actionType: 'breathe',
        actionLabel: '🌬️ 3 Slow Breaths'
      },
      {
        selector: '#method',
        perchSelector: '#method .method-card-media, #method',
        id: 'home_method',
        topic: 'THE THREEFOLD METHOD',
        text: "Here's the blueprint: Tune In (actually pause), Express (music, poetry, comedy, truth), and Connect (real community, zero alcohol). Simple three-step rhythm — Laugh. Sing. Dance.",
        actionType: 'open_pause',
        actionLabel: '🍃 60s Pause Booth'
      },
      {
        selector: '#sanctuary-cinema-reel',
        perchSelector: '#sanctuary-cinema-reel button, #sanctuary-cinema-reel',
        id: 'home_cinema',
        topic: 'LIVING COLOR & THEATER',
        text: "Ooh don't miss this room! Pop into Theater Mode for our 4-chapter doc screening, interactive living sky, layered 432Hz soundbeds, and timed guided breath sessions.",
        actionType: 'open_theater',
        actionLabel: '🎭 Enter Theater'
      },
      {
        selector: '#openmic-photo-wheel',
        perchSelector: '#openmic-photo-wheel',
        id: 'home_wheel',
        topic: 'REAL RECEIPTS',
        text: "Every face in this wheel showed up in real life — 68 neighbors came through Artists Village on Nov 8, and 52 packed the Nov 15 Clubhouse open mic. Pure joy, zero velvet-rope ego.",
        actionType: 'cycle_element',
        actionLabel: '⚡ Shift Vibe'
      },
      {
        selector: '#open-mic',
        perchSelector: '#open-mic button[onclick*="openInviteFlyer"], #open-mic',
        id: 'home_openmic',
        topic: 'GATHERINGS & ARCHIVE',
        text: "Dec 10's Unplugged Playground in Santa Ana was pure magic! Winter dates are loading next — meanwhile, step into our Past Events Archive or save your seat on the artist waitlist.",
        actionType: 'scroll_next',
        actionLabel: '👇 Next Stop'
      },
      {
        selector: '#horizons',
        perchSelector: '#horizons',
        id: 'home_horizons',
        topic: 'FUTURE HORIZONS',
        text: "Open mics are just the front porch. We're building Innertunement Studio, Affordable Housing projects, and a permanent Sanctuary Retreat Center for the long haul.",
        actionType: 'scroll_next',
        actionLabel: '👇 Next Stop'
      },
      {
        selector: '#circle-growth',
        perchSelector: '#zeffy-inline-box, #circle-growth',
        id: 'home_seed',
        topic: '$1 COMMUNITY SEED',
        text: "Real transparency: Zeffy charges 0% platform fees, so every $1 Seed or gift goes straight into programming, chairs, warm tea, and free creative space.",
        actionType: 'open_zeffy',
        actionLabel: '🌱 Plant $1 Seed'
      },
      {
        selector: '#sponsorship',
        perchSelector: '#sponsorship button, #sponsorship',
        id: 'home_sponsor',
        topic: 'GRANTS & CRA LANE',
        text: "Foundation leads & CRA bank partners, here are our receipts — Federal EIN 39-3757168, IRC § 170(b)(1)(A)(vi) public charity. Open the full Dossier right from here.",
        actionType: 'open_dossier',
        actionLabel: '📑 Open Dossier'
      },
      {
        selector: '#stay-in-loop, #connect',
        perchSelector: '#connect, #stay-in-loop',
        id: 'home_connect',
        topic: 'PULL UP OR WRITE',
        text: "Drop your email once for Santa Ana gathering dates, or reach Teshia & Marlon at hello@innersanctuarywellnessfoundation.org — real humans answer every note.",
        actionType: 'open_hub',
        actionLabel: '🏡 Visit Club Hub'
      }
    ],
    'community-hub': [
      {
        selector: '#clubhouse-map',
        perchSelector: '.hub-hero-search-wrap, #clubhouse-blueprint-card, #clubhouse-map',
        id: 'hub_map',
        topic: 'CLUBHOUSE DOCK',
        text: "Welcome to the Clubhouse! Tap hotspots on the map or flip between Chill & Release Wing and the Vibe & Stage Room. Keep an eye out for hidden treats too 👀",
        actionType: 'breathe',
        actionLabel: '🌬️ Slow Breath'
      },
      {
        selector: '#sanctuary-reflection',
        perchSelector: '#btnDrawNewReflection, #reflectionCard3D, #sanctuary-reflection',
        id: 'hub_sparks',
        topic: 'DAILY SPARKS TABLE',
        text: "This table is medicine when your mind's racing. Tap the 3D card to flip a Spark, or hit Draw a Spark right here with me anytime you need a fresh line ✨",
        actionType: 'trigger_hub_spark',
        actionLabel: '🪄 Flip 3D Card'
      },
      {
        selector: '#breath',
        perchSelector: '#breathing-orb-stage, #breath',
        id: 'hub_breath',
        topic: 'BREATH & LABYRINTH',
        text: "No rush in this corner. Follow the Breath Orb below, walk the Sacred Labyrinth at your own tempo, or tap Breathe here for my silent 3-round pacer.",
        actionType: 'breathe',
        actionLabel: '🌬️ 3 Slow Breaths'
      },
      {
        selector: '#zen-plinko',
        perchSelector: '#zenPlinkoCanvas, #zen-plinko',
        id: 'hub_plinko',
        topic: 'ZEN PLINKO',
        text: "Sometimes grounding means letting your brain just watch light bounce slowly down pegs. Drop a pebble and let whatever outcome lands be enough.",
        actionType: 'cycle_element',
        actionLabel: '⚡ Shift Vibe'
      },
      {
        selector: '#gratitude-wall-station',
        perchSelector: '#clubhouseGratitudeForm, #gratitude-wall-station',
        id: 'hub_gratitude',
        topic: 'GRATITUDE WALL',
        text: "Drop a real note or favorite moment from the circle — neighbors across Orange County and remote read these when they need a reminder they belong.",
        actionType: 'scroll_next',
        actionLabel: '👇 Keep Exploring'
      },
      {
        selector: '#stage-lounge, #clubhouse-cypher, #greenroom-vault',
        perchSelector: '#stageTimerBox, .nav-emblem[onclick*="handleSpeakeasyKnock"], #stage-lounge',
        id: 'hub_stage',
        topic: 'STAGE & GREENROOM',
        text: "Got 3 minutes of art or truth for the next circle? Practice with the Stage Timer, jump in Pass-the-Verse, and psst… knock 3 times on the main emblem for the Greenroom 🗝️",
        actionType: 'breathe',
        actionLabel: '🌬️ Ground Before Mic'
      }
    ],
    members: [
      {
        selector: '#galaxyViewFeed',
        perchSelector: '#galaxyViewFeed',
        id: 'mem_feed',
        topic: 'LIVING CIRCLE FEED',
        text: "You're inside the Members Galaxy! Catch real member stories, drop warm reactions, RSVP for upcoming gatherings, and watch our $1 Seed ledger grow.",
        actionType: 'breathe',
        actionLabel: '🌬️ 3 Slow Breaths'
      },
      {
        selector: '#galaxyViewCircle',
        perchSelector: '#galaxyViewCircle',
        id: 'mem_circle',
        topic: 'MEET THE CIRCLE',
        text: "Real artists, neighbors, and kindred spirits showing up substance-free — browse the directory or add your own profile when you're ready.",
        actionType: 'cycle_element',
        actionLabel: '⚡ Shift Vibe'
      },
      {
        selector: '#galaxyViewSanctuary, #memberAuthCard, #memberDashboard',
        perchSelector: '#memberDonationForm, #memberAuthCard, #galaxyViewSanctuary',
        id: 'mem_portal',
        topic: 'MY SANCTUARY',
        text: "Claim your spot in the circle — save your anchor vibe, check your RSVPs, and track every $1 Seed cleanly.",
        actionType: 'open_hub_sparks',
        actionLabel: '🏡 Community Hub'
      }
    ],
    'past-events': [
      {
        selector: '#peCinemaStage',
        perchSelector: '#peChapterDock, #peCinemaStage',
        id: 'pe_stage',
        topic: 'SCREENING ROOM',
        text: "Welcome to the Sanctuary Screening Room! Pick any dated card below to switch nights — each gathering shifts the fireflies, backdrop, and room gallery.",
        actionType: 'breathe',
        actionLabel: '🌬️ 3 Slow Breaths'
      },
      {
        selector: '#peStorySpread',
        perchSelector: '#peStorySpread',
        id: 'pe_spread',
        topic: 'INSIDE THE ROOM',
        text: "Click any photo in the mosaic to spotlight it on the Cinema Stage, or tap Send a Wish to launch a shooting star shower across the sky.",
        actionType: 'cycle_element',
        actionLabel: '⚡ Shift Vibe'
      }
    ]
  };

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function detectCurrentPage() {
    const p = (window.location.pathname || '').toLowerCase();
    if (p.includes('past-events')) return 'past-events';
    if (p.includes('community-hub')) return 'community-hub';
    if (p.includes('members')) return 'members';
    if (p.includes('bracelet')) return 'bracelet-weaver';
    if (p.includes('labyrinth')) return 'digital-labyrinth';
    return 'home';
  }

  function buildUI() {
    if (document.getElementById('echoSparkLayer')) return;

    const layer = document.createElement('div');
    layer.id = 'echoSparkLayer';
    layer.className = 'echo-spark-layer';

    layer.innerHTML = `
      <div id="echoSparkActor" class="echo-spark-actor">
        <div id="echoWhisperBubble" class="echo-whisper-bubble" role="status" aria-live="polite">
          <div class="echo-whisper-top">
            <span class="echo-whisper-kicker-wrap">
              <span class="echo-whisper-dot" aria-hidden="true"></span>
              <span id="echoWhisperKicker" class="echo-whisper-kicker">ECHO GUIDE</span>
            </span>
            <div class="echo-whisper-top-btns">
              <button type="button" id="echoGuideNextBtn" class="echo-whisper-mini-nav" title="Next guide stop" aria-label="Next guide section">Next →</button>
              <button type="button" id="echoWhisperClose" class="echo-whisper-close" aria-label="Dismiss Echo guide">&times;</button>
            </div>
          </div>
          <p id="echoWhisperText" class="echo-whisper-text"></p>
          <div id="echoWhisperActions" class="echo-whisper-actions"></div>
          <div id="echoWhisperProgress" class="echo-whisper-progress" aria-hidden="true"></div>
        </div>

        <button
          type="button"
          id="echoSpriteBtn"
          class="echo-sprite-btn"
          aria-label="Echo Sanctuary Guide — tap to talk through this section, double-tap to shift element, or drag anywhere"
          title="Tap Echo to guide or Draw a Spark • Double-tap to shift element • Drag anywhere"
        >
          <span class="echo-breath-ring echo-breath-ring--outer" aria-hidden="true"></span>
          <span class="echo-breath-ring echo-breath-ring--inner" aria-hidden="true"></span>
          <span class="echo-halo-aura" aria-hidden="true"></span>
          <svg class="echo-ember-svg" viewBox="0 0 64 64" width="52" height="52" aria-hidden="true">
            <defs>
              <radialGradient id="echoEmberOuter" cx="50%" cy="62%" r="55%">
                <stop offset="0%" stop-color="#FFFFFF" />
                <stop offset="45%" stop-color="var(--echo-core)" />
                <stop offset="100%" stop-color="var(--echo-mid)" />
              </radialGradient>
              <linearGradient id="echoStarGleam" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95" />
                <stop offset="55%" stop-color="var(--echo-core)" stop-opacity="0.85" />
                <stop offset="100%" stop-color="var(--echo-mid)" stop-opacity="0.2" />
              </linearGradient>
            </defs>
            <path class="echo-svg-flare" d="M32 2 L34.2 28.5 L58 32 L34.2 35.5 L32 62 L29.8 35.5 L6 32 L29.8 28.5 Z" fill="url(#echoStarGleam)" />
            <path class="echo-svg-flame" d="M32 13 C38.5 24 42.5 32.5 42.5 40 C42.5 46.2 37.8 51 32 51 C26.2 51 21.5 46.2 21.5 40 C21.5 32.5 25.5 24 32 13 Z" fill="url(#echoEmberOuter)" />
            <path class="echo-svg-tongue" d="M32 23 C35.5 30 37.5 35.2 37.5 39.5 C37.5 43.2 35.1 46 32 46 C28.9 46 26.5 43.2 26.5 39.5 C26.5 35.2 28.5 30 32 23 Z" fill="#FFFFFF" opacity="0.94" />
            <circle class="echo-svg-fleck echo-svg-fleck--1" cx="22" cy="18" r="1.7" fill="#FFFDF7" />
            <circle class="echo-svg-fleck echo-svg-fleck--2" cx="43" cy="21" r="1.4" fill="var(--echo-core)" />
            <circle class="echo-svg-fleck echo-svg-fleck--3" cx="32" cy="8" r="1.5" fill="#FFFFFF" />
          </svg>
          <span class="echo-name-pill">Echo</span>
        </button>

        <div id="echoBreathBadge" class="echo-breath-badge" role="status" aria-live="polite" hidden>
          <span id="echoBreathPhase" class="echo-breath-phase">Inhale slowly</span>
          <span id="echoBreathCount" class="echo-breath-count">4s • 1/3</span>
          <button type="button" id="echoBreathStop" class="echo-breath-stop" aria-label="Stop breath pacer">&times;</button>
        </div>
      </div>
    `;

    document.body.appendChild(layer);
  }

  function initEcho() {
    if (typeof window !== 'undefined' && window.self !== window.top) return;
    buildUI();

    const layer = document.getElementById('echoSparkLayer');
    const actor = document.getElementById('echoSparkActor');
    const spriteBtn = document.getElementById('echoSpriteBtn');
    const whisperBubble = document.getElementById('echoWhisperBubble');
    const whisperKicker = document.getElementById('echoWhisperKicker');
    const whisperTextEl = document.getElementById('echoWhisperText');
    const whisperActionsEl = document.getElementById('echoWhisperActions');
    const whisperProgressEl = document.getElementById('echoWhisperProgress');
    const guideNextBtn = document.getElementById('echoGuideNextBtn');
    const whisperClose = document.getElementById('echoWhisperClose');
    const breathBadge = document.getElementById('echoBreathBadge');
    const breathPhaseEl = document.getElementById('echoBreathPhase');
    const breathCountEl = document.getElementById('echoBreathCount');
    const breathStopBtn = document.getElementById('echoBreathStop');

    // Free natural drift + smart helpful landing perches
    let perchEl = null;
    let perchUntil = 0;
    let perchSide = 'right';
    let posX = Math.max(24, window.innerWidth - 110);
    let posY = Math.max(110, Math.round(window.innerHeight * 0.48));
    let targetX = posX;
    let targetY = posY;
    let isHovered = false;
    let isBubbleHovered = false;
    let isDraggingSprite = false;
    let pointerMovedDuringDrag = false;
    let isTossing = false;
    let tossVx = 0;
    let tossVy = 0;
    let dragSamples = [];
    let lastTossWhisperAt = 0;
    let lastBullseyeAt = 0;
    let lastCardBounceAt = 0;
    let lastSpeedLineAt = 0;
    let hitstopUntil = 0;
    let tossAudioCtx = null;
    let bouncePopTimer = null;
    let lastTrailAt = 0;
    let whisperTimer = null;
    let rafId = null;
    let tapTimer = null;

    // Deck & scroll guide state
    let sparkCursor = Math.floor(Math.random() * SPARK_DECK.length);
    let guideMuted = false;
    let activeChapterIndex = 0;
    let lastShownChapterId = '';
    let lastAutoGuideAt = 0;
    let scrollSettleTimer = null;

    // Breath pacer state
    let isBreathing = false;
    let breathRaf = null;
    let breathCancelFn = null;

    // Star-trail chase state (for Send a Wish meteor shower)
    let starChaseUntil = 0;
    let starChaseTarget = null;

    const currentPage = detectCurrentPage();
    const pageChapters = GUIDE_SECTIONS[currentPage] || [
      {
        selector: 'main, body',
        id: 'room_welcome',
        topic: 'SANCTUARY ROOM',
        text: "Hey there, I'm Echo floating alongside you here! Tap Draw a Spark anytime you want a fresh line, or tap Breathe to take three slow grounding breaths ✨",
        actionType: 'breathe',
        actionLabel: '🌬️ 3 Slow Breaths'
      }
    ];

    function spawnTrailMote(x, y, vx, vy, isBurst = false) {
      if (prefersReducedMotion || !layer || layer.childElementCount > 40) return;
      const mote = document.createElement('span');
      const isStar = isBurst || Math.random() > 0.62;
      mote.className = isStar ? 'echo-trail-mote echo-trail-mote--spark' : 'echo-trail-mote';
      const jitterX = (Math.random() - 0.5) * (isBurst ? 18 : 10);
      const jitterY = (Math.random() - 0.5) * (isBurst ? 18 : 10);
      mote.style.left = `${x + 26 + jitterX}px`;
      mote.style.top = `${y + 26 + jitterY}px`;
      layer.appendChild(mote);

      requestAnimationFrame(() => {
        const driftX = isBurst ? vx : -vx * 3.5 + (Math.random() - 0.5) * 14;
        const driftY = isBurst ? vy : -vy * 3.5 - 12 - Math.random() * 14;
        mote.style.opacity = '0';
        mote.style.transform = `translate(calc(-50% + ${driftX}px), calc(-50% + ${driftY}px)) scale(${isBurst ? 0.45 : 0.15})`;
      });
      setTimeout(() => mote.remove(), 880);
    }

    function spawnStardustBurst(count = 12) {
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = 38 + Math.random() * 44;
        spawnTrailMote(posX, posY, Math.cos(angle) * speed, Math.sin(angle) * speed, true);
      }
    }

    function pickDriftTarget() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      // Graceful drift strictly along the outer sanctuary margins so Echo never blocks text, tabs, or posters
      const marginSpan = w >= 1100 ? Math.min(82, Math.max(36, w * 0.055)) : 28;
      const useRight = Math.random() < 0.62;
      const tx = useRight
        ? Math.max(18, w - 68 - Math.random() * marginSpan)
        : 16 + Math.random() * marginSpan;
      const ty = 104 + Math.random() * Math.max(120, h - 224);
      targetX = tx;
      targetY = ty;
    }

    function clearPerch() {
      perchEl = null;
      perchUntil = 0;
      if (actor) actor.classList.remove('is-perched');
    }

    function findHelpfulElement(selectorCsv) {
      if (!selectorCsv) return null;
      const parts = selectorCsv.split(',').map((s) => s.trim()).filter(Boolean);
      for (const sel of parts) {
        try {
          const el = document.querySelector(sel);
          if (!el) continue;
          const r = el.getBoundingClientRect();
          if (r.width > 12 && r.height > 12 && r.bottom > 70 && r.top < window.innerHeight - 60) {
            return el;
          }
        } catch (_) {}
      }
      return null;
    }

    function computePerchCoords(el, sidePref = 'right') {
      const r = el.getBoundingClientRect();
      const w = window.innerWidth;
      const h = window.innerHeight;
      const rawY = Math.max(96, Math.min(h - 110, r.top - 12));
      let rawX;
      if (w >= 1180) {
        // Always stay gracefully in the outer sanctuary margin rails on desktop
        rawX = sidePref === 'left' ? 24 : w - 76;
      } else if (sidePref === 'right' && r.right + 70 < w - 20) {
        rawX = r.right + 12;
      } else if (r.left - 76 > 16) {
        rawX = r.left - 64;
      } else {
        rawX = w - 68;
      }
      return {
        x: Math.max(16, Math.min(w - 68, rawX)),
        y: rawY
      };
    }

    function landNearHelpfulTarget(chapter) {
      if (!chapter || prefersReducedMotion) return;
      const el = findHelpfulElement(chapter.perchSelector || chapter.selector);
      if (!el) {
        clearPerch();
        pickDriftTarget();
        return;
      }
      const r = el.getBoundingClientRect();
      perchSide = r.right + 76 < window.innerWidth - 16 ? 'right' : 'left';
      perchEl = el;
      perchUntil = Date.now() + 9500;
      const pt = computePerchCoords(el, perchSide);
      targetX = pt.x;
      targetY = pt.y;
      if (actor) actor.classList.add('is-perched');
    }

    function isMobileViewport() {
      return window.innerWidth <= 768;
    }

    function positionWhisperBubble() {
      if (!whisperBubble) return;
      if (isMobileViewport()) {
        // Portal out of #echoSparkActor so its transform/52px box never traps or smushes the bubble on phones
        if (layer && whisperBubble.parentElement !== layer) {
          layer.appendChild(whisperBubble);
        }
        whisperBubble.classList.remove('is-left-side', 'is-below');
        whisperBubble.style.width = '';
        whisperBubble.style.left = '';
        whisperBubble.style.right = '';
        whisperBubble.style.top = '';
        whisperBubble.style.bottom = '';
        whisperBubble.style.transform = '';
        return;
      }
      // Restore inside #echoSparkActor on desktop so bubble stays anchored beside Echo
      if (actor && whisperBubble.parentElement !== actor) {
        actor.insertBefore(whisperBubble, actor.firstChild);
      }
      whisperBubble.style.width = '';
      whisperBubble.style.left = '';
      whisperBubble.style.right = '';
      whisperBubble.style.top = '';
      whisperBubble.style.bottom = '';
      whisperBubble.style.transform = '';
      whisperBubble.classList.toggle('is-left-side', posX < window.innerWidth * 0.48);
      whisperBubble.classList.toggle('is-below', posY < 260);
    }

    function tickFlight(ts) {
      const t = ts || performance.now();

      if (Date.now() < starChaseUntil && starChaseTarget && !prefersReducedMotion) {
        clearPerch();
        posX += (starChaseTarget.x - posX) * 0.34;
        posY += (starChaseTarget.y - posY) * 0.34;
        if (Date.now() - lastTrailAt > 26) {
          lastTrailAt = Date.now();
          spawnTrailMote(posX, posY, (starChaseTarget.x - posX) * 0.08, (starChaseTarget.y - posY) * 0.08, true);
        }
      } else if (isBreathing) {
        clearPerch();
        const centerTargetX = Math.round(window.innerWidth * 0.5 - 26);
        const centerTargetY = Math.max(88, Math.min(148, Math.round(window.innerHeight * 0.17)));
        posX += (centerTargetX - posX) * 0.08;
        posY += (centerTargetY - posY) * 0.08;
      } else if (!prefersReducedMotion && !isHovered && !isBubbleHovered && !isDraggingSprite) {
        const activePerch = perchEl && Date.now() < perchUntil && document.body.contains(perchEl);
        if (activePerch) {
          const rect = perchEl.getBoundingClientRect();
          if (rect.bottom < 60 || rect.top > window.innerHeight - 40) {
            clearPerch();
            pickDriftTarget();
          } else {
            const pt = computePerchCoords(perchEl, perchSide);
            // Gentle breathing rest right beside the helpful landmark
            const hoverFloatY = Math.sin(t * 0.0028) * 4.2;
            const hoverFloatX = Math.cos(t * 0.0019) * 2.5;
            posX += (pt.x + hoverFloatX - posX) * 0.065;
            posY += (pt.y + hoverFloatY - posY) * 0.065;
            if (Math.hypot(pt.x - posX, pt.y - posY) > 12 && Date.now() - lastTrailAt > 95) {
              lastTrailAt = Date.now();
              spawnTrailMote(posX, posY, (pt.x - posX) * 0.04, (pt.y - posY) * 0.04);
            }
          }
        } else {
          if (perchEl) clearPerch();
          const stepCount = Math.floor(t / 16);
          const dx = targetX - posX;
          const dy = targetY - posY;
          const dist = Math.hypot(dx, dy);
          const elKey = document.body.getAttribute('data-element') || 'fire';
          const flightStyles = {
            fire: { ease: 0.014, bobFreq: 0.082, bobAmp: 1.05, waveX: 0.52, trailGap: 72 },
            water: { ease: 0.009, bobFreq: 0.036, bobAmp: 0.55, waveX: 0.34, trailGap: 108 },
            earth: { ease: 0.007, bobFreq: 0.028, bobAmp: 0.38, waveX: 0.2, trailGap: 132 },
            air: { ease: 0.016, bobFreq: 0.072, bobAmp: 1.15, waveX: 0.68, trailGap: 78 },
            ether: { ease: 0.011, bobFreq: 0.048, bobAmp: 0.72, waveX: 0.45, trailGap: 94 }
          };
          const style = flightStyles[elKey] || flightStyles.fire;

          if (dist < 18 || stepCount % 310 === 0) {
            pickDriftTarget();
          } else {
            const stepVx = dx * style.ease + Math.cos(stepCount * (style.bobFreq * 0.7)) * style.waveX;
            const stepVy = dy * style.ease + Math.sin(stepCount * style.bobFreq) * style.bobAmp;
            posX += stepVx;
            posY += stepVy;

            const now = Date.now();
            if (dist > 14 && now - lastTrailAt > style.trailGap) {
              lastTrailAt = now;
              spawnTrailMote(posX, posY, stepVx, stepVy);
            }
          }
        }
      }

      const maxX = Math.max(16, window.innerWidth - 62);
      const maxY = Math.max(70, window.innerHeight - 68);

      // Silky Flick & Toss Momentum + Card/Wall/Medallion Anime Manga Bounces!
      if (isTossing && !isDraggingSprite && !isBreathing && !prefersReducedMotion) {
        const nowMs = Date.now();
        if (nowMs < hitstopUntil) {
          // 2-frame anime impact hitstop micro-freeze!
        } else {
          posX += tossVx;
          posY += tossVy;
          tossVx *= 0.964;
          tossVy *= 0.964;
        }

        const speed = Math.hypot(tossVx, tossVy);
        if (speed > 2.2 && nowMs - lastTrailAt > 28) {
          lastTrailAt = nowMs;
          spawnTrailMote(posX, posY, -tossVx * 0.16, -tossVy * 0.16, speed > 8);
        }
        if (speed > 7.5 && nowMs - lastSpeedLineAt > 65) {
          lastSpeedLineAt = nowMs;
          spawnMangaSpeedLine(posX + 26, posY + 26, tossVx, tossVy);
        }

        // Wall Bounce + Anime Impact
        let bounced = false;
        let impactX = posX + 26;
        let impactY = posY + 26;
        if (posX <= 12) { posX = 12; impactX = 12; tossVx = Math.abs(tossVx) * 0.78; bounced = true; }
        else if (posX >= maxX) { posX = maxX; impactX = maxX + 52; tossVx = -Math.abs(tossVx) * 0.78; bounced = true; }
        if (posY <= 70) { posY = 70; impactY = 70; tossVy = Math.abs(tossVy) * 0.78; bounced = true; }
        else if (posY >= maxY) { posY = maxY; impactY = maxY + 52; tossVy = -Math.abs(tossVy) * 0.78; bounced = true; }

        if (bounced) {
          triggerBouncePop();
          spawnStardustBurst(6);
          spawnMangaImpact(impactX, impactY, pickRandom(WALL_SFX), speed > 11);
          playEchoBounceTick(speed);
          if (speed > 12) hitstopUntil = nowMs + 34;
          if (navigator.vibrate) { try { navigator.vibrate(12); } catch (_) {} }
        }

        // Card Collision Bounce + Card Recoil + Anime SFX!
        if (speed > 2.6 && nowMs - lastCardBounceAt > 190) {
          const cardHit = checkCardBounce();
          if (cardHit) {
            lastCardBounceAt = nowMs;
            triggerBouncePop();
            spawnStardustBurst(7);
            spawnMangaImpact(cardHit.ix, cardHit.iy, pickRandom(CARD_SFX), speed > 10);
            playEchoBounceTick(speed * 1.1);
            if (speed > 10) hitstopUntil = nowMs + 38;
            if (navigator.vibrate) { try { navigator.vibrate(14); } catch (_) {} }
          }
        }

        // Easter Egg: Bullseye toss into Sacred Medallion or Make a Wish button!
        if (speed > 2.0 && nowMs - lastBullseyeAt > 2200) {
          const hit = findTossBullseyeTarget();
          if (hit) {
            lastBullseyeAt = nowMs;
            hitstopUntil = nowMs + 65; // Juicy manga critical hitstop!
            triggerEchoBullseye(hit.label, hit.cx, hit.cy);
            const ang = Math.atan2((posY + 26) - hit.cy, (posX + 26) - hit.cx);
            tossVx = Math.cos(ang) * Math.max(9.5, speed * 0.75);
            tossVy = Math.sin(ang) * Math.max(9.5, speed * 0.75);
          }
        }

        if (speed < 0.45) {
          isTossing = false;
          tossVx = 0;
          tossVy = 0;
          if (actor) actor.classList.remove('is-tossing');
          targetX = posX;
          targetY = posY;
        }
      }

      posX = Math.min(maxX, Math.max(12, posX));
      posY = Math.min(maxY, Math.max(70, posY));

      if (actor) {
        actor.style.transform = `translate3d(${posX.toFixed(1)}px, ${posY.toFixed(1)}px, 0)`;
      }
      positionWhisperBubble();

      rafId = requestAnimationFrame(tickFlight);
    }

    function hideWhisper(userDismissed = false) {
      if (whisperBubble) whisperBubble.classList.remove('is-visible');
      if (whisperTimer) {
        clearTimeout(whisperTimer);
        whisperTimer = null;
      }
      clearPerch();
      if (userDismissed) {
        guideMuted = true;
        pickDriftTarget();
      }
    }

    function resetWhisperAutoClose(durationMs = 11500) {
      if (whisperTimer) clearTimeout(whisperTimer);
      if (whisperProgressEl) {
        whisperProgressEl.style.animation = 'none';
        void whisperProgressEl.offsetWidth;
        if (durationMs && !prefersReducedMotion) {
          whisperProgressEl.style.animation = `echoWhisperDrain ${durationMs}ms linear forwards`;
        }
      }
      if (!durationMs) return;
      whisperTimer = setTimeout(() => {
        if (!isBubbleHovered) hideWhisper(false);
      }, durationMs);
    }

    function scrollToGuideStop(idx) {
      if (!pageChapters.length) return;
      const safeIdx = ((idx % pageChapters.length) + pageChapters.length) % pageChapters.length;
      activeChapterIndex = safeIdx;
      const chapter = pageChapters[safeIdx];
      const targetEl = document.querySelector(chapter.selector);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      showGuideChapter(chapter, safeIdx, true);
    }

    function runCardAction(actionType) {
      switch (actionType) {
        case 'draw_spark':
          dealSpark();
          return;
        case 'breathe':
          hideWhisper(false);
          startBreathPacer();
          return;
        case 'cycle_element':
          cycleElementWithBurst();
          return;
        case 'scroll_next':
          scrollToGuideStop(activeChapterIndex + 1);
          return;
        case 'trigger_hub_spark': {
          const btnDraw = document.getElementById('btnDrawNewReflection');
          const section = document.getElementById('sanctuary-reflection');
          if (section) section.scrollIntoView({ behavior: 'smooth', block: 'center' });
          if (btnDraw) btnDraw.click();
          dealSpark();
          return;
        }
        case 'open_theater':
          hideWhisper(false);
          if (window.sanctuaryCinema && typeof window.sanctuaryCinema.toggleTheater === 'function') {
            window.sanctuaryCinema.toggleTheater(true);
          } else {
            window.location.href = 'index.html?theater=living';
          }
          return;
        case 'open_flyer':
          hideWhisper(false);
          if (window.sanctuaryCinema && typeof window.sanctuaryCinema.openInviteFlyer === 'function') {
            window.sanctuaryCinema.openInviteFlyer();
          } else {
            window.location.href = 'index.html#open-mic';
          }
          return;
        case 'open_dossier':
          hideWhisper(false);
          if (typeof window.openFunderDossierModal === 'function') {
            window.openFunderDossierModal();
          } else {
            window.location.href = 'index.html#sponsorship';
          }
          return;
        case 'open_zeffy':
          hideWhisper(false);
          if (typeof window.openZeffyModal === 'function') {
            window.openZeffyModal();
          } else {
            window.location.href = 'members.html';
          }
          return;
        case 'open_pause':
          hideWhisper(false);
          if (window.sanctuaryPauseBooth && typeof window.sanctuaryPauseBooth.open === 'function') {
            window.sanctuaryPauseBooth.open();
          } else if (typeof window.openPauseModal === 'function') {
            window.openPauseModal();
          } else {
            startBreathPacer();
          }
          return;
        case 'open_hub':
          window.location.href = 'community-hub.html';
          return;
        case 'open_hub_sparks':
          if (currentPage === 'community-hub') {
            const sparksEl = document.getElementById('sanctuary-reflection');
            if (sparksEl) sparksEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          } else {
            window.location.href = 'community-hub.html#sanctuary-reflection';
          }
          return;
        default:
          return;
      }
    }

    function showCard({
      kicker = 'ECHO GUIDE',
      text = '',
      actionType = 'breathe',
      actionLabel = '🌬️ Breathe',
      includeDrawSpark = true,
      showNext = true,
      isSpark = false,
      compact = false,
      durationMs = 11500
    } = {}) {
      if (!whisperBubble || !whisperTextEl) return;
      if (isBreathing) stopBreathPacer(false);

      whisperBubble.classList.toggle('is-spark-card', Boolean(isSpark));
      whisperBubble.classList.toggle('is-compact-whisper', Boolean(compact));
      if (whisperKicker) whisperKicker.textContent = kicker.replace(/^✦\s*/, '');
      whisperTextEl.textContent = String(text || '').trim();
      if (guideNextBtn) {
        guideNextBtn.hidden = Boolean(compact) || !showNext || pageChapters.length <= 1;
      }

      if (whisperActionsEl) {
        whisperActionsEl.innerHTML = '';

        if (!compact) {
          if (includeDrawSpark) {
            const sparkBtn = document.createElement('button');
            sparkBtn.type = 'button';
            sparkBtn.className = 'echo-whisper-pill echo-whisper-pill--primary';
            sparkBtn.textContent = '✨ Draw a Spark';
            sparkBtn.addEventListener('click', (e) => {
              e.stopPropagation();
              guideMuted = false;
              dealSpark();
            });
            whisperActionsEl.appendChild(sparkBtn);
          }

          if (actionType && actionLabel) {
            const primaryPill = document.createElement('button');
            primaryPill.type = 'button';
            primaryPill.className = includeDrawSpark
              ? 'echo-whisper-pill'
              : 'echo-whisper-pill echo-whisper-pill--primary';
            primaryPill.textContent = actionLabel;
            primaryPill.addEventListener('click', (e) => {
              e.stopPropagation();
              runCardAction(actionType);
            });
            whisperActionsEl.appendChild(primaryPill);
          }
        }
      }

      positionWhisperBubble();
      whisperBubble.classList.add('is-visible');
      resetWhisperAutoClose(durationMs);
    }

    function showGuideChapter(chapter, idx, manual = false) {
      if (!chapter) return;
      activeChapterIndex = idx;
      lastShownChapterId = chapter.id;
      landNearHelpfulTarget(chapter);
      const stepTag = pageChapters.length > 1 ? ` (${idx + 1}/${pageChapters.length})` : '';
      const useCompact = !manual;
      showCard({
        kicker: `✦ ECHO • ${chapter.topic}${stepTag}`,
        text: chapter.text,
        actionType: chapter.actionType,
        actionLabel: chapter.actionLabel,
        includeDrawSpark: true,
        showNext: pageChapters.length > 1,
        compact: useCompact,
        durationMs: manual ? 14000 : 8000
      });
    }

    function dealSpark() {
      guideMuted = false;
      const spark = SPARK_DECK[sparkCursor % SPARK_DECK.length];
      sparkCursor += 1;
      spawnStardustBurst(7);
      showCard({
        kicker: spark.kicker,
        text: spark.text,
        actionType: spark.actionType,
        actionLabel: spark.actionLabel,
        includeDrawSpark: true,
        showNext: pageChapters.length > 1,
        isSpark: true,
        durationMs: 12000
      });
    }

    function detectVisibleChapterIndex() {
      const viewportAnchor = window.innerHeight * 0.4;
      let bestIdx = 0;
      let bestScore = Infinity;

      for (let i = 0; i < pageChapters.length; i += 1) {
        const el = document.querySelector(pageChapters[i].selector);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.height === 0) continue;
        // Prefer sections actively spanning the middle-upper viewport
        if (rect.top <= viewportAnchor && rect.bottom >= viewportAnchor) {
          return i;
        }
        const dist = Math.abs(rect.top - viewportAnchor);
        if (dist < bestScore) {
          bestScore = dist;
          bestIdx = i;
        }
      }
      return bestIdx;
    }

    function setupScrollGuide() {
      const evaluateScrollChapter = () => {
        if (isBreathing || isDraggingSprite || isBubbleHovered) return;
        const idx = detectVisibleChapterIndex();
        const chapter = pageChapters[idx];
        if (!chapter || chapter.id === lastShownChapterId) return;
        const now = Date.now();
        if (now - lastAutoGuideAt < 1800) return;

        lastAutoGuideAt = now;
        // Always glide & perch on the active section's key landmark as you scroll
        if (guideMuted) {
          activeChapterIndex = idx;
          lastShownChapterId = chapter.id;
          landNearHelpfulTarget(chapter);
          return;
        }
        spawnStardustBurst(4);
        showGuideChapter(chapter, idx, false);
      };

      window.addEventListener(
        'scroll',
        () => {
          if (isBreathing) return;
          clearTimeout(scrollSettleTimer);
          scrollSettleTimer = setTimeout(evaluateScrollChapter, 320);
        },
        { passive: true }
      );
    }

    function stopBreathPacer(showSettledNote = false) {
      if (breathCancelFn) {
        breathCancelFn();
        breathCancelFn = null;
      }
      if (breathRaf) {
        cancelAnimationFrame(breathRaf);
        breathRaf = null;
      }
      isBreathing = false;
      if (actor) {
        actor.classList.remove('is-breathing');
        actor.style.removeProperty('--breath-scale');
      }
      if (breathBadge) breathBadge.hidden = true;
      if (showSettledNote) {
        showCard({
          kicker: '✦ ECHO • SETTLED',
          text: 'Three slow rounds done — notice how much softer your shoulders sit right now. Ready whenever you want to keep scrolling ✨',
          actionType: 'scroll_next',
          actionLabel: '👇 Keep Walking',
          includeDrawSpark: true,
          showNext: pageChapters.length > 1,
          durationMs: 7500
        });
      }
    }

    function startBreathPacer() {
      if (Date.now() < starChaseUntil && starChaseTarget && !prefersReducedMotion) {
        clearPerch();
        posX += (starChaseTarget.x - posX) * 0.34;
        posY += (starChaseTarget.y - posY) * 0.34;
        if (Date.now() - lastTrailAt > 26) {
          lastTrailAt = Date.now();
          spawnTrailMote(posX, posY, (starChaseTarget.x - posX) * 0.08, (starChaseTarget.y - posY) * 0.08, true);
        }
      } else if (isBreathing) {
        stopBreathPacer(false);
        return;
      }
      hideWhisper(false);
      isBreathing = true;
      if (actor) actor.classList.add('is-breathing');
      if (breathBadge) breathBadge.hidden = false;

      const phases = [
        { label: 'Inhale slowly', durationMs: 4000, fromScale: 1.0, toScale: 1.72 },
        { label: 'Hold soft', durationMs: 4000, fromScale: 1.72, toScale: 1.75 },
        { label: 'Exhale warm', durationMs: 6000, fromScale: 1.75, toScale: 1.0 }
      ];
      const totalRounds = 3;
      const roundDuration = phases.reduce((sum, p) => sum + p.durationMs, 0);
      const startTime = performance.now();
      let cancelled = false;
      breathCancelFn = () => { cancelled = true; };

      function stepBreath(now) {
        if (cancelled || !isBreathing) return;
        const elapsed = now - startTime;
        const roundIdx = Math.floor(elapsed / roundDuration);
        if (roundIdx >= totalRounds) {
          stopBreathPacer(true);
          return;
        }

        let withinRound = elapsed % roundDuration;
        let phase = phases[0];
        for (const candidate of phases) {
          if (withinRound < candidate.durationMs) {
            phase = candidate;
            break;
          }
          withinRound -= candidate.durationMs;
        }

        const progress = Math.min(1, withinRound / phase.durationMs);
        const eased = 0.5 - Math.cos(progress * Math.PI) / 2;
        const scale = phase.fromScale + (phase.toScale - phase.fromScale) * eased;
        const secsLeft = Math.max(1, Math.ceil((phase.durationMs - withinRound) / 1000));

        if (actor && !prefersReducedMotion) {
          actor.style.setProperty('--breath-scale', scale.toFixed(3));
        }
        if (breathPhaseEl) breathPhaseEl.textContent = phase.label;
        if (breathCountEl) breathCountEl.textContent = `${secsLeft}s • ${roundIdx + 1}/${totalRounds}`;

        breathRaf = requestAnimationFrame(stepBreath);
      }

      breathRaf = requestAnimationFrame(stepBreath);
    }

    function cycleElementWithBurst() {
      guideMuted = false;
      const current = document.body.getAttribute('data-element') || 'fire';
      const idx = ELEMENTS.indexOf(current);
      const next = ELEMENTS[(idx + 1) % ELEMENTS.length];
      if (typeof window.switchElementTheme === 'function') {
        window.switchElementTheme(next, true);
      } else {
        document.body.setAttribute('data-element', next);
      }
      if (window.sanctuaryCinema && typeof window.sanctuaryCinema.selectTheaterElement === 'function' && document.body.classList.contains('cinema-theater-mode')) {
        window.sanctuaryCinema.selectTheaterElement(next);
      }
      spawnStardustBurst(14);
      const meta = ELEMENT_META[next] || ELEMENT_META.fire;
      showCard({
        kicker: `✦ ECHO • ${meta.label.toUpperCase()}`,
        text: `${meta.emoji} Swapped the room energy to ${meta.label} — ${meta.vibe}. Scroll down whenever you're ready ✨`,
        actionType: 'breathe',
        actionLabel: '🌬️ Breathe Here',
        includeDrawSpark: true,
        showNext: pageChapters.length > 1,
        durationMs: 7000
      });
    }

    if (guideNextBtn) {
      guideNextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        guideMuted = false;
        scrollToGuideStop(activeChapterIndex + 1);
      });
    }

    if (whisperClose) {
      whisperClose.addEventListener('click', (e) => {
        e.stopPropagation();
        hideWhisper(true);
      });
    }

    if (whisperBubble) {
      whisperBubble.addEventListener('mouseenter', () => { isBubbleHovered = true; });
      whisperBubble.addEventListener('mouseleave', () => {
        isBubbleHovered = false;
        if (whisperBubble.classList.contains('is-visible')) resetWhisperAutoClose(6500);
      });
      whisperBubble.addEventListener('click', (e) => {
        if (!whisperBubble.classList.contains('is-compact-whisper')) return;
        if (e.target.closest('button')) return;
        const chapter = pageChapters[activeChapterIndex];
        if (chapter) showGuideChapter(chapter, activeChapterIndex, true);
      });
    }

    if (breathStopBtn) {
      breathStopBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        stopBreathPacer(false);
      });
    }

    // Draggable + Flick/Toss Physics + Medallion Bullseye + single-tap + double-tap
    const GENTLE_TOSS_LINES = [
      'Wheee — soft landing! 🌬️',
      'Ooh, gentle breeze vibes ✨',
      'Floating right where you need me.'
    ];
    const FAST_TOSS_LINES = [
      'WHOA!! I dropped my stardust! 😂',
      '10/10 launch — do it again! 🚀',
      'Wheeee! Catch me if you can! ✨',
      'Okayyy Olympic arm!! 😆'
    ];
    const WALL_SFX = ['PAUSE!', 'PEACE!', 'LIGHT!', 'EXHALE!', 'RELEASE!'];
    const CARD_SFX = ['FREEDOM!', 'LOVE!', 'EXPRESSION!', 'BREATHE!', 'HOME!', 'JOY!', 'CREATE!', 'REST!', 'BELONG!'];
    const BULLSEYE_SFX = ['HOME WITHIN!! ✨', 'FREEDOM!!', 'PURE LOVE!! ✨'];

    function pickRandom(arr) {
      return arr[Math.floor(Math.random() * arr.length)];
    }

    function spawnMangaImpact(x, y, sfxText, isBig) {
      if (prefersReducedMotion) return;
      const cx = Math.max(24, Math.min(window.innerWidth - 24, x));
      const cy = Math.max(40, Math.min(window.innerHeight - 24, y));

      // Sharp jagged comic starburst flash
      const burst = document.createElement('span');
      burst.className = 'echo-manga-burst' + (isBig ? ' is-big' : '');
      burst.style.left = `${cx}px`;
      burst.style.top = `${cy}px`;
      burst.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 45)}deg`);
      document.body.appendChild(burst);
      setTimeout(() => burst.remove(), 380);

      // Tilted manga onomatopoeia SFX text
      if (sfxText) {
        const sfx = document.createElement('span');
        sfx.className = 'echo-manga-sfx' + (isBig ? ' is-big' : '');
        sfx.textContent = sfxText;
        sfx.style.left = `${cx}px`;
        sfx.style.top = `${Math.max(36, cy - 16)}px`;
        sfx.style.setProperty('--sfx-tilt', `${Math.round((Math.random() - 0.5) * 26)}deg`);
        document.body.appendChild(sfx);
        setTimeout(() => sfx.remove(), 620);
      }
    }

    function spawnMangaSpeedLine(cx, cy, vx, vy) {
      if (prefersReducedMotion) return;
      const angle = (Math.atan2(vy, vx) * 180) / Math.PI;
      const perp = ((Math.random() - 0.5) * 32);
      const rad = ((angle + 90) * Math.PI) / 180;
      const line = document.createElement('span');
      line.className = 'echo-manga-speedline';
      line.style.left = `${cx + Math.cos(rad) * perp}px`;
      line.style.top = `${cy + Math.sin(rad) * perp}px`;
      line.style.setProperty('--line-angle', `${angle.toFixed(1)}deg`);
      document.body.appendChild(line);
      setTimeout(() => line.remove(), 260);
    }

    const BOUNCE_CARD_SELECTOR = [
      '.home-season-card',
      '.home-pledge-card',
      '.method-card',
      '.clubhouse-station-card',
      '.grantmaker-strip-card',
      '.sanctuary-app-card',
      '.rk-card',
      '.hub-latest-drop',
      '.triptych-frame'
    ].join(', ');

    function checkCardBounce() {
      const rEcho = 24;
      const ex = posX + 26;
      const ey = posY + 26;
      const cards = document.querySelectorAll(BOUNCE_CARD_SELECTOR);
      for (const card of cards) {
        const rect = card.getBoundingClientRect();
        if (rect.width < 80 || rect.height < 60 || rect.bottom < 0 || rect.top > window.innerHeight) continue;
        // Skip huge full-width wrappers if Echo is deeply inside them
        if (rect.width > window.innerWidth * 0.96 && rect.height > window.innerHeight * 0.72) continue;
        const nearX = Math.max(rect.left, Math.min(ex, rect.right));
        const nearY = Math.max(rect.top, Math.min(ey, rect.bottom));
        const dx = ex - nearX;
        const dy = ey - nearY;
        const dist = Math.hypot(dx, dy);
        if (dist <= rEcho && dist >= 0) {
          // Only bounce when touching the outer rim (never trap Echo inside)
          const insideX = ex > rect.left + 10 && ex < rect.right - 10;
          const insideY = ey > rect.top + 10 && ey < rect.bottom - 10;
          if (insideX && insideY) continue;

          if (Math.abs(dx) > Math.abs(dy)) {
            tossVx = (dx >= 0 ? Math.abs(tossVx) : -Math.abs(tossVx)) * 0.84;
            if (Math.abs(tossVx) < 4) tossVx = dx >= 0 ? 5.2 : -5.2;
          } else {
            tossVy = (dy >= 0 ? Math.abs(tossVy) : -Math.abs(tossVy)) * 0.84;
            if (Math.abs(tossVy) < 4) tossVy = dy >= 0 ? 5.2 : -5.2;
          }

          card.classList.remove('echo-card-hit');
          void card.offsetWidth;
          card.classList.add('echo-card-hit');
          setTimeout(() => card.classList.remove('echo-card-hit'), 320);

          return { ix: nearX, iy: nearY };
        }
      }
      return null;
    }

    function triggerBouncePop() {
      if (!actor) return;
      actor.classList.remove('is-bouncing');
      void actor.offsetWidth;
      actor.classList.add('is-bouncing');
      if (bouncePopTimer) clearTimeout(bouncePopTimer);
      bouncePopTimer = setTimeout(() => actor.classList.remove('is-bouncing'), 340);
    }

    function playEchoBounceTick(speed) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!tossAudioCtx) tossAudioCtx = new AC();
        if (tossAudioCtx.state !== 'running') return;
        const now = tossAudioCtx.currentTime;
        const osc = tossAudioCtx.createOscillator();
        const gain = tossAudioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520 + Math.min(260, speed * 12), now);
        osc.frequency.exponentialRampToValueAtTime(340, now + 0.09);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.032, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
        osc.connect(gain);
        gain.connect(tossAudioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
      } catch (_) {}
    }

    function playEchoBullseyeChime() {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!tossAudioCtx) tossAudioCtx = new AC();
        if (tossAudioCtx.state === 'suspended') tossAudioCtx.resume().catch(() => {});
        const now = tossAudioCtx.currentTime;
        [432, 648, 864].forEach((freq, idx) => {
          const osc = tossAudioCtx.createOscillator();
          const gain = tossAudioCtx.createGain();
          const t0 = now + idx * 0.065;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t0);
          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.linearRampToValueAtTime(0.052, t0 + 0.025);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.95);
          osc.connect(gain);
          gain.connect(tossAudioCtx.destination);
          osc.start(t0);
          osc.stop(t0 + 1.0);
        });
      } catch (_) {}
    }

    function findTossBullseyeTarget() {
      const ex = posX + 26;
      const ey = posY + 26;
      const candidates = [
        { sel: '#hero-emblem-img', label: 'Direct hit on the Sacred Medallion — peace unlocked!' },
        { sel: '#hubMakeWishBtn', label: 'Bullseye! Make a wish!' },
        { sel: '.nav-emblem', label: 'Swish!! Right through the Sanctuary Emblem!' }
      ];
      for (const c of candidates) {
        const el = document.querySelector(c.sel);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 20 || r.height < 20 || r.bottom < 0 || r.top > window.innerHeight) continue;
        const cx = r.left + r.width * 0.5;
        const cy = r.top + r.height * 0.5;
        const hitRadius = Math.max(36, Math.min(r.width, r.height) * 0.55);
        if (Math.hypot(ex - cx, ey - cy) <= hitRadius) {
          return { cx, cy, label: c.label };
        }
      }
      return null;
    }

    function triggerEchoBullseye(message, cx, cy) {
      triggerBouncePop();
      spawnStardustBurst(18);
      spawnMangaImpact(cx, cy, pickRandom(BULLSEYE_SFX), true);
      playEchoBullseyeChime();
      if (navigator.vibrate) { try { navigator.vibrate([18, 30, 24]); } catch (_) {} }
      const ring = document.createElement('span');
      ring.className = 'echo-easter-ring';
      ring.style.left = `${cx}px`;
      ring.style.top = `${cy}px`;
      document.body.appendChild(ring);
      setTimeout(() => ring.remove(), 950);
      showCard({
        kicker: 'ECHO • BULLSEYE 🎯',
        text: message,
        compact: true,
        durationMs: 3600
      });
    }

    if (spriteBtn && actor) {
      let dragStartX = 0;
      let dragStartY = 0;
      let dragOrigX = 0;
      let dragOrigY = 0;

      spriteBtn.addEventListener('mouseenter', () => { isHovered = true; });
      spriteBtn.addEventListener('mouseleave', () => { isHovered = false; });

      spriteBtn.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        clearPerch();
        isTossing = false;
        tossVx = 0;
        tossVy = 0;
        actor.classList.remove('is-tossing');
        isDraggingSprite = true;
        pointerMovedDuringDrag = false;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        dragOrigX = posX;
        dragOrigY = posY;
        dragSamples = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
        actor.classList.add('is-dragging');
        spriteBtn.setPointerCapture(e.pointerId);
      });

      spriteBtn.addEventListener('pointermove', (e) => {
        if (!isDraggingSprite || isBreathing) return;
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        if (Math.hypot(dx, dy) > 6) pointerMovedDuringDrag = true;
        if (pointerMovedDuringDrag) {
          posX = Math.min(window.innerWidth - 62, Math.max(12, dragOrigX + dx));
          posY = Math.min(window.innerHeight - 68, Math.max(70, dragOrigY + dy));
          targetX = posX;
          targetY = posY;
          const nowTs = performance.now();
          dragSamples.push({ x: e.clientX, y: e.clientY, t: nowTs });
          while (dragSamples.length > 6 || (dragSamples.length > 2 && nowTs - dragSamples[0].t > 120)) {
            dragSamples.shift();
          }
          spawnTrailMote(posX, posY, dx * 0.05, dy * 0.05);
        }
      });

      const finishSpritePointer = (e) => {
        if (!isDraggingSprite) return;
        isDraggingSprite = false;
        actor.classList.remove('is-dragging');
        try { spriteBtn.releasePointerCapture(e.pointerId); } catch (_) {}
      };

      spriteBtn.addEventListener('pointerup', (e) => {
        const wasDrag = pointerMovedDuringDrag;
        finishSpritePointer(e);
        if (wasDrag) {
          if (!prefersReducedMotion && dragSamples.length >= 2) {
            const first = dragSamples[0];
            const last = dragSamples[dragSamples.length - 1];
            const dt = Math.max(16, last.t - first.t);
            const rawVx = ((last.x - first.x) / dt) * 16.6;
            const rawVy = ((last.y - first.y) / dt) * 16.6;
            const rawSpeed = Math.hypot(rawVx, rawVy);
            if (rawSpeed > 2.4) {
              const cap = 26;
              const scale = rawSpeed > cap ? cap / rawSpeed : 1;
              tossVx = rawVx * scale;
              tossVy = rawVy * scale;
              isTossing = true;
              actor.classList.add('is-tossing');
              if (Date.now() - lastTossWhisperAt > 2800 && !isBreathing) {
                lastTossWhisperAt = Date.now();
                const pool = rawSpeed >= 14 ? FAST_TOSS_LINES : GENTLE_TOSS_LINES;
                showCard({
                  kicker: rawSpeed >= 14 ? 'ECHO • WHEEEE!' : 'ECHO • DRIFTING',
                  text: pool[Math.floor(Math.random() * pool.length)],
                  compact: true,
                  durationMs: 2600
                });
              }
            }
          }
          return;
        }
        if (Date.now() < starChaseUntil && starChaseTarget && !prefersReducedMotion) {
        clearPerch();
        posX += (starChaseTarget.x - posX) * 0.34;
        posY += (starChaseTarget.y - posY) * 0.34;
        if (Date.now() - lastTrailAt > 26) {
          lastTrailAt = Date.now();
          spawnTrailMote(posX, posY, (starChaseTarget.x - posX) * 0.08, (starChaseTarget.y - posY) * 0.08, true);
        }
      } else if (isBreathing) {
          stopBreathPacer(false);
          return;
        }
        if (tapTimer) {
          clearTimeout(tapTimer);
          tapTimer = null;
          cycleElementWithBurst();
        } else {
          tapTimer = setTimeout(() => {
            tapTimer = null;
            guideMuted = false;
            const visibleIdx = detectVisibleChapterIndex();
            const chapter = pageChapters[visibleIdx];
            const alreadyShowingCurrent =
              whisperBubble &&
              whisperBubble.classList.contains('is-visible') &&
              chapter &&
              lastShownChapterId === chapter.id;
            if (alreadyShowingCurrent || !chapter) {
              dealSpark();
            } else {
              spawnStardustBurst(6);
              showGuideChapter(chapter, visibleIdx, true);
            }
          }, 235);
        }
      });
      spriteBtn.addEventListener('pointercancel', finishSpritePointer);
    }

    document.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape') {
          if (Date.now() < starChaseUntil && starChaseTarget && !prefersReducedMotion) {
        clearPerch();
        posX += (starChaseTarget.x - posX) * 0.34;
        posY += (starChaseTarget.y - posY) * 0.34;
        if (Date.now() - lastTrailAt > 26) {
          lastTrailAt = Date.now();
          spawnTrailMote(posX, posY, (starChaseTarget.x - posX) * 0.08, (starChaseTarget.y - posY) * 0.08, true);
        }
      } else if (isBreathing) {
            e.stopPropagation();
            stopBreathPacer(false);
          } else if (whisperBubble && whisperBubble.classList.contains('is-visible')) {
            e.stopPropagation();
            hideWhisper(true);
          }
        }
      },
      true
    );

    if (!rafId) rafId = requestAnimationFrame(tickFlight);
    setupScrollGuide();

    // Open gently on the side once the visitor settles onto the first visible section
    setTimeout(() => {
      if (document.visibilityState !== 'visible' || guideMuted || isBreathing) return;
      if (whisperBubble && whisperBubble.classList.contains('is-visible')) return;
      const idx = detectVisibleChapterIndex();
      lastAutoGuideAt = Date.now();
      showGuideChapter(pageChapters[idx], idx, false);
    }, 2400);

    window.sanctuaryEcho = {
      dealSpark,
      open: dealSpark,
      close: () => hideWhisper(true),
      whisper: (text, durationMs) => showCard({ text, durationMs }),
      guideTo: scrollToGuideStop,
      breathe: startBreathPacer,
      stopBreath: () => stopBreathPacer(false),
      cycleElement: cycleElementWithBurst,
      chaseStarPoint: (x, y, durationMs = 900) => {
        starChaseTarget = {
          x: Math.min(window.innerWidth - 62, Math.max(12, x - 26)),
          y: Math.min(window.innerHeight - 68, Math.max(70, y - 26))
        };
        starChaseUntil = Date.now() + durationMs;
      },
      burst: (count = 10) => spawnStardustBurst(count)
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initEcho);
  } else {
    initEcho();
  }
})();
