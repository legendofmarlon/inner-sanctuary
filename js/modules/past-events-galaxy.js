/**
 * Inner Sanctuary Wellness Foundation — Twilight Indigo Night Sky & Majestic Shooting Stars
 * Three.js bokeh stars, constellation lines, drifting fireflies, and movie-like meteor showers.
 */
(function () {
  'use strict';

  const TWILIGHT_INDIGO_PALETTE = {
    primary: 0xbfdbfe,
    secondary: 0x60a5fa,
    warmAccent: 0xfde68a,
    mist: 0x090f20,
    driftY: 5.5,
    sway: 0.85
  };

  function createBokehTexture() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.22, 'rgba(254, 249, 195, 0.92)');
    grad.addColorStop(0.55, 'rgba(147, 197, 253, 0.3)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  class SanctuaryMemoryGalaxy {
    constructor(canvasId) {
      this.canvas = document.getElementById(canvasId);
      if (!this.canvas || typeof THREE === 'undefined') return;

      this.mouse = { x: 0, y: 0, tx: 0, ty: 0 };
      this.scrollZ = 0;
      this.targetScrollZ = 0;
      this.shootingStars = [];
      this.wishQueue = [];
      this.clock = new THREE.Clock();
      this.prefersReducedMotion =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      this.initScene();
      this.bindEvents();
      this.animate();
    }

    initScene() {
      const w = window.innerWidth;
      const h = window.innerHeight;

      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      this.renderer.setSize(w, h);

      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(TWILIGHT_INDIGO_PALETTE.mist, 0.0022);

      this.camera = new THREE.PerspectiveCamera(54, w / h, 1, 1200);
      this.camera.position.set(0, 0, 180);

      const bokehTex = createBokehTexture();
      this.bokehTex = bokehTex;

      // Layer 1: Twilight Indigo Canopy Stars
      const starCount = w < 768 ? 220 : 440;
      const starGeo = new THREE.BufferGeometry();
      this.bokehTex = bokehTex;
      this.wishStars = [];
      const starPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        starPos[i * 3] = (Math.random() - 0.5) * 460;
        starPos[i * 3 + 1] = (Math.random() - 0.5) * 280;
        starPos[i * 3 + 2] = (Math.random() - 0.5) * 420 - 80;
      }
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      this.starMat = new THREE.PointsMaterial({
        size: w < 768 ? 4.4 : 5.2,
        map: bokehTex,
        color: TWILIGHT_INDIGO_PALETTE.primary,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      this.stars = new THREE.Points(starGeo, this.starMat);
      this.scene.add(this.stars);

      // Layer 1B: Faint Constellation Lines connecting upper-sky stars
      const constPositions = [];
      for (let i = 0; i < Math.min(starCount, 120); i++) {
        const ax = starPos[i * 3];
        const ay = starPos[i * 3 + 1];
        const az = starPos[i * 3 + 2];
        for (let j = i + 1; j < Math.min(starCount, 120); j++) {
          const dx = ax - starPos[j * 3];
          const dy = ay - starPos[j * 3 + 1];
          const dz = az - starPos[j * 3 + 2];
          const distSq = dx * dx + dy * dy + dz * dz;
          if (distSq > 900 && distSq < 4600) {
            constPositions.push(ax, ay, az, starPos[j * 3], starPos[j * 3 + 1], starPos[j * 3 + 2]);
            if (constPositions.length > 260 * 6) break;
          }
        }
        if (constPositions.length > 260 * 6) break;
      }
      if (constPositions.length > 0) {
        const constGeo = new THREE.BufferGeometry();
        constGeo.setAttribute('position', new THREE.Float32BufferAttribute(constPositions, 3));
        const constMat = new THREE.LineBasicMaterial({
          color: 0x93c5fd,
          transparent: true,
          opacity: 0.11,
          blending: THREE.AdditiveBlending
        });
        this.constellations = new THREE.LineSegments(constGeo, constMat);
        this.scene.add(this.constellations);
      }

      // Layer 2: Drifting Twilight Fireflies
      this.moteCount = w < 768 ? 75 : 150;
      const moteGeo = new THREE.BufferGeometry();
      const motePos = new Float32Array(this.moteCount * 3);
      this.moteSeeds = new Float32Array(this.moteCount * 2);
      for (let i = 0; i < this.moteCount; i++) {
        motePos[i * 3] = (Math.random() - 0.5) * 320;
        motePos[i * 3 + 1] = (Math.random() - 0.5) * 220;
        motePos[i * 3 + 2] = (Math.random() - 0.5) * 260;
        this.moteSeeds[i * 2] = Math.random() * Math.PI * 2;
        this.moteSeeds[i * 2 + 1] = 0.5 + Math.random() * 0.9;
      }
      moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
      this.moteGeo = moteGeo;
      this.moteMat = new THREE.PointsMaterial({
        size: w < 768 ? 8.5 : 10.5,
        map: bokehTex,
        color: TWILIGHT_INDIGO_PALETTE.secondary,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      this.motes = new THREE.Points(moteGeo, this.moteMat);
      this.scene.add(this.motes);

      // Layer 3: Majestic Shooting Stars Pool (core + tail line + stardust wake)
      const poolSize = 8;
      for (let i = 0; i < poolSize; i++) {
        const lineGeo = new THREE.BufferGeometry();
        lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
        const lineMat = new THREE.LineBasicMaterial({
          color: i % 2 === 0 ? 0xfef08a : 0xe0f2fe,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending
        });
        const line = new THREE.Line(lineGeo, lineMat);

        const headGeo = new THREE.BufferGeometry();
        headGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3));
        const headMat = new THREE.PointsMaterial({
          size: 20,
          map: bokehTex,
          color: 0xffffff,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        });
        const head = new THREE.Points(headGeo, headMat);

        // Stardust wake particles trailing behind the comet head
        const wakeCount = 16;
        const wakeGeo = new THREE.BufferGeometry();
        wakeGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(wakeCount * 3), 3));
        const wakeMat = new THREE.PointsMaterial({
          size: 9,
          map: bokehTex,
          color: 0xfde68a,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        });
        const wake = new THREE.Points(wakeGeo, wakeMat);

        this.scene.add(line);
        this.scene.add(wake);
        this.scene.add(head);

        this.shootingStars.push({
          line,
          lineGeo,
          lineMat,
          head,
          headGeo,
          headMat,
          wake,
          wakeGeo,
          wakeMat,
          wakeCount,
          active: false,
          isAmbient: i < 3,
          cooldown: i < 3 ? 0.8 + i * 2.2 : 9999,
          progress: 0,
          duration: 1.4,
          startX: 0,
          startY: 0,
          startZ: -40,
          vx: 0,
          vy: 0,
          tailLen: 48
        });
      }
    }

    spawnShootingStar(star, majestic = false) {
      const fromLeft = majestic ? Math.random() > 0.25 : Math.random() > 0.35;
      if (majestic) {
        star.startX = fromLeft ? -195 - Math.random() * 45 : 195 + Math.random() * 45;
        star.startY = 58 + Math.random() * 52;
        star.startZ = 10 + Math.random() * 25;
        const speed = 155 + Math.random() * 55;
        const angle = fromLeft
          ? -0.24 - Math.random() * 0.14
          : Math.PI + 0.24 + Math.random() * 0.14;
        star.vx = Math.cos(angle) * speed;
        star.vy = Math.sin(angle) * speed;
        star.tailLen = 85 + Math.random() * 35;
        star.duration = 2.0 + Math.random() * 0.85;
        star.headMat.size = 40 + Math.random() * 14;
        star.headMat.color.setHex(0xffffff);
        star.lineMat.color.setHex(Math.random() > 0.35 ? 0xfef08a : 0xbae6fd);
        star.wakeMat.size = 14;
        star.wakeMat.color.setHex(Math.random() > 0.4 ? 0xfde68a : 0x93c5fd);
      } else {
        star.startX = fromLeft ? -170 - Math.random() * 50 : 170 + Math.random() * 50;
        star.startY = 50 + Math.random() * 65;
        star.startZ = -30 - Math.random() * 110;
        const speed = 185 + Math.random() * 75;
        const angle = fromLeft ? -0.36 - Math.random() * 0.18 : Math.PI + 0.36 + Math.random() * 0.18;
        star.vx = Math.cos(angle) * speed;
        star.vy = Math.sin(angle) * speed;
        star.tailLen = 36 + Math.random() * 26;
        star.duration = 1.15 + Math.random() * 0.45;
        star.headMat.size = 18;
        star.headMat.color.setHex(0xffffff);
        star.lineMat.color.setHex(0xe0f2fe);
        star.wakeMat.size = 7;
      }
      star.progress = 0;
      star.active = true;
    }

    launchWishStar() {
      if (this.prefersReducedMotion) return;
      // 1. Keep background Three.js meteor shower flowing
      const delays = [0, 0.32, 0.68, 1.05, 1.48, 1.92];
      delays.forEach((delay) => {
        this.wishQueue.push({ delay });
      });
      // 2. Launch forefront 2D canvas shooting stars + have Echo weave through their trails
      this.launchForegroundWishShower();
      // 3. Leave a lingering golden Wish Star twinkling in the night sky
      this.addWishConstellationStar();
    }

    addWishConstellationStar() {
      if (!this.scene || !this.bokehTex || typeof THREE === 'undefined') return;
      if (!this.wishStars) this.wishStars = [];
      if (this.wishStars.length >= 24) return;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
          [(Math.random() - 0.5) * 260, 20 + Math.random() * 95, -40 - Math.random() * 140],
          3
        )
      );
      const mat = new THREE.PointsMaterial({
        size: 14,
        map: this.bokehTex,
        color: 0xf5d77f,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const pt = new THREE.Points(geo, mat);
      this.scene.add(pt);
      this.wishStars.push({ mat, phase: Math.random() * Math.PI * 2 });
    }

    launchForegroundWishShower() {
      let canvas = document.getElementById('peWishOverlayCanvas');
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.id = 'peWishOverlayCanvas';
        canvas.setAttribute('aria-hidden', 'true');
        canvas.style.cssText =
          'position:fixed;inset:0;width:100%;height:100%;z-index:9500;pointer-events:none;display:block;';
        document.body.appendChild(canvas);
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const starSpecs = [
        { delay: 0.0, sx: -60, sy: h * 0.22, ex: w + 100, ey: h * 0.56, dur: 1.35, color: '#FEF08A', glow: '#F59E0B' },
        { delay: 0.35, sx: w + 60, sy: h * 0.16, ex: -100, ey: h * 0.48, dur: 1.45, color: '#E0F2FE', glow: '#60A5FA' },
        { delay: 0.72, sx: -60, sy: h * 0.46, ex: w + 100, ey: h * 0.18, dur: 1.4, color: '#FDE68A', glow: '#F59E0B' },
        { delay: 1.15, sx: w * 0.15, sy: -40, ex: w * 0.88, ey: h * 0.72, dur: 1.5, color: '#FFFFFF', glow: '#93C5FD' },
        { delay: 1.55, sx: w + 60, sy: h * 0.52, ex: -100, ey: h * 0.22, dur: 1.35, color: '#FEF08A', glow: '#F59E0B' },
        { delay: 1.95, sx: -60, sy: h * 0.3, ex: w + 100, ey: h * 0.68, dur: 1.55, color: '#BAE6FD', glow: '#38BDF8' }
      ];

      const sparks = [];
      const startTime = performance.now();
      if (window.sanctuaryEcho && typeof window.sanctuaryEcho.burst === 'function') {
        window.sanctuaryEcho.burst(14);
      }

      const renderFrame = (now) => {
        const elapsed = (now - startTime) / 1000;
        ctx.clearRect(0, 0, w, h);

        let anyAlive = false;
        let activeLead = null;

        for (const st of starSpecs) {
          if (elapsed < st.delay) {
            anyAlive = true;
            continue;
          }
          const p = (elapsed - st.delay) / st.dur;
          if (p >= 1) continue;
          anyAlive = true;

          const ease = 1 - Math.pow(1 - p, 2);
          const hx = st.sx + (st.ex - st.sx) * ease;
          const hy = st.sy + (st.ey - st.sy) * ease;
          const dx = st.ex - st.sx;
          const dy = st.ey - st.sy;
          const len = Math.hypot(dx, dy) || 1;
          const tailLen = 190;
          const tx = hx - (dx / len) * tailLen;
          const ty = hy - (dy / len) * tailLen;
          const alpha = Math.sin(p * Math.PI);

          activeLead = { x: hx, y: hy };

          // Tapered glowing comet tail
          const grad = ctx.createLinearGradient(hx, hy, tx, ty);
          grad.addColorStop(0, st.color);
          grad.addColorStop(0.35, st.glow);
          grad.addColorStop(1, 'rgba(0,0,0,0)');

          ctx.save();
          ctx.globalAlpha = alpha * 0.95;
          ctx.strokeStyle = grad;
          ctx.lineWidth = 4.5;
          ctx.lineCap = 'round';
          ctx.shadowColor = st.glow;
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.moveTo(hx, hy);
          ctx.lineTo(tx, ty);
          ctx.stroke();

          // Brilliant star head bloom
          const headGrad = ctx.createRadialGradient(hx, hy, 0, hx, hy, 22);
          headGrad.addColorStop(0, '#FFFFFF');
          headGrad.addColorStop(0.3, st.color);
          headGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = headGrad;
          ctx.beginPath();
          ctx.arc(hx, hy, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Emit sparkling stardust wake particles
          if (Math.random() > 0.25) {
            sparks.push({
              x: hx + (Math.random() - 0.5) * 10,
              y: hy + (Math.random() - 0.5) * 10,
              vx: -(dx / len) * 28 + (Math.random() - 0.5) * 32,
              vy: -(dy / len) * 28 + (Math.random() - 0.5) * 32,
              life: 1,
              size: 1.5 + Math.random() * 2.5,
              color: st.color
            });
          }
        }

        // Render & decay wake sparks
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.x += sp.vx * 0.016;
          sp.y += sp.vy * 0.016;
          sp.life -= 0.025;
          if (sp.life <= 0) {
            sparks.splice(i, 1);
            continue;
          }
          anyAlive = true;
          ctx.save();
          ctx.globalAlpha = sp.life * 0.9;
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Have Echo weave around the active shooting star trails
        if (activeLead && window.sanctuaryEcho && typeof window.sanctuaryEcho.chaseStarPoint === 'function') {
          const swirlX = activeLead.x + Math.cos(elapsed * 5.2) * 58;
          const swirlY = activeLead.y + Math.sin(elapsed * 5.2) * 44;
          window.sanctuaryEcho.chaseStarPoint(swirlX, swirlY, 450);
        }

        if (anyAlive) {
          requestAnimationFrame(renderFrame);
        } else {
          ctx.clearRect(0, 0, w, h);
        }
      };

      requestAnimationFrame(renderFrame);
    }

    updateShootingStars(dt) {
      if (this.prefersReducedMotion) return;

      // Process queued majestic wish stars
      for (let i = this.wishQueue.length - 1; i >= 0; i--) {
        this.wishQueue[i].delay -= dt;
        if (this.wishQueue[i].delay <= 0) {
          this.wishQueue.splice(i, 1);
          const slot =
            this.shootingStars.find((s) => !s.active && !s.isAmbient) ||
            this.shootingStars.find((s) => !s.active);
          if (slot) this.spawnShootingStar(slot, true);
        }
      }

      for (const s of this.shootingStars) {
        if (!s.active) {
          if (s.isAmbient) {
            s.cooldown -= dt;
            if (s.cooldown <= 0) {
              this.spawnShootingStar(s, false);
            }
          }
          continue;
        }

        s.progress += dt / s.duration;
        if (s.progress >= 1) {
          s.active = false;
          s.lineMat.opacity = 0;
          s.headMat.opacity = 0;
          s.wakeMat.opacity = 0;
          if (s.isAmbient) {
            s.cooldown = 2.6 + Math.random() * 4.5;
          }
          continue;
        }

        const t = s.progress * s.duration;
        const hx = s.startX + s.vx * t;
        const hy = s.startY + s.vy * t;
        const hz = s.startZ;

        const mag = Math.hypot(s.vx, s.vy) || 1;
        const dirX = s.vx / mag;
        const dirY = s.vy / mag;
        const tx = hx - dirX * s.tailLen;
        const ty = hy - dirY * s.tailLen;

        const lPos = s.lineGeo.attributes.position.array;
        lPos[0] = hx;
        lPos[1] = hy;
        lPos[2] = hz;
        lPos[3] = tx;
        lPos[4] = ty;
        lPos[5] = hz;
        s.lineGeo.attributes.position.needsUpdate = true;

        const hPos = s.headGeo.attributes.position.array;
        hPos[0] = hx;
        hPos[1] = hy;
        hPos[2] = hz;
        s.headGeo.attributes.position.needsUpdate = true;

        // Update trailing stardust wake particles
        const wPos = s.wakeGeo.attributes.position.array;
        for (let k = 0; k < s.wakeCount; k++) {
          const frac = (k + 1) / s.wakeCount;
          const jitter = Math.sin(k * 7.3 + s.progress * 18) * 1.4;
          wPos[k * 3] = hx - dirX * s.tailLen * frac + jitter;
          wPos[k * 3 + 1] = hy - dirY * s.tailLen * frac - jitter * 0.6;
          wPos[k * 3 + 2] = hz;
        }
        s.wakeGeo.attributes.position.needsUpdate = true;

        const alpha = Math.sin(s.progress * Math.PI);
        s.lineMat.opacity = alpha * 0.88;
        s.headMat.opacity = alpha * 0.98;
        s.wakeMat.opacity = alpha * 0.72;
      }
    }

    setChapterTarget(_chapterIndex, _elementKey) {
      // Keep the beloved twilight palm-indigo sky unified across all past gatherings
    }

    bindEvents() {
      window.addEventListener('resize', () => {
        if (!this.renderer || !this.camera) return;
        const w = window.innerWidth;
        const h = window.innerHeight;
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h);
      });

      window.addEventListener(
        'pointermove',
        (e) => {
          this.mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
          this.mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
        },
        { passive: true }
      );

      const updateScroll = () => {
        const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const pct = Math.min(1, Math.max(0, (window.scrollY || 0) / docH));
        this.targetScrollZ = pct * 140;
      };
      window.addEventListener('scroll', updateScroll, { passive: true });
      updateScroll();
    }

    animate() {
      requestAnimationFrame(() => this.animate());
      if (!this.renderer || !this.scene || !this.camera) return;

      const dt = Math.min(this.clock.getDelta(), 0.05);
      const elapsed = this.clock.elapsedTime;

      this.mouse.x += (this.mouse.tx - this.mouse.x) * 0.04;
      this.mouse.y += (this.mouse.ty - this.mouse.y) * 0.04;
      this.scrollZ += (this.targetScrollZ - this.scrollZ) * 0.06;

      this.camera.position.x = this.mouse.x * 15;
      this.camera.position.y = -this.mouse.y * 9;
      this.camera.position.z = 180 - this.scrollZ;
      this.camera.lookAt(0, 0, this.camera.position.z - 220);

      if (!this.prefersReducedMotion && this.moteGeo) {
        this.stars.rotation.y += dt * 0.012;
        if (this.constellations) {
          this.constellations.rotation.y += dt * 0.012;
        }

        const pos = this.moteGeo.attributes.position.array;
        const driftY = TWILIGHT_INDIGO_PALETTE.driftY;
        const sway = TWILIGHT_INDIGO_PALETTE.sway;

        for (let i = 0; i < this.moteCount; i++) {
          const phase = this.moteSeeds[i * 2];
          const speed = this.moteSeeds[i * 2 + 1];
          pos[i * 3] += Math.sin(elapsed * 0.7 * speed + phase) * sway * dt * 6;
          pos[i * 3 + 1] += driftY * speed * dt;

          if (pos[i * 3 + 1] > 115) {
            pos[i * 3 + 1] = -115;
            pos[i * 3] = (Math.random() - 0.5) * 320;
          }
        }
        this.moteGeo.attributes.position.needsUpdate = true;
      }

      if (this.wishStars && this.wishStars.length) {
        for (const ws of this.wishStars) {
          ws.mat.opacity = 0.55 + Math.sin(elapsed * 2.4 + ws.phase) * 0.35;
        }
      }

      this.updateShootingStars(dt);
      this.renderer.render(this.scene, this.camera);
    }
  }

  window.SanctuaryMemoryGalaxy = SanctuaryMemoryGalaxy;
})();
