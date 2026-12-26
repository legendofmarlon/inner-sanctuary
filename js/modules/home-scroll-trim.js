/**
 * Inner Sanctuary — Homepage Calm Scroll Trim (v1.0)
 * Groups secondary lower sections behind 3 clean expandable chapter bars.
 * Automatically expands if a visitor jumps via #hash link.
 * Zero content lost, zero layout thrash, mobile-safe.
 */
(function () {
  'use strict';

  const GROUPS = [
    {
      id: 'archive',
      kicker: '✦ Inside Past Gatherings',
      title: 'Living Color Reel, Photo Archive & Past Open Mics',
      openLabel: 'Explore Archive',
      closeLabel: 'Hide Archive',
      sections: ['sanctuary-cinema-reel', 'openmic-photo-wheel', 'open-mic']
    },
    {
      id: 'vision',
      kicker: '✦ Where We’re Growing',
      title: 'Future Horizons & Community Sponsorship Tiers',
      openLabel: 'View Vision & Tiers',
      closeLabel: 'Hide Vision & Tiers',
      sections: ['horizons', 'sponsorship']
    }
  ];

  function init() {
    const controllers = {};

    GROUPS.forEach((group) => {
      const els = group.sections
        .map((id) => document.getElementById(id))
        .filter(Boolean);
      if (!els.length) return;

      const anchor = els[0];
      if (document.getElementById('homeTrimDoor-' + group.id)) return;

      const door = document.createElement('div');
      door.id = 'homeTrimDoor-' + group.id;
      door.className = 'home-trim-door';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'home-trim-btn';
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-controls', group.sections.join(' '));
      btn.innerHTML = `
        <span class="home-trim-meta">
          <span class="home-trim-kicker">${group.kicker}</span>
          <span class="home-trim-title">${group.title}</span>
        </span>
        <span class="home-trim-pill">
          <span class="home-trim-label">${group.openLabel}</span>
          <span class="home-trim-caret" aria-hidden="true">▾</span>
        </span>
      `;
      door.appendChild(btn);
      anchor.parentNode.insertBefore(door, anchor);

      const labelEl = btn.querySelector('.home-trim-label');

      const setOpen = (open) => {
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (labelEl) labelEl.textContent = open ? group.closeLabel : group.openLabel;
        els.forEach((el) => {
          el.classList.toggle('home-trim-collapsed', !open);
          el.classList.toggle('home-trim-open', open);
        });
      };

      setOpen(false);
      btn.addEventListener('click', () => {
        setOpen(btn.getAttribute('aria-expanded') !== 'true');
      });

      group.sections.forEach((id) => {
        controllers[id] = setOpen;
      });
    });

    // Auto-open group when navigating via #hash link (initial load or click)
    const openForHash = (rawHash) => {
      const id = (rawHash || '').replace(/^#/, '');
      if (!id || !controllers[id]) return;
      controllers[id](true);
      const target = document.getElementById(id);
      if (target) {
        window.setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
      }
    };

    if (window.location.hash) openForHash(window.location.hash);
    window.addEventListener('hashchange', () => openForHash(window.location.hash));
    document.addEventListener('click', (ev) => {
      const link = ev.target && ev.target.closest ? ev.target.closest('a[href^="#"]') : null;
      if (!link) return;
      const hash = link.getAttribute('href');
      if (hash && controllers[hash.slice(1)]) {
        controllers[hash.slice(1)](true);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
