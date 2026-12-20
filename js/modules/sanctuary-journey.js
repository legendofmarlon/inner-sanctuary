/**
 * Inner Sanctuary Wellness Foundation — Seamless Room-to-Room Journey
 * Connects Home -> About -> Community Hub -> Members as one cohesive walk.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'sanctuary_visited_rooms_v1';

  const ROOMS = [
    {
      key: 'home',
      label: 'Home',
      href: 'index.html',
      match: (p) => p === '/' || p.endsWith('/index.html') || p === '',
      nextEyebrow: '✦ Continue Your Walk',
      nextTitle: 'Meet the Hearts Behind the Room',
      nextDesc: 'See why Teesh & Marlon opened these doors in Santa Ana—and what walking into a gathering actually feels like.',
      nextCta: 'Meet Teesh & Marlon →',
      nextHref: 'about.html'
    },
    {
      key: 'about',
      label: 'About',
      href: 'about.html',
      match: (p) => p.includes('about'),
      nextEyebrow: '✦ What’s Next in 2027',
      nextTitle: 'Explore Rooted & Rising and Voices of SoCal',
      nextDesc: 'See our upcoming February day retreat, March live talent show & FUN-raiser, and our $6,500 Dec 20 birthday campaign.',
      nextCta: 'Explore 2027 Events →',
      nextHref: 'events.html'
    },
    {
      key: 'events',
      label: '2027 Events',
      href: 'events.html',
      match: (p) => p.includes('/events') || p.endsWith('events.html'),
      nextEyebrow: '✦ Step Inside',
      nextTitle: 'Enter the Twilight Clubhouse',
      nextDesc: 'Take a 60-second breath, weave a digital intention bracelet, or draw a Spark inside our interactive community space.',
      nextCta: 'Explore Community Hub →',
      nextHref: 'community-hub.html'
    },
    {
      key: 'hub',
      label: 'Community Hub',
      href: 'community-hub.html',
      match: (p) => p.includes('community-hub'),
      nextEyebrow: '✦ Meet the Circle',
      nextTitle: 'Connect With Neighbors & Performers',
      nextDesc: 'Share a moment on the Circle Feed, browse photos from past open mics, or post as a guest with zero friction.',
      nextCta: 'Visit Members Circle →',
      nextHref: 'members.html'
    },
    {
      key: 'members',
      label: 'Members',
      href: 'members.html',
      match: (p) => p.includes('members'),
      nextEyebrow: '✦ Full Circle',
      nextTitle: 'Pull Up in Person',
      nextDesc: 'Ready to feel the room for real? Check upcoming Orange County gatherings, RSVP on Meetup, or grab a 60-second pause.',
      nextCta: 'Back to Gatherings →',
      nextHref: 'index.html#open-mic'
    }
  ];

  function detectCurrentRoom() {
    const path = (window.location.pathname || '').toLowerCase();
    return ROOMS.find((r) => r.match(path)) || ROOMS[0];
  }

  function recordVisitedRoom(roomKey) {
    let visited = [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) visited = JSON.parse(raw);
      if (!Array.isArray(visited)) visited = [];
    } catch (_) {
      visited = [];
    }
    if (!visited.includes(roomKey)) visited.push(roomKey);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(visited));
    } catch (_) {}
    return new Set(visited);
  }

  function injectJourneyBridge(currentRoom, visitedSet) {
    if (document.getElementById('sanctuaryJourneyBridge')) return;

    const mainEl = document.querySelector('main') || document.body;
    const footerEl = document.querySelector('footer');

    const bridge = document.createElement('section');
    bridge.id = 'sanctuaryJourneyBridge';
    bridge.className = 'sanctuary-journey-bridge';
    bridge.setAttribute('aria-label', 'Continue Your Sanctuary Journey');

    const dotsHtml = ROOMS.map((r) => {
      const isCurrent = r.key === currentRoom.key;
      const isVisited = visitedSet.has(r.key);
      const cls = `sanctuary-journey-dot${isCurrent ? ' is-current' : isVisited ? ' is-visited' : ''}`;
      const prefix = isCurrent ? '● ' : isVisited ? '✓ ' : '';
      return `<a href="${r.href}" class="${cls}">${prefix}${r.label}</a>`;
    }).join('');

    bridge.innerHTML = `
      <div class="sanctuary-journey-card">
        <div class="sanctuary-journey-copy">
          <div class="sanctuary-journey-eyebrow">${currentRoom.nextEyebrow}</div>
          <h2 class="sanctuary-journey-title">${currentRoom.nextTitle}</h2>
          <p class="sanctuary-journey-desc">${currentRoom.nextDesc}</p>
          <div class="sanctuary-journey-dots" aria-label="Sanctuary Rooms Visited">${dotsHtml}</div>
        </div>
        <a href="${currentRoom.nextHref}" class="sanctuary-journey-cta">${currentRoom.nextCta}</a>
      </div>
    `;

    if (footerEl && footerEl.parentNode) {
      footerEl.parentNode.insertBefore(bridge, footerEl);
    } else if (mainEl && mainEl !== document.body) {
      mainEl.appendChild(bridge);
    } else {
      document.body.appendChild(bridge);
    }
  }

  function enableSmoothPageDissolve() {
    document.body.classList.add('sanctuary-journey-ready');
    setTimeout(() => {
      document.body.classList.remove('sanctuary-journey-ready');
    }, 450);
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href]');
      if (!link) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (link.target === '_blank' || link.hasAttribute('download')) return;

      const href = link.getAttribute('href') || '';
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;

      let url;
      try {
        url = new URL(href, window.location.href);
      } catch (_) {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.hash) return;

      e.preventDefault();
      document.body.classList.add('sanctuary-room-leaving');
      setTimeout(() => {
        window.location.href = url.href;
      }, 210);
    });
  }

  function init() {
    const currentRoom = detectCurrentRoom();
    const visitedSet = recordVisitedRoom(currentRoom.key);
    injectJourneyBridge(currentRoom, visitedSet);
    enableSmoothPageDissolve();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
