/**
 * Inner Sanctuary — Air Week Transparent Live Sunbeams & Air Motes Overlay
 * Layers gently OVER the existing sky-over-water background (never hides it!).
 * Active only when body[data-element="air"]. Zero transform on body.
 */
(function () {
  'use strict';

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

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
      'opacity:0',
      'transition:opacity 0.9s ease'
    ].join(';');
    document.body.prepend(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1;
    let mouseX = 0.5, mouseY = 0.35;
    let targetX = 0.5, targetY = 0.35;

    // Layered 3D depth air motes (near = larger/faster, far = tiny/soft)
    const MOTES = Array.from({ length: 42 }, (_, i) => {
      const depth = 0.3 + Math.random() * 0.9;
      return {
        x: Math.random(),
        y: Math.random(),
        r: (1.2 + Math.random() * 2.4) * depth,
        vx: (0.008 + Math.random() * 0.016) * depth,
        vy: -(0.006 + Math.random() * 0.014) * depth,
        depth,
        phase: Math.random() * Math.PI * 2,
        warm: i % 3 !== 0
      };
    });

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = Math.max(1, window.innerWidth);
      h = Math.max(1, window.innerHeight);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function isAirActive() {
      return document.body && document.body.getAttribute('data-element') === 'air';
    }

    let lastTs = performance.now();
    let t = 0;

    function frame(ts) {
      const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
      lastTs = ts;

      const active = isAirActive();
      canvas.style.opacity = active ? '1' : '0';

      if (active && !document.hidden) {
        t += dt;
        mouseX += (targetX - mouseX) * 0.04;
        mouseY += (targetY - mouseY) * 0.04;

        ctx.clearRect(0, 0, w, h);

        // 1. Soft diagonal golden sunbeams slicing gently from upper sky
        const sunX = w * (0.72 + (mouseX - 0.5) * 0.06);
        const sunY = -h * 0.08;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (let i = 0; i < 4; i++) {
          const drift = Math.sin(t * 0.18 + i * 1.6) * 0.05;
          const angle = 2.02 + i * 0.14 + drift;
          const len = Math.max(w, h) * 1.35;
          const spread = 0.055 + (i % 2) * 0.025;
          const alpha = 0.06 + (Math.sin(t * 0.35 + i * 2.1) * 0.5 + 0.5) * 0.05;

          const grad = ctx.createLinearGradient(
            sunX,
            sunY,
            sunX + Math.cos(angle) * len,
            sunY + Math.sin(angle) * len
          );
          grad.addColorStop(0, `rgba(255, 240, 195, ${(alpha * 1.6).toFixed(3)})`);
          grad.addColorStop(0.55, `rgba(255, 224, 150, ${(alpha * 0.7).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(255, 224, 150, 0)');

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(sunX, sunY);
          ctx.lineTo(sunX + Math.cos(angle - spread) * len, sunY + Math.sin(angle - spread) * len);
          ctx.lineTo(sunX + Math.cos(angle + spread) * len, sunY + Math.sin(angle + spread) * len);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // 2. Floating 3D-depth sunlit air motes gliding across sky & water horizon
        const pxOff = (mouseX - 0.5) * 28;
        const pyOff = (mouseY - 0.5) * 18;
        for (const m of MOTES) {
          m.x += m.vx * dt;
          m.y += m.vy * dt + Math.sin(t * 0.7 + m.phase) * 0.004 * dt;
          if (m.x > 1.04) m.x = -0.04;
          if (m.y < -0.04) m.y = 1.04;

          const sx = m.x * w + pxOff * m.depth;
          const sy = m.y * h + pyOff * m.depth;
          const twinkle = 0.45 + 0.55 * (Math.sin(t * 1.4 + m.phase) * 0.5 + 0.5);
          const alpha = (0.28 + m.depth * 0.32) * twinkle;

          const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, m.r * 3.2);
          if (m.warm) {
            g.addColorStop(0, `rgba(255, 246, 205, ${alpha.toFixed(3)})`);
            g.addColorStop(1, 'rgba(255, 246, 205, 0)');
          } else {
            g.addColorStop(0, `rgba(210, 248, 255, ${(alpha * 0.9).toFixed(3)})`);
            g.addColorStop(1, 'rgba(210, 248, 255, 0)');
          }
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(sx, sy, m.r * 3.2, 0, Math.PI * 2);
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
