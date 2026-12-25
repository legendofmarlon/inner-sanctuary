/**
 * Inner Sanctuary — Social Pulse Lounge Controller (v1.0)
 * Fast filterable community wall + interactive Story Lightbox + 1-tap tag/caption copy.
 * Zero heavy third-party embeds. Mobile anti-shake safe.
 */
(function () {
  'use strict';

  const IG_URL = 'https://www.instagram.com/ourinnersanctuary/';
  const FB_URL = 'https://www.facebook.com/profile.php?id=61597256097955';

  function initFilters() {
    const bar = document.getElementById('hubSocialFilters');
    const tiles = document.querySelectorAll('#hubSocialGrid .hub-social-tile');
    if (!bar || !tiles.length) return;

    bar.querySelectorAll('.hub-social-filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.socialFilter || 'all';
        bar.querySelectorAll('.hub-social-filter-btn').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        tiles.forEach((tile) => {
          const show = cat === 'all' || tile.dataset.socialCat === cat;
          tile.classList.toggle('is-filtered-out', !show);
        });
      });
    });
  }

  function initLightbox() {
    const tiles = document.querySelectorAll('#hubSocialGrid .hub-social-tile');
    if (!tiles.length || document.getElementById('hubSocialLightbox')) return;

    const lb = document.createElement('div');
    lb.id = 'hubSocialLightbox';
    lb.className = 'hub-social-lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Community Moment Preview');
    lb.innerHTML = `
      <div class="hub-social-lb-card">
        <button type="button" class="hub-social-lb-close" aria-label="Close preview">&times;</button>
        <div class="hub-social-lb-media"><img id="hubLbImg" alt="" /></div>
        <div class="hub-social-lb-body">
          <div id="hubLbTag" class="hub-social-tile-tag"></div>
          <p id="hubLbCaption" class="hub-social-lb-caption"></p>
          <div class="hub-social-lb-actions">
            <button type="button" id="hubLbCopyBtn" class="hub-social-action-btn hub-social-action-btn--gold">📋 Copy Caption &amp; Tag</button>
            <a href="${IG_URL}" target="_blank" rel="noopener noreferrer" class="hub-social-action-btn">Instagram ↗</a>
            <a href="${FB_URL}" target="_blank" rel="noopener noreferrer" class="hub-social-action-btn">Facebook ↗</a>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(lb);

    const imgEl = document.getElementById('hubLbImg');
    const tagEl = document.getElementById('hubLbTag');
    const capEl = document.getElementById('hubLbCaption');
    const copyBtn = document.getElementById('hubLbCopyBtn');
    const closeBtn = lb.querySelector('.hub-social-lb-close');
    let currentCaption = '';

    function close() { lb.classList.remove('is-open'); }
    closeBtn.addEventListener('click', close);
    lb.addEventListener('click', (ev) => { if (ev.target === lb) close(); });
    document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && lb.classList.contains('is-open')) close(); });

    copyBtn.addEventListener('click', () => {
      const txt = `${currentCaption} — via @ourinnersanctuary #OurInnerSanctuary`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => {
          copyBtn.textContent = '✓ Copied!';
          window.setTimeout(() => { copyBtn.textContent = '📋 Copy Caption & Tag'; }, 2000);
        }).catch(() => {});
      }
    });

    tiles.forEach((tile) => {
      tile.addEventListener('click', () => {
        const img = tile.querySelector('img');
        const tag = tile.dataset.socialTag || 'From the Circle';
        const cap = tile.dataset.socialCaption || (img ? img.alt : '');
        currentCaption = cap;
        if (imgEl && img) {
          imgEl.src = img.currentSrc || img.src;
          imgEl.alt = img.alt;
        }
        if (tagEl) tagEl.textContent = tag;
        if (capEl) capEl.textContent = cap;
        lb.classList.add('is-open');
      });
    });
  }

  function initCopyTagBtn() {
    const btn = document.getElementById('hubCopyTagBtn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const text = '@ourinnersanctuary #OurInnerSanctuary';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          btn.textContent = '✓ Tag Copied!';
          window.setTimeout(() => { btn.textContent = '📋 Copy @ourinnersanctuary'; }, 2000);
        }).catch(() => {});
      }
    });
  }

  function init() {
    initFilters();
    initLightbox();
    initCopyTagBtn();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
