/**
 * Echo 2.0 Enhancer (Non-destructive companion to echo-spark.js)
 *  - Auto-ducks Echo whenever ANY modal/theater opens (edge-safe, zero loops!)
 *  - Mood-matched spark pills: Calm / Inspire / Create
 *  - 2027 Season quick link inside expanded card
 *  - Playful 3-tap Echo Easter egg pointing to the 3-Knock Sky Vault
 */
(function () {
  'use strict';

  const MOOD_SPARKS = {
    calm: [
      'Unclench your jaw. Drop your shoulders one inch. Nothing is chasing you right now.',
      'One slow exhale makes more room than an hour of overthinking.',
      'You earned a quiet moment without needing a reason or a finished to-do list.'
    ],
    inspire: [
      'The right room doesn’t ask you to shrink or perform — it lets you breathe out loud.',
      'Small honest moments quietly become the stories people remember years from now.',
      'Your warmth changes the temperature of every circle you walk into.'
    ],
    create: [
      'Voices of SoCal is wide open — first-time voices and seasoned legends share the same paid stage.',
      'Don’t wait for perfect. Bring the trembling first page and watch the room hold you.',
      'What would you make this week if nobody was scoring it?'
    ]
  };

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function anyModalOpen() {
    if (document.body.classList.contains('cinema-theater-mode')) return true;
    const ids = ['speakeasyModal', 'labyrinthModal', 'pauseModal', 'zeffyModal', 'funderModal'];
    for (const id of ids) {
      const el = document.getElementById(id);
      if (!el) continue;
      if (el.getAttribute('aria-hidden') === 'false' && el.style.display !== 'none') return true;
      if (el.style.display === 'flex' || el.style.display === 'block') return true;
    }
    return false;
  }

  function initEchoUpgrade() {
    // 1. Safe polling (lightweight 600ms check — zero MutationObserver loop risk!)
    let lastDucked = false;
    setInterval(() => {
      const ducked = anyModalOpen();
      if (ducked !== lastDucked) {
        lastDucked = ducked;
        document.body.classList.toggle('echo-ducked', ducked);
      }
    }, 600);

    // 2. Inject Mood-Matched Spark Pills into #echoWhisperActions
    function mountMoodPills() {
      const actions = document.getElementById('echoWhisperActions');
      const textEl = document.getElementById('echoWhisperText');
      const kickerEl = document.getElementById('echoWhisperKicker');
      if (!actions || !textEl || document.getElementById('echoMoodRow')) return false;

      const row = document.createElement('div');
      row.id = 'echoMoodRow';
      row.className = 'echo-mood-row';
      row.setAttribute('aria-label', 'Mood-matched Echo sparks');

      const moods = [
        { key: 'calm', label: '🌬️ Calm' },
        { key: 'inspire', label: '✨ Inspire' },
        { key: 'create', label: '🔥 Create' }
      ];

      moods.forEach((m) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'echo-mood-pill';
        btn.textContent = m.label;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          row.querySelectorAll('.echo-mood-pill').forEach((b) => b.classList.toggle('is-picked', b === btn));
          if (kickerEl) kickerEl.textContent = `ECHO • ${m.key.toUpperCase()}`;
          textEl.textContent = pick(MOOD_SPARKS[m.key]);
        });
        row.appendChild(btn);
      });

      const eventsLink = document.createElement('a');
      eventsLink.href = 'events.html';
      eventsLink.className = 'echo-mood-pill';
      eventsLink.style.textDecoration = 'none';
      eventsLink.textContent = '🎟️ 2027 Events';
      row.appendChild(eventsLink);

      actions.insertAdjacentElement('afterend', row);
      return true;
    }

    // Retry briefly while echo-spark.js builds its DOM
    let tries = 0;
    const waitTimer = setInterval(() => {
      tries += 1;
      if (mountMoodPills() || tries > 20) clearInterval(waitTimer);
    }, 300);

    // 3. Playful 3-Tap Echo Easter Egg -> points to the 3-Knock Sky Vault
    let tapCount = 0;
    let tapTimer = null;
    document.addEventListener('click', (e) => {
      const orb = e.target.closest('#echoSparkOrb, .echo-spark-orb, .echo-orb-btn');
      if (!orb) return;
      tapCount += 1;
      if (tapTimer) clearTimeout(tapTimer);
      tapTimer = setTimeout(() => { tapCount = 0; }, 900);

      if (tapCount >= 3) {
        tapCount = 0;
        const rect = orb.getBoundingClientRect();
        const ring = document.createElement('span');
        ring.className = 'echo-easter-ring';
        ring.style.left = `${rect.left + rect.width / 2}px`;
        ring.style.top = `${rect.top + rect.height / 2}px`;
        document.body.appendChild(ring);
        setTimeout(() => ring.remove(), 950);

        const textEl = document.getElementById('echoWhisperText');
        const kickerEl = document.getElementById('echoWhisperKicker');
        if (kickerEl) kickerEl.textContent = 'ECHO • SECRET CLUE';
        if (textEl) {
          textEl.textContent =
            'Psst — knock 3 times on the Sacred Medallion in the Community Hub to open The Sky Vault. 🗝️';
        }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initEchoUpgrade);
  } else {
    initEchoUpgrade();
  }
})();
