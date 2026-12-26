/**
 * Inner Sanctuary — "I'm Pulling Up" 9:16 Story Card Maker (v1.0)
 * Generates crisp 1080x1920 IG Story / Facebook PNGs locally in the browser.
 * Zero server uploads, zero external tracking.
 */
(function () {
  'use strict';

  const EVENTS = {
    voices: {
      title: 'VOICES OF SOCAL',
      subtitle: 'Raising Voices. Raising the Frequency of FUN.',
      when: 'March 2027 • Southern California',
      badge: '$0 Entry • Live Music & Open Mic',
      bgTop: '#163D32',
      bgBot: '#0B1B24',
      accent: '#F6D888'
    },
    rooted: {
      title: 'ROOTED & RISING',
      subtitle: 'Black History Month Wellness Retreat',
      when: 'February 2027 • Santa Ana & OC',
      badge: 'Rest • Breathwork • Belonging',
      bgTop: '#2D241C',
      bgBot: '#132B24',
      accent: '#F0C674'
    }
  };

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function renderCard(canvas, rawName, eventKey) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const ev = EVENTS[eventKey] || EVENTS.voices;
    const name = (rawName || 'Your Name').trim().slice(0, 32) || 'Your Name';

    // Gradient sky background
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, ev.bgTop);
    bg.addColorStop(1, ev.bgBot);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Warm golden radial halo
    const halo = ctx.createRadialGradient(W * 0.5, H * 0.34, 40, W * 0.5, H * 0.34, 580);
    halo.addColorStop(0, 'rgba(252, 224, 148, 0.28)');
    halo.addColorStop(1, 'rgba(252, 224, 148, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);

    // Double heirloom gold border
    ctx.strokeStyle = 'rgba(246, 216, 136, 0.65)';
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, 48, 48, W - 96, H - 96, 48);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(246, 216, 136, 0.24)';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 74, 74, W - 148, H - 148, 36);
    ctx.stroke();

    // Subtle concentric resonance rings
    [220, 310, 410].forEach((r, i) => {
      ctx.beginPath();
      ctx.arc(W / 2, H * 0.44, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(246, 216, 136, ${0.18 - i * 0.05})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    ctx.textAlign = 'center';

    // Top eyebrow
    ctx.fillStyle = ev.accent;
    ctx.font = '700 28px system-ui, sans-serif';
    ctx.fillText('INNER SANCTUARY WELLNESS FOUNDATION', W / 2, 165);

    // Event badge pill
    drawRoundedRect(ctx, W / 2 - 280, 225, 560, 68, 34);
    ctx.fillStyle = 'rgba(246, 216, 136, 0.16)';
    ctx.fill();
    ctx.strokeStyle = ev.accent;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#FFF8E4';
    ctx.font = '700 26px system-ui, sans-serif';
    ctx.fillText(ev.badge.toUpperCase(), W / 2, 269);

    // Warm cream centerpiece card
    drawRoundedRect(ctx, 118, 460, W - 236, 760, 44);
    ctx.fillStyle = 'rgba(252, 249, 242, 0.96)';
    ctx.fill();
    ctx.strokeStyle = ev.accent;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#8C5E18';
    ctx.font = '700 32px system-ui, sans-serif';
    ctx.fillText("I'M PULLING UP TO", W / 2, 600);

    ctx.fillStyle = '#11382A';
    ctx.font = '800 72px Georgia, serif';
    ctx.fillText(ev.title, W / 2, 710);

    ctx.fillStyle = '#334A40';
    ctx.font = 'italic 34px Georgia, serif';
    ctx.fillText(ev.subtitle, W / 2, 780);

    // Divider line
    ctx.strokeStyle = 'rgba(201, 146, 58, 0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 140, 845);
    ctx.lineTo(W / 2 + 140, 845);
    ctx.stroke();

    // User name
    ctx.fillStyle = '#11382A';
    ctx.font = 'italic 68px Georgia, serif';
    ctx.fillText(name, W / 2, 955);

    ctx.fillStyle = '#7D5414';
    ctx.font = '700 28px system-ui, sans-serif';
    ctx.fillText(ev.when, W / 2, 1060);

    ctx.fillStyle = '#2C4238';
    ctx.font = '600 26px system-ui, sans-serif';
    ctx.fillText('Come as you are. Real belonging awaits.', W / 2, 1135);

    // Bottom footer
    ctx.fillStyle = ev.accent;
    ctx.font = '700 34px system-ui, sans-serif';
    ctx.fillText('@ourinnersanctuary', W / 2, 1650);

    ctx.fillStyle = 'rgba(255, 253, 247, 0.80)';
    ctx.font = '500 26px system-ui, sans-serif';
    ctx.fillText('innersanctuarywellnessfoundation.org', W / 2, 1710);
    ctx.fillText('501(c)(3) Public Charity • EIN 39-3757168', W / 2, 1760);
  }

  function initMaker() {
    const canvas = document.getElementById('pullupStoryCanvas');
    const nameInput = document.getElementById('pullupNameInput');
    const dlBtn = document.getElementById('pullupDownloadBtn');
    const copyBtn = document.getElementById('pullupCopyBtn');
    const pills = document.querySelectorAll('.pullup-event-pill');
    if (!canvas) return;

    let selectedEvent = 'voices';
    const redraw = () => renderCard(canvas, nameInput ? nameInput.value : '', selectedEvent);

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        selectedEvent = pill.dataset.pullupEvent || 'voices';
        pills.forEach((p) => {
          const active = p === pill;
          p.classList.toggle('is-active', active);
          p.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        redraw();
      });
    });

    if (nameInput) nameInput.addEventListener('input', redraw);

    if (dlBtn) {
      dlBtn.addEventListener('click', () => {
        redraw();
        const a = document.createElement('a');
        a.download = `inner-sanctuary-${selectedEvent}-story.png`;
        a.href = canvas.toDataURL('image/png');
        a.click();
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const label = selectedEvent === 'rooted' ? 'Rooted & Rising (Feb 2027)' : 'Voices of SoCal (Mar 2027)';
        const caption = `I'm pulling up to ${label} with @ourinnersanctuary! Come as you are — learn more at innersanctuarywellnessfoundation.org #OurInnerSanctuary`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(caption).then(() => {
            copyBtn.textContent = '✓ Caption Copied!';
            window.setTimeout(() => { copyBtn.textContent = '📋 Copy Caption'; }, 2000);
          }).catch(() => {});
        }
      });
    }

    redraw();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMaker);
  } else {
    initMaker();
  }
})();
