/**
 * Echo Choreographer — Free-Roaming Scroll Guide & Orbital Spotlight
 * Echo smoothly flies to the most important visible element as you scroll
 * and gently circles around whatever she recommends.
 * Zero pointer interception, zero transform on body, respects reduced motion.
 */
(function () {
  'use strict';

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  // Priority-ordered spotlight targets across the Sanctuary ecosystem
  const SPOTLIGHTS = [
    { sel: '#evZeffyPrimaryCta', label: 'Echo recommends • Support on Zeffy' },
    { sel: '.ev-glance-strip', label: 'Echo recommends • Save the month' },
    { sel: '.ev-talent-spotlight .ev-btn-gold', label: 'Echo recommends • Apply to perform' },
    { sel: '.ev-firstwave-rail', label: 'Echo recommends • Open stage spots' },
    { sel: '.ev-pathway-tabs', label: 'Echo recommends • Choose your path' },
    { sel: '#btnOpenRootedInterest', label: 'Echo recommends • Stay connected' },
    { sel: '#btnOpenRootedCollab', label: 'Echo recommends • Collaborate' },
    { sel: '.ev-vision-media', label: 'Echo loves • The retreat vision' },
    { sel: '#btnOpenPhoenix', label: 'Echo whispers • Future updates' },
    { sel: '#season-2027 .home-season-card--rooted', label: 'Echo highlights • Feb 2027 Retreat' },
    { sel: '#season-2027 .home-season-card--voices', label: 'Echo highlights • Mar 2027 Showcase' },
    { sel: '.hero-manifesto-v2 .hero-cta-group', label: 'Echo invites • Start here' },
    { sel: '#cinemaTheaterToggleBtn', label: 'Echo loves • Enter Theater Mode' },
    { sel: '#btnSpeakeasyNav', label: 'Echo whispers • 3 knocks...' },
    // Newly added Sanctuary landmarks (Grantmakers, Wish Meteors, Flip Cards & Hub Studio)
    { sel: '#homeDec20Ribbon', label: 'Echo highlights • $6,500 Voices campaign' },
    { sel: '.home-grant-hero-bar', label: 'Echo recommends • Grantmakers start here' },
    { sel: '#btnNavFunderDossier', label: 'Echo recommends • Open the glass Grants Hub' },
    { sel: '#for-grantmakers .grantmaker-actions-row', label: 'Echo recommends • Due diligence in 15s' },
    { sel: '#hubMakeWishBtn', label: 'Echo whispers • Tap me for meteors!' },
    { sel: '#hubCalmComposeBtn', label: 'Echo loves • Share a gratitude note' },
    { sel: '#hubCalmStudioTabs', label: 'Echo highlights • Switch studio vibes' },
    { sel: '#clubhouse-constellation', label: 'Echo loves • Put a star in the sky' },
    { sel: '[data-founder-card]', label: 'Echo whispers • Flip the founder photo!' },
    { sel: '.about-contrast-strip', label: 'Echo highlights • Why this room feels different' },
    { sel: '.about-signature-block', label: 'Echo loves • Signed by the founders' },
    { sel: '#winterFrostToggle', label: 'Echo whispers • Toggle winter frost' },
    { sel: '#social-pulse-lounge .hub-latest-drop', label: 'Echo highlights • Latest highlight & reactions' },
    { sel: '#homeTrimDoor-archive', label: 'Echo whispers • Unfold the archive' },
    { sel: '#homeTrimDoor-vision', label: 'Echo highlights • Vision & sponsorships' }
  ];

  function initChoreographer() {
    if (document.getElementById('echoRoamLayer')) return;
    // Skip per-frame getBoundingClientRect() spotlight loop on phones to stop scroll jitter
    if (window.innerWidth <= 768 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) return;

    const layer = document.createElement('div');
    layer.id = 'echoRoamLayer';
    layer.className = 'echo-roam-layer';
    layer.setAttribute('aria-hidden', 'true');

    const halo = document.createElement('div');
    halo.className = 'echo-recommend-halo';
    const tag = document.createElement('span');
    tag.className = 'echo-recommend-tag';
    halo.appendChild(tag);

    const orb = document.createElement('div');
    orb.className = 'echo-roam-orb';

    layer.appendChild(halo);
    layer.appendChild(orb);
    document.body.appendChild(layer);

    let activeEl = null;
    let activeLabel = '';
    let orbX = window.innerWidth * 0.85;
    let orbY = window.innerHeight * 0.45;
    let angle = 0;
    let moteTick = 0;

    function pickBestVisible() {
      const vh = window.innerHeight || 800;
      const vw = window.innerWidth || 1200;
      const idealY = vh * 0.48;
      let best = null;
      let bestScore = Infinity;

      for (const item of SPOTLIGHTS) {
        const els = document.querySelectorAll(item.sel);
        for (const el of els) {
          const rect = el.getBoundingClientRect();
          if (rect.width < 40 || rect.height < 24) continue;
          // Must be meaningfully inside viewport
          const inView = rect.bottom > 90 && rect.top < vh - 90 && rect.right > 0 && rect.left < vw;
          if (!inView) continue;
          // Skip elements that are too massive (>78% viewport height) so halo stays crisp
          if (rect.height > vh * 0.78) continue;
          const centerY = rect.top + rect.height / 2;
          const dist = Math.abs(centerY - idealY);
          if (dist < bestScore) {
            bestScore = dist;
            best = { el, label: item.label };
          }
        }
      }
      return best;
    }

    function dropMote(x, y) {
      if (layer.childElementCount > 18) return;
      const m = document.createElement('span');
      m.className = 'echo-roam-mote';
      m.style.setProperty('--mx', `${x.toFixed(1)}px`);
      m.style.setProperty('--my', `${y.toFixed(1)}px`);
      layer.appendChild(m);
      setTimeout(() => m.remove(), 860);
    }

    function frame() {
      if (!document.hidden && !document.body.classList.contains('echo-ducked') && !document.body.classList.contains('cinema-theater-mode')) {
        const picked = pickBestVisible();
        if (picked && picked.el) {
          activeEl = picked.el;
          if (picked.label !== activeLabel) {
            activeLabel = picked.label;
            tag.textContent = `✦ ${activeLabel}`;
          }
          const r = activeEl.getBoundingClientRect();
          const pad = 8;
          const hx = r.left - pad;
          const hy = r.top - pad;
          const hw = r.width + pad * 2;
          const hh = r.height + pad * 2;

          halo.style.width = `${hw.toFixed(1)}px`;
          halo.style.height = `${hh.toFixed(1)}px`;
          halo.style.transform = `translate3d(${hx.toFixed(1)}px, ${hy.toFixed(1)}px, 0)`;
          halo.classList.add('is-active');
          orb.classList.add('is-active');

          // Smooth elliptical orbit right around the recommended element's border!
          angle += 0.024;
          const cx = hx + hw / 2;
          const cy = hy + hh / 2;
          const targetX = cx + Math.cos(angle) * (hw / 2);
          const targetY = cy + Math.sin(angle) * (hh / 2);

          orbX += (targetX - orbX) * 0.11;
          orbY += (targetY - orbY) * 0.11;
          orb.style.transform = `translate3d(${orbX.toFixed(1)}px, ${orbY.toFixed(1)}px, 0)`;

          moteTick += 1;
          if (window.innerWidth > 768 && moteTick % 5 === 0) dropMote(orbX, orbY);
        } else {
          halo.classList.remove('is-active');
          orb.classList.remove('is-active');
        }
      }
      window.requestAnimationFrame(frame);
    }

    window.requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChoreographer);
  } else {
    initChoreographer();
  }
})();
