/**
 * Inner Sanctuary — Modular Donor & Booth Raffle Spinwheel
 * Server-verified prize rolls via /.netlify/functions/raffle-spin (@netlify/blobs)
 * Preserves Inner Sanctuary's existing community prizes without over-promising gifts.
 */
(function() {
  'use strict';

  const ENDPOINT = '/.netlify/functions/raffle-spin';

  const SLICES = [
    { id: 'bracelet', shortLabel: 'Stone Bracelet', icon: '🌿', fill: '#2B4436', text: '#F6F3EC' },
    { id: 'innout', shortLabel: 'In-N-Out Card', icon: '🍔', fill: '#C59A3F', text: '#17271E' },
    { id: 'elixir', shortLabel: 'Botanical Tea', icon: '🍵', fill: '#1E3127', text: '#F5D77F' },
    { id: 'gear', shortLabel: 'Sanctuary Gear', icon: '👕', fill: '#3B5C49', text: '#F6F3EC' },
    { id: 'headphones', shortLabel: 'Headphones', icon: '🎧', fill: '#A87E28', text: '#FFFDF7' },
    { id: 'bonus_entry', shortLabel: 'Bonus Entry', icon: '✨', fill: '#243B2F', text: '#F8D98C' }
  ];

  let currentRotation = 0;
  let audioEnabled = true;
  let isSpinning = false;
  let audioCtx = null;

  function isBoothMode() {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('mode') === 'booth';
    } catch (_) {
      return false;
    }
  }

  function playTickSound(freq = 640, duration = 0.03) {
    if (!audioEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.03, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (_) {}
  }

  function buildWheelSvg() {
    const cx = 180;
    const cy = 180;
    const r = 172;
    const sliceAngle = 360 / SLICES.length;

    const paths = SLICES.map((slice, idx) => {
      const startDeg = idx * sliceAngle - 90;
      const endDeg = startDeg + sliceAngle;
      const startRad = (startDeg * Math.PI) / 180;
      const endRad = (endDeg * Math.PI) / 180;

      const x1 = cx + r * Math.cos(startRad);
      const y1 = cy + r * Math.sin(startRad);
      const x2 = cx + r * Math.cos(endRad);
      const y2 = cy + r * Math.sin(endRad);

      const midDeg = startDeg + sliceAngle / 2;
      const midRad = (midDeg * Math.PI) / 180;
      const textR = r * 0.64;
      const tx = cx + textR * Math.cos(midRad);
      const ty = cy + textR * Math.sin(midRad);

      return `
        <g>
          <path d="M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z"
                fill="${slice.fill}" stroke="#F6F3EC" stroke-width="2" />
          <g transform="translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) rotate(${midDeg + 90})">
            <text x="0" y="-8" text-anchor="middle" font-size="20">${slice.icon}</text>
            <text x="0" y="12" text-anchor="middle" fill="${slice.text}" font-size="11" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">${slice.shortLabel}</text>
          </g>
        </g>
      `;
    }).join('');

    return `<svg id="donorWheelSvg" class="donor-wheel-svg" viewBox="0 0 360 360" role="img" aria-label="Inner Sanctuary Prize Wheel">${paths}</svg>`;
  }

  function renderInventoryPills(items) {
    const strip = document.getElementById('donorInventoryStrip');
    if (!strip || !Array.isArray(items)) return;
    strip.innerHTML = items.map((item) => {
      const isOut = item.remaining !== null && item.remaining <= 0;
      const countLabel = item.remaining === null ? 'Open' : `${item.remaining} left`;
      return `<span class="donor-inv-pill ${isOut ? 'is-out' : ''}">${item.shortLabel}: ${countLabel}</span>`;
    }).join('');
  }

  async function refreshInventory() {
    try {
      const res = await fetch(`${ENDPOINT}?action=inventory`);
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.ok && Array.isArray(data.prizes)) {
        renderInventoryPills(data.prizes);
      }
    } catch (_) {}
  }

  async function exportWinnersCsv(passkey) {
    const statusEl = document.getElementById('donorSpinStatus');
    try {
      const res = await fetch(`${ENDPOINT}?action=export&passkey=${encodeURIComponent(passkey || '')}`);
      const data = await res.json();
      if (!res.ok || !data.ok) {
        if (statusEl) {
          statusEl.textContent = data.error || 'Enter host passkey above to export winners.';
          statusEl.classList.add('is-error');
        }
        return;
      }
      const rows = [['ID', 'Timestamp', 'Name', 'Email', 'Prize', 'Mode']];
      for (const w of data.winners || []) {
        rows.push([w.id, w.timestamp, w.name, w.email, w.prize, w.mode].map((v) => `"${String(v || '').replace(/"/g, '""')}"`));
      }
      const blob = new Blob([rows.map((r) => r.join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sanctuary-raffle-winners-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      if (statusEl) {
        statusEl.textContent = `✓ Exported ${(data.winners || []).length} raffle winner(s).`;
        statusEl.classList.remove('is-error');
      }
    } catch (_) {}
  }

  function scheduleTickAudio(durationMs) {
    const steps = 18;
    for (let i = 0; i < steps; i++) {
      const progress = i / steps;
      const delay = Math.pow(progress, 1.85) * (durationMs - 300);
      setTimeout(() => {
        if (isSpinning) playTickSound(540 + (1 - progress) * 260, 0.025);
      }, delay);
    }
  }

  function mountComponent() {
    const mount = document.getElementById('donor-spinwheel');
    if (!mount) return;

    const booth = isBoothMode();

    mount.innerHTML = `
      <div class="donor-spinwheel-card">
        <div class="donor-spinwheel-header">
          <div>
            <span class="donor-spinwheel-badge ${booth ? 'is-booth' : ''}">
              ${booth ? '🎪 Live Event Booth Mode' : '🎁 Donor Thank-You Spinwheel'}
            </span>
            <h3 class="donor-spinwheel-title">Sanctuary Gratitude Spinwheel</h3>
            <p class="donor-spinwheel-sub">
              ${booth
                ? 'Host mode active (?mode=booth). Enter guest name and host passkey to trigger a live booth spin.'
                : 'Planted a $1+ Community Seed on Zeffy? Enter your Zeffy donor email to spin for our existing gathering gifts.'}
            </p>
          </div>
          <div class="donor-spinwheel-tools">
            <button type="button" id="donorTickToggleBtn" class="donor-tick-toggle" aria-pressed="true">
              🔊 Tick Audio: On
            </button>
            ${booth ? '<button type="button" id="donorExportWinnersBtn" class="donor-tick-toggle">📥 Export Winners CSV</button>' : ''}
          </div>
        </div>

        <div class="donor-spinwheel-grid">
          <div class="donor-wheel-stage">
            <div class="donor-wheel-pointer" aria-hidden="true"></div>
            <div class="donor-wheel-svg-wrap">
              ${buildWheelSvg()}
            </div>
            <div class="donor-wheel-hub" aria-hidden="true">✦</div>
          </div>

          <div class="donor-spinwheel-panel">
            <form id="donorSpinForm" class="donor-spin-form">
              <div class="donor-spin-row">
                <input type="text" id="donorSpinName" class="donor-spin-input" placeholder="${booth ? 'Guest Name' : 'Your Name'}" required />
                ${booth
                  ? '<input type="password" id="donorBoothPasskey" class="donor-spin-input" placeholder="Host Passkey" required />'
                  : '<input type="email" id="donorSpinEmail" class="donor-spin-input" placeholder="Zeffy Donor Email" required />'
                }
              </div>
              <button type="submit" id="donorSpinSubmitBtn" class="donor-spin-submit">
                ${booth ? '🎪 Spin Live Booth Wheel' : '✨ Verify & Spin Wheel'}
              </button>
            </form>

            <div id="donorSpinStatus" class="donor-spin-status" role="status" aria-live="polite"></div>

            <div id="donorSpinResult" class="donor-spin-result" style="display: none;">
              <div style="font-size: 0.72rem; letter-spacing: 0.1em; text-transform: uppercase; color: #F8D98C; font-weight: 700;">
                ✦ Verified Spin Result
              </div>
              <div id="donorResultTitle" class="donor-spin-result-title"></div>
              <div id="donorResultMeta" style="font-size: 0.86rem; color: #D7E3DC;"></div>
            </div>

            <div>
              <div style="font-size: 0.74rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #2B4436; margin-bottom: 6px;">
                Live Prize Inventory
              </div>
              <div id="donorInventoryStrip" class="donor-inventory-strip">
                ${SLICES.map((s) => `<span class="donor-inv-pill">${s.icon} ${s.shortLabel}</span>`).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const tickBtn = document.getElementById('donorTickToggleBtn');
    if (tickBtn) {
      tickBtn.addEventListener('click', () => {
        audioEnabled = !audioEnabled;
        tickBtn.setAttribute('aria-pressed', audioEnabled ? 'true' : 'false');
        tickBtn.textContent = audioEnabled ? '🔊 Tick Audio: On' : '🔇 Tick Audio: Off';
      });
    }

    const exportBtn = document.getElementById('donorExportWinnersBtn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const passInput = document.getElementById('donorBoothPasskey');
        exportWinnersCsv(passInput ? passInput.value.trim() : '');
      });
    }

    const form = document.getElementById('donorSpinForm');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (isSpinning) return;

        const nameInput = document.getElementById('donorSpinName');
        const emailInput = document.getElementById('donorSpinEmail');
        const passInput = document.getElementById('donorBoothPasskey');
        const submitBtn = document.getElementById('donorSpinSubmitBtn');
        const statusEl = document.getElementById('donorSpinStatus');
        const resultEl = document.getElementById('donorSpinResult');
        const svgEl = document.getElementById('donorWheelSvg');

        const payload = {
          mode: booth ? 'booth' : 'donor',
          name: nameInput ? nameInput.value.trim() : '',
          email: emailInput ? emailInput.value.trim() : '',
          boothPasskey: passInput ? passInput.value.trim() : ''
        };

        if (statusEl) {
          statusEl.textContent = 'Verifying and rolling prize...';
          statusEl.classList.remove('is-error');
        }
        if (submitBtn) submitBtn.disabled = true;

        try {
          const res = await fetch(ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          const data = await res.json();

          if (!res.ok || !data.ok) {
            if (statusEl) {
              statusEl.textContent = data.error || 'Unable to verify spin right now.';
              statusEl.classList.add('is-error');
            }
            if (submitBtn) submitBtn.disabled = false;
            return;
          }

          isSpinning = true;
          const idx = SLICES.findIndex((s) => s.id === (data.winner && data.winner.prizeId));
          const targetIdx = idx >= 0 ? idx : (data.sliceIndex || 0);
          const sliceDeg = 360 / SLICES.length;
          const sliceCenterFromTop = targetIdx * sliceDeg + sliceDeg / 2;
          const targetMod = (360 - sliceCenterFromTop) % 360;
          const currentMod = currentRotation % 360;
          const delta = (targetMod - currentMod + 360) % 360;
          currentRotation += 5 * 360 + delta;

          if (svgEl) {
            svgEl.style.transform = `rotate(${currentRotation}deg)`;
          }
          scheduleTickAudio(4600);

          setTimeout(() => {
            isSpinning = false;
            if (submitBtn) submitBtn.disabled = false;
            playTickSound(880, 0.14);
            if (statusEl) statusEl.textContent = '';
            if (resultEl) {
              resultEl.style.display = 'block';
              document.getElementById('donorResultTitle').textContent = `${SLICES[targetIdx].icon} ${data.winner.prize}`;
              document.getElementById('donorResultMeta').textContent = `Logged for ${data.winner.name} • Claim ID: ${data.winner.id}`;
            }
            if (Array.isArray(data.inventory)) {
              renderInventoryPills(data.inventory);
            }
          }, 4700);
        } catch (err) {
          if (statusEl) {
            statusEl.textContent = 'Network error reaching raffle server.';
            statusEl.classList.add('is-error');
          }
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    }

    refreshInventory();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountComponent);
  } else {
    mountComponent();
  }
})();
