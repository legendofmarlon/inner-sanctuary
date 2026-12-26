/**
 * Inner Sanctuary — The "Home Within" Pledge Controller (v1.0)
 * Interactive 10-second personal commitment rooted in inner peace,
 * freedom from worry & lack, and freedom to create & love.
 */
(function () {
  'use strict';

  const STORE_KEY = 'sanctuary_home_within_pledge_v1';

  function initCollageShift() {
    const wrap = document.getElementById('homePledgeCollage');
    if (!wrap || window.innerWidth <= 1180) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const tiles = Array.from(wrap.querySelectorAll('.pledge-collage-tile'));
    if (tiles.length < 4) return;
    const pool = [
      { src: 'images/founders-teshia-marlon.jpg', pos: 'center 35%' },
      { src: 'images/openmic/dec10-unplugged-hearth-circle-wide.jpg', pos: 'center 48%' },
      { src: 'images/openmic/dec10-unplugged-teshia-djembe-groove.jpg', pos: 'center 6%' },
      { src: 'images/openmic/community-sanctuary-family.jpg', pos: 'center 36%' },
      { src: 'images/openmic/dec10-unplugged-acoustic-quartet.jpg', pos: 'center 38%' },
      { src: 'images/openmic/dec10-unplugged-guitar-trio-hearth.jpg', pos: 'center 42%' },
      { src: 'images/openmic/dec10-unplugged-teshia-djembe-joy.jpg', pos: 'center 18%' },
      { src: 'images/openmic/openmic-nov15-spoken-word-circle.jpg', pos: 'center 36%' },
      { src: 'images/openmic/openmic-nov15-acoustic-duo-harmony.jpg', pos: 'center 32%' },
      { src: 'images/openmic/openmic-community-joy.jpg', pos: 'center 30%' }
    ];
    let step = 0;
    let nextIdx = 4;
    window.setInterval(() => {
      if (document.hidden || window.innerWidth <= 1180) return;
      const tile = tiles[step % tiles.length];
      const next = pool[nextIdx % pool.length];
      const img = tile.querySelector('img');
      if (!img) return;
      tile.classList.add('is-swapping');
      window.setTimeout(() => {
        img.src = next.src;
        img.style.objectPosition = next.pos;
        tile.classList.remove('is-swapping');
      }, 620);
      step += 1;
      nextIdx += 1;
    }, 3600);
  }

  function init() {
    initCollageShift();
    const formWrap = document.getElementById('homePledgeFormWrap');
    const certWrap = document.getElementById('homePledgeCert');
    const nameInput = document.getElementById('homePledgeName');
    const cityInput = document.getElementById('homePledgeCity');
    const submitBtn = document.getElementById('homePledgeSubmit');
    const copyBtn = document.getElementById('homePledgeCopyBtn');
    const editBtn = document.getElementById('homePledgeEditBtn');
    const certName = document.getElementById('homePledgeCertName');
    const certAnchor = document.getElementById('homePledgeCertAnchor');
    const anchors = document.querySelectorAll('.home-pledge-anchor');

    if (!formWrap || !certWrap || !submitBtn) return;

    let selectedAnchor = anchors[0] ? anchors[0].dataset.pledgeAnchor : '✨ Free to Create, Love & Be Myself';

    const phrases = document.querySelectorAll('.pledge-phrase[data-lit-for]');
    function highlightPhrase(anchorVal) {
      phrases.forEach((p) => {
        p.classList.toggle('is-lit', p.dataset.litFor === anchorVal);
      });
    }

    anchors.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedAnchor = btn.dataset.pledgeAnchor || selectedAnchor;
        anchors.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        highlightPhrase(selectedAnchor);
      });
      btn.addEventListener('mouseenter', () => {
        highlightPhrase(btn.dataset.pledgeAnchor || selectedAnchor);
      });
      btn.addEventListener('mouseleave', () => {
        highlightPhrase(selectedAnchor);
      });
    });

    function showCert(data) {
      const displayWho = data.city ? `${data.name} • ${data.city}` : data.name;
      if (certName) certName.textContent = displayWho;
      if (certAnchor) certAnchor.textContent = data.anchor;
      formWrap.classList.add('home-pledge-is-hidden');
      certWrap.classList.add('is-shown');
    }

    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (saved && saved.name) showCert(saved);
    } catch (_) {}

    const section = document.getElementById('home-within-pledge');
    if (section && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            section.classList.add('is-in');
            io.unobserve(section);
          }
        });
      }, { threshold: 0.2 });
      io.observe(section);
    } else if (section) {
      section.classList.add('is-in');
    }

    submitBtn.addEventListener('click', (ev) => {
      const ring = document.createElement('span');
      ring.className = 'home-pledge-burst-ring';
      ring.style.left = (ev.clientX || window.innerWidth / 2) + 'px';
      ring.style.top = (ev.clientY || window.innerHeight / 2) + 'px';
      document.body.appendChild(ring);
      window.setTimeout(() => ring.remove(), 1000);
      const rawName = (nameInput ? nameInput.value : '').trim();
      const rawCity = (cityInput ? cityInput.value : '').trim();
      const data = {
        name: rawName || 'Sanctuary Neighbor',
        city: rawCity,
        anchor: selectedAnchor
      };
      try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch (_) {}
      showCert(data);

      if (window.sanctuaryEcho) {
        if (typeof window.sanctuaryEcho.burst === 'function') window.sanctuaryEcho.burst(18);
        if (typeof window.sanctuaryEcho.whisper === 'function') {
          window.sanctuaryEcho.whisper('Home was never missing — it is already within you. Welcome back. 🕊️', 5600);
        }
      }
    });

    if (editBtn) {
      editBtn.addEventListener('click', () => {
        certWrap.classList.remove('is-shown');
        formWrap.classList.remove('home-pledge-is-hidden');
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        let saved = { name: 'I', anchor: selectedAnchor };
        try { saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null') || saved; } catch (_) {}
        const msg = `I claimed my Sanctuary Pledge (${saved.anchor}) — remembering home is already within me. Free from worry, free to create & love. @ourinnersanctuary innersanctuarywellnessfoundation.org`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(msg).then(() => {
            copyBtn.textContent = '✓ Copied to Share!';
            window.setTimeout(() => { copyBtn.textContent = '📋 Copy & Share'; }, 2000);
          }).catch(() => {});
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
