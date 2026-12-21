/**
 * Inner Sanctuary — Boundless Cinema Live Atmosphere FX (v2.0)
 * Layers unmistakable, vibrant 3D golden sunbeams, drifting wind ribbons,
 * and bokeh air motes OVER the existing sky-over-water background in ALL modes.
 * Auto-adapts tint to data-element (air / water / fire / earth / ether).
 * Zero transform on body so position:fixed stays locked.
 */
(function () {
  'use strict';

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  const PALETTES = {
    air: {
      rayA: [255, 244, 198],
      rayB: [168, 238, 255],
      moteWarm: [255, 242, 185],
      moteCool: [175, 244, 255],
      ribbon: [255, 250, 230]
    },
    water: {
      rayA: [215, 248, 255],
      rayB: [120, 224, 235],
      moteWarm: [246, 230, 178],
      moteCool: [145, 240, 255],
      ribbon: [210, 248, 255]
    },
    fire: {
      rayA: [255, 218, 148],
      rayB: [255, 142, 102],
      moteWarm: [255, 226, 152],
      moteCool: [255, 168, 118],
      ribbon: [255, 230, 186]
    },
    earth: {
      rayA: [248, 232, 172],
      rayB: [132, 214, 168],
      moteWarm: [250, 228, 148],
      moteCool: [152, 230, 180],
      ribbon: [232, 246, 220]
    },
    ether: {
      rayA: [235, 212, 255],
      rayB: [250, 214, 148],
      moteWarm: [255, 224, 168],
      moteCool: [214, 188, 255],
      ribbon: [240, 228, 255]
    }
  };

  function rgba(rgb, a) {
    return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a.toFixed(3)})`;
  }

  function initAirFx() {
    if (document.getElementById('airAtmosphereFxCanvas')) return;

    const canvas = document.createElement('canvas');
    canvas.id = 'airAtmosphereFxCanvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = [
      'position:fixed',
      'inset:0',
      'width:100vw',
      'height:100vh',
      'z-index:0',
      'pointer-events:none',
      'mix-blend-mode:screen',
      'opacity:0.95'
    ].join(';');
    document.body.prepend(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1;
    let mouseX = 0.5, mouseY = 0.35;
    let targetX = 0.5, targetY = 0.35;

    // 64 layered 3D-depth air motes (distant sparkles + luminous bokeh orbs)
    const MOTES = Array.from({ length: 64 }, (_, i) => {
      const isBokeh = i % 9 === 0;
      const depth = isBokeh ? 0.95 + Math.random() * 0.65 : 0.25 + Math.random() * 0.9;
      return {
        x: Math.random(),
        y: Math.random(),
        r: isBokeh ? 6 + Math.random() * 10 : (1.5 + Math.random() * 2.8) * depth,
        vx: (0.012 + Math.random() * 0.022) * depth,
        vy: -(0.008 + Math.random() * 0.018) * depth,
        depth,
        isBokeh,
        phase: Math.random() * Math.PI * 2,
        warm: i % 3 !== 0
      };
    });

    // 5 soft sweeping wind ribbons drifting across upper sky
    const RIBBONS = Array.from({ length: 5 }, (_, i) => ({
      y: 0.14 + i * 0.11,
      amp: 14 + i * 6,
      len: 0.28 + (i % 3) * 0.12,
      speed: 0.045 + i * 0.012,
      offset: Math.random(),
      alpha: 0.10 + (i % 2) * 0.05
    }));

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = Math.max(1, window.innerWidth);
      h = Math.max(1, window.innerHeight);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function currentPalette() {
      const el = (document.body && document.body.getAttribute('data-element')) || 'air';
      return PALETTES[el] || PALETTES.air;
    }

    let lastTs = performance.now();
    let t = 0;

    function frame(ts) {
      const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
      lastTs = ts;

      if (!document.hidden) {
        t += dt;
        mouseX += (targetX - mouseX) * 0.05;
        mouseY += (targetY - mouseY) * 0.05;
        const pal = currentPalette();
        const scrollShift = (window.scrollY || 0) * 0.06;

        ctx.clearRect(0, 0, w, h);

        // 1. Heavenly, prominent diagonal golden sunbeams pouring across sky & ocean
        const sunX = w * (0.76 + (mouseX - 0.5) * 0.10);
        const sunY = -h * 0.08;
        const orb = ctx.createRadialGradient(sunX, h * 0.06, 0, sunX, h * 0.06, Math.max(w, h) * 0.58);
        orb.addColorStop(0, rgba([255, 250, 225], 0.48));
        orb.addColorStop(0.28, rgba(pal.rayA, 0.30));
        orb.addColorStop(0.62, rgba(pal.rayB, 0.10));
        orb.addColorStop(1, rgba(pal.rayB, 0));
        ctx.fillStyle = orb;
        ctx.fillRect(0, 0, w, h);

        for (let i = 0; i < 7; i++) {
          const drift = Math.sin(t * 0.20 + i * 1.35) * 0.055;
          const angle = 1.88 + i * 0.125 + drift;
          const len = Math.max(w, h) * 1.5;
          const spread = 0.052 + (i % 2) * 0.032;
          const alpha = 0.20 + (Math.sin(t * 0.40 + i * 1.8) * 0.5 + 0.5) * 0.13;
          const c = i % 2 === 0 ? pal.rayA : pal.rayB;

          const grad = ctx.createLinearGradient(
            sunX,
            sunY,
            sunX + Math.cos(angle) * len,
            sunY + Math.sin(angle) * len
          );
          grad.addColorStop(0, rgba([255, 252, 238], Math.min(0.65, alpha * 2.1)));
          grad.addColorStop(0.38, rgba(c, alpha * 1.15));
          grad.addColorStop(0.75, rgba(c, alpha * 0.42));
          grad.addColorStop(1, rgba(c, 0));

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(sunX, sunY);
          ctx.lineTo(sunX + Math.cos(angle - spread) * len, sunY + Math.sin(angle - spread) * len);
          ctx.lineTo(sunX + Math.cos(angle + spread) * len, sunY + Math.sin(angle + spread) * len);
          ctx.closePath();
          ctx.fill();
        }

        // 2. Silky flowing wind ribbons gliding through the sky
        ctx.lineCap = 'round';
        for (const r of RIBBONS) {
          const prog = (r.offset + t * r.speed) % 1.4 - 0.2;
          const startX = prog * w;
          const endX = startX + r.len * w;
          const baseY = r.y * h + Math.sin(t * 0.5 + r.offset * 10) * 10;
          const rg = ctx.createLinearGradient(startX, baseY, endX, baseY);
          rg.addColorStop(0, rgba(pal.ribbon, 0));
          rg.addColorStop(0.5, rgba(pal.ribbon, r.alpha));
          rg.addColorStop(1, rgba(pal.ribbon, 0));
          ctx.strokeStyle = rg;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(startX, baseY);
          ctx.bezierCurveTo(
            startX + (endX - startX) * 0.33,
            baseY - r.amp,
            startX + (endX - startX) * 0.66,
            baseY + r.amp,
            endX,
            baseY
          );
          ctx.stroke();
        }

        // 3. 3D-depth air motes & soft golden bokeh drifting past the lens
        const pxOff = (mouseX - 0.5) * 44;
        const pyOff = (mouseY - 0.5) * 26;
        for (const m of MOTES) {
          m.x += m.vx * dt;
          m.y += m.vy * dt + Math.sin(t * 0.8 + m.phase) * 0.005 * dt;
          if (m.x > 1.06) m.x = -0.06;
          if (m.y < -0.06) m.y = 1.06;

          const sx = m.x * w + pxOff * m.depth;
          const sy = ((m.y * h - scrollShift * m.depth) % h + h) % h + pyOff * m.depth;
          const twinkle = 0.5 + 0.5 * (Math.sin(t * 1.6 + m.phase) * 0.5 + 0.5);
          const alpha = m.isBokeh
            ? (0.10 + 0.09 * twinkle)
            : (0.42 + m.depth * 0.40) * twinkle;
          const c = m.warm ? pal.moteWarm : pal.moteCool;
          const rad = m.isBokeh ? m.r * 2.4 : m.r * 3.4;

          const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, rad);
          g.addColorStop(0, rgba(c, alpha));
          g.addColorStop(0.45, rgba(c, alpha * 0.4));
          g.addColorStop(1, rgba(c, 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(sx, sy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      window.requestAnimationFrame(frame);
    }

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener(
      'pointermove',
      (e) => {
        targetX = e.clientX / Math.max(1, window.innerWidth);
        targetY = e.clientY / Math.max(1, window.innerHeight);
      },
      { passive: true }
    );

    resize();
    window.requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAirFx);
  } else {
    initAirFx();
  }
})();
