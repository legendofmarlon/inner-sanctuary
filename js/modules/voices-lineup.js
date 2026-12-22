/**
 * Voices of SoCal — Live Lineup Reveal System
 * Zero fake artists: keep CONFIRMED_ARTISTS empty until an artist approves in writing.
 * When adding a confirmed artist, uncomment an entry matching the shape below:
 *
 * {
 *   slotIndex: 0, // 0=Rhythm, 1=Truth, 2=Laughter, 3=Imagination, 4=Wildcard
 *   name: 'Artist Name',
 *   discipline: 'Neo-Soul Vocalist',
 *   photo: 'images/events/artists/artist-name.jpg',
 *   link: 'https://instagram.com/handle',
 *   linkLabel: 'Follow ↗'
 * }
 */
(function () {
  'use strict';

  const CONFIRMED_ARTISTS = [
    // Add confirmed & approved artists here!
  ];

  function renderConfirmedLineup() {
    if (!CONFIRMED_ARTISTS.length) return;
    const slots = document.querySelectorAll('.ev-firstwave-grid .ev-firstwave-slot');
    if (!slots.length) return;

    CONFIRMED_ARTISTS.forEach((artist) => {
      const slot = slots[artist.slotIndex];
      if (!slot) return;
      slot.style.borderStyle = 'solid';
      slot.style.borderColor = '#F6D884';
      slot.setAttribute('href', artist.link || '#voicesPathways');
      if (artist.link && /^https?:\/\//i.test(artist.link)) {
        slot.setAttribute('target', '_blank');
        slot.setAttribute('rel', 'noopener noreferrer');
      }
      slot.innerHTML = '';

      if (artist.photo) {
        const img = document.createElement('img');
        img.src = artist.photo;
        img.alt = `${artist.name} — ${artist.discipline}`;
        img.style.cssText = 'width:52px;height:52px;border-radius:50%;object-fit:cover;border:1.5px solid #F6D884;';
        slot.appendChild(img);
      }

      const wrap = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = artist.name;
      const small = document.createElement('small');
      small.textContent = artist.discipline;
      wrap.appendChild(strong);
      wrap.appendChild(small);
      slot.appendChild(wrap);

      const cta = document.createElement('span');
      cta.className = 'ev-firstwave-cta';
      cta.textContent = artist.linkLabel || 'View Artist ↗';
      slot.appendChild(cta);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderConfirmedLineup);
  } else {
    renderConfirmedLineup();
  }
})();
