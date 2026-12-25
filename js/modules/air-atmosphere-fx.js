/**
 * Inner Sanctuary — Boundless Cinema Live Atmosphere FX (v3.1)
 * Layers polished volumetric breathing light rays, drifting wind ribbons,
 * bokeh air motes, element-reactive Theater Mode particles, and click ripples
 * OVER the sky-over-water background. Auto-adapts to data-element
 * (air / water / fire / earth / ether) and pauses when Theater Mode is open.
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
      ribbon: [255, 250, 230],
      theater: ['#F5D77F', '#BAE6FD', '#FFFDF7'],
      ripple: 'rgba(245, 215, 127, 0.55)'
    },
    water: {
      rayA: [215, 248, 255],
      rayB: [120, 224, 235],
      moteWarm: [246, 230, 178],
      moteCool: [145, 240, 255],
      ribbon: [210, 248, 255],
      theater: ['#7DD3FC', '#A5F3FC', '#F8D98C'],
      ripple: 'rgba(125, 211, 252, 0.55)'
    },
    fire: {
      rayA: [255, 218, 148],
      rayB: [255, 142, 102],
      moteWarm: [255, 226, 152],
      moteCool: [255, 168, 118],
      ribbon: [255, 230, 186],
      theater: ['#F59E0B', '#FDE68A', '#FB7185'],
      ripple: 'rgba(251, 191, 36, 0.58)'
    },
    earth: {
      rayA: [248, 232, 172],
      rayB: [132, 214, 168],
      moteWarm: [250, 228, 148],
      moteCool: [152, 230, 180],
      ribbon: [232, 246, 220],
      theater: ['#86EFAC', '#F5D77F', '#D9F99D'],
      ripple: 'rgba(134, 239, 172, 0.52)'
    },
    ether: {
      rayA: [235, 212, 255],
      rayB: [250, 214, 148],
      moteWarm: [255, 224, 168],
      moteCool: [214, 188, 255],
      ribbon: [240, 228, 255],
      theater: ['#DDD6FE', '#F8D98C', '#F5D0FE'],
      ripple: 'rgba(216, 180, 254, 0.55)'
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
    const isMobileInit = window.innerWidth <= 768;
    canvas.style.cssText = [
      'position:fixed',
      'inset:0',
      'width:100vw',
      'height:100vh',
      'z-index:0',
      'pointer-events:none',
      isMobileInit ? 'mix-blend-mode:normal' : 'mix-blend-mode:screen',
      isMobileInit ? 'opacity:0.72' : 'opacity:0.95'
    ].join(';');
    document.body.prepend(canvas);

    // Normal-blend scroll-journey twilight veil (zero grain) so Golden Hour -> Dusk -> Starlit Night is unmistakably felt
    let skyVeil = document.getElementById('scrollSkyJourneyVeil');
    if (!skyVeil) {
      skyVeil = document.createElement('div');
      skyVeil.id = 'scrollSkyJourneyVeil';
      skyVeil.setAttribute('aria-hidden', 'true');
      skyVeil.style.cssText = [
        'position:fixed',
        'inset:0',
        'z-index:0',
        'pointer-events:none',
        'opacity:0',
        'background:linear-gradient(180deg, rgba(16, 18, 42, 0.72) 0%, rgba(28, 18, 46, 0.62) 55%, rgba(10, 14, 30, 0.80) 100%)',
        'transition:opacity 0.2s linear'
      ].join(';');
      document.body.prepend(skyVeil);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1;
    let mouseX = 0.5, mouseY = 0.35;
    let targetX = 0.5, targetY = 0.35;

    // 42 signature Theater Mode element-reactive embers / stardust particles
    const THEATER_PARTICLES = Array.from({ length: 42 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.2 + Math.random() * 2.8,
      phase: Math.random() * Math.PI * 2,
      colorIdx: i % 3
    }));

    // Subtle interactive click/tap ripples matching Theater Mode
    const ripples = [];

    // 52 layered 3D-depth air motes (distant sparkles + luminous bokeh orbs)
    const MOTES = Array.from({ length: 52 }, (_, i) => {
      const isBokeh = i % 9 === 0;
      const depth = isBokeh ? 0.95 + Math.random() * 0.65 : 0.25 + Math.random() * 0.9;
      return {
        x: Math.random(),
        y: Math.random(),
        r: isBokeh ? 6 + Math.random() * 10 : (1.5 + Math.random() * 2.6) * depth,
        vx: (0.011 + Math.random() * 0.020) * depth,
        vy: -(0.007 + Math.random() * 0.016) * depth,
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
      alpha: 0.09 + (i % 2) * 0.045
    }));

    function resize() {
      const mobile = window.innerWidth <= 768;
      dpr = mobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      w = Math.max(1, window.innerWidth);
      h = Math.max(1, window.innerHeight);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      canvas.style.mixBlendMode = mobile ? 'normal' : 'screen';
    }

    function currentElement() {
      return (document.body && document.body.getAttribute('data-element')) || 'air';
    }

    function currentPalette() {
      return PALETTES[currentElement()] || PALETTES.air;
    }

    // 32 delicate high-altitude stars that softly emerge as you scroll into dusk & starlit stillness
    const DUSK_STARS = Array.from({ length: 32 }, (_, i) => ({
      x: Math.random(),
      y: Math.random() * 0.62,
      r: 0.7 + (i % 4) * 0.45,
      phase: Math.random() * Math.PI * 2
    }));

    function mixRgb(a, b, u) {
      const k = Math.max(0, Math.min(1, u));
      return [
        Math.round(a[0] + (b[0] - a[0]) * k),
        Math.round(a[1] + (b[1] - a[1]) * k),
        Math.round(a[2] + (b[2] - a[2]) * k)
      ];
    }

    let lastTs = performance.now();
    let t = 0;
    let smoothProgress = 0;
    let lastDraw = 0;
    let cachedMaxScroll = Math.max(1, (document.documentElement.scrollHeight || 1) - h);
    let lastVeilKey = '';
    window.addEventListener('resize', () => {
      cachedMaxScroll = Math.max(1, (document.documentElement.scrollHeight || 1) - h);
    }, { passive: true });

    function frame(ts) {
      const mobile = window.innerWidth <= 768;
      if (mobile && ts - lastDraw < 50) {
        window.requestAnimationFrame(frame);
        return;
      }
      lastDraw = ts;

      const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
      lastTs = ts;

      const inTheater = document.body && document.body.classList.contains('cinema-theater-mode');
      if (!document.hidden && !inTheater) {
        t += dt;
        mouseX += (targetX - mouseX) * 0.05;
        mouseY += (targetY - mouseY) * 0.05;
        const maxScroll = mobile ? cachedMaxScroll : Math.max(1, (document.documentElement.scrollHeight || 1) - h);
        const rawProgress = Math.max(0, Math.min(1, (window.scrollY || 0) / maxScroll));
        smoothProgress += (rawProgress - smoothProgress) * 0.06;

        const elKey = currentElement();
        const pal = currentPalette();
        const scrollShift = mobile ? 0 : (window.scrollY || 0) * 0.06;
        // Calm ~8.4s breathing pulse synced across the volumetric rays
        const breath = 0.88 + 0.12 * Math.sin(t * 0.75);

        // Scroll-reactive sky journey: Golden Hour (0) -> Candlelit Dusk (0.5) -> Starlit Stillness (1.0)
        const duskMix = smoothProgress <= 0.5 ? smoothProgress * 2 : (1 - smoothProgress) * 2;
        const nightMix = Math.max(0, (smoothProgress - 0.35) / 0.65);
        if (skyVeil && !mobile) {
          // Gently deepen the bright sky into warm amber-plum dusk and calm starlit indigo
          skyVeil.style.opacity = (duskMix * 0.16 + nightMix * 0.56).toFixed(3);
          const topCol = mixRgb([58, 32, 42], [12, 16, 40], nightMix);
          const botCol = mixRgb([46, 22, 34], [8, 12, 28], nightMix);
          skyVeil.style.background = `linear-gradient(180deg, rgba(${topCol[0]},${topCol[1]},${topCol[2]},0.78) 0%, rgba(${botCol[0]},${botCol[1]},${botCol[2]},0.84) 100%)`;
        } else if (skyVeil && mobile) {
          // Gentle opacity-only dusk cue on mobile — zero gradient repaint thrash during scroll
          const veilKey = (duskMix * 0.14 + nightMix * 0.44).toFixed(2);
          if (veilKey !== lastVeilKey) {
            lastVeilKey = veilKey;
            skyVeil.style.opacity = veilKey;
          }
        }
        const rayA = mixRgb(mixRgb(pal.rayA, [255, 198, 138], duskMix * 0.48), [232, 212, 168], nightMix * 0.35);
        const rayB = mixRgb(mixRgb(pal.rayB, [238, 162, 178], duskMix * 0.42), [172, 164, 244], nightMix * 0.58);
        const rayIntensity = 1 - nightMix * 0.28;

        ctx.clearRect(0, 0, w, h);

        // 0. Delicate twinkling stars softly awakening as you scroll toward the bottom
        if (nightMix > 0.02) {
          for (let i = 0; i < DUSK_STARS.length; i++) {
            const s = DUSK_STARS[i];
            const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.4 + s.phase));
            ctx.globalAlpha = nightMix * twinkle * 0.65;
            ctx.fillStyle = i % 5 === 0 ? '#FCE39A' : '#FFFDF7';
            ctx.beginPath();
            ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }

        // 1. Warm volumetric golden-hour sunbeams shifting across dusk & stillness
        const sunX = w * ((0.76 - smoothProgress * 0.22) + (mouseX - 0.5) * 0.10);
        const sunY = -h * (0.10 - smoothProgress * 0.04);
        const orb = ctx.createRadialGradient(sunX, h * (0.05 + smoothProgress * 0.04), 0, sunX, h * (0.05 + smoothProgress * 0.04), Math.max(w, h) * 0.72);
        orb.addColorStop(0, rgba([255, 246, 212], 0.56 * breath * rayIntensity));
        orb.addColorStop(0.24, rgba(rayA, 0.36 * breath * rayIntensity));
        orb.addColorStop(0.54, rgba(rayB, 0.15 * breath));
        orb.addColorStop(1, rgba(rayB, 0));
        ctx.fillStyle = orb;
        ctx.fillRect(0, 0, w, h);

        // Subtle warm golden-hour ambient embrace behind the center
        const warmth = ctx.createRadialGradient(w * 0.52, h * 0.36, 0, w * 0.52, h * 0.36, Math.max(w, h) * 0.62);
        warmth.addColorStop(0, rgba(mixRgb(pal.moteWarm, [218, 178, 255], nightMix * 0.35), 0.12 * breath));
        warmth.addColorStop(0.55, rgba(rayA, 0.05 * breath));
        warmth.addColorStop(1, rgba(rayA, 0));
        ctx.fillStyle = warmth;
        ctx.fillRect(0, 0, w, h);

        for (let i = 0; i < 9; i++) {
          const drift = Math.sin(t * 0.18 + i * 1.25) * 0.048;
          const angle = 1.82 + i * 0.108 + drift;
          const len = Math.max(w, h) * 1.62;
          const outerSpread = 0.064 + (i % 3) * 0.024;
          const coreSpread = outerSpread * 0.38;
          const baseAlpha = (0.21 + (Math.sin(t * 0.34 + i * 1.7) * 0.5 + 0.5) * 0.13) * breath * rayIntensity;
          const c = i % 2 === 0 ? rayA : rayB;

          // Outer feathered volumetric ray
          const outerGrad = ctx.createLinearGradient(
            sunX,
            sunY,
            sunX + Math.cos(angle) * len,
            sunY + Math.sin(angle) * len
          );
          outerGrad.addColorStop(0, rgba([255, 248, 224], Math.min(0.62, baseAlpha * 2.0)));
          outerGrad.addColorStop(0.20, rgba(c, baseAlpha * 1.20));
          outerGrad.addColorStop(0.50, rgba(c, baseAlpha * 0.66));
          outerGrad.addColorStop(0.80, rgba(c, baseAlpha * 0.24));
          outerGrad.addColorStop(1, rgba(c, 0));

          ctx.fillStyle = outerGrad;
          ctx.beginPath();
          ctx.moveTo(sunX, sunY);
          ctx.lineTo(sunX + Math.cos(angle - outerSpread) * len, sunY + Math.sin(angle - outerSpread) * len);
          ctx.lineTo(sunX + Math.cos(angle + outerSpread) * len, sunY + Math.sin(angle + outerSpread) * len);
          ctx.closePath();
          ctx.fill();

          // Soft inner sunlit filament for depth & shimmer
          const coreGrad = ctx.createLinearGradient(
            sunX,
            sunY,
            sunX + Math.cos(angle) * len * 0.88,
            sunY + Math.sin(angle) * len * 0.88
          );
          coreGrad.addColorStop(0, rgba([255, 252, 232], Math.min(0.56, baseAlpha * 1.75)));
          coreGrad.addColorStop(0.34, rgba(pal.rayA, baseAlpha * 0.78));
          coreGrad.addColorStop(0.74, rgba(c, baseAlpha * 0.18));
          coreGrad.addColorStop(1, rgba(c, 0));

          ctx.fillStyle = coreGrad;
          ctx.beginPath();
          ctx.moveTo(sunX, sunY);
          ctx.lineTo(sunX + Math.cos(angle - coreSpread) * len * 0.88, sunY + Math.sin(angle - coreSpread) * len * 0.88);
          ctx.lineTo(sunX + Math.cos(angle + coreSpread) * len * 0.88, sunY + Math.sin(angle + coreSpread) * len * 0.88);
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
          ctx.lineWidth = 1.5;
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
            ? (0.09 + 0.08 * twinkle)
            : (0.38 + m.depth * 0.38) * twinkle;
          const c = m.warm ? pal.moteWarm : pal.moteCool;
          const rad = m.isBokeh ? m.r * 2.4 : m.r * 3.2;

          const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, rad);
          g.addColorStop(0, rgba(c, alpha));
          g.addColorStop(0.45, rgba(c, alpha * 0.38));
          g.addColorStop(1, rgba(c, 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(sx, sy, rad, 0, Math.PI * 2);
          ctx.fill();
        }

        // 4. Signature Theater Mode element-reactive particles (42 glowing sparks/embers)
        const scaleDt = dt * 60;
        for (let i = 0; i < THEATER_PARTICLES.length; i++) {
          const p = THEATER_PARTICLES[i];
          p.phase += 0.02 * scaleDt;
          let x = p.x * w;
          let y = p.y * h;

          if (elKey === 'fire') {
            y -= (0.48 + (i % 3) * 0.14) * scaleDt;
            x += Math.sin(p.phase) * 0.35 * scaleDt;
          } else if (elKey === 'water') {
            y -= 0.28 * scaleDt;
            x += Math.sin(p.phase * 0.8) * 0.45 * scaleDt;
          } else if (elKey === 'earth') {
            x += Math.cos(p.phase * 0.6) * 0.32 * scaleDt;
            y += Math.sin(p.phase * 0.5) * 0.28 * scaleDt;
          } else if (elKey === 'air') {
            x += (0.58 + (i % 2) * 0.25) * scaleDt;
            y += Math.sin(p.phase) * 0.22 * scaleDt;
          } else {
            x += Math.cos(p.phase * 0.3) * 0.12 * scaleDt;
            y += Math.sin(p.phase * 0.3) * 0.12 * scaleDt;
          }

          if (y < -12) y = h + 12;
          if (y > h + 12) y = -12;
          if (x < -12) x = w + 12;
          if (x > w + 12) x = -12;
          p.x = x / Math.max(1, w);
          p.y = y / Math.max(1, h);

          const alpha = Math.min(0.92, 0.26 + (Math.sin(p.phase) + 1) * 0.28);
          const col = pal.theater[p.colorIdx] || '#F5D77F';
          // Subtle soft halo + crisp Theater core dot
          ctx.globalAlpha = alpha * 0.35;
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(x, y, p.r * 2.15, 0, Math.PI * 2);
          ctx.fill();

          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(x, y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // 5. Interactive Click / Tap Ripples matching Theater Mode
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.r += rp.vr * scaleDt;
          rp.alpha *= Math.pow(0.962, scaleDt);
          if (rp.alpha <= 0.02 || rp.r >= rp.maxR) {
            ripples.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = rp.alpha;
          ctx.strokeStyle = rp.color;
          ctx.lineWidth = rp.lineW;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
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
    window.addEventListener(
      'pointerdown',
      (e) => {
        if (document.body && document.body.classList.contains('cinema-theater-mode')) return;
        const pal = currentPalette();
        ripples.push({
          x: e.clientX,
          y: e.clientY,
          r: 8,
          maxR: 150,
          vr: 2.35,
          alpha: 0.65,
          lineW: 1.8,
          color: pal.ripple
        });
        if (ripples.length > 8) ripples.shift();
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
