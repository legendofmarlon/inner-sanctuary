// Inner Sanctuary Wellness Foundation — Interactive Scripts & Forest Exploration Engine

document.addEventListener('DOMContentLoaded', () => {

  // Floating $1 Seed Action Button, Pause Booth Pill & Back to Top Medallion on Scroll
  const floatingSeedPill = document.getElementById('floating-seed-pill');
  const btnBackToTop = document.getElementById('btnBackToTop');
  const floatingPausePill = document.querySelector('.floating-pause-booth-pill');
  const pwaBanner = document.getElementById('pwaInstallBanner');
  if (floatingSeedPill || btnBackToTop || floatingPausePill) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const circleGrowth = document.getElementById('circle-growth');
          let isOverDonation = false;
          if (circleGrowth) {
            const rect = circleGrowth.getBoundingClientRect();
            if (rect.top < window.innerHeight + 80 && rect.bottom > -80) {
              isOverDonation = true;
            }
          }
          if (floatingSeedPill) {
            const heroActions = document.querySelector('.hero-mission-actions');
            let isOverHeroCTAs = false;
            if (heroActions) {
              const r = heroActions.getBoundingClientRect();
              if (r.top < window.innerHeight + 80 && r.bottom > -80) {
                isOverHeroCTAs = true;
              }
            }
            const seedThreshold = (window.innerWidth <= 768) ? 1200 : 340;
            if (isOverDonation || isOverHeroCTAs) {
              document.body.classList.add('viewing-donation');
              floatingSeedPill.classList.remove('is-visible');
            } else {
              document.body.classList.remove('viewing-donation');
              if (window.scrollY > seedThreshold) {
                floatingSeedPill.classList.add('is-visible');
              } else {
                floatingSeedPill.classList.remove('is-visible');
              }
            }
          }
          if (floatingPausePill) {
            if (window.scrollY > 380 && !isOverDonation) {
              floatingPausePill.classList.add('is-visible');
            } else {
              floatingPausePill.classList.remove('is-visible');
            }
          }
          if (btnBackToTop) {
            const topThreshold = (window.innerWidth <= 768) ? 900 : 500;
            if (window.scrollY > topThreshold) {
              btnBackToTop.classList.add('is-visible');
            } else {
              btnBackToTop.classList.remove('is-visible');
            }
          }
          const sanctuaryNav = document.getElementById('sanctuary-nav');
          if (sanctuaryNav) {
            sanctuaryNav.classList.toggle('is-scrolled', window.scrollY > 40);
          }
          const glassLinks = document.querySelectorAll('.home-glass-links a[href^="#"]');
          if (glassLinks.length) {
            const spyTargetMap = {
              '#remember': '#remember',
              '#method': '#method',
              '#community-story': '#sanctuary-cinema-reel',
              '#sanctuary-cinema-reel': '#sanctuary-cinema-reel',
              '#experience': '#open-mic',
              '#open-mic': '#open-mic',
              '#horizons': '#horizons'
            };
            let activeHref = '#remember';
            let bestTop = -Infinity;
            glassLinks.forEach((link) => {
              const href = link.getAttribute('href');
              const targetEl = document.querySelector(spyTargetMap[href] || href);
              if (!targetEl) return;
              const rect = targetEl.getBoundingClientRect();
              if ((rect.width > 0 || rect.height > 0) && rect.top <= 180 && rect.top > bestTop) {
                bestTop = rect.top;
                activeHref = href;
              }
            });
            glassLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === activeHref);
            });
          }
          const subnavBar = document.getElementById('sanctuarySubnavBar');
          if (subnavBar && subnavBar.classList.contains('scroll-reveal-subnav')) {
            if (window.scrollY > 360) {
              subnavBar.classList.add('is-visible');
            } else {
              subnavBar.classList.remove('is-visible');
            }
          }
          if (pwaBanner) {
            if (isOverDonation && pwaBanner.style.display !== 'none') {
              pwaBanner.classList.add('pwa-tuck-away');
            } else {
              pwaBanner.classList.remove('pwa-tuck-away');
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  // Universal Accessible Modal Dismissal via ESC key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.key === 'Esc' || e.keyCode === 27) {
      if (typeof window.closePauseModal === 'function') window.closePauseModal();
      if (typeof window.closeBraceletKeepsakeModal === 'function') window.closeBraceletKeepsakeModal();
      if (typeof window.closeSpeakeasyModal === 'function') window.closeSpeakeasyModal();
      if (typeof window.closeIgStoryModal === 'function') window.closeIgStoryModal();
      if (typeof window.closeZeffyModal === 'function') window.closeZeffyModal();
      if (typeof window.closeFunderModal === 'function') window.closeFunderModal();
      if (window.sanctuaryPauseBooth && typeof window.sanctuaryPauseBooth.close === 'function') {
        window.sanctuaryPauseBooth.close();
      }
      if (window.sanctuaryOS && typeof window.sanctuaryOS.close === 'function') {
        window.sanctuaryOS.close();
      }
      const mobileDrawer = document.getElementById('mobile-nav-drawer');
      if (mobileDrawer && mobileDrawer.style.display !== 'none') {
        mobileDrawer.style.display = 'none';
      }
    }
  });


  let soundscape = null;

  // =========================================================================
  // 1. INTERACTIVE FOREST ATMOSPHERE & EXPLORATION ENGINE
  // =========================================================================
  const canvas = document.getElementById('elemental-sanctuary-bg') || document.getElementById('forest-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    // Mouse tracking with lerp for smooth exploration
    const mouse = {
      x: width / 2,
      y: height / 2,
      targetX: width / 2,
      targetY: height / 2,
      isMoving: false,
      radius: 140
    };

    let moveTimeout;
    window.addEventListener('mousemove', (e) => {
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
      mouse.isMoving = true;
      clearTimeout(moveTimeout);
      moveTimeout = setTimeout(() => { mouse.isMoving = false; }, 2000);

      // Parallax botanical silhouettes in corners
      const moveX = (e.clientX - width / 2) / (width / 2);
      const moveY = (e.clientY - height / 2) / (height / 2);
      document.querySelectorAll('.botanical-canopy').forEach((canopy, idx) => {
        const factor = (idx + 1) * 7;
        canopy.style.transform = `translate(${moveX * factor}px, ${moveY * factor}px)${canopy.classList.contains('botanical-top-right') ? ' scaleX(-1)' : ''}`;
      });

      // Update Lantern Aura element
      const lantern = document.getElementById('lantern-aura');
      if (lantern) {
        lantern.style.left = `${e.clientX}px`;
        lantern.style.top = `${e.clientY}px`;
      }
    });

    // Active Element State
    let currentElement = 'fire';

    const elementThemes = {
      earth: {
        shortName: "Earth",
        icon: "🌿",
        name: "🌿 Earth & Forest Sanctuary",
        quote: "Root down so your branches may reach without fear. Feel your feet on the soil.",
        bg: "#F6F3EC",
        soundLabel: "Lush Forest Canopy & Morning Birdsong"
      },
      water: {
        shortName: "Water",
        icon: "🌊",
        name: "🌊 Water & Forest Creek Sanctuary",
        quote: "A gentle mountain creek flowing over smooth stones. Washes away hurry.",
        bg: "#EDF3F5",
        soundLabel: "Soothing Babbling Forest Stream"
      },
      air: {
        shortName: "Air",
        icon: "🌬️",
        name: "🌬️ Air & Ocean Breeze Sanctuary",
        quote: "Unburdening the chest. Open ocean breeze creating space for clarity and weightless peace.",
        bg: "#F2F5F8",
        soundLabel: "Gentle Ocean Wind & Airy Breeze"
      },
      fire: {
        shortName: "Fire",
        icon: "🔥",
        name: "🔥 Fire & Warm Hearth Sanctuary",
        quote: "Moving energy freely without permission. Cozy hearthside warmth.",
        bg: "#FAF2EC",
        soundLabel: "Crackling Wood Fireplace & Warm Hearth"
      },
      ether: {
        shortName: "Ether",
        icon: "🌌",
        name: "🌌 Ether & Celestial Sanctuary",
        quote: "Realizing the sanctuary isn't a place we have to find; it is within you.",
        bg: "#F3EEF8",
        soundLabel: "Gentle Koshi Wind Chimes"
      }
    };

    // -------------------------------------------------------------
    // ELEMENT ANIMATION ENGINES (UNIQUE FOR EACH ELEMENT)
    // -------------------------------------------------------------

    // Somatic Breathwork Universal Particle Physics Synchronizer
    function applySomaticBreathPhysics(particle) {
      if (!window.sanctuaryBreathSync || !window.sanctuaryBreathSync.active) return;
      const step = window.sanctuaryBreathSync.step; // 0: Inhale (solid 4s), 1: Exhale (solid 4s)
      const ease = window.sanctuaryBreathSync.ease || 0.5;
      const centerX = width / 2;
      const centerY = height * 0.42;

      const dx = centerX - particle.x;
      const dy = centerY - particle.y;
      const dist = Math.hypot(dx, dy) || 1;
      const nx = dx / dist;
      const ny = dy / dist;

      if (step === 0) {
        // INHALE: Gentle somatic gravitational pull drawing inward toward sanctuary center
        const force = ease * 0.22;
        particle.vx += nx * force;
        particle.vy += ny * force;
      } else {
        // EXHALE: Gentle expansive dispersion wave radiating outward
        const force = ease * 0.25;
        particle.vx -= nx * force;
        particle.vy -= ny * force;
      }
    }

    // 1. EARTH: Fireflies & Floating Botanical Leaves
    class Firefly {
      constructor(startX, startY, isBurst = false) {
        this.x = startX !== undefined ? (isBurst ? startX + (Math.random() - 0.5) * 30 : startX) : Math.random() * width;
        this.y = startY !== undefined ? (isBurst ? startY + (Math.random() - 0.5) * 30 : startY) : Math.random() * height;
        this.size = Math.random() * 2.6 + 1.2;
        this.baseSize = this.size;
        this.isBurst = isBurst;
        this.alpha = Math.random() * 0.5 + 0.35;
        this.pulseSpeed = Math.random() * 0.024 + 0.012;
        this.pulsePhase = Math.random() * Math.PI * 2;
        this.vx = (Math.random() - 0.5) * (isBurst ? 3.5 : 0.45);
        this.vy = (Math.random() - 0.5) * (isBurst ? 3.5 : 0.45) - (isBurst ? 0.8 : 0.15);
        this.lifespan = isBurst ? Math.random() * 90 + 60 : Infinity;
        this.age = 0;
        this.hueShift = Math.random() > 0.4 ? '248, 217, 140' : '175, 215, 160';
      }

      update() {
        this.age++;
        this.pulsePhase += this.pulseSpeed;
        this.vx += (Math.random() - 0.5) * 0.03;
        this.vy += (Math.random() - 0.5) * 0.03 - 0.003;

        // Synchronize with whole-page somatic breath pulse
        applySomaticBreathPhysics(this);

        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          const angle = Math.atan2(dy, dx);
          this.vx += Math.cos(angle) * force * 0.3;
          this.vy += Math.sin(angle) * force * 0.3;
          this.size = this.baseSize * (1 + force * 0.7);
        } else {
          this.size = this.baseSize;
        }

        this.vx *= 0.98;
        this.vy *= 0.98;
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < -20) this.x = width + 20;
        if (this.x > width + 20) this.x = -20;
        if (this.y < -20) this.y = height + 20;
        if (this.y > height + 20) this.y = -20;

        return this.lifespan === Infinity || this.age < this.lifespan;
      }

      draw() {
        // Natural Lampyridae double-sine flash curve
        const rawPulse = Math.sin(this.pulsePhase) * Math.sin(this.pulsePhase * 0.45);
        const pulse = Math.max(0, rawPulse);
        const fade = this.isBurst ? Math.max(0, 1 - this.age / this.lifespan) : 1;
        const currentAlpha = this.alpha * (0.12 + pulse * 0.88) * fade;

        // Wide atmospheric emerald halo
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 5.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(95, 123, 107, ${currentAlpha * 0.16})`;
        ctx.fill();

        // Warm luminous mid-glow
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${this.hueShift}, ${currentAlpha * 0.45})`;
        ctx.fill();

        // Sharp glowing core
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 252, 235, ${currentAlpha * 0.95})`;
        ctx.fill();
      }
    }

    class DriftingLeaf {
      constructor() {
        this.reset(true);
      }

      reset(init = false) {
        this.x = Math.random() * width;
        this.y = init ? Math.random() * height : -35;
        this.size = Math.random() * 8 + 6;
        this.speedY = Math.random() * 0.4 + 0.3;
        this.oscSpeed = Math.random() * 0.018 + 0.009;
        this.oscAmp = Math.random() * 32 + 18;
        this.angleZ = Math.random() * Math.PI * 2;
        this.angleY = Math.random() * Math.PI * 2; // 3D flip angle
        this.rotSpeedZ = (Math.random() - 0.5) * 0.015;
        this.rotSpeedY = Math.random() * 0.02 + 0.01;
        this.startX = this.x;
        this.time = Math.random() * 100;
        this.isAmber = Math.random() > 0.45;
      }

      update() {
        this.time += this.oscSpeed;
        this.y += this.speedY;
        this.x = this.startX + Math.sin(this.time) * this.oscAmp;
        this.angleZ += this.rotSpeedZ;
        this.angleY += this.rotSpeedY;

        // Breathwork sync: leaves gently float upward on inhale, drift softly down on exhale
        if (window.sanctuaryBreathSync && window.sanctuaryBreathSync.active) {
          const bStep = window.sanctuaryBreathSync.step;
          const bEase = window.sanctuaryBreathSync.ease || 0.5;
          this.y += (bStep === 0 ? -0.45 : 0.40) * bEase;
        }

        if (this.y > height + 40) this.reset();
      }

      draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angleZ);
        // 3D yaw squish simulation
        const flip = Math.cos(this.angleY);
        ctx.scale(flip, 1);

        const fillColor = this.isAmber 
          ? (flip >= 0 ? 'rgba(197, 154, 63, 0.22)' : 'rgba(224, 182, 88, 0.16)')
          : (flip >= 0 ? 'rgba(95, 123, 107, 0.24)' : 'rgba(125, 160, 140, 0.18)');

        ctx.fillStyle = fillColor;
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 1.2);
        ctx.quadraticCurveTo(this.size * 0.75, 0, 0, this.size * 1.2);
        ctx.quadraticCurveTo(-this.size * 0.75, 0, 0, -this.size * 1.2);
        ctx.fill();

        // Central vein
        ctx.strokeStyle = this.isAmber ? 'rgba(165, 125, 45, 0.22)' : 'rgba(70, 95, 80, 0.22)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 1.1);
        ctx.lineTo(0, this.size * 1.1);
        ctx.stroke();

        ctx.restore();
      }
    }

    // 2. WATER: Translucent Shimmering Bubbles & Specular Highlights
    class WaterBubble {
      constructor(startX, startY, isBurst = false) {
        this.reset(startX === undefined, startX, startY, isBurst);
      }

      reset(init = false, startX, startY, isBurst = false) {
        this.isBurst = isBurst;
        this.age = 0;
        this.lifespan = isBurst ? Math.random() * 80 + 50 : Infinity;
        this.x = startX !== undefined ? startX + (Math.random() - 0.5) * 36 : Math.random() * width;
        this.y = startY !== undefined ? startY + (Math.random() - 0.5) * 36 : (init ? Math.random() * height : height + 25);
        this.radius = isBurst ? (Math.random() * 6.5 + 2.5) : (Math.random() * 5.5 + 2.5);
        this.speedY = isBurst ? (Math.random() * 2.2 + 0.9) : (Math.random() * 0.7 + 0.35);
        this.speedX = isBurst ? (Math.random() - 0.5) * 2.2 : 0;
        this.oscSpeed = Math.random() * 0.025 + 0.01;
        this.oscAmp = Math.random() * 16 + 6;
        this.startX = this.x;
        this.time = Math.random() * 50;
        this.alpha = Math.random() * 0.32 + 0.14;
      }

      update() {
        this.age++;
        this.time += this.oscSpeed;
        this.y -= this.speedY;
        if (this.speedX) {
          this.x += this.speedX;
          this.speedX *= 0.98;
        }
        this.x = this.startX + Math.sin(this.time) * this.oscAmp;

        // Breathwork sync: rising aquatic buoyancy on inhale, calm dispersion on exhale
        if (window.sanctuaryBreathSync && window.sanctuaryBreathSync.active) {
          const bStep = window.sanctuaryBreathSync.step;
          const bEase = window.sanctuaryBreathSync.ease || 0.5;
          this.y += (bStep === 0 ? -0.55 : 0.25) * bEase;
        }

        if (this.isBurst && (this.age > this.lifespan || this.y < -30)) return false;
        if (this.y < -30) this.reset();
        return true;
      }

      draw() {
        const fade = this.isBurst ? Math.max(0, 1 - this.age / this.lifespan) : 1;
        const currentAlpha = this.alpha * fade;
        ctx.save();
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(92, 168, 185, ${currentAlpha * 0.18})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(180, 225, 235, ${currentAlpha * 0.75})`;
        ctx.lineWidth = 0.9;
        ctx.stroke();

        // Primary specular highlight (top left)
        ctx.beginPath();
        ctx.arc(this.x - this.radius * 0.35, this.y - this.radius * 0.35, this.radius * 0.26, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${currentAlpha * 0.92})`;
        ctx.fill();

        // Secondary rim refraction (bottom right)
        ctx.beginPath();
        ctx.arc(this.x + this.radius * 0.28, this.y + this.radius * 0.28, this.radius * 0.14, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(180, 230, 245, ${currentAlpha * 0.65})`;
        ctx.fill();
        ctx.restore();
      }
    }

    const waterRipples = [];
    window.addEventListener('mousemove', (e) => {
      if (currentElement === 'water' && Math.random() > 0.65) {
        waterRipples.push({
          x: e.clientX,
          y: e.clientY,
          radius: 4,
          maxRadius: Math.random() * 45 + 35,
          alpha: 0.35
        });
      } else if (currentElement === 'fire' && Math.random() > 0.75) {
        fireEmbers.push(new FireEmber(e.clientX, e.clientY, true));
      } else if (currentElement === 'air' && Math.random() > 0.75) {
        airMotes.push(new SunbeamMote(e.clientX, e.clientY, true));
      } else if (currentElement === 'earth' && Math.random() > 0.88) {
        earthFireflies.push(new Firefly(e.clientX, e.clientY, true));
      }
    });

    // 3. AIR: Flowing Wind Streams & Weightless Sunbeam Motes
    class DandelionSeed {
      constructor(startX, startY, isBurst = false) {
        this.reset(startX === undefined, startX, startY, isBurst);
      }

      reset(init = false, startX, startY, isBurst = false) {
        this.isBurst = isBurst;
        this.age = 0;
        this.lifespan = isBurst ? Math.random() * 120 + 80 : Infinity;
        this.x = startX !== undefined ? startX + (Math.random() - 0.5) * 20 : (init ? Math.random() * width : -30);
        this.y = startY !== undefined ? startY + (Math.random() - 0.5) * 20 : Math.random() * height;
        this.speedX = isBurst ? (Math.random() * 2.8 + 1.2) : (Math.random() * 1.4 + 0.8);
        this.speedY = isBurst ? (Math.random() - 0.5) * 1.8 : ((Math.random() - 0.5) * 0.3);
        this.size = Math.random() * 4 + 3;
        this.angle = Math.random() * Math.PI * 2;
        this.alpha = Math.random() * 0.35 + 0.2;
      }

      update() {
        this.age++;
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 180) {
          this.speedX += 0.08;
          this.x += (dx / dist) * 2;
          this.y += (dy / dist) * 2;
        }

        // Breathwork sync: seeds drift inward toward center on inhale, swirl outward on exhale
        if (window.sanctuaryBreathSync && window.sanctuaryBreathSync.active) {
          const bStep = window.sanctuaryBreathSync.step;
          const bEase = window.sanctuaryBreathSync.ease || 0.5;
          const cDx = (width / 2) - this.x;
          this.x += (bStep === 0 ? (cDx > 0 ? 0.35 : -0.35) : (cDx > 0 ? -0.45 : 0.45)) * bEase;
        }

        this.x += this.speedX;
        this.y += this.speedY;
        this.angle += 0.02;

        if (this.isBurst && (this.age > this.lifespan || this.x > width + 40)) return false;
        if (this.x > width + 40 || this.y < -40 || this.y > height + 40) {
          this.reset();
        }
        return true;
      }

      draw() {
        const fade = this.isBurst ? Math.max(0, 1 - this.age / this.lifespan) : 1;
        const currentAlpha = this.alpha * fade;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.strokeStyle = `rgba(180, 210, 225, ${currentAlpha})`;
        ctx.lineWidth = 1;
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI - Math.PI / 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * this.size * 2, Math.sin(a) * this.size * 2);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(150, 185, 205, ${currentAlpha * 1.2})`;
        ctx.fill();
        ctx.restore();
      }
    }

    class SunbeamMote {
      constructor(startX, startY, isBurst = false) {
        this.reset(startX === undefined, startX, startY, isBurst);
      }

      reset(init = false, startX, startY, isBurst = false) {
        this.isBurst = isBurst;
        this.age = 0;
        this.lifespan = isBurst ? Math.random() * 90 + 60 : Infinity;
        this.x = startX !== undefined ? startX + (Math.random() - 0.5) * 35 : Math.random() * width;
        this.y = startY !== undefined ? startY + (Math.random() - 0.5) * 35 : (init ? Math.random() * height : height + 15);
        this.size = isBurst ? (Math.random() * 3.0 + 1.2) : (Math.random() * 2.2 + 0.8);
        this.speedY = isBurst ? (Math.random() * 2.2 + 0.8) : (Math.random() * 0.35 + 0.18);
        this.speedX = isBurst ? (Math.random() - 0.5) * 2.0 : (Math.random() * 0.2 + 0.05);
        this.alpha = Math.random() * 0.55 + 0.25;
        this.phase = Math.random() * Math.PI * 2;
      }

      update() {
        this.age++;
        this.y -= this.speedY;
        this.x += this.speedX + Math.sin(this.y * 0.015) * 0.35;
        this.phase += 0.025;

        // Breathwork sync: motes lift subtly on inhale, float down gently on exhale
        if (window.sanctuaryBreathSync && window.sanctuaryBreathSync.active) {
          const bStep = window.sanctuaryBreathSync.step;
          const bEase = window.sanctuaryBreathSync.ease || 0.5;
          this.y += (bStep === 0 ? -0.42 : 0.35) * bEase;
        }

        if (this.isBurst && (this.age > this.lifespan || this.y < -20)) return false;
        if (this.y < -20) this.reset();
        return true;
      }

      draw() {
        const twinkle = (Math.sin(this.phase) + 1) / 2;
        const fade = this.isBurst ? Math.max(0, 1 - this.age / this.lifespan) : 1;
        const a = this.alpha * (0.35 + twinkle * 0.65) * fade;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(248, 217, 140, ${a})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 3.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 245, 210, ${a * 0.22})`;
        ctx.fill();
      }
    }

    // 4. FIRE: Thermodynamic Embers & Swirling Heat Turbulence
    class FireEmber {
      constructor(startX, startY, isBurst = false) {
        this.reset(startX === undefined, startX, startY, isBurst);
      }

      reset(init = false, startX, startY, isBurst = false) {
        this.isBurst = isBurst;
        this.age = 0;
        this.maxLife = isBurst ? Math.random() * 70 + 40 : (Math.random() * 140 + 80);
        this.x = startX !== undefined ? startX + (Math.random() - 0.5) * 30 : (width * 0.5 + (Math.random() - 0.5) * (width * 0.85));
        this.y = startY !== undefined ? startY + (Math.random() - 0.5) * 30 : (init ? Math.random() * height : height + 12);
        this.size = isBurst ? (Math.random() * 3.4 + 1.4) : (Math.random() * 2.8 + 1.2);
        this.speedY = isBurst ? (Math.random() * 3.2 + 1.6) : (Math.random() * 1.9 + 1.0);
        this.speedX = isBurst ? (Math.random() - 0.5) * 3.0 : ((Math.random() - 0.5) * 0.9);
        this.wobbleAmp = Math.random() * 2.2 + 0.8;
        this.alpha = Math.random() * 0.75 + 0.35;
        if (!isBurst && init) {
          this.age = Math.random() * this.maxLife;
        }
      }

      update() {
        this.age++;
        this.y -= this.speedY;
        this.x += this.speedX + Math.sin(this.y * 0.025) * this.wobbleAmp;

        // Breathwork sync: Inhale stokes and draws embers with rising thermal draft; exhale lets them drift gently
        if (window.sanctuaryBreathSync && window.sanctuaryBreathSync.active) {
          const bStep = window.sanctuaryBreathSync.step;
          const bEase = window.sanctuaryBreathSync.ease || 0.5;
          this.y -= (bStep === 0 ? 0.55 : -0.22) * bEase;
        }

        const lifeProgress = this.age / this.maxLife;
        this.alpha = (1 - lifeProgress) * 0.85;

        if (this.y < -20 || this.age >= this.maxLife) {
          if (this.isBurst) return false;
          this.reset();
        }
        return true;
      }

      draw() {
        const lifeProgress = this.age / this.maxLife;
        let color;
        if (lifeProgress < 0.25) {
          color = '255, 245, 180'; // Hot golden spark
        } else if (lifeProgress < 0.6) {
          color = '245, 155, 45';  // Radiant amber
        } else {
          color = '215, 65, 30';   // Deep ruby ember
        }

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color}, ${Math.max(0, this.alpha)})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 3.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color}, ${Math.max(0, this.alpha * 0.22)})`;
        ctx.fill();
      }
    }

    // 5. ETHER: Twinkling Starlight & Sacred Orbiting Stardust
    class CelestialStar {
      constructor(startX, startY, isBurst = false) {
        this.isBurst = isBurst;
        this.age = 0;
        this.lifespan = isBurst ? Math.random() * 100 + 60 : Infinity;
        this.x = startX !== undefined ? startX + (Math.random() - 0.5) * 35 : Math.random() * width;
        this.y = startY !== undefined ? startY + (Math.random() - 0.5) * 35 : Math.random() * height;
        this.vx = isBurst ? (Math.random() - 0.5) * 3.5 : 0;
        this.vy = isBurst ? (Math.random() - 0.5) * 3.5 : 0;
        this.size = isBurst ? (Math.random() * 3.0 + 1.4) : (Math.random() * 2 + 0.8);
        this.phase = Math.random() * Math.PI * 2;
        this.speed = Math.random() * 0.04 + 0.01;
        this.color = Math.random() > 0.5 ? 'rgba(197, 154, 63, ' : 'rgba(180, 150, 220, ';
      }

      update() {
        this.age++;
        this.phase += this.speed;

        // Breathwork sync: synchronize starlight pulse and shimmering with the sacred breath
        if (window.sanctuaryBreathSync && window.sanctuaryBreathSync.active) {
          const bEase = window.sanctuaryBreathSync.ease || 0.5;
          this.phase += bEase * 0.035;
        }

        if (this.isBurst) {
          this.x += this.vx;
          this.y += this.vy;
          this.vx *= 0.96;
          this.vy *= 0.96;
          return this.age < this.lifespan;
        }
        return true;
      }

      draw() {
        const twinkle = (Math.sin(this.phase) + 1) / 2;
        const fade = this.isBurst ? Math.max(0, 1 - this.age / this.lifespan) : 1;
        const a = (0.2 + twinkle * 0.65) * fade;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `${this.color}${Math.max(0, a)})`;
        ctx.fill();

        if (twinkle > 0.8) {
          ctx.strokeStyle = `${this.color}${Math.max(0, a * 0.7)})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(this.x - 4, this.y);
          ctx.lineTo(this.x + 4, this.y);
          ctx.moveTo(this.x, this.y - 4);
          ctx.lineTo(this.x, this.y + 4);
          ctx.stroke();
        }
      }
    }

    class OrbitingStardust {
      constructor(startX, startY, isBurst = false) {
        this.isBurst = isBurst;
        this.originX = startX;
        this.originY = startY;
        this.age = 0;
        this.lifespan = isBurst ? Math.random() * 90 + 50 : Infinity;
        this.angle = Math.random() * Math.PI * 2;
        this.radius = isBurst ? (Math.random() * 70 + 20) : (Math.random() * 120 + 30);
        this.speed = (Math.random() * 0.03 + 0.015) * (Math.random() > 0.5 ? 1 : -1);
        this.size = isBurst ? (Math.random() * 2.8 + 1.4) : (Math.random() * 2 + 1);
        this.alpha = Math.random() * 0.5 + 0.3;
      }

      update() {
        this.age++;
        this.angle += this.speed;

        // Breathwork sync: Inhale contracts orbit radius softly inward; exhale expands outward
        if (window.sanctuaryBreathSync && window.sanctuaryBreathSync.active) {
          const bStep = window.sanctuaryBreathSync.step;
          const bEase = window.sanctuaryBreathSync.ease || 0.5;
          this.radius += (bStep === 0 ? -0.18 : 0.20) * bEase;
          this.radius = Math.max(15, Math.min(190, this.radius));
        }

        if (this.isBurst) {
          this.radius += 0.4;
          return this.age < this.lifespan;
        }
        return true;
      }

      draw() {
        const centerRefX = this.isBurst ? (this.originX || mouse.x) : mouse.x;
        const centerRefY = this.isBurst ? (this.originY || mouse.y) : mouse.y;
        const ox = centerRefX + Math.cos(this.angle) * this.radius;
        const oy = centerRefY + Math.sin(this.angle) * (this.radius * 0.6);
        ctx.beginPath();
        ctx.arc(ox, oy, this.size, 0, Math.PI * 2);
        const a = this.isBurst ? this.alpha * (1 - this.age / this.lifespan) : this.alpha;
        ctx.fillStyle = `rgba(185, 145, 235, ${Math.max(0, a)})`;
        ctx.fill();
      }
    }

    // Initialize particle arrays
    const earthFireflies = [];
    for (let i = 0; i < 40; i++) earthFireflies.push(new Firefly());

    const earthLeaves = [];
    for (let i = 0; i < 14; i++) earthLeaves.push(new DriftingLeaf());

    const waterBubbles = [];
    for (let i = 0; i < 30; i++) waterBubbles.push(new WaterBubble());

    const airSeeds = [];
    for (let i = 0; i < 22; i++) airSeeds.push(new DandelionSeed());

    const airMotes = [];
    for (let i = 0; i < 35; i++) airMotes.push(new SunbeamMote());

    const fireEmbers = [];
    for (let i = 0; i < 50; i++) fireEmbers.push(new FireEmber());

    const etherStars = [];
    for (let i = 0; i < 60; i++) etherStars.push(new CelestialStar());

    const etherOrbiters = [];
    for (let i = 0; i < 20; i++) etherOrbiters.push(new OrbitingStardust());

    // Interactive Elemental Click Bursts
    function spawnElementalBurst(x, y) {
      if (currentElement === 'earth') {
        for (let i = 0; i < 16; i++) {
          earthFireflies.push(new Firefly(x, y, true));
        }
      } else if (currentElement === 'water') {
        for (let i = 0; i < 3; i++) {
          waterRipples.push({
            x: x + (Math.random() - 0.5) * 20,
            y: y + (Math.random() - 0.5) * 20,
            radius: 4,
            maxRadius: Math.random() * 55 + 40,
            alpha: 0.45
          });
        }
        for (let i = 0; i < 18; i++) {
          waterBubbles.push(new WaterBubble(x, y, true));
        }
      } else if (currentElement === 'air') {
        for (let i = 0; i < 20; i++) {
          airMotes.push(new SunbeamMote(x, y, true));
        }
        for (let i = 0; i < 4; i++) {
          airSeeds.push(new DandelionSeed(x, y, true));
        }
      } else if (currentElement === 'fire') {
        for (let i = 0; i < 25; i++) {
          fireEmbers.push(new FireEmber(x, y, true));
        }
      } else if (currentElement === 'ether') {
        for (let i = 0; i < 20; i++) {
          etherStars.push(new CelestialStar(x, y, true));
        }
        for (let i = 0; i < 6; i++) {
          etherOrbiters.push(new OrbitingStardust(x, y, true));
        }
      }
    }

    window.addEventListener('click', (e) => {
      if (e.target.closest('button, a, input, select, textarea, .box-breathing-container, #sacred-breathing-portal, .contact-card, .tier-box, .lsd-focus-card, .modal, .funder-doc-card, .intake-tab-bar, nav')) {
        return;
      }
      spawnElementalBurst(e.clientX, e.clientY);
    });

    // Global bridge for 4x4 Somatic Breathwork Sync with Canvas
    window.sanctuaryBreathSync = {
      active: false,
      step: 0,
      progress: 0,
      scale: 1.0
    };

    // Main animation render loop
    function animate() {
      ctx.clearRect(0, 0, width, height);

      // Render Dynamic Somatic Breathwork Canvas Aura when solid 4s breathing is active
      if (window.sanctuaryBreathSync && window.sanctuaryBreathSync.active) {
        const step = window.sanctuaryBreathSync.step; // 0: Inhale (solid 4s), 1: Exhale (solid 4s)
        const ease = window.sanctuaryBreathSync.ease || 0.5;
        const centerX = width / 2;
        const centerY = height * 0.42;

        const maxAura = Math.min(width, height) * 0.52;
        const auraRadius = step === 0 ? (maxAura * (0.65 + ease * 0.35)) : (maxAura * (1.00 - ease * 0.35));

        let auraColorInner, auraColorMid;
        if (currentElement === 'water') {
          auraColorInner = step === 0 ? `rgba(142, 204, 218, ${0.12 + ease * 0.08})` : `rgba(92, 168, 185, ${0.20 - ease * 0.08})`;
          auraColorMid = `rgba(180, 225, 235, ${0.04 + ease * 0.03})`;
        } else if (currentElement === 'fire') {
          auraColorInner = step === 0 ? `rgba(245, 175, 25, ${0.14 + ease * 0.09})` : `rgba(235, 125, 45, ${0.23 - ease * 0.09})`;
          auraColorMid = `rgba(255, 220, 140, ${0.05 + ease * 0.03})`;
        } else if (currentElement === 'ether') {
          auraColorInner = step === 0 ? `rgba(180, 150, 220, ${0.13 + ease * 0.08})` : `rgba(140, 105, 195, ${0.21 - ease * 0.08})`;
          auraColorMid = `rgba(215, 195, 245, ${0.04 + ease * 0.03})`;
        } else if (currentElement === 'air') {
          auraColorInner = step === 0 ? `rgba(255, 248, 225, ${0.14 + ease * 0.09})` : `rgba(220, 240, 250, ${0.23 - ease * 0.09})`;
          auraColorMid = `rgba(197, 154, 63, ${0.05 + ease * 0.03})`;
        } else {
          // Earth
          auraColorInner = step === 0 ? `rgba(248, 217, 140, ${0.13 + ease * 0.08})` : `rgba(95, 123, 107, ${0.21 - ease * 0.08})`;
          auraColorMid = `rgba(197, 154, 63, ${0.05 + ease * 0.03})`;
        }

        const breathAura = ctx.createRadialGradient(centerX, centerY, 30, centerX, centerY, Math.max(50, auraRadius));
        breathAura.addColorStop(0, auraColorInner);
        breathAura.addColorStop(0.65, auraColorMid);
        breathAura.addColorStop(1, 'rgba(246, 243, 236, 0)');

        ctx.fillStyle = breathAura;
        ctx.beginPath();
        ctx.arc(centerX, centerY, Math.max(50, auraRadius), 0, Math.PI * 2);
        ctx.fill();
      }

      // Smooth mouse interpolation
      mouse.x += (mouse.targetX - mouse.x) * 0.08;
      mouse.y += (mouse.targetY - mouse.y) * 0.08;

      // Draw subtle warm lantern illumination pool in canvas
      const glowGrad = ctx.createRadialGradient(mouse.x, mouse.y, 10, mouse.x, mouse.y, 220);
      if (currentElement === 'water') {
        glowGrad.addColorStop(0, 'rgba(92, 168, 185, 0.10)');
        glowGrad.addColorStop(0.5, 'rgba(142, 204, 218, 0.04)');
      } else if (currentElement === 'fire') {
        glowGrad.addColorStop(0, 'rgba(235, 125, 45, 0.12)');
        glowGrad.addColorStop(0.5, 'rgba(245, 185, 60, 0.04)');
      } else if (currentElement === 'ether') {
        glowGrad.addColorStop(0, 'rgba(180, 150, 220, 0.12)');
        glowGrad.addColorStop(0.5, 'rgba(197, 154, 63, 0.04)');
      } else if (currentElement === 'air') {
        glowGrad.addColorStop(0, 'rgba(160, 200, 225, 0.09)');
        glowGrad.addColorStop(0.5, 'rgba(215, 235, 245, 0.03)');
      } else {
        glowGrad.addColorStop(0, 'rgba(197, 154, 63, 0.08)');
        glowGrad.addColorStop(0.5, 'rgba(95, 123, 107, 0.03)');
      }
      glowGrad.addColorStop(1, 'rgba(246, 243, 236, 0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(mouse.x, mouse.y, 220, 0, Math.PI * 2);
      ctx.fill();

      // ELEMENT-SPECIFIC VISUAL RENDERS:
      if (currentElement === 'water') {
        const time = Date.now() * 0.001;

        // 1. Liquid Oceanic Caustics Refraction Grid
        ctx.save();
        ctx.strokeStyle = 'rgba(142, 204, 218, 0.055)';
        ctx.lineWidth = 2.2;
        for (let c = 0; c < 3; c++) {
          ctx.beginPath();
          const cY = height * (0.64 + c * 0.11);
          ctx.moveTo(0, cY);
          for (let x = 0; x <= width; x += 40) {
            const y = cY + Math.sin(x * 0.005 + time * 1.4 + c) * 16 + Math.cos(x * 0.003 - time * 0.8) * 10;
            ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.restore();

        // 2. Multi-layered Rolling Ocean Swell Waves
        ctx.save();
        ctx.beginPath();
        const baseWaveY1 = height * 0.86;
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += 20) {
          const y = baseWaveY1 + Math.sin(x * 0.005 + time * 1.2) * 16 + Math.cos(x * 0.003 + time * 0.8) * 8;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fillStyle = 'rgba(92, 168, 185, 0.07)';
        ctx.fill();

        ctx.beginPath();
        const baseWaveY2 = height * 0.90;
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += 20) {
          const y = baseWaveY2 + Math.sin(x * 0.007 - time * 0.9) * 12 + Math.cos(x * 0.004 + time * 0.7) * 6;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fillStyle = 'rgba(142, 204, 218, 0.09)';
        ctx.fill();
        ctx.restore();

        // 3. Spontaneous Ambient Rain Droplet Ripples
        if (Math.random() < 0.012) {
          waterRipples.push({
            x: Math.random() * width,
            y: height * (0.35 + Math.random() * 0.6),
            radius: 3,
            maxRadius: Math.random() * 50 + 35,
            alpha: 0.28
          });
        }

        // 4. Water Mouse Ripples & Ambient Ripples
        for (let r = waterRipples.length - 1; r >= 0; r--) {
          const rip = waterRipples[r];
          rip.radius += 0.85;
          rip.alpha -= 0.006;
          if (rip.alpha <= 0 || rip.radius > rip.maxRadius) {
            waterRipples.splice(r, 1);
          } else {
            ctx.beginPath();
            ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(142, 204, 218, ${rip.alpha})`;
            ctx.lineWidth = 1.3;
            ctx.stroke();

            // Inner harmonic ring
            if (rip.radius > 12) {
              ctx.beginPath();
              ctx.arc(rip.x, rip.y, rip.radius * 0.55, 0, Math.PI * 2);
              ctx.strokeStyle = `rgba(180, 225, 235, ${rip.alpha * 0.45})`;
              ctx.lineWidth = 0.8;
              ctx.stroke();
            }
          }
        }

        // 5. Render Water Bubbles
        for (let i = waterBubbles.length - 1; i >= 0; i--) {
          const b = waterBubbles[i];
          const alive = b.update();
          b.draw();
          if (b.isBurst && !alive) waterBubbles.splice(i, 1);
        }

      } else if (currentElement === 'air') {
        const t = Date.now() * 0.001;

        // 1. Atmospheric Volumetric God-Rays (Golden Morning Sunbeams)
        const rayTime = Date.now() * 0.0004;
        ctx.save();
        for (let i = 0; i < 4; i++) {
          const rayAlpha = (Math.sin(rayTime + i * 1.4) * 0.5 + 0.5) * 0.035 + 0.015;
          const rayGrad = ctx.createLinearGradient(0, 0, width * 0.8, height);
          rayGrad.addColorStop(0, `rgba(248, 225, 160, ${rayAlpha * 1.6})`);
          rayGrad.addColorStop(0.5, `rgba(255, 248, 220, ${rayAlpha})`);
          rayGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = rayGrad;
          ctx.beginPath();
          const startX = width * (0.08 + i * 0.25);
          ctx.moveTo(startX, 0);
          ctx.lineTo(startX + 140, 0);
          ctx.lineTo(startX - 180 + width * 0.48, height);
          ctx.lineTo(startX - 340 + width * 0.48, height);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // 2. Sweeping Wind Breeze Streaks
        ctx.save();
        ctx.strokeStyle = 'rgba(180, 215, 230, 0.12)';
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 4; i++) {
          const yBase = height * (0.22 + i * 0.22);
          ctx.beginPath();
          ctx.moveTo(-50, yBase);
          for (let x = -50; x <= width + 50; x += 30) {
            const y = yBase + Math.sin(x * 0.004 + t * (1.2 + i * 0.3)) * 24;
            ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.restore();

        // 3. Render Sunbeam Golden Motes
        for (let i = airMotes.length - 1; i >= 0; i--) {
          const m = airMotes[i];
          const alive = m.update();
          m.draw();
          if (m.isBurst && !alive) airMotes.splice(i, 1);
        }

        // 4. Render Dandelion Seeds
        for (let i = airSeeds.length - 1; i >= 0; i--) {
          const s = airSeeds[i];
          const alive = s.update();
          s.draw();
          if (s.isBurst && !alive) airSeeds.splice(i, 1);
        }

      } else if (currentElement === 'fire') {
        // 1. Warm Pulsing Hearth Glow at bottom
        const fireTime = Date.now() * 0.002;
        const hearthPulse = (Math.sin(fireTime) + 1) / 2;
        const hearthGrad = ctx.createRadialGradient(width / 2, height + 40, 20, width / 2, height + 40, height * 0.65);
        hearthGrad.addColorStop(0, `rgba(235, 125, 45, ${0.16 + hearthPulse * 0.07})`);
        hearthGrad.addColorStop(0.5, `rgba(245, 185, 60, ${0.06 + hearthPulse * 0.03})`);
        hearthGrad.addColorStop(1, 'rgba(250, 242, 236, 0)');
        ctx.fillStyle = hearthGrad;
        ctx.fillRect(0, 0, width, height);

        // 2. Render Rising Thermodynamic Embers
        for (let i = fireEmbers.length - 1; i >= 0; i--) {
          const e = fireEmbers[i];
          const alive = e.update();
          e.draw();
          if (e.isBurst && !alive) fireEmbers.splice(i, 1);
        }

      } else if (currentElement === 'ether') {
        // 1. Render Sacred Celestial Rings in Center
        const ringTime = Date.now() * 0.001;
        const ringPulse = (Math.sin(ringTime * 0.5) + 1) / 2;
        ctx.save();
        ctx.strokeStyle = `rgba(180, 150, 220, ${0.07 + ringPulse * 0.05})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(width / 2, height * 0.45, 120 + ringPulse * 30, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(width / 2, height * 0.45, 200 + ringPulse * 40, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // 2. Render Celestial Stars
        for (let i = etherStars.length - 1; i >= 0; i--) {
          const s = etherStars[i];
          const alive = s.update();
          s.draw();
          if (s.isBurst && !alive) etherStars.splice(i, 1);
        }

        // 3. Orbiting Stardust motes around cursor
        for (let i = etherOrbiters.length - 1; i >= 0; i--) {
          const o = etherOrbiters[i];
          const alive = o.update();
          o.draw();
          if (o.isBurst && !alive) etherOrbiters.splice(i, 1);
        }

      } else {
        // Earth: Golden Root Filaments, 3D Drifting Leaves & Bioluminescent Fireflies
        const earthTime = Date.now() * 0.0012;
        const rootPulse = (Math.sin(earthTime) + 1) / 2;

        // Subtle grounding root gradient along bottom
        const earthGlow = ctx.createRadialGradient(width / 2, height + 30, 10, width / 2, height + 30, height * 0.45);
        earthGlow.addColorStop(0, `rgba(197, 154, 63, ${0.06 + rootPulse * 0.03})`);
        earthGlow.addColorStop(0.7, `rgba(95, 123, 107, ${0.03 + rootPulse * 0.02})`);
        earthGlow.addColorStop(1, 'rgba(246, 243, 236, 0)');
        ctx.fillStyle = earthGlow;
        ctx.fillRect(0, height * 0.6, width, height * 0.4);

        // Render 3D Tumbling Botanical Leaves
        earthLeaves.forEach(l => {
          l.update();
          l.draw();
        });

        // Render Bioluminescent Fireflies
        for (let i = earthFireflies.length - 1; i >= 0; i--) {
          const f = earthFireflies[i];
          const alive = f.update();
          f.draw();
          if (f.isBurst && !alive) earthFireflies.splice(i, 1);
        }
      }

      requestAnimationFrame(animate);
    }

    animate();

    // Hero Medallion 3D Tilt & Touch Shimmer Interaction
    const emblemContainer = document.getElementById('hero-emblem-container');
    if (emblemContainer) {
      const handleMedallionMove = (clientX, clientY) => {
        const rect = emblemContainer.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const deltaX = (clientX - centerX) / (rect.width / 2);
        const deltaY = (clientY - centerY) / (rect.height / 2);

        const tiltX = Math.max(-14, Math.min(14, -deltaY * 12));
        const tiltY = Math.max(-14, Math.min(14, deltaX * 12));

        emblemContainer.style.transform = `perspective(900px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) scale(1.03)`;
      };

      emblemContainer.addEventListener('mousemove', (e) => {
        handleMedallionMove(e.clientX, e.clientY);
      });

      emblemContainer.addEventListener('mouseleave', () => {
        emblemContainer.style.transform = '';
      });

      emblemContainer.addEventListener('touchmove', (e) => {
        if (e.touches && e.touches[0]) {
          handleMedallionMove(e.touches[0].clientX, e.touches[0].clientY);
        }
      }, { passive: true });

      emblemContainer.addEventListener('touchend', () => {
        emblemContainer.style.transform = '';
      });

      // Whimsical Nature & Falling Leaves Celebration on Click
      emblemContainer.addEventListener('click', (e) => {
        const rect = emblemContainer.getBoundingClientRect();
        const originX = rect.left + rect.width / 2;
        const originY = rect.top + rect.height / 2;
        triggerFallingNatureLeaves(originX, originY);

        // Gently start soothing nature soundscape if not playing yet
        if (soundscape && !soundscape.isPlaying) {
          soundscape.start();
        }
      });
    }

    // Interactive Falling Botanical Leaves & White Magnolia Petals
    function triggerFallingNatureLeaves(originX, originY) {
      if (emblemContainer) {
        emblemContainer.classList.remove('clicked');
        void emblemContainer.offsetWidth; // force reflow
        emblemContainer.classList.add('clicked');
      }

      // 5 Variety Botanical SVGs (Monstera, Golden Oak, White Magnolia Petal, Emerald Fern, Solar Mote)
      const leafSVGs = [
        `<svg width="34" height="34" viewBox="0 0 32 32" fill="none"><path d="M16 2C24 6 30 14 26 24C23 30 16 30 16 30C16 30 9 30 6 24C2 14 8 6 16 2Z" fill="#2B4436" fill-opacity="0.9"/><path d="M16 2V30M16 10C20 12 24 16 24 16M16 16C20 18 24 22 24 22M16 10C12 12 8 16 8 16M16 16C12 18 8 22 8 22" stroke="#F8D98C" stroke-width="1.2"/></svg>`,
        `<svg width="30" height="30" viewBox="0 0 28 28" fill="none"><path d="M14 2C20 8 26 14 22 22C18 26 14 26 14 26C14 26 10 26 6 22C2 14 8 8 14 2Z" fill="#C59A3F" fill-opacity="0.95"/><path d="M14 2V26M14 9C18 11 21 14 21 14M14 15C18 17 21 20 21 20M14 9C10 11 7 14 7 14M14 15C10 17 7 20 7 20" stroke="#FFF2D6" stroke-width="1"/></svg>`,
        `<svg width="32" height="32" viewBox="0 0 30 30" fill="none"><path d="M15 2C22 8 27 15 24 23C21 28 15 28 15 28C15 28 9 28 6 23C3 15 8 8 15 2Z" fill="#FAF8F5" fill-opacity="0.98" stroke="#C59A3F" stroke-width="1.4"/><circle cx="15" cy="20" r="3" fill="#F8D98C"/></svg>`,
        `<svg width="28" height="28" viewBox="0 0 26 26" fill="none"><path d="M13 2C19 7 24 13 20 20C16 24 13 24 13 24C13 24 10 24 6 20C2 13 7 7 13 2Z" fill="#5F7B6B" fill-opacity="0.9"/><path d="M13 2V24" stroke="#FAF8F5" stroke-width="1.2"/></svg>`,
        `<svg width="22" height="22" viewBox="0 0 20 20" fill="none"><path d="M10 0L12.5 7.5L20 10L12.5 12.5L10 20L7.5 12.5L0 10L7.5 7.5L10 0Z" fill="#F8D98C"/></svg>`
      ];

      const count = 30;
      for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.className = 'nature-leaf-particle';
        particle.innerHTML = leafSVGs[i % leafSVGs.length];

        const startX = originX + (Math.random() - 0.5) * 200;
        const startY = originY + (Math.random() - 0.5) * 90;
        const midX = (Math.random() - 0.5) * 260;
        const midX2 = (Math.random() - 0.5) * 380;
        const endX = (Math.random() - 0.5) * 520;
        const rotMid = `${(Math.random() - 0.5) * 200}deg`;
        const rotMid2 = `${(Math.random() - 0.5) * 400}deg`;
        const rotEnd = `${(Math.random() - 0.5) * 720}deg`;
        const duration = 2.5 + Math.random() * 2.3;
        const delay = Math.random() * 0.45;

        particle.style.left = `${startX}px`;
        particle.style.top = `${startY}px`;
        particle.style.setProperty('--mid-x', `${midX}px`);
        particle.style.setProperty('--mid-x2', `${midX2}px`);
        particle.style.setProperty('--end-x', `${endX}px`);
        particle.style.setProperty('--rot-mid', rotMid);
        particle.style.setProperty('--rot-mid2', rotMid2);
        particle.style.setProperty('--rot-end', rotEnd);
        particle.style.animation = `flutterAndFall ${duration}s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${delay}s forwards`;

        document.body.appendChild(particle);

        setTimeout(() => {
          particle.remove();
        }, (duration + delay + 0.3) * 1000);
      }

      // Spawn ambient canvas burst
      if (typeof earthFireflies !== 'undefined' && Array.isArray(earthFireflies)) {
        for (let i = 0; i < 16; i++) {
          earthFireflies.push(new Firefly(originX, originY, true));
        }
      }
      if (typeof earthLeaves !== 'undefined' && Array.isArray(earthLeaves)) {
        for (let i = 0; i < 8; i++) {
          earthLeaves.push(new DriftingLeaf());
        }
      }

      showToast("🍃 A breath of forest calm... You are grounded and held.");
    }

    // =========================================================================
    // 1B. AUTHENTIC NATURAL SOUNDSCAPE ENGINE (REAL FIELD RECORDINGS - ZERO RINGING)
    // =========================================================================
    class NaturalStudioSoundscape {
      constructor() {
        this.isPlaying = false;
        this.currentElement = 'earth';
        this.volume = 0.7;
        this.audioCache = {};
        this.activeAudio = null;
        this.fadeInterval = null;
        this.breathInterval = null;
        this.isBreathingSync = false;

        // High-definition authentic organic natural recordings
        this.tracks = {
          earth: 'audio/birds.mp3',       // Lush forest canopy & morning birdsong
          water: 'audio/creek.ogg',       // Soothing babbling mountain creek stream
          air: 'audio/wind.mp3',          // Deep mountain wind & airy breeze
          fire: 'audio/fireplace.mp3',   // Warm crackling wood fireplace with real pops & embers
          ether: 'audio/ether.ogg'       // Gentle celestial Koshi wind chimes
        };
      }

      getAudio(element) {
        const key = this.tracks[element] ? element : 'earth';
        if (!this.audioCache[key]) {
          const audio = new Audio(this.tracks[key]);
          audio.loop = true;
          // Prevent background audio from preloading until user actually clicks play
          audio.preload = 'none';
          audio.volume = 0;
          this.audioCache[key] = audio;
        }
        return this.audioCache[key];
      }

      attachAnalyser(audio) {
        if (!audio) return;
        try {
          if (!this._connectedAudios) this._connectedAudios = new WeakSet();
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return;
          if (!this._audioCtx) {
            this._audioCtx = new AudioCtx();
            this._analyser = this._audioCtx.createAnalyser();
            this._analyser.fftSize = 128;
            this._analyser.smoothingTimeConstant = 0.85;
            this._freqData = new Uint8Array(this._analyser.frequencyBinCount);
            this._analyser.connect(this._audioCtx.destination);
            window._sanctuaryAudioAnalyser = this._analyser;
            window._sanctuaryAudioFreqData = this._freqData;
          }
          if (this._audioCtx.state === 'suspended') {
            this._audioCtx.resume().catch(() => {});
          }
          if (!this._connectedAudios.has(audio)) {
            const src = this._audioCtx.createMediaElementSource(audio);
            src.connect(this._analyser);
            this._connectedAudios.add(audio);
          }
        } catch (err) {
          // Safe fallback: audio still plays via native element output if Web Audio is unavailable
        }
      }

      start() {
        this.isPlaying = true;
        this.playElement(this.currentElement);
        this.updateUI(true);
      }

      stop() {
        this.isPlaying = false;
        if (this.activeAudio) {
          this.fadeOut(this.activeAudio, () => {
            this.activeAudio.pause();
          }, 600);
        }
        this.updateUI(false);
      }

      toggle() {
        if (this.isPlaying) {
          this.stop();
        } else {
          this.start();
        }
      }

      setVolume(val) {
        this.volume = Math.max(0, Math.min(1, val));
        if (this.activeAudio && !this.isBreathingSync) {
          this.activeAudio.volume = this.volume;
        }
      }

      setElement(element) {
        if (!this.tracks[element]) return;
        const prevElement = this.currentElement;
        this.currentElement = element;

        if (this.isPlaying && prevElement !== element) {
          this.crossfadeTo(element);
        }
      }

      playElement(element) {
        const audio = this.getAudio(element);
        audio.preload = 'auto';
        this.attachAnalyser(audio);
        this.activeAudio = audio;
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise.then(() => {
            this.fadeIn(audio, this.volume, 800);
          }).catch(() => {
            // Autoplay permissions handled gracefully
          });
        }
      }

      crossfadeTo(newElement) {
        const prevAudio = this.activeAudio;
        const nextAudio = this.getAudio(newElement);
        nextAudio.preload = 'auto';
        this.attachAnalyser(nextAudio);
        this.activeAudio = nextAudio;

        const playPromise = nextAudio.play();
        if (playPromise !== undefined) {
          playPromise.then(() => {
            this.fadeIn(nextAudio, this.volume, 800);
            if (prevAudio && prevAudio !== nextAudio) {
              this.fadeOut(prevAudio, () => {
                prevAudio.pause();
                prevAudio.currentTime = 0;
              }, 600);
            }
          }).catch(() => {});
        }
      }

      fadeIn(audio, targetVolume, duration = 800) {
        clearInterval(this.fadeInterval);
        const stepTime = 30;
        const steps = duration / stepTime;
        const stepVolume = targetVolume / steps;
        audio.volume = 0;
        this.fadeInterval = setInterval(() => {
          if (audio.volume + stepVolume >= targetVolume) {
            audio.volume = targetVolume;
            clearInterval(this.fadeInterval);
          } else {
            audio.volume = Math.min(targetVolume, audio.volume + stepVolume);
          }
        }, stepTime);
      }

      fadeOut(audio, onComplete, duration = 600) {
        clearInterval(this.fadeInterval);
        const stepTime = 30;
        const steps = duration / stepTime;
        const stepVolume = (audio.volume || this.volume) / steps;
        this.fadeInterval = setInterval(() => {
          if (audio.volume - stepVolume <= 0.02) {
            audio.volume = 0;
            clearInterval(this.fadeInterval);
            if (onComplete) onComplete();
          } else {
            audio.volume = Math.max(0, audio.volume - stepVolume);
          }
        }, stepTime);
      }

      // Smooth breathwork volume swell & release sync
      syncBreath(stepName, durationSec) {
        if (!this.isPlaying || !this.activeAudio) return;
        this.isBreathingSync = true;
        const targetVol = this.volume;

        if (stepName === 'inhale') {
          // Swells gently with the inhalation wave
          this.rampVolume(this.activeAudio, Math.min(1.0, targetVol * 1.3), durationSec * 1000);
        } else if (stepName === 'hold') {
          // Sustains steady natural atmosphere
          this.rampVolume(this.activeAudio, targetVol * 1.05, durationSec * 1000);
        } else if (stepName === 'exhale') {
          // Softly washes away
          this.rampVolume(this.activeAudio, Math.max(0.15, targetVol * 0.45), durationSec * 1000);
        } else {
          // Rest / settle
          this.rampVolume(this.activeAudio, targetVol, durationSec * 1000);
        }
      }

      rampVolume(audio, target, durationMs) {
        clearInterval(this.breathInterval);
        const start = audio.volume;
        const startTime = Date.now();
        const diff = target - start;

        this.breathInterval = setInterval(() => {
          const elapsed = Date.now() - startTime;
          const progress = Math.min(1, elapsed / durationMs);
          audio.volume = Math.max(0, Math.min(1, start + diff * progress));
          if (progress >= 1) {
            clearInterval(this.breathInterval);
          }
        }, 40);
      }

      updateUI(playing) {
        const toggleBtn = document.getElementById('soundscape-toggle-btn');
        const iconElem = document.getElementById('soundscape-icon');
        const labelElem = document.getElementById('soundscape-label');
        const dockQuickBtn = document.getElementById('dockAudioQuickBtn');
        const dockQuickIcon = document.getElementById('dockAudioIcon');

        if (toggleBtn) {
          toggleBtn.classList.toggle('playing', playing);
          toggleBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
        }
        if (iconElem) {
          iconElem.textContent = playing ? '🔊' : '🔈';
        }
        if (labelElem) {
          const activeTheme = elementThemes[this.currentElement] || elementThemes.earth;
          labelElem.textContent = playing ? `Immersed in ${activeTheme.shortName}` : 'Tune In';
        }
        if (dockQuickBtn) {
          dockQuickBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
          dockQuickBtn.classList.toggle('is-playing', playing);
        }
        if (dockQuickIcon) {
          dockQuickIcon.textContent = playing ? '🔊' : '🔈';
        }
      }
    }

    soundscape = new NaturalStudioSoundscape();
    window.soundscape = soundscape;
    window.getSanctuaryAudioEnergy = function() {
      if (!soundscape || !soundscape.isPlaying) return 0;
      const analyser = window._sanctuaryAudioAnalyser;
      const data = window._sanctuaryAudioFreqData;
      if (!analyser || !data) return 0.22;
      analyser.getByteFrequencyData(data);
      let sum = 0;
      const bins = Math.min(24, data.length);
      for (let i = 0; i < bins; i++) sum += data[i];
      return Math.min(1, (sum / (bins * 255)) * 1.9);
    };

    // Soundscape Toggle Button
    const soundToggleBtn = document.getElementById('soundscape-toggle-btn');
    if (soundToggleBtn) {
      soundToggleBtn.addEventListener('click', () => {
        soundscape.toggle();
        createHeartFlourish();
        if (soundscape.isPlaying) {
          const cfg = elementThemes[currentElement] || elementThemes.earth;
          showToast(`🔊 Soundscape active: Immersed in ${cfg.name}.`);
        } else {
          showToast("🔈 Soundscape paused.");
        }
      });
    }

    // Volume Slider
    const volumeSlider = document.getElementById('soundscape-volume');
    if (volumeSlider) {
      volumeSlider.addEventListener('input', (e) => {
        const val = Number(e.target.value) / 100;
        soundscape.setVolume(val);
      });
    }

    // =========================================================================
    // 1C. AUTOMATIC 4-WEEK ELEMENTAL ROTATION (AMERICA/LOS_ANGELES TIMEZONE)
    // =========================================================================
    const WEEKLY_ELEMENT_CYCLE = [
      { key: 'fire', icon: '🔥', title: 'Fire Week', quote: 'Sacred hearth warmth & unhurried connection.' },
      { key: 'water', icon: '🌊', title: 'Water Week', quote: 'Gentle stillness & emotional renewal.' },
      { key: 'earth', icon: '🌿', title: 'Earth Week', quote: 'Grounded presence & deep community roots.' },
      { key: 'air', icon: '🌬️', title: 'Air Week', quote: 'Unburdened breath & open clarity.' }
    ];

    function getLosAngelesCalendarDate() {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Los_Angeles',
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        weekday: 'short'
      }).formatToParts(new Date());

      const lookup = {};
      for (const part of parts) {
        lookup[part.type] = part.value;
      }
      const weekdayOrder = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };
      return {
        year: Number(lookup.year),
        month: Number(lookup.month),
        day: Number(lookup.day),
        daysSinceMonday: weekdayOrder[lookup.weekday] ?? 0
      };
    }

    function getThisWeeksSchedule() {
      const la = getLosAngelesCalendarDate();
      const msPerDay = 86400000;
      const mondayUTC = Date.UTC(la.year, la.month - 1, la.day) - (la.daysSinceMonday * msPerDay);
      const sundayUTC = mondayUTC + (6 * msPerDay);
      const fmt = (ms) => new Date(ms).toLocaleDateString('en-US', {
        timeZone: 'UTC',
        month: 'short',
        day: 'numeric'
      });

      const anchorMondayUTC = Date.UTC(2026, 10, 30);
      const weeksElapsed = Math.floor((mondayUTC - anchorMondayUTC) / (7 * msPerDay));
      const cycleIndex = ((weeksElapsed % WEEKLY_ELEMENT_CYCLE.length) + WEEKLY_ELEMENT_CYCLE.length) % WEEKLY_ELEMENT_CYCLE.length;
      const entry = WEEKLY_ELEMENT_CYCLE[cycleIndex];

      return {
        key: entry.key,
        icon: entry.icon,
        title: entry.title,
        quote: entry.quote,
        dateRange: `${fmt(mondayUTC)} – ${fmt(sundayUTC)}`
      };
    }

    window.dismissWeeklyFocusBanner = function() {
      const banner = document.getElementById('weeklyFocusBanner');
      if (banner) {
        banner.setAttribute('hidden', '');
        banner.style.display = 'none';
      }
      try {
        sessionStorage.setItem('sanctuary_weekly_banner_dismissed', '1');
      } catch (_) {}
    };

    // =========================================================================
    // 1D. REALISTIC 8K NATURE BACKGROUND PLATE CROSSFADER
    // =========================================================================
    let currentPlateElement = null;
    let activePlateIndex = 0; // 0: primary, 1: secondary
    const ELEMENTAL_CLASSES = ['plate-earth', 'plate-water', 'plate-air', 'plate-fire', 'plate-ether'];

    function crossfadeNatureSkyPlate(elKey) {
      const platePrimary = document.getElementById('skyPlatePrimary');
      const plateSecondary = document.getElementById('skyPlateSecondary');
      if (!platePrimary || !plateSecondary) return;

      if (currentPlateElement === elKey) return;

      // On initial run or if no plate is initialized yet
      if (!currentPlateElement) {
        currentPlateElement = elKey;
        platePrimary.className = `sky-plate sky-plate-primary active plate-${elKey}`;
        plateSecondary.className = 'sky-plate sky-plate-secondary inactive';
        return;
      }

      currentPlateElement = elKey;
      const targetClass = `plate-${elKey}`;

      // Pick incoming and outgoing plates
      const incomingPlate = activePlateIndex === 0 ? plateSecondary : platePrimary;
      const outgoingPlate = activePlateIndex === 0 ? platePrimary : plateSecondary;

      // Prepare incoming plate with new element artwork & animation
      incomingPlate.classList.remove('active', 'inactive', ...ELEMENTAL_CLASSES);
      incomingPlate.classList.add(targetClass);

      // Force layout reflow so transition is seamless and guaranteed
      void incomingPlate.offsetWidth;

      // Execute cinematic crossfade
      incomingPlate.classList.add('active');
      outgoingPlate.classList.remove('active');
      outgoingPlate.classList.add('inactive');

      // Toggle active plate index
      activePlateIndex = activePlateIndex === 0 ? 1 : 0;
    }

    // Preload all 5 realistic 8K environmental plates in background for instant switching
    const ELEMENTAL_8K_PLATES = [
      'images/nature-earth-8k.jpg',
      'images/nature-water-8k.jpg',
      'images/sky-air-8k.jpg',
      'images/nature-fire-8k.jpg',
      'images/nature-ether-8k.jpg'
    ];
    if (typeof window !== 'undefined') {
      if ('requestIdleCallback' in window) {
        window.requestIdleCallback(() => {
          ELEMENTAL_8K_PLATES.forEach(src => {
            const img = new Image();
            img.src = src;
          });
        });
      } else {
        setTimeout(() => {
          ELEMENTAL_8K_PLATES.forEach(src => {
            const img = new Image();
            img.src = src;
          });
        }, 800);
      }
    }

    window.switchElementTheme = function(elKey, userTriggered) { return switchElementTheme(elKey, userTriggered); };
    function switchElementTheme(elKey, userTriggered = true) {
      if (!elementThemes[elKey]) return;
      currentElement = elKey;
      const theme = elementThemes[elKey];

      const nameElem = document.getElementById('active-element-name');
      const quoteElem = document.getElementById('active-element-quote');
      const schedule = getThisWeeksSchedule();
      const displayLabel = (schedule.key === elKey && schedule.title) ? schedule.title : `${theme.shortName} Week`;
      const displayQuote = (schedule.key === elKey && schedule.quote) ? schedule.quote : theme.quote;
      if (nameElem) {
        nameElem.innerHTML = `<strong>${theme.icon} ${displayLabel}</strong>`;
        const pillTitle = document.getElementById('active-pill-title');
        if (pillTitle) pillTitle.textContent = `${theme.shortName} & Sanctuary`;
      }
      if (quoteElem) quoteElem.textContent = displayQuote;

      // Update Cycle Indicator Dots
      document.querySelectorAll('.cycle-dot').forEach(dot => {
        const matches = dot.dataset.element === elKey;
        dot.classList.toggle('active', matches);
        dot.setAttribute('aria-selected', matches ? 'true' : 'false');
      });

      // Update Body Theme attribute for smooth background shift
      document.body.setAttribute('data-element', elKey);

      // Crossfade Realistic 8K Environmental Nature Plates
      crossfadeNatureSkyPlate(elKey);

      // Notify 3D Sanctuary Engine
      if (window.sanctuary3D && typeof window.sanctuary3D.setElement === 'function') {
        window.sanctuary3D.setElement(elKey);
      }

      // Update Active Weekly Pill Icon & Subtitle
      const activePill = document.getElementById('active-weekly-pill');
      if (activePill) {
        const iconSpan = activePill.querySelector('.pill-icon');
        const vibeSpan = activePill.querySelector('.pill-vibe-tag');
        if (iconSpan) iconSpan.textContent = theme.icon;
        if (vibeSpan) vibeSpan.textContent = theme.shortName;
        activePill.title = "Active Element: " + theme.name;
      }

      // Smoothly crossfade natural field recording soundscape
      soundscape.setElement(elKey);

      // Update Soundscape Toggle Button Label
      const soundLabel = document.getElementById('soundscape-label');
      if (soundLabel) {
        soundLabel.textContent = soundscape.isPlaying ? `Immersed in ${theme.shortName}` : 'Tune In';
      }

      if (userTriggered) {
        createHeartFlourish();
        showToast(`🌿 Tuned into this week's element: ${theme.name}`);
      }
    }

    // Initialize to This Week's Element automatically
    const thisWeek = getThisWeeksSchedule();
    const dateRangeElem = document.getElementById('active-element-date');
    if (dateRangeElem) dateRangeElem.textContent = thisWeek.dateRange;
    switchElementTheme(thisWeek.key, false);

    try {
      if (sessionStorage.getItem('sanctuary_weekly_banner_dismissed') === '1') {
        const banner = document.getElementById('weeklyFocusBanner');
        if (banner) {
          banner.setAttribute('hidden', '');
          banner.style.display = 'none';
        }
      }
    } catch (_) {}

    // Initialize Floating Atmosphere Dock + Global ⌘K / Ctrl+K Shortcut
    initAtmosphereDock();

    // Bind Cycle Dots for Exploring / Previewing
    document.querySelectorAll('.cycle-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        switchElementTheme(dot.dataset.element, true);
        if (!soundscape.isPlaying) {
          soundscape.start();
        }
      });
    });
  }

  // =========================================================================
  // 1E. FLOATING ATMOSPHERE DOCK & LAZY SANCTUARY OS (⌘K) CONTROLLER
  // =========================================================================
  window.openSanctuaryOsConsole = function(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    if (window.sanctuaryOS && typeof window.sanctuaryOS.open === 'function') {
      window.sanctuaryOS.open();
      return;
    }

    if (document.getElementById('sanctuaryOsLazyLoader')) return;
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'styles/modules/sanctuary-os.css';
    document.head.appendChild(css);

    const script = document.createElement('script');
    script.id = 'sanctuaryOsLazyLoader';
    script.src = 'js/modules/sanctuary-os.js?v=1.1';
    script.onload = () => {
      if (window.sanctuaryOS && typeof window.sanctuaryOS.open === 'function') {
        window.sanctuaryOS.open();
      }
    };
    script.onerror = () => {
      window.location.href = 'admin.html#open-os';
    };
    document.body.appendChild(script);
  };

  function initAtmosphereDock() {
    const dock = document.getElementById('atmosphereDock');
    const expandBtn = document.getElementById('atmosphereDockExpandBtn');
    const closeBtn = document.getElementById('atmosphereDockCloseBtn');
    const popover = document.getElementById('atmosphereDockPopover');
    const audioQuickBtn = document.getElementById('dockAudioQuickBtn');

    if (dock && expandBtn && popover) {
      const setExpanded = (nextOpen) => {
        expandBtn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
        dock.classList.toggle('is-expanded', nextOpen);
        if (nextOpen) {
          popover.removeAttribute('hidden');
        } else {
          popover.setAttribute('hidden', '');
        }
      };

      expandBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = expandBtn.getAttribute('aria-expanded') === 'true';
        setExpanded(!isOpen);
      });

      if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          setExpanded(false);
        });
      }

      document.addEventListener('click', (e) => {
        if (expandBtn.getAttribute('aria-expanded') === 'true' && !dock.contains(e.target)) {
          setExpanded(false);
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && expandBtn.getAttribute('aria-expanded') === 'true') {
          setExpanded(false);
        }
      });
    }

    if (audioQuickBtn) {
      audioQuickBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const fullAudioBtn = document.getElementById('soundscape-toggle-btn');
        if (fullAudioBtn) {
          fullAudioBtn.click();
        } else if (window.soundscape) {
          window.soundscape.toggle();
        }
      });
    }

    if (document.documentElement.dataset.sanctuaryOsShortcut !== '1') {
      document.documentElement.dataset.sanctuaryOsShortcut = '1';
      document.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
          e.preventDefault();
          if (popover && expandBtn) {
            expandBtn.setAttribute('aria-expanded', 'false');
            dock && dock.classList.remove('is-expanded');
            popover.setAttribute('hidden', '');
          }
          window.openSanctuaryOsConsole(e);
        }
      });
    }
  }

  // =========================================================================
  // 2. THE $1 COMMUNITY CAMPAIGN DYNAMIC WIDGET
  // =========================================================================
  const presetChips = document.querySelectorAll('.preset-chip');
  const impactText = document.getElementById('impact-text');
  const donateBtn = document.getElementById('btn-donate-action');
  const customAmountInput = document.getElementById('custom-donation-amount');

  const impactMap = {
    '1': 'Spawns 1 community stage token, sound bowl reset & welcoming presence for a grassroots artist.',
    '5': 'Directly sponsors 1 community raffle gift card, blessing a neighborhood performer.',
    '10': 'Funds healthy botanical refreshments and printed event guides for 15 local neighbors.',
    '25': 'Subsidizes live acoustic sound engineering and venue setup for an unhurried showcase.'
  };

  let selectedAmount = '1';

  presetChips.forEach(chip => {
    chip.addEventListener('click', () => {
      presetChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      selectedAmount = chip.dataset.amount;
      
      if (customAmountInput) customAmountInput.value = '';

      if (impactText && impactMap[selectedAmount]) {
        impactText.style.opacity = '0';
        setTimeout(() => {
          impactText.textContent = impactMap[selectedAmount];
          impactText.style.opacity = '1';
        }, 150);
      }

      if (donateBtn) {
        donateBtn.innerHTML = `<span>Plant Your $${selectedAmount} Seed</span> <span>🌿</span>`;
      }
    });
  });

  if (customAmountInput) {
    customAmountInput.addEventListener('input', (e) => {
      const val = e.target.value.trim();
      if (val && !isNaN(val) && Number(val) > 0) {
        presetChips.forEach(c => c.classList.remove('active'));
        selectedAmount = val;
        if (impactText) {
          impactText.textContent = `Every $${val} seeds unhurried creative wellness and community safety for our sanctuary.`;
        }
        if (donateBtn) {
          donateBtn.innerHTML = `<span>Plant Your $${val} Seed</span> <span>🌿</span>`;
        }
      }
    });
  }

  // Golden Seed Particle Burst & Major-9th Crystal Bowl/Harp Sanctuary Chime
  function triggerGoldenSeedBurst(originX, originY) {
    const container = document.body;
    const count = 32;
    const emojis = ['🌱', '🍃', '✨', '✦', '🌿', '💛'];
    const colors = ['#C59A3F', '#F8D98C', '#E2ECE5', '#5F7B6B', '#FFFFFF'];

    for (let i = 0; i < count; i++) {
      const el = document.createElement('div');
      el.className = 'seed-particle';

      const isEmoji = i % 3 === 0;
      if (isEmoji) {
        el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        el.style.fontSize = `${Math.random() * 14 + 14}px`;
      } else {
        const size = Math.random() * 10 + 6;
        el.style.width = `${size}px`;
        el.style.height = `${size}px`;
        el.style.background = colors[Math.floor(Math.random() * colors.length)];
        el.style.boxShadow = `0 0 14px ${colors[Math.floor(Math.random() * 2)]}`;
      }

      el.style.left = `${originX}px`;
      el.style.top = `${originY}px`;

      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random() * 150 + 60;
      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance - 45; // upward sanctuary lift
      const rot = (Math.random() - 0.5) * 360;

      el.style.setProperty('--tx', `${tx}px`);
      el.style.setProperty('--ty', `${ty}px`);
      el.style.setProperty('--rot', `${rot}deg`);

      container.appendChild(el);
      setTimeout(() => el.remove(), 1500);
    }
  }

  function playSanctuaryHarmonicChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') ctx.resume();

      // Lush major-9th crystal bowl & harp chord tuned in sacred 432Hz harmony
      // A3 (216Hz), C#4 (270Hz), E4 (324Hz), G#4 (405Hz), B4 (486Hz), E5 (648Hz shimmer)
      const chordFrequencies = [216, 270, 324, 405, 486, 648];
      const now = ctx.currentTime;

      const chordMaster = ctx.createGain();
      chordMaster.gain.setValueAtTime(0.32, now);
      chordMaster.connect(ctx.destination);

      chordFrequencies.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        // Micro-detune for organic shimmering crystal chorus
        const detune = (idx - 2.5) * 2.4;
        osc.detune.setValueAtTime(detune, now);

        // Staggered arpeggiated attack like a celestial harp sweep
        const noteDelay = idx * 0.055;
        const noteStart = now + noteDelay;

        gain.gain.setValueAtTime(0.0001, noteStart);
        gain.gain.linearRampToValueAtTime(0.24 / (idx * 0.2 + 1), noteStart + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 3.2);

        osc.connect(gain);
        gain.connect(chordMaster);

        osc.start(noteStart);
        osc.stop(noteStart + 3.4);
      });
    } catch (e) {}
  }

  if (donateBtn) {
    donateBtn.addEventListener('click', () => {
      const rect = donateBtn.getBoundingClientRect();
      const originX = rect.left + rect.width / 2;
      const originY = rect.top + rect.height / 2;

      triggerGoldenSeedBurst(originX, originY);
      playSanctuaryHarmonicChime();
      showToast(`🌱 Your Seed Has Been Planted in the Sanctuary • Opening Zeffy...`);
    });
  }

  // =========================================================================
  // 3. INTERACTIVE INTAKE FORM & ROLE TAB SWITCHER
  // =========================================================================
  const intakeTabs = document.querySelectorAll('.intake-tab');
  const roleSelect = document.getElementById('role-select');
  const messageField = document.getElementById('form-message');
  const submitBtn = document.getElementById('form-submit-btn');
  const intakeForm = document.getElementById('circle-intake-form');

  const tabConfigs = {
    'artist': {
      selectVal: 'Artist / Performer',
      placeholder: 'Tell us about your craft (poetry, music, storytelling, visual art), or share how you’d like to join or perform in our upcoming circle...',
      buttonText: 'Send to Sanctuary Leadership ✉️'
    },
    'volunteer': {
      selectVal: 'General Volunteer / Community Care',
      placeholder: 'Tell us how you’d like to help (bracelet making station, sharing Sanctuary Sparks, welcoming neighbors, stage setup, community care), and your availability...',
      buttonText: 'Join Volunteer Circle ✉️'
    },
    'donor': {
      selectVal: '$1 Community Seed Donor',
      placeholder: 'Let us know how you’d like to support the $1 movement, or leave a word of encouragement for our creative circle...',
      buttonText: 'Send to Sanctuary Leadership ✉️'
    },
    'sponsor': {
      selectVal: 'Corporate Sponsor / Bank CRA Partner',
      placeholder: 'Share your organization name, preferred sponsorship tier ($1,000–$2,500 Presenting, $250–$500 Community Neighbor, or $5,000+ Underwriter), and CRA/CSR objectives...',
      buttonText: 'Request Sponsorship Due Diligence Kit ✉️'
    },
    'grantmaker': {
      selectVal: 'Institutional Grantmaker / Foundation RFP',
      placeholder: 'Please share your foundation or grantmaking entity name, RFP focus area, due diligence requirements (IRS letter, Logic Model, Form 990), or grant guidelines...',
      buttonText: 'Submit Grant Inquiry / RFP ✉️'
    },
    'raffle': {
      selectVal: 'Raffle & In-Kind Donor',
      placeholder: 'Tell us about your gift card contribution (like In-N-Out meal cards, audio headphones, or mindful gear) or botanical/refreshment donations for our community showcase series...',
      buttonText: 'Pledge Raffle Item ✉️'
    }
  };

  window.selectIntakeTab = function(role) {
    const targetTab = document.querySelector(`.intake-tab[data-role="${role}"]`);
    if (targetTab) {
      targetTab.click();
      const formSection = document.getElementById('connect');
      if (formSection) {
        formSection.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  intakeTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      intakeTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const role = tab.dataset.role;

      if (tabConfigs[role]) {
        if (roleSelect) roleSelect.value = tabConfigs[role].selectVal;
        if (messageField) messageField.placeholder = tabConfigs[role].placeholder;
        if (submitBtn) submitBtn.textContent = tabConfigs[role].buttonText;
      }
    });
  });

  if (roleSelect) {
    roleSelect.addEventListener('change', () => {
      const selected = roleSelect.value;
      for (const [key, config] of Object.entries(tabConfigs)) {
        if (config.selectVal === selected) {
          intakeTabs.forEach(t => {
            t.classList.toggle('active', t.dataset.role === key);
          });
          if (messageField) messageField.placeholder = config.placeholder;
          if (submitBtn) submitBtn.textContent = config.buttonText;
          break;
        }
      }
    });
  }

  if (intakeForm) {
    intakeForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const currentSubmitBtn = document.getElementById('form-submit-btn');
      const originalText = currentSubmitBtn ? currentSubmitBtn.innerHTML : 'Send to Sanctuary Leadership ✉️';

      const nameInput = document.getElementById('form-name');
      const emailInput = document.getElementById('form-email');
      const roleSelectElem = document.getElementById('role-select');
      const handleInput = document.getElementById('form-handle');
      const messageInput = document.getElementById('form-message');

      const name = nameInput ? nameInput.value.trim() : 'Friend';
      const email = emailInput ? emailInput.value.trim() : '';
      const role = roleSelectElem ? roleSelectElem.value : 'Community Message';
      const handle = handleInput ? handleInput.value.trim() : 'N/A';
      const message = messageInput ? messageInput.value.trim() : '';

      if (currentSubmitBtn) {
        currentSubmitBtn.disabled = true;
        currentSubmitBtn.innerHTML = '<span>Sending to Leadership Inboxes...</span> <span>🌿</span>';
      }

      try {
        const formData = new FormData(intakeForm);
        formData.set('form-name', 'sanctuary-intake');
        const res = await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(formData).toString()
        });
        if (!res.ok) throw new Error(`Netlify intake submission returned ${res.status}`);
      } catch (err) {
        // Fallback to formsubmit.co if running on local file system
        try {
          await fetch('https://formsubmit.co/ajax/hello@innersanctuarywellnessfoundation.org', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify({
              name,
              email,
              role,
              contact_info: handle,
              message,
              _cc: 'innersanctuary0@gmail.com',
              _subject: `New Community Message from ${name} (${role}) • Inner Sanctuary`
            })
          });
        } catch (e) {}
      } finally {
        if (currentSubmitBtn) {
          currentSubmitBtn.disabled = false;
          currentSubmitBtn.innerHTML = originalText;
        }
        const firstTab = document.querySelector('.intake-tab');
        if (firstTab) firstTab.click();
      }

      playHarmonicTone(528, 1.2);
      createHeartFlourish();
      showToast(`✨ Thank you, ${name}! Your message has been received with reverence.`);
      intakeForm.reset();

      // Show inline success state
      const successBox = document.getElementById('circle-intake-success');
      if (successBox) {
        intakeForm.style.display = 'none';
        successBox.style.display = 'block';
      }
    });
  }

  // =========================================================================
  // 5. MOBILE NAVIGATION DRAWER
  // =========================================================================
  window.toggleMobileNavDrawer = toggleMobileNavDrawer;
  function toggleMobileNavDrawer(e) {
    if (e && e.preventDefault) e.preventDefault();
    const mobileMenu = document.getElementById('mobile-nav-drawer');
    const toggleBtn = document.getElementById('mobile-nav-toggle');
    if (!mobileMenu) return;
    const isHidden = mobileMenu.style.display === 'none' || mobileMenu.classList.contains('hidden') || getComputedStyle(mobileMenu).display === 'none';
    mobileMenu.style.display = isHidden ? 'block' : 'none';
    if (isHidden) {
      mobileMenu.classList.remove('hidden');
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'true');
    } else {
      mobileMenu.classList.add('hidden');
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
    }
  }

  const mobileToggle = document.getElementById('mobile-nav-toggle');
  const mobileMenu = document.getElementById('mobile-nav-drawer');

  if (mobileMenu) {
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.style.display = 'none';
        mobileMenu.classList.add('hidden');
        if (mobileToggle) mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // =========================================================================
  // 6. TOAST NOTIFICATION SYSTEM
  // =========================================================================
  window.showToast = showToast;
  function showToast(message) {
    let toast = document.getElementById('sanctuary-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'sanctuary-toast';
      toast.style.cssText = `
        position: fixed;
        bottom: 86px;
        right: 20px;
        z-index: 9999;
        max-width: 360px;
        background: #1E3328;
        color: #F6F3EC;
        border: 1.5px solid #C59A3F;
        border-radius: 12px;
        padding: 14px 18px;
        box-shadow: 0 16px 40px rgba(0,0,0,0.3);
        font-family: 'Montserrat', sans-serif;
        font-size: 0.88rem;
        line-height: 1.5;
        pointer-events: none;
        transform: translateY(30px);
        opacity: 0;
        transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
        display: flex;
        align-items: center;
        gap: 12px;
      `;
      document.body.appendChild(toast);
    }

    toast.innerHTML = `
      <span style="font-size: 1.3rem;">🌿</span>
      <span style="flex: 1;">${message}</span>
    `;

    requestAnimationFrame(() => {
      toast.style.transform = 'translateY(0)';
      toast.style.opacity = '1';
    });

    setTimeout(() => {
      toast.style.transform = 'translateY(30px)';
      toast.style.opacity = '0';
    }, 4500);
  }

  // =========================================================================
  // 7. ZEN LIVING BREATH ORB ENGINE (SIMPLE, CONTINUOUS, ZERO PAUSES)
  // Palette: Deep Obsidian (#0B0F17), Golden Hour Amber (#F5AF19), Prism Cyan (#00F2FE)
  // =========================================================================

  // -------------------------------------------------------------------------
  // SOOTHING PROCEDURAL BREATH AUDIO SYNTHESIZER (Web Audio API)
  // Organic, whisper-soft pink-noise formant filter (Zero ringing, zero harshness)
  // -------------------------------------------------------------------------
  class SoothingBreathAudioEngine {
    constructor() {
      this.ctx = null;
      this.isEnabled = true;
      this.volume = 0.42;
      this.noiseBuffer = null;
    }

    init() {
      if (this.ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      // Generate 5 seconds of organic pink noise
      const sampleRate = this.ctx.sampleRate;
      const bufferSize = sampleRate * 5;
      this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
        b6 = white * 0.115926;
      }
    }

    playInhale(durationSec) {
      if (!this.isEnabled) return;
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();

      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      // Resonant formant filter for gentle inhalation
      const bandpass = this.ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(380, now);
      bandpass.frequency.exponentialRampToValueAtTime(720, now + durationSec);
      bandpass.Q.value = 1.7;

      const lowpass = this.ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(800, now);
      lowpass.frequency.exponentialRampToValueAtTime(1250, now + durationSec * 0.8);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      // Gentle, smooth swell
      gain.gain.exponentialRampToValueAtTime(0.32 * this.volume, now + durationSec * 0.8);
      gain.gain.linearRampToValueAtTime(0.0001, now + durationSec);

      src.connect(bandpass);
      bandpass.connect(lowpass);
      lowpass.connect(gain);
      gain.connect(this.ctx.destination);

      src.start(now);
      src.stop(now + durationSec + 0.05);
    }

    playExhale(durationSec) {
      if (!this.isEnabled) return;
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();

      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      // Deep, soothing warm mouth sigh
      const bandpass = this.ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(600, now);
      bandpass.frequency.exponentialRampToValueAtTime(260, now + durationSec);
      bandpass.Q.value = 1.3;

      const lowpass = this.ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(1050, now);
      lowpass.frequency.exponentialRampToValueAtTime(500, now + durationSec);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      // Soft gentle onset, long soothing release
      gain.gain.exponentialRampToValueAtTime(0.38 * this.volume, now + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      src.connect(bandpass);
      bandpass.connect(lowpass);
      lowpass.connect(gain);
      gain.connect(this.ctx.destination);

      src.start(now);
      src.stop(now + durationSec + 0.05);
    }

    toggle() {
      this.isEnabled = !this.isEnabled;
      return this.isEnabled;
    }
  }

  const breathAudio = new SoothingBreathAudioEngine();

  // DOM Elements for the Living Breath Orb
  const somaticOrb = document.getElementById('somatic-orb');
  const somaticHalo = document.getElementById('somatic-halo');
  const orbInnerGlow = document.getElementById('orb-inner-glow');
  const orbBreathWord = document.getElementById('orb-breath-word');
  const orbStatusPrompt = document.getElementById('orb-status-prompt');
  const orbBtn = document.getElementById('orb-toggle-btn');
  const orbLabel = document.getElementById('orb-btn-label');
  const btnCtrlIcon = document.getElementById('btn-ctrl-icon');
  const breathSoundBtn = document.getElementById('breath-sound-toggle-btn');
  const breathSoundIcon = document.getElementById('breath-sound-icon');
  const breathSoundLabel = document.getElementById('breath-sound-label');
  const breathWorkshopCtaBtn = document.getElementById('breath-workshop-cta-btn');

  // State Configuration: Calm, Solid 4.0s Inhale / 4.0s Exhale (Zero Pauses)
  const PHASE_DURATION_MS = 4000; // Solid 4.0 seconds per phase (8.0s cycle)
  const CYCLE_DURATION_MS = 8000;
  let isBreathingActive = false;
  let breathStartTime = null;
  let breathAnimId = null;
  let completedCycles = 0;
  let hasFiredGA4_3Cycles = false;
  let lastReportedCycleIndex = -1;
  let lastTriggeredPhase = -1;

  // Google Ad Grants / GA4 Hook
  function fireGA4WidgetEngagement(source) {
    if (typeof gtag === 'function') {
      try {
        gtag('event', 'wellness_widget_engaged', {
          event_category: 'somatic_breathwork',
          event_label: source || 'zen_breath_orb',
          completed_cycles: completedCycles,
          value: 1
        });
      } catch (e) {
        console.warn('[GA4] Event dispatch error:', e);
      }
    }
    console.log('[Inner Sanctuary GA4] Event fired: wellness_widget_engaged | Source:', source);
  }

  // -------------------------------------------------------------------------
  // LIVING BREATH ORB UPDATE LOOP (ZERO PAUSES)
  // Animate the breath in and out directly within and upon the Orb
  // -------------------------------------------------------------------------
  function updateSacredBreathLoop(now) {
    if (!isBreathingActive) return;
    if (!breathStartTime) breathStartTime = now;

    const totalElapsed = now - breathStartTime;
    const cycleTime = totalElapsed % CYCLE_DURATION_MS;

    // Track cycle completions
    const cycleIdx = Math.floor(totalElapsed / CYCLE_DURATION_MS);
    if (cycleIdx > lastReportedCycleIndex) {
      if (lastReportedCycleIndex !== -1) {
        completedCycles++;
        if (completedCycles === 3 && !hasFiredGA4_3Cycles) {
          hasFiredGA4_3Cycles = true;
          fireGA4WidgetEngagement('completed_3_cycles');
          showToast('✨ Nervous System Grounded! 3 Cycles Complete.');
        } else if (completedCycles === 5) {
          showToast('🏆 Full Reset Complete! Deep stillness is with you.');
        }
      }
      lastReportedCycleIndex = cycleIdx;
    }

    // Phase determination (0: INHALE, 1: EXHALE - ZERO PAUSES)
    const phaseIndex = Math.floor(cycleTime / PHASE_DURATION_MS);
    const phaseElapsed = cycleTime % PHASE_DURATION_MS;
    const p = phaseElapsed / PHASE_DURATION_MS; // 0.0 to 1.0
    const ease = (1 - Math.cos(p * Math.PI)) / 2;

    // Trigger soothing breath sounds and update phase copy ONCE right at transition
    if (phaseIndex !== lastTriggeredPhase) {
      lastTriggeredPhase = phaseIndex;
      if (phaseIndex === 0) {
        breathAudio.playInhale(4.0);
        if (orbBreathWord) orbBreathWord.textContent = 'Inhale';
        if (orbStatusPrompt) orbStatusPrompt.textContent = 'Breathe in deeply...';
      } else {
        breathAudio.playExhale(4.0);
        if (orbBreathWord) orbBreathWord.textContent = 'Exhale';
        if (orbStatusPrompt) orbStatusPrompt.textContent = 'Breathe out slowly...';
      }
    }

    if (phaseIndex === 0) {
      // INHALE: Orb smoothly expands (1.00 -> 1.46) with warm inner glow & flame sparks
      const orbScale = 1.00 + ease * 0.46;
      const haloScale = 1.00 + ease * 0.80;
      const haloOpacity = 0.35 + ease * 0.55;
      const glowScale = 1.00 + ease * 0.60;
      const glowOpacity = 0.30 + ease * 0.60;

      if (somaticOrb) {
        somaticOrb.style.transform = `scale3d(${orbScale.toFixed(3)}, ${orbScale.toFixed(3)}, 1)`;
        somaticOrb.style.boxShadow = `0 ${(14 + ease * 14).toFixed(1)}px ${(40 + ease * 35).toFixed(1)}px rgba(0,0,0,0.65), 0 0 ${(55 + ease * 50).toFixed(1)}px rgba(212, 168, 79, ${(0.75 + ease * 0.25).toFixed(2)}), 0 0 ${(90 + ease * 60).toFixed(1)}px rgba(248, 217, 140, ${(0.45 + ease * 0.30).toFixed(2)}), inset 0 3px 14px rgba(255,255,255,0.95), inset 0 -8px 24px rgba(154, 111, 26, 0.75)`;
      }
      if (somaticHalo) {
        somaticHalo.style.transform = `scale3d(${haloScale.toFixed(3)}, ${haloScale.toFixed(3)}, 1)`;
        somaticHalo.style.opacity = haloOpacity.toFixed(2);
      }
      if (orbInnerGlow) {
        orbInnerGlow.style.transform = `scale3d(${glowScale.toFixed(3)}, ${glowScale.toFixed(3)}, 1)`;
        orbInnerGlow.style.opacity = glowOpacity.toFixed(2);
      }
    } else {
      // EXHALE: Orb smoothly releases and contracts (1.46 -> 1.00)
      const orbScale = 1.46 - ease * 0.46;
      const haloScale = 1.80 - ease * 0.80;
      const haloOpacity = 0.90 - ease * 0.55;
      const glowScale = 1.60 - ease * 0.60;
      const glowOpacity = 0.90 - ease * 0.60;

      if (somaticOrb) {
        somaticOrb.style.transform = `scale3d(${orbScale.toFixed(3)}, ${orbScale.toFixed(3)}, 1)`;
        somaticOrb.style.boxShadow = `0 ${(28 - ease * 14).toFixed(1)}px ${(75 - ease * 35).toFixed(1)}px rgba(0,0,0,0.65), 0 0 ${(105 - ease * 50).toFixed(1)}px rgba(212, 168, 79, ${(1.00 - ease * 0.25).toFixed(2)}), 0 0 ${(150 - ease * 60).toFixed(1)}px rgba(248, 217, 140, ${(0.75 - ease * 0.30).toFixed(2)}), inset 0 3px 14px rgba(255,255,255,0.95), inset 0 -8px 24px rgba(154, 111, 26, 0.75)`;
      }
      if (somaticHalo) {
        somaticHalo.style.transform = `scale3d(${haloScale.toFixed(3)}, ${haloScale.toFixed(3)}, 1)`;
        somaticHalo.style.opacity = haloOpacity.toFixed(2);
      }
      if (orbInnerGlow) {
        orbInnerGlow.style.transform = `scale3d(${glowScale.toFixed(3)}, ${glowScale.toFixed(3)}, 1)`;
        orbInnerGlow.style.opacity = glowOpacity.toFixed(2);
      }
    }

    // Whole-Screen Atmospheric Inhale/Exhale Living Scale (1.000 to 1.026)
    const bgScale = phaseIndex === 0 ? 1.00 + ease * 0.026 : 1.026 - ease * 0.026;
    document.documentElement.style.setProperty('--breath-bg-scale', bgScale.toFixed(4));

    // Sync ambient background canvas breathing aura directly
    if (window.sanctuaryBreathSync) {
      window.sanctuaryBreathSync.active = true;
      window.sanctuaryBreathSync.step = phaseIndex;
      window.sanctuaryBreathSync.progress = p;
      window.sanctuaryBreathSync.ease = ease;
      window.sanctuaryBreathSync.scale = phaseIndex === 0 ? 1.0 + ease * 0.46 : 1.46 - ease * 0.46;
    }

    breathAnimId = requestAnimationFrame(updateSacredBreathLoop);
  }

  // -------------------------------------------------------------------------
  // SESSION CONTROLS: START / PAUSE / SOUND TOGGLE
  // -------------------------------------------------------------------------
  function startSomaticBreath() {
    if (isBreathingActive) {
      stopSomaticBreath();
      return;
    }

    isBreathingActive = true;
    breathStartTime = performance.now();
    lastReportedCycleIndex = -1;
    lastTriggeredPhase = -1;

    const orbCard = document.querySelector('.sanctuary-orb-card');
    if (orbCard) orbCard.classList.add('active');
    if (somaticOrb) somaticOrb.classList.add('active');

    if (orbBtn) {
      orbBtn.classList.add('active');
    }
    if (orbLabel) {
      orbLabel.textContent = 'Pause';
    }
    if (btnCtrlIcon) {
      btnCtrlIcon.textContent = '⏸';
    }

    cancelAnimationFrame(breathAnimId);
    breathAnimId = requestAnimationFrame(updateSacredBreathLoop);
    showToast('🍃 Breath Orb active. Follow the gentle in and out...');
  }

  function stopSomaticBreath() {
    isBreathingActive = false;
    breathStartTime = null;
    lastTriggeredPhase = -1;
    cancelAnimationFrame(breathAnimId);

    const orbCard = document.querySelector('.sanctuary-orb-card');
    if (orbCard) orbCard.classList.remove('active');
    if (somaticOrb) somaticOrb.classList.remove('active');

    // Reset Whole-Screen Atmospheric Living Scale
    document.documentElement.style.setProperty('--breath-bg-scale', '1.0');

    if (window.sanctuaryBreathSync) {
      window.sanctuaryBreathSync.active = false;
    }

    if (somaticOrb) {
      somaticOrb.style.transform = 'scale(1.0)';
      somaticOrb.style.boxShadow = '';
    }
    if (somaticHalo) {
      somaticHalo.style.transform = 'scale(1.0)';
      somaticHalo.style.opacity = '0.35';
    }
    if (orbInnerGlow) {
      orbInnerGlow.style.transform = 'scale(1.0)';
      orbInnerGlow.style.opacity = '0.3';
    }
    if (orbBreathWord) {
      orbBreathWord.textContent = 'Breathe';
    }
    if (orbStatusPrompt) {
      orbStatusPrompt.textContent = 'Tap the orb or press begin below';
    }

    if (orbBtn) {
      orbBtn.classList.remove('active');
    }
    if (orbLabel) {
      orbLabel.textContent = 'Begin';
    }
    if (btnCtrlIcon) {
      btnCtrlIcon.textContent = '▶';
    }

    showToast('🕊️ Breath paused. Resting at center.');
  }

  // Tap directly on the Living Breath Orb or its breathing stage wrapper
  const breathingOrbStage = document.getElementById('breathing-orb-stage');
  if (breathingOrbStage) {
    breathingOrbStage.addEventListener('click', (e) => {
      // Prevent double toggle if event bubbled from somaticOrb
      if (e.target.closest('#somatic-orb') && somaticOrb) return;
      startSomaticBreath();
    });
    breathingOrbStage.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        startSomaticBreath();
      }
    });
  }

  if (somaticOrb) {
    somaticOrb.addEventListener('click', startSomaticBreath);
    somaticOrb.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        startSomaticBreath();
      }
    });
  }

  // Breath Sound Toggle
  if (breathSoundBtn) {
    breathSoundBtn.addEventListener('click', () => {
      const isSoundOn = breathAudio.toggle();
      if (isSoundOn) {
        breathSoundBtn.classList.remove('muted');
        if (breathSoundIcon) breathSoundIcon.textContent = '🔊';
        if (breathSoundLabel) breathSoundLabel.textContent = 'Sound: ON';
        showToast('🔊 Soothing breath sounds enabled');
      } else {
        breathSoundBtn.classList.add('muted');
        if (breathSoundIcon) breathSoundIcon.textContent = '🔇';
        if (breathSoundLabel) breathSoundLabel.textContent = 'Sound: OFF';
        showToast('🔇 Breath sounds muted');
      }
    });
  }

  if (orbBtn) {
    orbBtn.addEventListener('click', startSomaticBreath);
  }

  // GA4 Hook on CTA Button Click
  if (breathWorkshopCtaBtn) {
    breathWorkshopCtaBtn.addEventListener('click', () => {
      fireGA4WidgetEngagement('cta_workshop_click');
      if (typeof selectIntakeTab === 'function') {
        selectIntakeTab('attendee');
      }
    });
  }

  // =========================================================================
  // 8. OUR METHOD: THE THREEFOLD RELEASE INTERACTIVE RESONANCE
  // =========================================================================
  const lsdCards = document.querySelectorAll('.lsd-focus-card, .lsdc-card');
  const frequencyMap = {
    'laughing': 528,   // Transformation & Miracles / Joy
    'singing': 639,    // Heart & Harmonious Relationships
    'dancing': 432     // Grounding & Root Earth Connection
  };

  lsdCards.forEach(card => {
    card.addEventListener('click', () => {
      const isAlreadyActive = card.classList.contains('active');
      lsdCards.forEach(c => c.classList.remove('active'));

      if (!isAlreadyActive) {
        card.classList.add('active');
        const element = card.dataset.element;
        const freq = frequencyMap[element] || 528;
        playHarmonicTone(freq, 0.9);
        createHeartFlourish();
        const titleElem = card.querySelector('.lsd-focus-title') || card.querySelector('.lsdc-title-clean') || card.querySelector('.lsdc-title');
        const title = titleElem ? titleElem.textContent.trim() : 'The Threefold Release';
        showToast(`✨ Tuning into ${title}: Giving ourselves permission to be human.`);
      }
    });
  });

  // Pure Web Audio API Harmonic Tibetan Singing Bowl Chime (Grounding Somatic Frequencies)
  function playHarmonicTone(frequency = 432, durationSec = 1.6, peakGain = 0.012) {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const audioCtx = new AudioContext();
      
      // Fundamental crystal tone
      const osc1 = audioCtx.createOscillator();
      const gain1 = audioCtx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(frequency, audioCtx.currentTime);

      // Warm overtone (2.0x fundamental with subtle chorus warmth)
      const osc2 = audioCtx.createOscillator();
      const gain2 = audioCtx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(frequency * 2.002, audioCtx.currentTime);

      // Lowpass filter to ensure silky warmth
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(320, audioCtx.currentTime);

      const now = audioCtx.currentTime;

      // Gentle attack curve (no abrupt click/ding)
      gain1.gain.setValueAtTime(0.0001, now);
      gain1.gain.exponentialRampToValueAtTime(peakGain, now + 0.18);
      gain1.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      gain2.gain.setValueAtTime(0.0001, now);
      gain2.gain.exponentialRampToValueAtTime(peakGain * 0.18, now + 0.22);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + durationSec * 0.85);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain1);
      gain1.connect(audioCtx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + durationSec);
      osc2.stop(now + durationSec);
    } catch (e) {
      // Audio autoplay gracefully suppressed if user hasn't interacted
    }
  }

  // =========================================================================
  // 9. CALENDAR ICS GENERATOR & EVENT ACTIONS
  // =========================================================================
  const calendarBtn = document.getElementById('btn-add-calendar');
  if (calendarBtn) {
    calendarBtn.addEventListener('click', () => {
      // Generate standard iCalendar file (.ics)
      const icsData = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Inner Sanctuary Wellness Foundation//Community Open Mic//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        'UID:innersanctuary-openmic-20261115@innersanctuarywellnessfoundation.org',
        'DTSTAMP:20261018T160000Z',
        'DTSTART:20261115T220000Z',
        'DTEND:20261116T000000Z',
        'SUMMARY:Community Open Mic & Pause Activations • Inner Sanctuary & SoCal Creatives',
        'DESCRIPTION:Come laugh\\, sing\\, share\\, listen\\, cry\\, create\\, or simply be. Open Mic stage + Somatic Pause Activations (432 Hz bronze sound bowls\\, guided 4-4-4 breath intervals). No performance necessary. Just come as you are.\\n\\nMeetup Details & RSVP: https://www.meetup.com/socal-creatives-collective/events/316432286/',
        'LOCATION:Our Sanctuary Clubhouse\\, Orange County\\, CA',
        'STATUS:CONFIRMED',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([icsData], { type: 'text/calendar;charset=utf-8' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.setAttribute('download', 'Inner-Sanctuary-Community-Open-Mic-Nov-15-2026.ics');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      playHarmonicTone(528, 0.7);
      createHeartFlourish();
      showToast("📅 Added to Calendar! See you on Sunday, November 15, 2026 (2–4 PM) at Our Sanctuary Clubhouse.");
    });
  }

  const meetupBtn = document.getElementById('meetup-action-btn');
  if (meetupBtn) {
    meetupBtn.addEventListener('click', () => {
      createHeartFlourish();
      showToast("✦ Connecting with our community on Meetup! Opening community group...");
    });
  }

  // =========================================================================
  // 10. "STAY IN THE LOOP" NEWSLETTER / COMMUNITY FORM (NETLIFY + FALLBACK)
  // =========================================================================
  const stayLoopForm = document.getElementById('stay-loop-form');
  if (stayLoopForm) {
    stayLoopForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('loop-name');
      const emailInput = document.getElementById('loop-email');
      const name = nameInput ? nameInput.value.trim() : 'Friend';
      const email = emailInput ? emailInput.value.trim() : '';

      const btn = stayLoopForm.querySelector('button');
      const originalText = btn ? btn.innerHTML : 'Join Our Community 🌿';
      if (btn) btn.innerHTML = '<span>Joining...</span> <span>🌿</span>';

      try {
        const formData = new FormData(stayLoopForm);
        formData.set('form-name', 'community-loop');
        const res = await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(formData).toString()
        });
        if (!res.ok) throw new Error(`Netlify loop submission returned ${res.status}`);
      } catch (err) {
        // Fallback to formsubmit.co if running locally outside Netlify
        try {
          await fetch('https://formsubmit.co/ajax/hello@innersanctuarywellnessfoundation.org', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify({
              name,
              email,
              type: 'Stay in the Loop Member',
              _cc: 'innersanctuary0@gmail.com',
              _subject: `New Community Member Joined: ${name} (${email}) • Inner Sanctuary`
            })
          });
        } catch (e) {}
      } finally {
        if (btn) btn.innerHTML = originalText;
      }

      playHarmonicTone(528, 1.2);
      createHeartFlourish();
      showToast(`🌿 Welcome to our sanctuary community, ${name}!`);
      stayLoopForm.reset();

      // Show inline success state
      const successBox = document.getElementById('stay-loop-success');
      if (successBox) {
        stayLoopForm.style.display = 'none';
        successBox.style.display = 'block';
      }
    });
  }

  // Celebratory visual particles
  function createHeartFlourish() {
    for (let i = 0; i < 8; i++) {
      const spark = document.createElement('div');
      spark.textContent = ['🌿', '✨', '💛', '🌸'][Math.floor(Math.random() * 4)];
      spark.style.cssText = `
        position: fixed;
        bottom: 80px;
        right: ${60 + (i * 24)}px;
        font-size: ${20 + Math.random() * 14}px;
        pointer-events: none;
        z-index: 10000;
        transition: all 1.2s cubic-bezier(0.2, 0.8, 0.2, 1);
        transform: translateY(0) scale(0.6);
        opacity: 1;
      `;
      document.body.appendChild(spark);

      setTimeout(() => {
        spark.style.transform = `translateY(-${100 + Math.random() * 120}px) scale(1.2)`;
        spark.style.opacity = '0';
      }, 50);

      setTimeout(() => {
        spark.remove();
      }, 1300);
    }
  }



  // =========================================================================
  // ARGON 4.0 MAX VISUAL & ANIMATION SUITE
  // =========================================================================
  // ==========================================================================
// ARGON 4.0 MAX VISUAL & ANIMATION SUITE SCRIPTS
// ==========================================================================

(function initArgon4Suite() {

  // ------------------------------------------------------------------------
  // 1. PRELOADED ZEFFY QUICK DONATE MODAL
  // ------------------------------------------------------------------------
  const modal = document.getElementById('ZeffyQuickDonateModal');
  const modalIframe = document.getElementById('zeffy-modal-iframe');
  const ZEFFY_FORM_EMBED = 'https://www.zeffy.com/embed/donation-form/donate-to-make-a-difference-inner-sanctuary-wellness-foundation';
  const ZEFFY_THERMO_EMBED = 'https://www.zeffy.com/en-US/live/thermometer/donate-to-make-a-difference-inner-sanctuary-wellness-foundation';
  const ZEFFY_DIRECT_URL = 'https://www.zeffy.com/donation-form/donate-to-make-a-difference-inner-sanctuary-wellness-foundation';

  function openZeffyModal(e) {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
      e.stopPropagation();
    }
    const targetModal = document.getElementById('ZeffyQuickDonateModal');
    if (!targetModal) return;

    const iframe = document.getElementById('zeffy-modal-iframe');
    if (iframe && (!iframe.src || iframe.src === 'about:blank' || !iframe.src.includes('zeffy.com/embed/donation-form/'))) {
      iframe.src = ZEFFY_FORM_EMBED;
    }

    targetModal.style.display = 'flex';
    // Trigger reflow for CSS transition
    void targetModal.offsetWidth;
    targetModal.classList.add('is-open');
    targetModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeZeffyModal() {
    const targetModal = document.getElementById('ZeffyQuickDonateModal');
    if (!targetModal) return;

    targetModal.classList.remove('is-open');
    targetModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    setTimeout(() => {
      if (!targetModal.classList.contains('is-open')) {
        targetModal.style.display = 'none';
      }
    }, 320);
  }

  window.openZeffyModal = openZeffyModal;
  window.closeZeffyModal = closeZeffyModal;

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeZeffyModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        closeZeffyModal();
      }
    });
  }

  // ------------------------------------------------------------------------
  // 2. FORCE-REWIRE EXISTING DONATE BUTTONS (EXCEPT DIRECT OUTBOUND LINKS)
  // ------------------------------------------------------------------------
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('a, button');
    if (!trigger) return;

    // Never intercept direct outbound checkout links or explicitly bypassed controls
    if (trigger.classList.contains('zeffy-direct-link')) return;
    if (trigger.getAttribute('target') === '_blank') return;
    if (trigger.classList.contains('zeffy-bypass-modal')) return;

    // Skip intake tabs, form submits, soundscape/breath controls, close buttons, tab switchers
    if (trigger.classList.contains('intake-tab')) return;
    if (trigger.type === 'submit' && trigger.closest('form')) return;
    if (trigger.id === 'mobile-nav-toggle' || trigger.closest('#mobile-nav-toggle')) return;
    if (trigger.closest('.soundscape-controls-wrap') || trigger.closest('.weekly-soundscape-action-wrap')) return;
    if (trigger.closest('#orb-toggle-btn') || trigger.closest('#breath-sound-toggle-btn')) return;
    if (trigger.classList.contains('donate-tab-btn') || trigger.closest('.donate-tab-switcher')) return;
    if (trigger.classList.contains('zeffy-modal-close') || trigger.closest('.zeffy-modal-close')) return;
    if (trigger.classList.contains('preset-chip')) return;
    if (trigger.classList.contains('seed-chip-btn') || trigger.classList.contains('seed-freq-btn')) return;
    if (trigger.id === 'breath-workshop-cta-btn') return;

    const href = trigger.getAttribute('href') || '';
    const text = (trigger.textContent || '').trim();

    const isZeffyHref = href.includes('zeffy.com');
    const isDonateHash = href === '#circle-growth' || href === '#dollar-campaign-anchor' || href === '#donate';
    const hasDonateKeywords = /\b(donate|support the foundation|support this initiative|\$1 seed movement|\$1\/month|join the \$1\/month)\b/i.test(text);
    const hasExplicitTrigger = trigger.classList.contains('zeffy-trigger') || trigger.classList.contains('btn-open-zeffy');

    if (isZeffyHref || hasExplicitTrigger || (isDonateHash && hasDonateKeywords)) {
      e.preventDefault();
      e.stopPropagation();
      openZeffyModal();
    }
  }, true);

  // ------------------------------------------------------------------------
  // 2B. NATIVE SEED KEYPAD LOGIC (100% RELIABLE, ZERO BROKEN IFRAMES)
  // ------------------------------------------------------------------------
  let currentSeedFreq = 'monthly';
  let currentSeedAmount = 1;

  window.selectSeedFreq = function(freq) {
    currentSeedFreq = freq;
    const btnMonthly = document.getElementById('seed-freq-monthly');
    const btnOnce = document.getElementById('seed-freq-once');
    if (btnMonthly && btnOnce) {
      if (freq === 'monthly') {
        btnMonthly.classList.add('active');
        btnOnce.classList.remove('active');
      } else {
        btnOnce.classList.add('active');
        btnMonthly.classList.remove('active');
      }
    }
    updateSeedPayButton();
  };

  window.selectSeedAmount = function(amount) {
    currentSeedAmount = amount;
    [1, 5, 10, 25].forEach(amt => {
      const chip = document.getElementById('chip-' + amt);
      if (chip) {
        if (amt === amount) chip.classList.add('active');
        else chip.classList.remove('active');
      }
    });

    const impactText = document.getElementById('seed-impact-text');
    if (impactText) {
      if (amount === 1) {
        impactText.innerHTML = '✨ <strong>100% Community Pass-Through:</strong> $1/month covers 1 free trauma-informed youth healing journal and subsidizes community somatic seats. 0% deducted by Zeffy.';
      } else if (amount === 5) {
        impactText.innerHTML = '✨ <strong>Supporter Impact:</strong> $5 provides trauma-informed reflection kits and sound healing equipment upkeep for our monthly community open mic.';
      } else if (amount === 10) {
        impactText.innerHTML = '✨ <strong>Caregiver Impact:</strong> $10 funds full somatic workshop materials and unhurried meditation supplies for vulnerable creatives.';
      } else {
        impactText.innerHTML = '✨ <strong>Sanctuary Pillar:</strong> $25 anchors our venue safety, artist travel subsidies, and community wellness stipends with 100% fiduciary transparency.';
      }
    }
    updateSeedPayButton();
  };

  function updateSeedPayButton() {
    const payLabel = document.getElementById('seed-pay-btn-label');
    if (!payLabel) return;
    const freqLabel = currentSeedFreq === 'monthly' ? 'Monthly Seed' : 'Gift';
    payLabel.textContent = `🌱 Plant $${currentSeedAmount} ${freqLabel} (Apple Pay • Google Pay)`;
  }

  window.toggleEmbeddedZeffy = function() {
    const wrap = document.getElementById('zeffy-inline-embed-wrap');
    const iframe = document.getElementById('inpage-zeffy-iframe');
    const toggleText = document.getElementById('embed-toggle-text');
    if (!wrap) return;

    if (wrap.style.display === 'none' || !wrap.style.display) {
      wrap.style.display = 'block';
      if (toggleText) toggleText.textContent = '▴ Hide embedded checkout frame';
      if (iframe && iframe.getAttribute('data-src') && (!iframe.src || iframe.src === 'about:blank')) {
        iframe.src = iframe.getAttribute('data-src');
      }
    } else {
      wrap.style.display = 'none';
      if (toggleText) toggleText.textContent = '▾ Or preview embedded checkout frame directly in-card';
    }
  };

  // ------------------------------------------------------------------------
  // 3. 2-TAB SWITCHER IN #donate (KEYPAD vs THERMOMETER)
  // ------------------------------------------------------------------------
  window.switchDonateTab = function(tabName) {
    const btnKeypad = document.getElementById('tab-btn-keypad');
    const btnThermo = document.getElementById('tab-btn-thermometer');
    const paneKeypad = document.getElementById('donate-pane-keypad');
    const paneThermo = document.getElementById('donate-pane-thermometer');
    const thermoIframe = document.getElementById('inpage-thermometer-iframe');

    if (tabName === 'thermometer') {
      if (btnKeypad) {
        btnKeypad.classList.remove('active');
        btnKeypad.setAttribute('aria-selected', 'false');
      }
      if (btnThermo) {
        btnThermo.classList.add('active');
        btnThermo.setAttribute('aria-selected', 'true');
      }
      if (paneKeypad) paneKeypad.style.display = 'none';
      if (paneThermo) {
        paneThermo.style.display = 'block';
        if (thermoIframe && (!thermoIframe.src || thermoIframe.src === 'about:blank')) {
          thermoIframe.src = ZEFFY_THERMO_EMBED;
        }
      }
    } else {
      if (btnThermo) {
        btnThermo.classList.remove('active');
        btnThermo.setAttribute('aria-selected', 'false');
      }
      if (btnKeypad) {
        btnKeypad.classList.add('active');
        btnKeypad.setAttribute('aria-selected', 'true');
      }
      if (paneThermo) paneThermo.style.display = 'none';
      if (paneKeypad) paneKeypad.style.display = 'block';
    }
  };

  // ------------------------------------------------------------------------
  // 4. INTERACTIVE $1/MONTH COMMUNITY POWER SLIDER
  // ------------------------------------------------------------------------
  const powerSlider = document.getElementById('power-members-slider');
  const countEl = document.getElementById('power-slider-count');
  const monthlyFuelEl = document.getElementById('metric-monthly-fuel');
  const annualTotalEl = document.getElementById('metric-annual-total');
  const journalsEl = document.getElementById('metric-journals-funded');
  const presetChips = document.querySelectorAll('.preset-chip');

  function updateCommunityPower(members) {
    const num = parseInt(members, 10) || 50;
    if (countEl) countEl.textContent = `${num.toLocaleString()} Members`;
    if (monthlyFuelEl) monthlyFuelEl.textContent = `$${num.toLocaleString()}`;
    if (annualTotalEl) annualTotalEl.textContent = `$${(num * 12).toLocaleString()}`;
    if (journalsEl) journalsEl.textContent = `${(num * 3).toLocaleString()}`;

    if (powerSlider) {
      powerSlider.value = num;
      const min = parseInt(powerSlider.min, 10) || 50;
      const max = parseInt(powerSlider.max, 10) || 1000;
      const percent = ((num - min) / (max - min)) * 100;
      powerSlider.style.background = `linear-gradient(to right, #9A6F1A 0%, #D4A84F ${percent}%, #D5DFD8 ${percent}%, #D5DFD8 100%)`;
    }

    presetChips.forEach(chip => {
      const chipVal = parseInt(chip.getAttribute('data-value'), 10);
      if (chipVal === num) {
        chip.classList.add('active');
      } else {
        chip.classList.remove('active');
      }
    });
  }

  window.setSliderValue = function(val) {
    updateCommunityPower(val);
  };

  if (powerSlider) {
    powerSlider.addEventListener('input', (e) => {
      updateCommunityPower(e.target.value);
    });
    powerSlider.addEventListener('change', (e) => {
      updateCommunityPower(e.target.value);
    });
    // Initial run
    updateCommunityPower(powerSlider.value || 250);
  }

  // ------------------------------------------------------------------------
  // 5. FIXED GOLDEN HOUR BOTANICAL DUST MOTES CANVAS (#argon-dust-canvas)
  // ------------------------------------------------------------------------
  const dustCanvas = document.getElementById('argon-dust-canvas');
  if (dustCanvas) {
    const dctx = dustCanvas.getContext('2d');
    let dWidth = dustCanvas.width = window.innerWidth;
    let dHeight = dustCanvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
      dWidth = dustCanvas.width = window.innerWidth;
      dHeight = dustCanvas.height = window.innerHeight;
    });

    const moteCount = Math.min(65, Math.floor((dWidth * dHeight) / 22000));
    const motes = [];
    const colors = [
      'rgba(212, 168, 79, ',  // Burnished gold
      'rgba(248, 217, 140, ', // Sunburst gold
      'rgba(154, 111, 26, ',  // Deep bronze gold
      'rgba(255, 246, 219, '  // Golden cream
    ];

    for (let i = 0; i < moteCount; i++) {
      motes.push({
        x: Math.random() * dWidth,
        y: Math.random() * dHeight,
        radius: 1.2 + Math.random() * 2.8,
        baseAlpha: 0.15 + Math.random() * 0.45,
        alpha: 0.2,
        colorPrefix: colors[Math.floor(Math.random() * colors.length)],
        vy: -(0.25 + Math.random() * 0.55), // Drift upward
        vx: (Math.random() - 0.5) * 0.35,
        pulseSpeed: 0.015 + Math.random() * 0.03,
        pulseOffset: Math.random() * Math.PI * 2,
        swaySpeed: 0.008 + Math.random() * 0.015,
        swayOffset: Math.random() * Math.PI * 2
      });
    }

    let lastTime = performance.now();
    function animateDust(now) {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      dctx.clearRect(0, 0, dWidth, dHeight);

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.y += m.vy;
        m.x += m.vx + Math.sin(now * m.swaySpeed + m.swayOffset) * 0.3;

        // Wrap around borders
        if (m.y < -10) {
          m.y = dHeight + 10;
          m.x = Math.random() * dWidth;
        }
        if (m.x < -10) m.x = dWidth + 10;
        if (m.x > dWidth + 10) m.x = -10;

        // Pulsing glow
        const currentAlpha = m.baseAlpha * (0.65 + 0.35 * Math.sin(now * m.pulseSpeed + m.pulseOffset));

        dctx.beginPath();
        dctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
        dctx.fillStyle = m.colorPrefix + currentAlpha + ')';
        dctx.fill();

        // Subtle soft halo
        if (m.radius > 2.0) {
          dctx.beginPath();
          dctx.arc(m.x, m.y, m.radius * 2.2, 0, Math.PI * 2);
          dctx.fillStyle = m.colorPrefix + (currentAlpha * 0.25) + ')';
          dctx.fill();
        }
      }

      requestAnimationFrame(animateDust);
    }
    requestAnimationFrame(animateDust);
  }

  // ------------------------------------------------------------------------
  // 6. SCROLL REVEAL (cubic-bezier(0.16, 1, 0.3, 1))
  // ------------------------------------------------------------------------
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    document.querySelectorAll('.reveal-on-scroll').forEach(el => {
      revealObserver.observe(el);
    });
  } else {
    document.querySelectorAll('.reveal-on-scroll').forEach(el => {
      el.classList.add('is-visible');
    });
  }

})();



  // =========================================================================
  // PARTNER WITH US: TIER FREQUENCY SELECTION & SPONSORSHIP INTAKE
  // =========================================================================
  const tierConfigData = {
    friend: {
      name: 'Community Friend',
      onetime: {
        priceHtml: '$250 <span style="font-size: 0.78rem; font-weight: 600; color: #526359;">One-Time • 1 Event</span>',
        desc: '<strong>One-Time — $250:</strong> Sponsor one community event.',
        btnText: 'Select One-Time ($250) →',
        roleVal: 'Community Friend — One-Time ($250)',
        message: 'I would like to sponsor as a Community Friend (One-Time — $250) to sponsor one community gathering. Please send partnership agreement and invoice details.'
      },
      quarterly: {
        priceHtml: '$250 <span style="font-size: 0.78rem; font-weight: 600; color: #526359;">/ qtr • $1,000/yr</span>',
        desc: '<strong>Quarterly — $250/qtr:</strong> Sponsor all four quarterly events throughout the year ($1,000 annually). Once every 3 months.',
        btnText: 'Select Quarterly ($250/qtr) →',
        roleVal: 'Community Friend — Quarterly ($250/qtr)',
        message: 'I would like to partner as a quarterly Community Friend ($250 per quarter / $1,000 annually, billed once every three months) sponsoring all four quarterly community events throughout the year. Please send partnership agreement and coordination details.'
      }
    },
    builder: {
      name: 'Community Builder',
      onetime: {
        priceHtml: '$500 <span style="font-size: 0.78rem; font-weight: 600; color: #526359;">One-Time • 1 Event</span>',
        desc: '<strong>One-Time — $500:</strong> Sponsor one community event.',
        btnText: 'Select One-Time ($500) →',
        roleVal: 'Community Builder — One-Time ($500)',
        message: 'I would like to sponsor as a Community Builder (One-Time — $500) to sponsor one community gathering. Please send partnership agreement and invoice details.'
      },
      quarterly: {
        priceHtml: '$500 <span style="font-size: 0.78rem; font-weight: 600; color: #526359;">/ qtr • $2,000/yr</span>',
        desc: '<strong>Quarterly — $500/qtr:</strong> Sponsor all four quarterly events throughout the year ($2,000 annually). Once every 3 months.',
        btnText: 'Select Quarterly ($500/qtr) →',
        roleVal: 'Community Builder — Quarterly ($500/qtr)',
        message: 'I would like to partner as a quarterly Community Builder ($500 per quarter / $2,000 annually, billed once every three months) sponsoring all four quarterly community events throughout the year. Please send partnership agreement and coordination details.'
      }
    },
    champion: {
      name: 'Community Champion',
      onetime: {
        priceHtml: '$1,000 <span style="font-size: 0.78rem; font-weight: 600; color: #526359;">One-Time • 1 Event</span>',
        desc: '<strong>One-Time — $1,000:</strong> Sponsor one community event.',
        btnText: 'Select One-Time ($1,000) →',
        roleVal: 'Community Champion — One-Time ($1,000)',
        message: 'I would like to sponsor as a Community Champion (One-Time — $1,000) to sponsor one community gathering. Please send our corporate / CRA due diligence packet and invoice details.'
      },
      quarterly: {
        priceHtml: '$1,000 <span style="font-size: 0.78rem; font-weight: 600; color: #526359;">/ qtr • $4,000/yr</span>',
        desc: '<strong>Quarterly — $1,000/qtr:</strong> Sponsor all four quarterly events throughout the year ($4,000 annually). Once every 3 months.',
        btnText: 'Select Quarterly ($1,000/qtr) →',
        roleVal: 'Community Champion — Quarterly ($1,000/qtr)',
        message: 'I would like to partner as a quarterly Community Champion ($1,000 per quarter / $4,000 annually, billed once every three months) sponsoring all four quarterly community events throughout the year. Please send our corporate / CRA due diligence packet and coordination details.'
      }
    },
    inkind: {
      name: 'In-Kind Community Partner',
      onetime: {
        priceHtml: '$25+ <span style="font-size: 0.78rem; font-weight: 600; color: #526359;">Est. Value • 1 Event</span>',
        desc: '<strong>One-Time Contribution:</strong> Donate goods or services for one event, with an estimated value starting at $25.',
        btnText: 'Pledge In-Kind ($25+) →',
        roleVal: 'In-Kind Partner — One-Time ($25+ value)',
        message: 'I would like to contribute as an In-Kind Community Partner (One-Time, est. $25+ value) for an upcoming community gathering. Details of goods, refreshments, supplies, or services we wish to provide:'
      },
      quarterly: {
        priceHtml: '$25+ <span style="font-size: 0.78rem; font-weight: 600; color: #526359;">/ qtr • 4 Events</span>',
        desc: '<strong>Quarterly Contribution:</strong> Provide goods or services for each of our four quarterly events, with an estimated value starting at $25 per quarter (once every 3 months).',
        btnText: 'Pledge Quarterly In-Kind →',
        roleVal: 'In-Kind Partner — Quarterly ($25+/qtr value)',
        message: 'I would like to contribute as an In-Kind Community Partner (Quarterly, est. $25+ value per quarter across all 4 quarterly gatherings). Details of goods, refreshments, supplies, or services we wish to provide:'
      }
    }
  };

  const activeTierFrequencies = {
    friend: 'onetime',
    builder: 'onetime',
    champion: 'onetime',
    inkind: 'onetime'
  };

  window.setTierFrequency = function(tierKey, freqKey) {
    if (!tierConfigData[tierKey] || !tierConfigData[tierKey][freqKey]) return;
    activeTierFrequencies[tierKey] = freqKey;

    const card = document.getElementById('tier-card-' + tierKey);
    if (card) {
      const btns = card.querySelectorAll('.tier-freq-btn');
      btns.forEach(btn => {
        const isTarget = btn.textContent.trim().toLowerCase().includes(freqKey === 'onetime' ? 'one-time' : 'quarterly');
        btn.classList.toggle('active', isTarget);
      });
    }

    const priceEl = document.getElementById('tier-price-' + tierKey);
    if (priceEl) priceEl.innerHTML = tierConfigData[tierKey][freqKey].priceHtml;

    const descEl = document.getElementById('tier-desc-' + tierKey);
    if (descEl) descEl.innerHTML = tierConfigData[tierKey][freqKey].desc;

    const btnEl = document.getElementById('tier-btn-' + tierKey);
    if (btnEl) btnEl.innerHTML = tierConfigData[tierKey][freqKey].btnText;
  };

  window.selectSponsorshipPackage = function(tierKey) {
    const freqKey = activeTierFrequencies[tierKey] || 'onetime';
    const config = tierConfigData[tierKey] && tierConfigData[tierKey][freqKey];
    if (!config) return;

    // 1. Select the appropriate intake tab
    if (typeof selectIntakeTab === 'function') {
      selectIntakeTab(tierKey === 'inkind' ? 'raffle' : 'sponsor');
    }

    // 2. Select matching role in dropdown
    const roleSelect = document.getElementById('role-select');
    if (roleSelect) {
      let found = false;
      for (let i = 0; i < roleSelect.options.length; i++) {
        if (roleSelect.options[i].value === config.roleVal || roleSelect.options[i].text.includes(config.roleVal)) {
          roleSelect.selectedIndex = i;
          found = true;
          break;
        }
      }
      if (!found) {
        const newOpt = new Option(config.roleVal, config.roleVal, true, true);
        roleSelect.add(newOpt);
      }
    }

    // 3. Prefill message
    const msgEl = document.getElementById('form-message');
    if (msgEl) {
      msgEl.value = config.message;
      msgEl.focus();
    }

    // 4. Smooth scroll to form
    const formSection = document.getElementById('connect');
    if (formSection) {
      formSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // =========================================================================
  // SANCTUARY SOMATIC ORACLE & REFLECTION CARD (INTERACTIVE 3D FLIP + SYNTHESIS)
  // =========================================================================
  const SOMATIC_ORACLE_DB = {
    earth: [
      {
        badge: "✦ EARTH • ROOT ME ✦",
        theme: "Root Me",
        element: "earth",
        quote: "Where in your body are you holding yesterday? Soften your jaw, drop your heavy shoulders into gravity, and let this breath belong only to right now.",
        freq: 432
      },
      {
        badge: "✦ EARTH • GROUNDING TO BONE ✦",
        theme: "Root Me",
        element: "earth",
        quote: "Feel the undeniable support of the floor beneath you. The Earth is not asking you to hold yourself up alone; let your weight settle completely.",
        freq: 432
      },
      {
        badge: "✦ EARTH • QUIET TRUST ✦",
        theme: "Root Me",
        element: "earth",
        quote: "A seed does not question the dark soil before it sprouts. Trust the quiet, unhurried root system forming beneath what the eye can see.",
        freq: 432
      },
      {
        badge: "✦ EARTH • UNBURDENING ✦",
        theme: "Root Me",
        element: "earth",
        quote: "You do not have to perform peace to be worthy of it. Let your feet be heavy, your belly soften, and simply exist without explanation for five minutes.",
        freq: 432
      }
    ],
    water: [
      {
        badge: "✦ WATER • WASH CLEAN ✦",
        theme: "Wash Clean",
        element: "water",
        quote: "Water never forces its way through stone; it simply softens, flows, and finds the opening. Soften the walls around your heart and let your breath flow freely.",
        freq: 528
      },
      {
        badge: "✦ WATER • EMOTIONAL RELEASE ✦",
        theme: "Wash Clean",
        element: "water",
        quote: "Tears and grief are not signs of brokenness; they are the ocean within you returning to equilibrium. Let whatever needs to flow, wash cleanly through you.",
        freq: 528
      },
      {
        badge: "✦ WATER • GENTLE COMPASSION ✦",
        theme: "Wash Clean",
        element: "water",
        quote: "What would feel 5% softer in your chest and throat right now? Drink a slow sip of cool water and give yourself that gentle 5%.",
        freq: 528
      },
      {
        badge: "✦ WATER • INNER CLEANSING ✦",
        theme: "Wash Clean",
        element: "water",
        quote: "You do not need to carry the emotional tides of everyone around you. Exhale what was never yours to hold and return to your clear, sacred stream.",
        freq: 528
      }
    ],
    air: [
      {
        badge: "✦ AIR • CLEAR CHEST ✦",
        theme: "Clear Chest",
        element: "air",
        quote: "Name one urgent expectation you have permission to set down today. Notice the wide, breezy breath that rushes in to fill that sacred space.",
        freq: 639
      },
      {
        badge: "✦ AIR • UNHURRIED RHYTHM ✦",
        theme: "Clear Chest",
        element: "air",
        quote: "Your healing does not have to be hurried. The wind does not rush the changing leaves; everything unfolds in its own effortless season.",
        freq: 639
      },
      {
        badge: "✦ AIR • EXPANSIVE PRESENCE ✦",
        theme: "Clear Chest",
        element: "air",
        quote: "Breathe in permission. Exhale performance. You are already whole, complete, and welcome in this exact heartbeat.",
        freq: 639
      },
      {
        badge: "✦ AIR • COLLARBONE RELEASE ✦",
        theme: "Clear Chest",
        element: "air",
        quote: "Lift your chin slightly and feel the air widen across your collarbones. The storm in your thoughts is just weather; you are the vast sky it passes through.",
        freq: 639
      }
    ],
    fire: [
      {
        badge: "✦ FIRE • IGNITE JOY ✦",
        theme: "Ignite Joy",
        element: "fire",
        quote: "Sing when words fail. Laugh when tension crests. Dance when the body needs to remember it is sovereign, vibrant, and alive.",
        freq: 741
      },
      {
        badge: "✦ FIRE • SOVEREIGN SPARK ✦",
        theme: "Ignite Joy",
        element: "fire",
        quote: "Even beneath deep exhaustion, your inner ember remains unquenched. Fan it not with forceful effort, but with unhurried joy and creative play.",
        freq: 741
      },
      {
        badge: "✦ FIRE • EMOTIONAL TRUTH ✦",
        theme: "Ignite Joy",
        element: "fire",
        quote: "Raw authenticity is a sacred flame. You do not need to dull your light or pretend to be small to keep the peace of others.",
        freq: 741
      },
      {
        badge: "✦ FIRE • VITAL WARMTH ✦",
        theme: "Ignite Joy",
        element: "fire",
        quote: "Place your hand over your solar plexus and inhale golden warmth. You have survived every cold winter; your spring fire is stirring.",
        freq: 741
      }
    ],
    ether: [
      {
        badge: "✦ ETHER • INFINITE SPACE ✦",
        theme: "Infinite Space",
        element: "ether",
        quote: "The peace you are searching for is not something to be earned or manufactured; it is the silent, sacred space underneath all the noise.",
        freq: 852
      },
      {
        badge: "✦ ETHER • SACRED WITNESS ✦",
        theme: "Infinite Space",
        element: "ether",
        quote: "Close your eyes for one deep cycle. You are not just a body surviving a busy world; you are the timeless consciousness experiencing it.",
        freq: 852
      },
      {
        badge: "✦ ETHER • COLLECTIVE SANCTUARY ✦",
        theme: "Infinite Space",
        element: "ether",
        quote: "When the horizon feels overwhelming, remember: we are all breathing from the very same sky. You are never alone in this sanctuary.",
        freq: 852
      },
      {
        badge: "✦ ETHER • BOUNDLESS STILLNESS ✦",
        theme: "Infinite Space",
        element: "ether",
        quote: "In the stillness between your inhale and your exhale lies your true home. Step into that gap and rest without time.",
        freq: 852
      }
    ]
  };

  // Flattened array for backwards compatibility
  const SANCTUARY_REFLECTIONS = [
    ...SOMATIC_ORACLE_DB.earth,
    ...SOMATIC_ORACLE_DB.water,
    ...SOMATIC_ORACLE_DB.air,
    ...SOMATIC_ORACLE_DB.fire,
    ...SOMATIC_ORACLE_DB.ether
  ];

  let currentReflectionIndex = 0;
  let activeSomaticElement = 'earth';
  window.activeOracleReflection = null;

  function synthesizeSomaticReflection(input) {
    const clean = (input || '').trim();
    const lower = clean.toLowerCase();

    // 1. Circadian / Time-of-Day Somatic Calibration
    const hour = new Date().getHours();
    let timeOfDayAnchor = '';
    let circadianPill = 'TWILIGHT HARBOR';

    if (hour >= 5 && hour < 12) {
      circadianPill = 'MORNING AWAKENING';
      timeOfDayAnchor = 'As morning light opens this day, you do not have to rush ahead of your breath.';
    } else if (hour >= 12 && hour < 17) {
      circadianPill = 'MIDDAY HARBOR';
      timeOfDayAnchor = 'In the middle of the world\'s hurry, this pause is your sacred anchor.';
    } else if (hour >= 17 && hour < 22) {
      circadianPill = 'EVENING RELEASE';
      timeOfDayAnchor = 'As twilight settles over Our Sanctuary Clubhouse, let down what was carried today.';
    } else {
      circadianPill = 'NIGHT SOLITUDE';
      timeOfDayAnchor = 'In the quiet stillness of the night, your nervous system is safe to rest deeply.';
    }

    // 2. Multimodal Somatic Resonance Mapping
    let targetElement = 'earth';
    let badgeTheme = 'ROOT ME';
    let freq = 432;
    let somaticAction = '';
    let affirmation = '';

    if (lower.includes('water') || lower.includes('cry') || lower.includes('grief') || lower.includes('sad') || lower.includes('heart') || lower.includes('tear') || lower.includes('soft') || lower.includes('emotional') || lower.includes('hurt')) {
      targetElement = 'water';
      badgeTheme = 'HELD IN SOFTNESS';
      freq = 528;
      somaticAction = 'Unclench your jaw, soften the muscles behind your eyes, and place both palms gently over your heart.';
      affirmation = `Tending to ${clean || 'this tender feeling'} is not weakness; it is your soul returning to truth. Breathe out without needing to be strong right now.`;
    } else if (lower.includes('air') || lower.includes('breath') || lower.includes('anxi') || lower.includes('rush') || lower.includes('busy') || lower.includes('overwhelm') || lower.includes('mind') || lower.includes('think') || lower.includes('worry')) {
      targetElement = 'air';
      badgeTheme = 'CLEAR CHEST & SKY';
      freq = 639;
      somaticAction = 'Lift your collarbones slightly, drop your tongue from the roof of your mouth, and exhale a long, slow sigh.';
      affirmation = `Carrying ${clean || 'a racing mind'} makes the world feel narrow. You are not the storm of thoughts—you are the vast, unhurried sky they pass through.`;
    } else if (lower.includes('fire') || lower.includes('tired') || lower.includes('exhaust') || lower.includes('burnout') || lower.includes('numb') || lower.includes('stuck') || lower.includes('spark') || lower.includes('joy') || lower.includes('creative') || lower.includes('passion')) {
      targetElement = 'fire';
      badgeTheme = 'SOVEREIGN EMBER';
      freq = 741;
      somaticAction = 'Place a warm palm over your solar plexus and feel your ribs expand like wings with each breath.';
      affirmation = `Even beneath ${clean || 'deep fatigue'}, your sacred inner ember remains unquenched. You do not need to perform or produce to be worthy of joy.`;
    } else if (lower.includes('ether') || lower.includes('lost') || lower.includes('spirit') || lower.includes('peace') || lower.includes('alone') || lower.includes('space') || lower.includes('silent') || lower.includes('still')) {
      targetElement = 'ether';
      badgeTheme = 'BOUNDLESS SPACE';
      freq = 852;
      somaticAction = 'Close your eyes for one complete cycle. Drop into the quiet gap between your inhale and exhale.';
      affirmation = `Surrendering to ${clean || 'this quiet space'} dissolves the illusion of separation. You are rooted in this community, held by the infinite cosmos.`;
    } else {
      targetElement = 'earth';
      badgeTheme = 'EARTH PRESENCE';
      freq = 432;
      somaticAction = 'Feel the solid ground under your feet. Let gravity carry the physical weight of your shoulders.';
      affirmation = `Meeting ${clean || 'this exact moment'} requires zero force. You are allowed to take up space, slow down, and simply be here.`;
    }

    const synthesizedQuote = `${timeOfDayAnchor} ${somaticAction} ${affirmation}`;

    return {
      badge: `✦ GEMINI • ${circadianPill} • ${badgeTheme} ✦`,
      theme: badgeTheme,
      element: targetElement,
      quote: synthesizedQuote,
      freq: freq
    };
  }

  function initSanctuaryReflectionWidget() {
    const card3D = document.getElementById('reflectionCard3D');
    const badgeElem = document.getElementById('reflectionCardBadge');
    const quoteElem = document.getElementById('reflectionCardQuote');
    const btnDraw = document.getElementById('btnDrawNewReflection');
    const btnCopy = document.getElementById('btnCopyReflection');
    const btnShareIG = document.getElementById('btnShareIG');
    const toast = document.getElementById('reflectionCopyToast');
    const pills = document.querySelectorAll('.somatic-pill, .somatic-chip');
    const customInput = document.getElementById('somaticCustomInput');
    const btnConsult = document.getElementById('btnOracleGenerate');

    if (!card3D || !badgeElem || !quoteElem) return;

    function applyReflectionItem(item) {
      window.activeOracleReflection = item;
      badgeElem.textContent = item.badge;
      quoteElem.textContent = `"${item.quote}"`;

      // Trigger luminous shimmer pulse
      card3D.classList.remove('shimmer-pulse');
      void card3D.offsetWidth;
      card3D.classList.add('shimmer-pulse');
      setTimeout(() => card3D.classList.remove('shimmer-pulse'), 850);

      // Keep IG Story cache fresh
      window.currentStoryData = {
        quote: item.quote,
        badge: item.badge,
        source: "— Inner Sanctuary Sparks",
        filename: "inner-sanctuary-sparks.png"
      };
    }

    function applyReflection(index) {
      currentReflectionIndex = index;
      const item = SANCTUARY_REFLECTIONS[index];
      applyReflectionItem(item);
    }

    // Initialize with a fresh, living Sanctuary Spark each time the site is opened
    const initialRandomIndex = Math.floor(Math.random() * SANCTUARY_REFLECTIONS.length);
    applyReflection(initialRandomIndex);

    // Wire Elemental Pills/Chips if present
    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        pills.forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');

        const elKey = pill.getAttribute('data-element') || 'earth';
        const freq = parseFloat(pill.getAttribute('data-freq')) || 432;
        activeSomaticElement = elKey;

        // Play element solfeggio harmonic
        playHarmonicTone(freq, 1.0, 0.02);

        // Pick reflection from that element
        const pool = SOMATIC_ORACLE_DB[elKey] || SOMATIC_ORACLE_DB.earth;
        const randomItem = pool[Math.floor(Math.random() * pool.length)];

        // Flip card smoothly if closed, or flash if open
        card3D.classList.add('is-flipped');
        applyReflectionItem(randomItem);
      });
    });

    // Wire Custom Feeling Input & Gemini Generate Button
    function handleCustomConsult() {
      const val = customInput ? customInput.value.trim() : '';
      if (!val) {
        showToast('🌿 Please share how your body feels to generate your Sanctuary Spark.');
        if (customInput) customInput.focus();
        return;
      }

      const btnText = document.getElementById('oracleBtnText');
      if (btnText) btnText.textContent = '✨ Gemini Breathing...';

      setTimeout(() => {
        const synthesized = synthesizeSomaticReflection(val);
        activeSomaticElement = synthesized.element;

        // Play matching solfeggio tone
        playHarmonicTone(synthesized.freq, 1.2, 0.02);

        // Flip card and display
        card3D.classList.add('is-flipped');
        applyReflectionItem(synthesized);

        createHeartFlourish();
        showToast('✨ Gemini Sanctuary Spark generated. Take a deep breath with your reflection.');
        if (customInput) customInput.value = '';
        if (btnText) btnText.textContent = '✨ Generate with Gemini';
      }, 300);
    }

    if (btnConsult) {
      btnConsult.addEventListener('click', handleCustomConsult);
    }
    if (customInput) {
      customInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleCustomConsult();
        }
      });
    }

    // 3D Perspective Tilt & Dynamic Specular Sheen Tracking
    const stage = document.getElementById('reflectionCardStage');
    if (stage) {
      let isHovering = false;
      const updateTilt = (clientX, clientY) => {
        const rect = stage.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        const px = Math.max(0, Math.min(1, x / rect.width));
        const py = Math.max(0, Math.min(1, y / rect.height));
        const tiltX = (0.5 - py) * 20;
        const tiltY = (px - 0.5) * 20;
        const glareX = Math.round(px * 100);
        const glareY = Math.round(py * 100);

        stage.style.setProperty('--glare-x', `${glareX}%`);
        stage.style.setProperty('--glare-y', `${glareY}%`);

        const isFlipped = card3D.classList.contains('is-flipped');
        card3D.style.transform = isFlipped
          ? `perspective(1200px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${(180 + tiltY).toFixed(2)}deg) scale3d(1.025, 1.025, 1.025)`
          : `perspective(1200px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) scale3d(1.025, 1.025, 1.025)`;
      };

      const resetTilt = () => {
        isHovering = false;
        stage.classList.remove('is-touching');
        card3D.style.transition = 'transform 0.65s cubic-bezier(0.23, 1, 0.32, 1)';
        const isFlipped = card3D.classList.contains('is-flipped');
        card3D.style.transform = isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)';
      };

      stage.addEventListener('mouseenter', () => {
        isHovering = true;
        card3D.style.transition = 'transform 0.12s ease-out';
      });

      stage.addEventListener('mousemove', (e) => {
        if (!isHovering) return;
        updateTilt(e.clientX, e.clientY);
      });

      stage.addEventListener('mouseleave', resetTilt);

      stage.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches.length === 1) {
          stage.classList.add('is-touching');
          card3D.style.transition = 'transform 0.15s ease-out';
          updateTilt(e.touches[0].clientX, e.touches[0].clientY);
        }
      }, { passive: true });

      stage.addEventListener('touchmove', (e) => {
        if (e.touches && e.touches.length === 1) {
          updateTilt(e.touches[0].clientX, e.touches[0].clientY);
        }
      }, { passive: true });

      stage.addEventListener('touchend', resetTilt);
    }

    // Tapping the card flips it
    card3D.addEventListener('click', () => {
      card3D.classList.toggle('is-flipped');
      playHarmonicTone(528, 0.8, 0.015);
      const isFlipped = card3D.classList.contains('is-flipped');
      card3D.style.transform = isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)';
    });

    card3D.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card3D.classList.toggle('is-flipped');
        playHarmonicTone(528, 0.8, 0.015);
        const isFlipped = card3D.classList.contains('is-flipped');
        card3D.style.transform = isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)';
      }
    });

    // Draw another Sanctuary Spark from curated deck
    if (btnDraw) {
      btnDraw.addEventListener('click', (e) => {
        e.stopPropagation();
        card3D.classList.remove('is-flipped');
        playHarmonicTone(432, 0.6, 0.015);

        setTimeout(() => {
          const nextItem = SANCTUARY_REFLECTIONS[Math.floor(Math.random() * SANCTUARY_REFLECTIONS.length)];
          applyReflectionItem(nextItem);
          card3D.classList.add('is-flipped');
          playHarmonicTone(nextItem.freq || 528, 1.0, 0.02);
          showToast('✨ Drew another Sanctuary Spark.');
        }, 300);
      });
    }

    // Copy Reflection to clipboard
    if (btnCopy) {
      btnCopy.addEventListener('click', (e) => {
        e.stopPropagation();
        const activeQuote = quoteElem.textContent.replace(/^"|"$/g, '').trim();
        const activeBadge = badgeElem.textContent.trim();
        const shareText = `"${activeQuote}"\n\n${activeBadge}\n— Inner Sanctuary Sparks • @ourinnersanctuary\nhttps://ourinnersanctuary.org`;

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareText).then(() => {
            showCopyFeedback();
          }).catch(() => {
            fallbackCopy(shareText);
          });
        } else {
          fallbackCopy(shareText);
        }
      });
    }

    // Share to Instagram
    if (btnShareIG) {
      btnShareIG.addEventListener('click', (e) => {
        if (typeof window.openStorySnapshotFromReflection === 'function') {
          window.openStorySnapshotFromReflection(e);
        }
      });
    }

    function fallbackCopy(text) {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        showCopyFeedback();
      } catch (err) {
        showToast('Copied reflection to clipboard!');
      }
      document.body.removeChild(textarea);
    }

    function showCopyFeedback() {
      if (toast) {
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3500);
      }
      showToast('✓ Reflection copied to clipboard! Ready to paste into Instagram Story or journal.');
    }
  }

  // =========================================================================
  // DYNAMIC AUTO-ROLLING GATHERING CALENDAR & LIVE COUNTDOWN TIMER
  // =========================================================================
  const SANCTUARY_GATHERING_SCHEDULE = [
    {
      id: 'friendsgiving',
      featuredTag: '✓ COMPLETED · COMMUNITY FRIENDSGIVING',
      locationShort: '📍 Our Sanctuary Clubhouse • Orange County, CA',
      title: 'Friendsgiving: Good Food, Good Humans & Good Vibes',
      dateDisplay: 'SUNDAY, NOVEMBER 22, 2026',
      timeDisplay: '2:00 PM – 6:00 PM PST',
      venueTitle: 'Our Sanctuary Clubhouse',
      venueSub: 'Orange County, CA',
      expTitle: 'Friendsgiving & Co-Creation',
      expSub: 'RECONNECT × Inner Sanctuary',
      footNote: 'Completed Gathering: <strong>Sunday, November 22, 2026</strong> • 🍂 Friendsgiving with RECONNECT',
      startIso: '2026-11-22T14:00:00-08:00',
      endIso: '2026-11-22T18:00:00-08:00',
      rsvpUrl: 'https://www.meetup.com/socal-creatives-collective/events/317482553/',
      rsvpLabel: 'View Friendsgiving Archive on Meetup ↗'
    },
    {
      id: 'jam-session',
      featuredTag: '✦ NEXT UPCOMING · UNPLUGGED JAM SESSION',
      locationShort: '📍 1501 W Alton Ave, Santa Ana • Alcohol-Free Creative Sanctuary',
      title: 'Jam Session: The Unplugged Playground',
      dateDisplay: 'THURSDAY, DECEMBER 10, 2026',
      timeDisplay: '6:00 PM – 8:00 PM PST',
      venueTitle: 'SoCal Creatives • Alton Studio',
      venueSub: '1501 W Alton Ave • Santa Ana, CA',
      expTitle: 'Unplugged Acoustic Jam',
      expSub: '10 Humans • Instruments & Creative Flow',
      footNote: 'Next Gathering: <strong>Thursday, December 10, 2026 at 6:00 PM PST</strong> • 🎶 Unplugged Playground • Free Community Circle',
      startIso: '2026-12-10T18:00:00-08:00',
      endIso: '2026-12-10T20:00:00-08:00',
      rsvpUrl: 'https://www.meetup.com/socal-creatives-collective/events/317462800/',
      rsvpLabel: 'RSVP for Dec 10 Jam Session ↗'
    }
  ];

  function initDynamicGatheringCalendar(nowMs) {
    const upcomingGrid = document.getElementById('upcomingCalendarCardsContainer');
    const pastGrid = document.getElementById('past-gatherings-cards-container');
    if (!upcomingGrid || !pastGrid) return;

    const datedCards = Array.from(upcomingGrid.querySelectorAll('.calendar-event-card[data-event-end]'));
    datedCards.forEach((card) => {
      const endMs = new Date(card.getAttribute('data-event-end')).getTime();
      if (!Number.isNaN(endMs) && nowMs > endMs) {
        const badge = card.querySelector('.calendar-status-pill');
        if (badge) {
          badge.textContent = '✓ COMPLETED GATHERING';
          badge.style.background = 'rgba(18, 30, 24, 0.90)';
          badge.style.color = '#86EFAC';
          badge.style.border = '1px solid #86EFAC';
        }
        const actions = card.querySelector('.calendar-card-actions-wrap');
        if (actions) {
          const link = actions.querySelector('a[href*="meetup.com"]');
          const href = link ? link.getAttribute('href') : 'https://www.meetup.com/socal-creatives-collective/';
          actions.innerHTML = `<a href="${href}" target="_blank" rel="noopener noreferrer" class="btn btn-outline" style="border-color: rgba(197, 154, 63, 0.45); color: #F8D98C; font-size: 0.78rem; padding: 8px 14px; border-radius: 999px; width: 100%; text-align: center;">✓ Gathering Completed • View Event Recap ↗</a>`;
        }
        pastGrid.insertBefore(card, pastGrid.firstChild);
      }
    });
  }

  function initOpenMicCountdown() {
    const nowInit = Date.now();
    initDynamicGatheringCalendar(nowInit);

    const daysEl = document.getElementById('countdownDays');
    const hoursEl = document.getElementById('countdownHours');
    const minutesEl = document.getElementById('countdownMinutes');
    const secondsEl = document.getElementById('countdownSeconds');
    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

    const activeEvent = SANCTUARY_GATHERING_SCHEDULE.find(
      (ev) => new Date(ev.endIso).getTime() > nowInit
    );

    if (activeEvent) {
      const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      const setHtml = (id, val) => { const el = document.getElementById(id); if (el) el.innerHTML = val; };
      setText('featuredEventTag', activeEvent.featuredTag);
      setText('featuredEventLocation', activeEvent.locationShort);
      setText('featuredEventTitle', activeEvent.title);
      setText('featuredEventDate', activeEvent.dateDisplay);
      setText('featuredEventTime', activeEvent.timeDisplay);
      setText('featuredEventVenueTitle', activeEvent.venueTitle);
      setText('featuredEventVenueSub', activeEvent.venueSub);
      setText('featuredEventExpTitle', activeEvent.expTitle);
      setText('featuredEventExpSub', activeEvent.expSub);
      setHtml('countdownFootNote', activeEvent.footNote);
      const rsvpBtn = document.getElementById('meetup-action-btn');
      if (rsvpBtn && activeEvent.rsvpUrl) {
        rsvpBtn.setAttribute('href', activeEvent.rsvpUrl);
        const span = rsvpBtn.querySelector('span');
        if (span) span.textContent = activeEvent.rsvpLabel;
      }
    }

    let timerHandle = null;
    function updateTimer() {
      const now = Date.now();
      if (!activeEvent) {
        daysEl.textContent = '00';
        hoursEl.textContent = '00';
        minutesEl.textContent = '00';
        secondsEl.textContent = '00';
        const foot = document.getElementById('countdownFootNote');
        if (foot) foot.innerHTML = 'Next Monthly Gathering Date Announced Soon • <strong>Join Artist &amp; Guest Waitlist Below</strong>';
        if (timerHandle) clearInterval(timerHandle);
        return;
      }

      const startMs = new Date(activeEvent.startIso).getTime();
      const endMs = new Date(activeEvent.endIso).getTime();

      if (now >= startMs && now <= endMs) {
        daysEl.textContent = '00';
        hoursEl.textContent = '00';
        minutesEl.textContent = '00';
        secondsEl.textContent = '00';
        const foot = document.getElementById('countdownFootNote');
        if (foot) foot.innerHTML = `🔴 <strong>Happening Now!</strong> ${activeEvent.title} at ${activeEvent.venueTitle}`;
        return;
      }

      const diff = Math.max(0, startMs - now);
      if (diff === 0 && now > endMs) {
        initDynamicGatheringCalendar(now);
        if (timerHandle) clearInterval(timerHandle);
        return;
      }

      const totalSeconds = Math.floor(diff / 1000);
      const days = Math.floor(totalSeconds / (3600 * 24));
      const hours = Math.floor((totalSeconds % (3600 * 24)) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      daysEl.textContent = String(days).padStart(2, '0');
      hoursEl.textContent = String(hours).padStart(2, '0');
      minutesEl.textContent = String(minutes).padStart(2, '0');
      secondsEl.textContent = String(seconds).padStart(2, '0');
    }

    updateTimer();
    timerHandle = setInterval(updateTimer, 1000);
  }

  // =========================================================================
  // LIVING COMMUNITY SEED GARDEN & INTENTION WALL
  // =========================================================================
  function initCommunitySeedGarden() {
    const canvas = document.getElementById('seedGardenCanvas');
    const wrap = document.getElementById('seedGardenCanvasWrap');
    const tooltip = document.getElementById('seedGardenTooltip');
    const tooltipName = document.getElementById('seedTooltipName');
    const tooltipIntention = document.getElementById('seedTooltipIntention');
    const tooltipBadge = document.getElementById('seedTooltipBadge');
    const countEl = document.getElementById('seedGardenCount');
    const form = document.getElementById('seedPlantingForm');
    const nameInput = document.getElementById('seedDonorName');
    const intentionInput = document.getElementById('seedIntentionText');
    const elementSelect = document.getElementById('seedElementType');

    if (!canvas || !wrap) return;

    const ctx = canvas.getContext('2d');
    let width = canvas.width = wrap.clientWidth || 960;
    let height = canvas.height = 300;

    function handleResize() {
      if (!wrap) return;
      width = canvas.width = wrap.clientWidth;
      height = canvas.height = 300;
    }
    window.addEventListener('resize', handleResize);

    const DEFAULT_COMMUNITY_SEEDS = [
      { id: 'seed-1', name: 'Teshia & Marlon', intention: 'May every weary heart find safe harbor, deep breath, and unhurried belonging here.', element: 'earth', x: 0.10, stage: 1.0, heightRatio: 0.72 },
      { id: 'seed-2', name: 'Riverside Poet Collective', intention: 'To speak our truth without fear, and hear each other with reverent ears.', element: 'fire', x: 0.22, stage: 1.0, heightRatio: 0.85 },
      { id: 'seed-3', name: 'Maria L. (Santa Ana)', intention: 'Gentle peace for my family and healing for all mothers walking heavy roads.', element: 'water', x: 0.34, stage: 1.0, heightRatio: 0.68 },
      { id: 'seed-4', name: 'Darius K.', intention: 'Permission to stop rushing. Giving my chest room to breathe after 3 years of burnout.', element: 'air', x: 0.46, stage: 1.0, heightRatio: 0.78 },
      { id: 'seed-5', name: 'Anonymous Creative', intention: 'That the music I was too afraid to play finally finds a home in someone\'s spirit.', element: 'ether', x: 0.58, stage: 1.0, heightRatio: 0.82 },
      { id: 'seed-6', name: 'Elena G. (Irvine)', intention: 'Rooting deep in self-compassion so I can hold space for the next generation.', element: 'earth', x: 0.70, stage: 1.0, heightRatio: 0.75 },
      { id: 'seed-7', name: 'Marcus & Open Mic Circle', intention: 'Let the laughter at our open mics echo louder than the noise of the world.', element: 'fire', x: 0.82, stage: 1.0, heightRatio: 0.88 },
      { id: 'seed-8', name: 'Inland Empire Youth Circle', intention: 'Safe spaces where we don\'t have to pretend to be tough or perfect.', element: 'water', x: 0.92, stage: 1.0, heightRatio: 0.70 }
    ];

    let communitySeeds = [];
    try {
      const stored = localStorage.getItem('inner_sanctuary_community_seeds');
      if (stored) {
        communitySeeds = JSON.parse(stored);
      }
    } catch (e) {}

    if (!Array.isArray(communitySeeds) || communitySeeds.length === 0) {
      communitySeeds = [...DEFAULT_COMMUNITY_SEEDS];
    }

    if (countEl) countEl.textContent = communitySeeds.length;

    const ELEMENT_PALETTES = {
      earth: { glow: 'rgba(85, 166, 112, 0.45)', core: '#55A670', flower: '#F8D98C', freq: 432, label: 'EARTH • ROOTED SEED' },
      water: { glow: 'rgba(74, 184, 199, 0.45)', core: '#4AB8C7', flower: '#BCE7FD', freq: 528, label: 'WATER • EMOTIONAL SEED' },
      air:   { glow: 'rgba(156, 183, 216, 0.45)', core: '#9CB7D8', flower: '#EAF2FA', freq: 639, label: 'AIR • EXPANSIVE SEED' },
      fire:  { glow: 'rgba(230, 138, 46, 0.45)', core: '#E68A2E', flower: '#FAD02C', freq: 741, label: 'FIRE • JOYFUL SEED' },
      ether: { glow: 'rgba(176, 132, 204, 0.45)', core: '#B084CC', flower: '#F3E8FF', freq: 852, label: 'ETHER • SACRED SEED' }
    };

    let hoveredSeed = null;
    let gardenParticles = [];

    // Pre-populate ambient garden spores/fireflies
    for (let i = 0; i < 28; i++) {
      gardenParticles.push({
        x: Math.random(),
        y: Math.random() * 0.8 + 0.1,
        radius: Math.random() * 1.5 + 0.6,
        alpha: Math.random() * 0.6 + 0.2,
        speedX: (Math.random() - 0.5) * 0.0004,
        speedY: (Math.random() - 0.5) * 0.0003,
        pulseOffset: Math.random() * Math.PI * 2
      });
    }

    let time = 0;
    function animateGarden() {
      time += 0.02;
      ctx.clearRect(0, 0, width, height);

      // 1. Draw Sanctuary Soil Gradient & Ground Horizon
      const soilGrad = ctx.createLinearGradient(0, height - 45, 0, height);
      soilGrad.addColorStop(0, 'rgba(25, 42, 32, 0.3)');
      soilGrad.addColorStop(0.5, 'rgba(15, 26, 20, 0.85)');
      soilGrad.addColorStop(1, '#080E0A');
      ctx.fillStyle = soilGrad;
      ctx.fillRect(0, height - 45, width, 45);

      // Gold baseline hairline
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(197, 154, 63, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.moveTo(0, height - 36);
      ctx.lineTo(width, height - 36);
      ctx.stroke();

      // 2. Render Floating Ambient Spores
      gardenParticles.forEach(p => {
        p.x += p.speedX;
        p.y += p.speedY;
        if (p.x < 0) p.x = 1;
        if (p.x > 1) p.x = 0;
        if (p.y < 0.05) p.y = 0.85;
        if (p.y > 0.85) p.y = 0.05;

        const pulse = Math.sin(time * 1.5 + p.pulseOffset) * 0.3 + 0.7;
        ctx.beginPath();
        ctx.arc(p.x * width, p.y * height, p.radius * pulse, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(248, 217, 140, ${p.alpha * pulse * 0.6})`;
        ctx.fill();
      });

      // 3. Render Each Community Seed & Lotus Sprout
      const baseGroundY = height - 36;
      communitySeeds.forEach(seed => {
        if (seed.stage < 1.0) {
          seed.stage = Math.min(1.0, seed.stage + 0.02);
        }

        const palette = ELEMENT_PALETTES[seed.element] || ELEMENT_PALETTES.earth;
        const rootX = seed.x * width;
        const stemMaxHeight = height * (seed.heightRatio || 0.75) * seed.stage;
        const isHovered = (hoveredSeed && hoveredSeed.id === seed.id);

        // Organic breath sway
        const sway = Math.sin(time * 0.9 + seed.x * 6) * (isHovered ? 12 : 7);
        const headX = rootX + sway;
        const headY = baseGroundY - stemMaxHeight;

        // Draw Stem
        ctx.beginPath();
        ctx.moveTo(rootX, baseGroundY);
        ctx.quadraticCurveTo(rootX + sway * 0.4, baseGroundY - stemMaxHeight * 0.5, headX, headY);
        ctx.strokeStyle = isHovered ? '#F8D98C' : 'rgba(197, 154, 63, 0.55)';
        ctx.lineWidth = isHovered ? 2.5 : 1.6;
        ctx.stroke();

        // Draw Leaves on stem
        const leafY = baseGroundY - stemMaxHeight * 0.45;
        const leafX = rootX + sway * 0.4;
        ctx.beginPath();
        ctx.ellipse(leafX - 6, leafY, 6, 3, -0.4, 0, Math.PI * 2);
        ctx.ellipse(leafX + 6, leafY - 4, 6, 3, 0.4, 0, Math.PI * 2);
        ctx.fillStyle = isHovered ? '#A4D4B4' : 'rgba(85, 166, 112, 0.65)';
        ctx.fill();

        // Draw Glowing Bioluminescent Lotus Head
        const breathPulse = Math.sin(time * 1.8 + seed.x * 4) * 0.2 + 1.0;
        const auraRadius = (isHovered ? 32 : 22) * breathPulse;

        const auraGrad = ctx.createRadialGradient(headX, headY, 2, headX, headY, auraRadius);
        auraGrad.addColorStop(0, palette.flower);
        auraGrad.addColorStop(0.4, palette.glow);
        auraGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(headX, headY, auraRadius, 0, Math.PI * 2);
        ctx.fill();

        // Petals
        const petalCount = 5;
        const petalRadius = isHovered ? 9 : 7;
        for (let p = 0; p < petalCount; p++) {
          const angle = (p / petalCount) * Math.PI * 2 + (time * 0.2);
          const px = headX + Math.cos(angle) * (petalRadius * 0.7);
          const py = headY + Math.sin(angle) * (petalRadius * 0.7);
          ctx.beginPath();
          ctx.arc(px, py, petalRadius * 0.6, 0, Math.PI * 2);
          ctx.fillStyle = palette.flower;
          ctx.fill();
        }

        // Center golden heart
        ctx.beginPath();
        ctx.arc(headX, headY, isHovered ? 4.5 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = '#F8D98C';
        ctx.shadowBlur = isHovered ? 14 : 6;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Store active coordinates for hit testing
        seed._headX = headX;
        seed._headY = headY;
      });

      requestAnimationFrame(animateGarden);
    }
    requestAnimationFrame(animateGarden);

    // Pointer Interaction (Hover & Tooltip)
    function handlePointerMove(e) {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.clientX || (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
      const clientY = e.clientY || (e.touches && e.touches[0] ? e.touches[0].clientY : 0);
      const mouseX = (clientX - rect.left) * (width / rect.width);
      const mouseY = (clientY - rect.top) * (height / rect.height);

      let found = null;
      for (let i = communitySeeds.length - 1; i >= 0; i--) {
        const s = communitySeeds[i];
        if (s._headX && s._headY) {
          const dist = Math.hypot(mouseX - s._headX, mouseY - s._headY);
          if (dist < 28) {
            found = s;
            break;
          }
        }
      }

      if (found) {
        hoveredSeed = found;
        canvas.style.cursor = 'pointer';
        if (tooltip && tooltipName && tooltipIntention && tooltipBadge) {
          tooltipName.textContent = found.name;
          tooltipIntention.textContent = `"${found.intention}"`;
          const palette = ELEMENT_PALETTES[found.element] || ELEMENT_PALETTES.earth;
          tooltipBadge.textContent = `✦ ${palette.label}`;

          // Position tooltip relative to container
          const screenX = (found._headX / width) * rect.width;
          const screenY = (found._headY / height) * rect.height;
          tooltip.style.left = `${Math.max(120, Math.min(rect.width - 120, screenX))}px`;
          tooltip.style.top = `${screenY - 14}px`;
          tooltip.style.display = 'block';
        }
      } else {
        hoveredSeed = null;
        canvas.style.cursor = 'default';
        if (tooltip) tooltip.style.display = 'none';
      }
    }

    canvas.addEventListener('mousemove', handlePointerMove);
    canvas.addEventListener('mouseleave', () => {
      hoveredSeed = null;
      if (tooltip) tooltip.style.display = 'none';
    });
    canvas.addEventListener('touchstart', handlePointerMove, { passive: true });

    // Click/Tap on seed plays its solfeggio tone
    canvas.addEventListener('click', () => {
      if (hoveredSeed) {
        const pal = ELEMENT_PALETTES[hoveredSeed.element] || ELEMENT_PALETTES.earth;
        playHarmonicTone(pal.freq, 1.2, 0.02);
        createHeartFlourish();
      }
    });

    // Form Submission: Plant New Seed
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const intention = intentionInput ? intentionInput.value.trim() : '';
        if (!intention) {
          showToast('🌱 Please write a gentle intention before planting.');
          if (intentionInput) intentionInput.focus();
          return;
        }

        const name = (nameInput && nameInput.value.trim()) ? nameInput.value.trim() : 'Anonymous Neighbor';
        const element = (elementSelect && elementSelect.value) ? elementSelect.value : 'air';

        // Distribute nicely along width avoiding identical x
        const newX = 0.08 + Math.random() * 0.84;
        const newSeed = {
          id: `seed-${Date.now()}`,
          name: name,
          intention: intention,
          element: element,
          x: newX,
          stage: 0.05,
          heightRatio: 0.65 + Math.random() * 0.22
        };

        communitySeeds.push(newSeed);

        try {
          localStorage.setItem('inner_sanctuary_community_seeds', JSON.stringify(communitySeeds));
        } catch (err) {}

        if (countEl) countEl.textContent = communitySeeds.length;

        // Play harmonic chime
        const pal = ELEMENT_PALETTES[element] || ELEMENT_PALETTES.air;
        playHarmonicTone(pal.freq, 1.4, 0.02);
        setTimeout(() => playHarmonicTone(pal.freq * 1.25, 1.0, 0.015), 180);

        createHeartFlourish();
        showToast(`🌱 Your seed and intention have been planted in the living sanctuary garden!`);
        form.reset();
      });
    }
  }

  // Initialize all feature suites
  initSanctuaryReflectionWidget();
  initOpenMicCountdown();

  // =========================================================================
  // LIVE OPEN MIC STAGE ROSTER & COMMUNITY REEL
  // =========================================================================
  window.toggleOpenMicRoster = function(forceOpen) {
    const roster = document.getElementById('openmic-roster-stage');
    const toggleBtn = document.getElementById('openmicRosterToggleBtn');
    if (!roster || !toggleBtn) return false;

    const currentlyExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    const nextExpanded = typeof forceOpen === 'boolean' ? forceOpen : !currentlyExpanded;

    toggleBtn.setAttribute('aria-expanded', nextExpanded ? 'true' : 'false');
    if (nextExpanded) {
      roster.removeAttribute('hidden');
      roster.classList.remove('is-collapsed');
    } else {
      roster.setAttribute('hidden', '');
      roster.classList.add('is-collapsed');
    }
    playHarmonicTone(528, 0.35, 0.012);
    return nextExpanded;
  };

  window.claimOpenMicSlot = function(slotNum) {
    playHarmonicTone(639, 1.2, 0.02);
    createHeartFlourish();
    showToast(`🎤 Claiming Stage Slot ${slotNum}! Taking you to artist intake...`);

    // Switch intake tab to artist
    const artistTab = document.querySelector('.intake-tab[data-role="artist"]');
    if (artistTab) artistTab.click();

    // Prefill role select & message
    const roleSelect = document.getElementById('circle-role-select');
    if (roleSelect) roleSelect.value = 'Artist / Performer';

    const messageInput = document.getElementById('intake-message');
    if (messageInput) {
      messageInput.value = `I would like to claim Open Mic Slot #${slotNum} for the upcoming gathering at Our Sanctuary Clubhouse! Medium/genre: `;
    }

    // Smooth scroll to connect section
    const connectSec = document.getElementById('connect');
    if (connectSec) {
      connectSec.scrollIntoView({ behavior: 'smooth' });
    }
    const nameInput = document.getElementById('intake-name');
    if (nameInput) {
      setTimeout(() => nameInput.focus(), 600);
    }
  };

  const REEL_DATA = {
    all: { badge: '✦ ALL HIGHLIGHTS', title: '"The song we didn\'t know we needed to sing."', img: 'images/openmic/openmic-vocalist-yellow.jpg' },
    vocal: { badge: '✦ ACOUSTIC SOUL', title: 'Raw vocal resonance & heart harmonies at Our Sanctuary Clubhouse.', img: 'images/openmic/openmic-vocalist-yellow.jpg' },
    poetry: { badge: '✦ SPOKEN WORD', title: 'Honest verses shared without fear or pretense.', img: 'images/openmic/openmic-emcee-host.jpg' },
    somatic: { badge: '✦ SOMATIC BREATH', title: 'A collective pause to soften our shoulders and exhale.', img: 'images/openmic/openmic-crowd-applause.jpg' }
  };

  window.filterVideoReels = function(filterKey) {
    const data = REEL_DATA[filterKey] || REEL_DATA.all;
    const badgeEl = document.getElementById('reelActiveBadge');
    const titleEl = document.getElementById('reelActiveTitle');
    const imgEl = document.getElementById('reelPreviewImage');
    const tabs = document.querySelectorAll('.reel-tab');

    tabs.forEach(t => {
      if (t.getAttribute('data-filter') === filterKey) t.classList.add('active');
      else t.classList.remove('active');
    });

    if (badgeEl) badgeEl.textContent = data.badge;
    if (titleEl) titleEl.textContent = data.title;
    if (imgEl) imgEl.src = data.img;

    playHarmonicTone(432, 0.6, 0.015);
  };

  window.playCommunityReelModal = function() {
    playHarmonicTone(528, 1.2, 0.02);
    createHeartFlourish();
    if (typeof openPhotoWheelModal === 'function') {
      openPhotoWheelModal(0);
    }
    showToast('✨ Experiencing Community Highlight Reel from Our Sanctuary Clubhouse!');
  };

  // =========================================================================
  // DIGITAL INTENTION BRACELET CREATOR (PAUSE ACTIVATIONS)
  // =========================================================================
  function initDigitalBraceletCreator() {
    const beadBtns = document.querySelectorAll('.bead-btn');
    const slots = [
      document.getElementById('slot0'),
      document.getElementById('slot1'),
      document.getElementById('slot2')
    ];
    const revealedContainer = document.getElementById('revealedSpark');
    const beadSummary = document.getElementById('sparkBeadSummary');
    const quoteElem = document.getElementById('sparkQuote');
    const btnReset = document.getElementById('btnResetBracelet');
    const btnCopy = document.getElementById('btnCopySpark');
    const toast = document.getElementById('sparkToast');
    const visualizer = document.getElementById('braceletCircleVisualizer');
    const ringBeadsLayer = document.getElementById('ringBeadsLayer');

    if (!beadBtns.length || !slots[0]) return;

    let selectedBeads = [];

    const sparkMessages = [
      "Rooted in grace, held in softness, glowing from within. You don't have to carry the whole mountain today. Breathe in permission.",
      "Your heart knows the rhythm when you stop rushing. Trust the quiet growth happening beneath the surface.",
      "Tension is who you think you should be. Relaxation is who you are. Soften your jaw and let today be enough.",
      "Wear this intention as an unhurried anchor: You are worthy of peace, exactly as you are, in this exact heartbeat.",
      "When the world feels loud, return to what is real: the ground under your feet, the breath in your lungs, and the community standing beside you."
    ];

    function renderCompletedRing() {
      if (!ringBeadsLayer || selectedBeads.length !== 3) return;
      ringBeadsLayer.innerHTML = '';

      const totalBeads = 12;
      const R = 105;
      const cx = 140;
      const cy = 140;

      const cedarWoodBg = 'radial-gradient(circle at 35% 35%, #C19A6B, #8B5A2B 70%, #5C3A1E)';
      const goldBg = 'radial-gradient(circle at 35% 35%, #FFF9D2, #FFD700 65%, #C67D00)';

      for (let i = 0; i < totalBeads; i++) {
        const theta = (i / totalBeads) * Math.PI * 2 - Math.PI / 2;
        const beadEl = document.createElement('div');

        if (i === 0 || i === 4 || i === 8) {
          // Chosen Intention Gemstone Beads
          const chosenIdx = i === 0 ? 0 : (i === 4 ? 1 : 2);
          const chosen = selectedBeads[chosenIdx];
          beadEl.className = 'ring-bead main-bead';
          beadEl.style.background = chosen.bg;
          beadEl.title = `${chosen.name}: ${chosen.meaning || 'Sacred Intention'}`;
          const size = 34;
          const x = cx + R * Math.cos(theta) - size / 2;
          const y = cy + R * Math.sin(theta) - size / 2;
          beadEl.style.left = `${x}px`;
          beadEl.style.top = `${y}px`;
        } else {
          // Alternating Cedar Wood & Sunburst Gold Spacers
          beadEl.className = 'ring-bead spacer-bead';
          beadEl.style.background = (i % 2 === 0) ? cedarWoodBg : goldBg;
          const size = 18;
          const x = cx + R * Math.cos(theta) - size / 2;
          const y = cy + R * Math.sin(theta) - size / 2;
          beadEl.style.left = `${x}px`;
          beadEl.style.top = `${y}px`;
        }

        ringBeadsLayer.appendChild(beadEl);
      }

      // Attach tactile 3D rotational drag on the sacred completed ring
      const ringEl = document.querySelector('.circle-string-ring');
      if (ringEl && !ringEl._dragBound) {
        ringEl._dragBound = true;
        let isDragging = false;
        let startX = 0, startY = 0;
        let curRotY = 0, curRotX = 12;

        const handleStart = (clientX, clientY) => {
          isDragging = true;
          startX = clientX;
          startY = clientY;
          ringEl.style.transition = 'none';
        };

        const handleMove = (clientX, clientY) => {
          if (!isDragging) return;
          const dx = clientX - startX;
          const dy = clientY - startY;
          const rotY = curRotY + dx * 0.8;
          const rotX = Math.max(-25, Math.min(35, curRotX - dy * 0.5));
          ringEl.style.transform = `perspective(900px) rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg)`;
        };

        const handleEnd = () => {
          if (!isDragging) return;
          isDragging = false;
          ringEl.style.transition = 'transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)';
          ringEl.style.transform = 'perspective(900px) rotateX(12deg) rotateY(0deg)';
        };

        ringEl.addEventListener('mousedown', (e) => handleStart(e.clientX, e.clientY));
        window.addEventListener('mousemove', (e) => handleMove(e.clientX, e.clientY));
        window.addEventListener('mouseup', handleEnd);

        ringEl.addEventListener('touchstart', (e) => {
          if (e.touches && e.touches.length === 1) handleStart(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: true });
        window.addEventListener('touchmove', (e) => {
          if (isDragging && e.touches && e.touches.length === 1) handleMove(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: true });
        window.addEventListener('touchend', handleEnd);
      }
    }

    function updateBraceletStage() {
      // Update slots
      slots.forEach((slot, idx) => {
        if (!slot) return;
        const beadData = selectedBeads[idx];
        if (beadData) {
          slot.className = 'bead-slot filled';
          slot.innerHTML = `<span class="bead-circle" style="width: 100%; height: 100%; margin: 0; background: ${beadData.bg}"></span>`;
        } else {
          slot.className = 'bead-slot empty';
          slot.innerHTML = `<span class="slot-placeholder">+ Bead ${idx + 1}</span>`;
        }
      });

      // Update button active states
      beadBtns.forEach(btn => {
        const beadType = btn.dataset.bead;
        const isSelected = selectedBeads.some(b => b.type === beadType);
        if (isSelected) {
          btn.classList.add('selected');
        } else {
          btn.classList.remove('selected');
        }
      });

      // Check if 3 beads are selected
      const openModalBtn = document.getElementById('btnOpenBraceletModal');
      if (selectedBeads.length === 3) {
        if (visualizer) {
          visualizer.style.display = 'flex';
          renderCompletedRing();
        }

        if (beadSummary) {
          beadSummary.textContent = selectedBeads.map(b => b.name).join(' • ');
        }
        window.lastSelectedBeads = selectedBeads.map(b => ({ ...b }));
        if (quoteElem) {
          const quoteIdx = (selectedBeads[0].name.length + selectedBeads[1].name.length) % sparkMessages.length;
          quoteElem.textContent = `"${sparkMessages[quoteIdx]}"`;
        }
        if (openModalBtn) {
          openModalBtn.style.display = 'inline-flex';
        }
      } else {
        if (openModalBtn) {
          openModalBtn.style.display = 'none';
        }
      }
    }

    window.openBraceletKeepsakeModal = function() {
      if (selectedBeads && selectedBeads.length) {
        window.lastSelectedBeads = selectedBeads.map(b => ({ ...b }));
      }
      const modal = document.getElementById('braceletKeepsakeModal');
      if (modal) {
        modal.style.display = 'flex';
        modal.setAttribute('aria-hidden', 'false');
        renderCompletedRing();
        playHarmonicTone(528, 0.8, 0.015);
        if (typeof window.triggerGentlePwaMilestone === 'function') {
          window.triggerGentlePwaMilestone('bracelet');
        }
      }
    };

    window.closeBraceletKeepsakeModal = function() {
      const modal = document.getElementById('braceletKeepsakeModal');
      if (modal) {
        modal.style.display = 'none';
        modal.setAttribute('aria-hidden', 'true');
      }
    };

    window.resetBraceletAndCloseModal = function() {
      selectedBeads = [];
      updateBraceletStage();
      window.closeBraceletKeepsakeModal();
      playHarmonicTone(432, 0.5, 0.015);
      showToast('🔄 Weave another bracelet: Choose 3 sacred intentions.');
    };

    // Close bracelet modal on click outside or Escape
    window.addEventListener('click', (e) => {
      const modal = document.getElementById('braceletKeepsakeModal');
      if (modal && e.target === modal) {
        window.closeBraceletKeepsakeModal();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        window.closeBraceletKeepsakeModal();
      }
    });

    beadBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const beadType = btn.dataset.bead;
        const beadName = btn.dataset.name;
        const beadMeaning = btn.dataset.meaning;
        const circleElem = btn.querySelector('.bead-circle');
        const bg = circleElem ? circleElem.style.background : btn.dataset.color;

        const existingIdx = selectedBeads.findIndex(b => b.type === beadType);
        if (existingIdx !== -1) {
          selectedBeads.splice(existingIdx, 1);
          playHarmonicTone(440, 0.08, 0.02);
        } else {
          if (selectedBeads.length < 3) {
            selectedBeads.push({ type: beadType, name: beadName, meaning: beadMeaning, bg });
          } else {
            selectedBeads[2] = { type: beadType, name: beadName, meaning: beadMeaning, bg };
          }

          if (selectedBeads.length === 3) {
            // Circle completion harmony!
            playHarmonicTone(880, 0.12, 0.03);
            setTimeout(() => playHarmonicTone(528, 1.4, 0.02), 100);
            createHeartFlourish();
            showToast('✨ The circle is complete! Opening your keepsake window...');
            // Automatically open the sacred keepsake pop-up window!
            setTimeout(() => {
              window.openBraceletKeepsakeModal();
            }, 350);
          } else {
            playHarmonicTone(selectedBeads.length === 1 ? 659 : 784, 0.09, 0.03);
          }
        }
        updateBraceletStage();
      });
    });

    if (btnReset) {
      btnReset.addEventListener('click', () => {
        selectedBeads = [];
        playHarmonicTone(432, 0.5, 0.015);
        updateBraceletStage();
      });
    }

    if (btnCopy) {
      btnCopy.addEventListener('click', () => {
        const quote = quoteElem ? quoteElem.textContent : '';
        const summary = beadSummary ? beadSummary.textContent : '';
        const shareText = `${quote}\n\n— Woven with Love at Our Sanctuary Clubhouse • ${summary}\nInner Sanctuary Wellness Foundation ✦ @ourinnersanctuary\nhttps://ourinnersanctuary.org`;

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareText).then(showToastFeedback).catch(() => fallbackCopy(shareText));
        } else {
          fallbackCopy(shareText);
        }
      });
    }

    function fallbackCopy(text) {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        showToastFeedback();
      } catch (err) {
        showToast('✓ Copied intention to clipboard!');
      }
      document.body.removeChild(textarea);
    }

    function showToastFeedback() {
      if (toast) {
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3500);
      }
      showToast('✓ Sanctuary Spark copied to clipboard! Ready to paste into IG Story.');
    }
  }

  // =========================================================================
  // ACCORDION FAQ CONTROLS
  // =========================================================================
  function initFAQAccordion() {
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
      const trigger = item.querySelector('.faq-trigger');
      if (!trigger) return;

      trigger.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        
        // Optional: close other items for clean accordion
        faqItems.forEach(other => {
          if (other !== item) {
            other.classList.remove('active');
            const otherTrigger = other.querySelector('.faq-trigger');
            if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
          }
        });

        if (isActive) {
          item.classList.remove('active');
          trigger.setAttribute('aria-expanded', 'false');
        } else {
          item.classList.add('active');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  // Initialize new expansion features
  initDigitalBraceletCreator();
  initFAQAccordion();
  initZenPlinkoGame();

  // =========================================================================
  // THE "DROP A SEED" ZEN PLINKO GAME ENGINE (432Hz HARMONIC SOMATIC PHYSICS)
  // =========================================================================
  function initZenPlinkoGame() {
    const canvas = document.getElementById('zenPlinkoCanvas');
    const dropBar = document.getElementById('plinkoDropBar');
    const btnDrop = document.getElementById('btnDropSeedManual');
    const btnReplay = document.getElementById('btnPlinkoReplay');
    const resultBox = document.getElementById('plinkoResultBox');
    const resultTitle = document.getElementById('plinkoResultTitle');
    const resultDesc = document.getElementById('plinkoResultDesc');
    const seedCounter = document.getElementById('plinkoSeedCounter');
    const aimGuide = document.getElementById('plinkoAimGuide');
    const basketCards = document.querySelectorAll('.plinko-basket-card');

    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Load persisted seed tally
    const STORAGE_KEY = 'sanctuary_plinko_seeds_sown';
    let seedsSown = parseInt(localStorage.getItem(STORAGE_KEY), 10);
    if (isNaN(seedsSown) || seedsSown < 142) {
      seedsSown = 142;
      localStorage.setItem(STORAGE_KEY, seedsSown);
    }
    if (seedCounter) seedCounter.textContent = seedsSown;

    const BASKETS = [
      {
        emoji: "🎵",
        title: "🎵 You Nourished: Jam Session Unplugged Playground",
        desc: "An acoustic instrument or welcoming presence offered freely so a local creator or neighbor can jam, find harmony, and experience community belonging.",
        color: "#C59A3F"
      },
      {
        emoji: "📿",
        title: "📿 You Nourished: Intention Bead Strung",
        desc: "A sacred gemstone bead woven into an unhurried mindfulness bracelet for someone navigating stress and overwhelm.",
        color: "#5F7B6B"
      },
      {
        emoji: "🎙️",
        title: "🎙️ You Nourished: Open Mic Stage Mic & Sound",
        desc: "Protecting a safe, sober, and unhurried acoustic stage where local voices, musicians, and poets can speak their truth.",
        color: "#C59A3F"
      },
      {
        emoji: "🕊️",
        title: "🕊️ You Nourished: 60-Second Pause Sanctuary",
        desc: "Sponsoring somatic grounding cards, gentle breath pacers, and unhurried pause booths in our community clubhouse.",
        color: "#7FB392"
      },
      {
        emoji: "🏛️",
        title: "🏛️ You Nourished: Sanctuary Foundation Pillar",
        desc: "Directly underwriting physical space rent, community insurance, and zero-barrier access for everyone.",
        color: "#FAD277"
      }
    ];

    const CHIME_FREQS = [432, 486, 540, 576, 648, 720, 864]; // Pentatonic Harmonic Scale

    let width = 580;
    let height = 420;
    let pegs = [];
    let seeds = [];
    let particles = [];
    let animationFrameId = null;

    function resizeCanvas() {
      const dpr = window.devicePixelRatio || 1;
      width = 580;
      height = 420;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      if (ctx.resetTransform) ctx.resetTransform();
      else ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
      buildPegGrid();
    }

    function buildPegGrid() {
      pegs = [];
      const rows = 8;
      const startY = 65;
      const endY = height - 55;
      const rowGap = (endY - startY) / (rows - 1);
      const marginX = 42;
      const playWidth = width - marginX * 2;

      for (let r = 0; r < rows; r++) {
        const isOffset = r % 2 === 1;
        const count = isOffset ? 8 : 7;
        const colGap = playWidth / (count - 1);
        const y = startY + r * rowGap;

        for (let c = 0; c < count; c++) {
          const x = isOffset ? (marginX + 18 + (c * (playWidth - 36)) / (count - 1)) : (marginX + c * colGap);
          const toneIdx = (r + c) % CHIME_FREQS.length;
          pegs.push({
            x,
            y,
            radius: 4.5,
            pulse: 0,
            tone: CHIME_FREQS[toneIdx]
          });
        }
      }
    }

    function dropSeed(atX) {
      let launchX = atX;
      if (typeof launchX !== 'number' || isNaN(launchX)) {
        launchX = width / 2 + (Math.random() - 0.5) * 60;
      }
      launchX = Math.max(50, Math.min(width - 50, launchX));

      seeds.push({
        x: launchX,
        y: 18,
        vx: (Math.random() - 0.5) * 1.4,
        vy: 1.6,
        radius: 7.5,
        settled: false,
        sprouted: false
      });

      // Play soft drop intro tone
      playHarmonicTone(528, 0.25, 0.02);

      // Reset active highlight on baskets
      basketCards.forEach(c => c.classList.remove('active-sprout'));
      if (resultBox) resultBox.style.display = 'none';
    }

    function triggerSproutCelebration(basketIdx, x, y) {
      const basket = BASKETS[basketIdx] || BASKETS[0];

      // Update counter
      seedsSown++;
      localStorage.setItem(STORAGE_KEY, seedsSown);
      if (seedCounter) seedCounter.textContent = seedsSown;
      if (typeof window.triggerGentlePwaMilestone === 'function') {
        window.triggerGentlePwaMilestone('plinko');
      }

      // Highlight legend card
      basketCards.forEach((c, idx) => {
        if (idx === basketIdx) {
          c.classList.add('active-sprout');
        } else {
          c.classList.remove('active-sprout');
        }
      });

      // Show result box
      if (resultBox && resultTitle && resultDesc) {
        resultTitle.textContent = basket.title;
        resultDesc.textContent = `"${basket.desc}"`;
        resultBox.style.display = 'block';
      }

      window.dispatchEvent(new CustomEvent('sanctuary:plinko-sprout', {
        detail: { focus: basket.title, count: seedsSown }
      }));

      // Play 3-tone celebration harmony (432Hz major chord)
      playHarmonicTone(432, 0.8, 0.03);
      setTimeout(() => playHarmonicTone(540, 0.8, 0.03), 90);
      setTimeout(() => playHarmonicTone(648, 1.2, 0.03), 180);

      // Sparkle burst particles
      for (let i = 0; i < 24; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.5 + Math.random() * 3.5;
        particles.push({
          x: x || (width / 5) * (basketIdx + 0.5),
          y: y || (height - 35),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.0,
          radius: 2 + Math.random() * 3,
          color: Math.random() > 0.5 ? '#FAD277' : '#90EE90',
          life: 1.0,
          decay: 0.02 + Math.random() * 0.02
        });
      }
    }

    function update() {
      // Update Peg Pulses
      pegs.forEach(p => {
        if (p.pulse > 0) p.pulse -= 0.04;
      });

      // Update Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += 0.08;
        pt.life -= pt.decay;
        if (pt.life <= 0) particles.splice(i, 1);
      }

      // Update Seeds
      for (let i = seeds.length - 1; i >= 0; i--) {
        const s = seeds[i];
        if (s.settled) continue;

        s.vy += 0.28; // gravity
        s.vx *= 0.992; // air friction
        s.x += s.vx;
        s.y += s.vy;

        // Wall Boundaries
        if (s.x - s.radius < 20) {
          s.x = 20 + s.radius;
          s.vx = -s.vx * 0.6;
        }
        if (s.x + s.radius > width - 20) {
          s.x = width - 20 - s.radius;
          s.vx = -s.vx * 0.6;
        }

        // Peg Collisions
        pegs.forEach(p => {
          const dx = s.x - p.x;
          const dy = s.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const minDist = s.radius + p.radius;

          if (dist < minDist && dist > 0.001) {
            const nx = dx / dist;
            const ny = dy / dist;
            s.x = p.x + nx * minDist;
            s.y = p.y + ny * minDist;

            const dot = s.vx * nx + s.vy * ny;
            s.vx = (s.vx - 2 * dot * nx) * 0.68 + (Math.random() - 0.5) * 0.6;
            s.vy = (s.vy - 2 * dot * ny) * 0.68;

            p.pulse = 1.0;
            playHarmonicTone(p.tone, 0.15, 0.015);
          }
        });

        // Bottom Basket Catch
        if (s.y >= height - 35) {
          s.settled = true;
          s.y = height - 25;
          const basketWidth = width / 5;
          const basketIdx = Math.max(0, Math.min(4, Math.floor(s.x / basketWidth)));
          triggerSproutCelebration(basketIdx, s.x, s.y);
          setTimeout(() => {
            const idx = seeds.indexOf(s);
            if (idx !== -1) seeds.splice(idx, 1);
          }, 1800);
        }
      }
    }

    function render() {
      ctx.clearRect(0, 0, width, height);

      // Background subtle wood grain rings
      ctx.fillStyle = 'rgba(255, 255, 255, 0.015)';
      ctx.beginPath();
      ctx.arc(width / 2, height / 2, 220, 0, Math.PI * 2);
      ctx.fill();

      // Draw 5 Bottom Receiving Baskets
      const bW = width / 5;
      for (let b = 0; b < 5; b++) {
        const bx = b * bW;
        ctx.fillStyle = b % 2 === 0 ? 'rgba(0, 0, 0, 0.35)' : 'rgba(0, 0, 0, 0.25)';
        ctx.fillRect(bx + 2, height - 42, bW - 4, 38);

        ctx.strokeStyle = 'rgba(197, 154, 63, 0.45)';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx + 2, height - 42, bW - 4, 38);

        // Divider posts
        ctx.fillStyle = '#C59A3F';
        ctx.fillRect(bx, height - 44, 3, 40);
        if (b === 4) {
          ctx.fillRect(width - 3, height - 44, 3, 40);
        }

        // Basket Icon
        ctx.font = '16px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(BASKETS[b].emoji, bx + bW / 2, height - 22);
      }

      // Draw Brass Pegs
      pegs.forEach(p => {
        if (p.pulse > 0) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius + p.pulse * 9, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(252, 230, 162, ${p.pulse * 0.7})`;
          ctx.fill();
        }

        const grad = ctx.createRadialGradient(p.x - 1, p.y - 1, 0.5, p.x, p.y, p.radius);
        grad.addColorStop(0, '#FFF5D6');
        grad.addColorStop(0.5, '#C59A3F');
        grad.addColorStop(1, '#664911');

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      });

      // Draw Particles
      particles.forEach(pt => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = Math.max(0, pt.life);
        ctx.fill();
        ctx.globalAlpha = 1.0;
      });

      // Draw Golden Seeds
      seeds.forEach(s => {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius * 2.2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(250, 210, 119, 0.3)';
        ctx.fill();

        const seedGrad = ctx.createRadialGradient(s.x - 2, s.y - 2, 0.5, s.x, s.y, s.radius);
        seedGrad.addColorStop(0, '#FFFFFF');
        seedGrad.addColorStop(0.3, '#FFE680');
        seedGrad.addColorStop(0.7, '#C59A3F');
        seedGrad.addColorStop(1, '#7A5410');

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = seedGrad;
        ctx.fill();

        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1;
        ctx.stroke();
      });
    }

    function loop() {
      update();
      render();
      animationFrameId = requestAnimationFrame(loop);
    }

    function handleDropAtEvent(e, container) {
      const rect = container.getBoundingClientRect();
      const clientX = e.clientX || (e.touches && e.touches[0] ? e.touches[0].clientX : rect.left + rect.width / 2);
      const scale = width / rect.width;
      const x = (clientX - rect.left) * scale;
      dropSeed(x);
    }

    if (dropBar) {
      dropBar.addEventListener('click', (e) => {
        if (e.target.closest('#btnDropSeedManual')) return;
        handleDropAtEvent(e, dropBar);
      });
    }

    if (canvas) {
      canvas.addEventListener('click', (e) => {
        handleDropAtEvent(e, canvas);
      });

      canvas.addEventListener('mousemove', (e) => {
        if (!aimGuide) return;
        const rect = canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        aimGuide.style.opacity = '1';
        aimGuide.style.left = `${px}px`;
      });

      canvas.addEventListener('mouseleave', () => {
        if (aimGuide) aimGuide.style.opacity = '0';
      });
    }

    if (btnDrop) {
      btnDrop.addEventListener('click', (e) => {
        e.stopPropagation();
        dropSeed(width / 2 + (Math.random() - 0.5) * 80);
      });
    }

    if (btnReplay) {
      btnReplay.addEventListener('click', (e) => {
        e.stopPropagation();
        dropSeed(width / 2 + (Math.random() - 0.5) * 80);
      });
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    loop();
  }




  // Toggle Theory of Change & Program Logic Model Drawer
  window.toggleLogicModel = function() {
    const drawer = document.getElementById('logic-model-drawer');
    const btn = document.getElementById('toggle-logic-model-btn');
    if (!drawer) return;

    const isHidden = drawer.style.display === 'none' || !drawer.style.display;
    if (isHidden) {
      drawer.style.display = 'block';
      if (btn) btn.innerHTML = '<span>▴ Hide Program Logic Model</span>';
      drawer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      drawer.style.display = 'none';
      if (btn) btn.innerHTML = '<span>📊 View Program Logic Model (Steps 1–4) ▾</span>';
    }
  };

  // Direct On-Site Due Diligence Request via Contact Form (routes to both leadership emails)
  window.requestDueDiligenceForm = function() {
    if (typeof selectIntakeTab === 'function') {
      selectIntakeTab('grantmaker');
    }
    const roleSelect = document.getElementById('role-select');
    if (roleSelect) {
      roleSelect.value = 'Institutional Grantmaker / Foundation RFP';
    }
    const msgEl = document.getElementById('form-message');
    if (msgEl) {
      msgEl.value = 'Due Diligence Request: Please send our team your official IRS 501(c)(3) Determination Letter, signed Form W-9 (.pdf), and CRA Community Development Packet.\n\nOrganization:\nContact Name & Title:\nDirect Email / Phone:';
      msgEl.focus();
    }
    const formSection = document.getElementById('connect');
    if (formSection) {
      formSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

});


  // =========================================================================
  // LIVING ARCHIVE & EVENT-MATCHED 3D CINEMA COVERFLOW ENGINE
  // =========================================================================
  const VERIFIED_LIVING_ARCHIVE_EVENTS = [
    {
      id: 'dec-10-2026',
      dateLabel: 'December 10, 2026',
      shortTitle: 'Dec 10, 2026 — Jam Session: The Unplugged Playground',
      venueLine: 'Santa Ana, CA (SoCal Creatives • Alton Studio)',
      metricsLine: '12 Creatives • Guitars, Ukulele, Mini Harp, Djembe, Improvised Piano • 100% Substance-Free',
      storyHighlight:
        'Intimate 12-person acoustic living-room jam session featuring guitars, ukulele, mini harp, djembe drum, improvised piano, and spontaneous community music—100% substance-free and pressure-free. Come to share. Come to listen. Come to connect.',
      mediaKindBadge: '📸 Actual Gathering Photography',
      receiptUrl: 'past-events.html',
      receiptLabel: '🎞️ Full Screening Room →',
      receiptExternal: false,
      tint: 'hearth',
      heroImage: 'images/openmic/dec10-unplugged-hearth-circle-wide.jpg',
      media: [
        {
          src: 'images/openmic/dec10-unplugged-hearth-circle-wide.jpg',
          caption: 'Actual Photography — Full 12-person acoustic living-room circle under cabin fairy lights (Dec 10)',
          alt: 'Full acoustic jam circle under wagon-wheel chandelier and fairy lights on Dec 10',
          tag: '🎸 Music & Rhythm',
          categories: ['music', 'community']
        },
        {
          src: 'images/openmic/dec10-unplugged-guitar-trio-hearth.jpg',
          caption: 'Actual Photography — Three acoustic guitarists trading chords by the stone hearth (Dec 10)',
          alt: 'Three acoustic guitarists playing in front of the stone fireplace on Dec 10',
          tag: '🎸 Music & Rhythm',
          categories: ['music', 'stage']
        },
        {
          src: 'images/openmic/dec10-unplugged-teshia-djembe-groove.jpg',
          caption: 'Actual Photography — Teshia locked into the djembe groove mid-jam (Dec 10)',
          alt: 'Teshia playing djembe drum during Dec 10 unplugged jam session',
          tag: '🎸 Music & Rhythm',
          categories: ['music', 'stage']
        },
        {
          src: 'images/openmic/dec10-unplugged-ukulele-guitar-circle.jpg',
          caption: 'Actual Photography — Ukulele, classical guitar, and spontaneous community melody (Dec 10)',
          alt: 'Guitarist and ukulele player sharing a melody in the Dec 10 jam circle',
          tag: '🔥 Hearth & Community',
          categories: ['music', 'community']
        },
        {
          src: 'images/openmic/dec10-unplugged-fireplace-tambourine.jpg',
          caption: 'Actual Photography — Acoustic strings and tambourine beneath the holiday wreath (Dec 10)',
          alt: 'Guitarist and tambourine player in front of stone fireplace on Dec 10',
          tag: '🎸 Music & Rhythm',
          categories: ['music']
        },
        {
          src: 'images/openmic/dec10-unplugged-acoustic-quartet.jpg',
          caption: 'Actual Photography — Acoustic quartet trading chord progressions in the armchair circle (Dec 10)',
          alt: 'Four acoustic musicians playing together in living room circle on Dec 10',
          tag: '🎸 Music & Rhythm',
          categories: ['music', 'stage']
        },
        {
          src: 'images/openmic/dec10-unplugged-teshia-djembe-joy.jpg',
          caption: 'Actual Photography — Joyful expression & spontaneous djembe pulse (Dec 10)',
          alt: 'Teshia smiling while playing djembe drum on Dec 10',
          tag: '🔥 Hearth & Community',
          categories: ['music', 'community']
        },
        {
          src: 'images/openmic/dec10-unplugged-djembe-rhythm-lead.jpg',
          caption: 'Actual Photography — Keeping the heartbeat steady for the living-room jam (Dec 10)',
          alt: 'Djembe drummer leading rhythm with acoustic guitarist on Dec 10',
          tag: '🎸 Music & Rhythm',
          categories: ['music']
        },
        {
          src: 'images/openmic/dec10-unplugged-holiday-tree-circle.jpg',
          caption: 'Actual Photography — Full circle fellowship beside the holiday tree (Dec 10)',
          alt: 'Community musicians gathered beside holiday tree on Dec 10',
          tag: '🔥 Hearth & Community',
          categories: ['community']
        }
      ]
    },
    {
      id: 'nov-22-2026',
      dateLabel: 'November 22, 2026',
      shortTitle: 'Nov 22, 2026 — Friendsgiving: Good Food, Good Humans & Good Vibes',
      venueLine: 'Santa Ana, CA (Co-hosted with RECONNECT)',
      metricsLine: '24+ Guests • Shared Dishes, Acoustic Music, Drumming & Collective Release by the Fire',
      storyHighlight:
        'A warm, cabin-style community gathering with 24+ guests, shared dishes, acoustic music, drumming, gratitude reflections, and collective release around the fire. Come to share. Come to listen. Come to connect.',
      mediaKindBadge: '📸 Cabin Fellowship & Hearth Media',
      receiptUrl: 'https://www.meetup.com/socal-creatives-collective/events/317482553/',
      receiptLabel: 'View Friendsgiving Recap on Meetup ↗',
      receiptExternal: true,
      tint: 'hearth',
      heroImage: 'images/openmic/community-sanctuary-family.jpg',
      media: [
        {
          src: 'images/openmic/community-sanctuary-family.jpg',
          caption: 'Actual Photography — RECONNECT & Inner Sanctuary family smiling together in fellowship (Nov 2026)',
          alt: 'RECONNECT and Inner Sanctuary community members smiling together',
          tag: '🔥 Hearth & Community',
          categories: ['community']
        },
        {
          src: 'images/openmic/openmic-nov15-stone-hearth-celebration.gif',
          webmSrc: 'images/openmic/openmic-nov15-stone-hearth-celebration.webm',
          videoSrc: 'images/openmic/openmic-nov15-stone-hearth-celebration.mp4',
          caption: 'Cabin Hearth Atmosphere Clip — Drumming, movement & collective joy by the stone fireplace',
          alt: 'Community members drumming and celebrating before the stone fireplace',
          tag: '🎸 Music & Rhythm',
          categories: ['music', 'community']
        },
        {
          src: 'images/openmic/openmic-nov15-living-room-sanctuary.jpg',
          caption: 'Cabin Hearth Setting — Warm living-room sanctuary circle in Santa Ana',
          alt: 'Community circle gathered in the cabin living room',
          tag: '🔥 Hearth & Community',
          categories: ['community', 'stage']
        }
      ]
    },
    {
      id: 'nov-15-2026',
      dateLabel: 'November 15, 2026',
      shortTitle: 'Nov 15, 2026 — Sanctuary Clubhouse Open Mic',
      venueLine: 'Santa Ana, CA (SoCal Creatives Collective | Open Mic & Creative Connection)',
      metricsLine: '52 Attendees • 16 Artists • 156 Care Hours • Alcohol-Free Afternoon & Dusk Showcase',
      storyHighlight:
        'Creatives and neighbors gathered for an alcohol-free afternoon and evening of spoken word, poetry, acoustic music, and "Permission to Pause" intention bracelet crafting. Come to share. Come to listen. Come to connect.',
      mediaKindBadge: '📸 Actual Photography & Live Clips',
      receiptUrl: 'reports/receipts/2026-11-15-sanctuary-clubhouse-openmic-impact-receipt.html',
      receiptLabel: '📄 View Nov 15 Verified Impact Receipt ↗',
      receiptExternal: true,
      tint: 'indigo',
      heroImage: 'images/openmic/openmic-nov15-clubhouse-pool-dusk.jpg',
      media: [
        {
          src: 'images/openmic/openmic-nov15-living-room-sanctuary.jpg',
          caption: 'Actual Photography — Full community circle gathered at the Clubhouse hearth (Nov 15)',
          alt: 'Community circle gathered in the clubhouse living room around the indoor tree',
          tag: '🔥 Hearth & Community',
          categories: ['community', 'stage']
        },
        {
          src: 'images/openmic/openmic-nov15-spoken-word-circle.jpg',
          caption: 'Actual Photography — Spoken word & original poetry in the living room (Nov 15)',
          alt: 'Spoken word performer standing before community circle',
          tag: '🎙️ Stage & Spoken Word',
          categories: ['stage']
        },
        {
          src: 'images/openmic/openmic-nov15-acoustic-duo-harmony.jpg',
          caption: 'Actual Photography — Acoustic guitar & vocal harmony in flow (Nov 15)',
          alt: 'Acoustic guitarist and female singer performing together',
          tag: '🎸 Music & Rhythm',
          categories: ['music', 'stage']
        },
        {
          src: 'images/openmic/openmic-nov15-stone-hearth-celebration.gif',
          webmSrc: 'images/openmic/openmic-nov15-stone-hearth-celebration.webm',
          videoSrc: 'images/openmic/openmic-nov15-stone-hearth-celebration.mp4',
          caption: 'Live Clip — Drums, dancing & laughter before the grand stone hearth (Nov 15)',
          alt: 'Community members dancing and drumming before the stone fireplace',
          tag: '🎸 Music & Rhythm',
          categories: ['music', 'community']
        },
        {
          src: 'images/openmic/openmic-nov15-storyteller-reflection.jpg',
          caption: 'Actual Photography — Unhurried storytelling & poetry by the staircase (Nov 15)',
          alt: 'Community storyteller reading from phone on wooden stool',
          tag: '🎙️ Stage & Spoken Word',
          categories: ['stage']
        },
        {
          src: 'images/openmic/openmic-nov15-elder-wisdom-words.jpg',
          caption: 'Actual Photography — Generational wisdom & sacred listening (Nov 15)',
          alt: 'Elder sharing stories with attentive audience in the clubhouse',
          tag: '🎙️ Stage & Spoken Word',
          categories: ['stage', 'community']
        },
        {
          src: 'images/openmic/openmic-nov15-clubhouse-pool-dusk.jpg',
          caption: 'Actual Photography — Twilight reflection by the Clubhouse pool & palms (Nov 15)',
          alt: 'Evening view of Sanctuary Clubhouse pool with illuminated palm trees',
          tag: '🔥 Hearth & Community',
          categories: ['community']
        },
        {
          src: 'images/openmic/openmic-performer-singing.jpg',
          caption: 'Actual Photography — Warm community fellowship on the lodge balcony (Nov 15)',
          alt: 'Community members smiling on the wooden lodge balcony',
          tag: '🔥 Hearth & Community',
          categories: ['community']
        },
        {
          src: 'images/openmic/sanctuary-clubhouse-chill-reel.jpg',
          videoSrc: 'images/openmic/sanctuary-clubhouse-chill-reel.mp4',
          caption: 'Live Clip — Unplugged Sanctuary guitar, vocals & chill 432Hz mix (Nov 15)',
          alt: 'Sanctuary Clubhouse Unplugged chill music video',
          tag: '🎸 Music & Rhythm',
          categories: ['music', 'stage', 'community']
        }
      ]
    },
    {
      id: 'nov-08-2026',
      dateLabel: 'November 8, 2026',
      shortTitle: 'Nov 8, 2026 — Artists Village "Permission to Pause" Booth',
      venueLine: 'Santa Ana Promenade, Santa Ana, CA',
      metricsLine: '68 Neighbors • 8 Artists • 204 Care Hours • Mobile 60-Second Reset Station',
      storyHighlight:
        'Mobile 60-second nervous-system reset station engaging 68 community neighbors in guided breathwork, intention bracelet weaving, and worry-release jars along the Santa Ana Promenade. (Visuals below are conceptual sanctuary renderings of the booth experience.)',
      mediaKindBadge: '🎨 Conceptual Sanctuary Renderings',
      receiptUrl: 'reports/receipts/2026-11-08-santa-ana-artists-village-pause-booth-impact-receipt.html',
      receiptLabel: '📄 View Nov 8 Verified Impact Receipt ↗',
      receiptExternal: true,
      tint: 'sage',
      heroImage: 'images/video-frame-bead-weaver.jpg',
      media: [
        {
          src: 'images/video-frame-bead-weaver.jpg',
          caption: 'Conceptual Rendering — Intention bracelet weaving at the Permission to Pause station (Nov 8)',
          alt: 'Conceptual rendering of handcrafted intention bracelet weaving station',
          tag: '🔥 Hearth & Community',
          categories: ['community']
        },
        {
          src: 'images/video-frame-sound-bowl.jpg',
          caption: 'Conceptual Rendering — Guided breathwork & 60-second nervous-system reset (Nov 8)',
          alt: 'Conceptual rendering of calming sound bowl and breathwork space',
          tag: '🎸 Music & Rhythm',
          categories: ['music', 'community']
        },
        {
          src: 'images/horizon-pause.jpg',
          caption: 'Conceptual Rendering — Mobile Permission to Pause booth bringing stillness to Santa Ana Promenade',
          alt: 'Conceptual rendering of mobile Permission to Pause booth',
          tag: '🔥 Hearth & Community',
          categories: ['community', 'stage']
        }
      ]
    },
    {
      id: 'sep-06-aug-02-2026',
      dateLabel: 'Sep 6 & Aug 2, 2026',
      shortTitle: 'Sep 6 & Aug 2, 2026 — Cafe 86 Open Mic & Community Showcase Series',
      venueLine: 'Cafe 86 — The District at Tustin Legacy, Tustin, CA',
      metricsLine: '$0 Cover Charge • Alcohol-Free Afternoon Open Mic & Neighborhood Family Showcase',
      storyHighlight:
        'Alcohol-free afternoon open mic and community showcase bringing together local poets, acoustic vocalists, and neighborhood families at Cafe 86 with a $0 cover charge. Come to share. Come to listen. Come to connect.',
      mediaKindBadge: '📸 Actual Gathering Photography',
      receiptUrl: 'past-events.html',
      receiptLabel: '🎞️ Explore in Screening Room →',
      receiptExternal: false,
      tint: 'espresso',
      heroImage: 'images/openmic/openmic-audience-cafe86.jpg',
      media: [
        {
          src: 'images/openmic/openmic-audience-cafe86.jpg',
          caption: 'Actual Photography — Neighbors and families locked into the afternoon showcase at Cafe 86',
          alt: 'Attentive audience gathered at Cafe 86 open mic in Tustin',
          tag: '🔥 Hearth & Community',
          categories: ['community', 'stage']
        },
        {
          src: 'images/openmic/openmic-acoustic-band.jpg',
          caption: 'Actual Photography — Live acoustic guitar in front of the Cafe 86 Tustin mural',
          alt: 'Guitarist performing live in front of Cafe 86 Tustin wall mural',
          tag: '🎸 Music & Rhythm',
          categories: ['music', 'stage']
        },
        {
          src: 'images/openmic/openmic-vocalist-yellow.jpg',
          caption: 'Actual Photography — Local vocalist & acoustic expression at Cafe 86',
          alt: 'Vocalist performing at the Cafe 86 open mic showcase',
          tag: '🎙️ Stage & Spoken Word',
          categories: ['stage', 'music']
        },
        {
          src: 'images/openmic/openmic-community-joy.jpg',
          caption: 'Actual Photography — MC Marlon Smith with community neighbors at the Tustin showcase',
          alt: 'Marlon Smith smiling with community members at Cafe 86',
          tag: '🔥 Hearth & Community',
          categories: ['community']
        }
      ]
    }
  ];

  window.currentPhotoWheelIndex = 0;
  let activeArchiveEventId = VERIFIED_LIVING_ARCHIVE_EVENTS[0].id;
  let photoWheelData = VERIFIED_LIVING_ARCHIVE_EVENTS[0].media;

  let photoWheelTimer = null;
  let currentMomentFilter = 'all';
  let photoWheelPausedByUser = false;

  const SLOT_CLASSES = ['slot-center', 'slot-left-1', 'slot-right-1', 'slot-left-2', 'slot-right-2', 'slot-hidden'];

  function getFilteredSlideIndices() {
    const slides = document.querySelectorAll('.photo-wheel-slide');
    const visible = [];
    slides.forEach((slide, i) => {
      const cats = (slide.getAttribute('data-categories') || '').split(/\s+/).filter(Boolean);
      if (currentMomentFilter === 'all' || cats.includes(currentMomentFilter)) {
        visible.push(i);
      }
    });
    return visible;
  }

  function updatePhotoWheelUI(idx) {
    const slides = document.querySelectorAll('.photo-wheel-slide');
    const dots = document.querySelectorAll('.wheel-dot');
    const thumbs = document.querySelectorAll('.coverflow-thumb-btn');
    if (!slides.length) return;

    const visibleIndices = getFilteredSlideIndices();
    if (!visibleIndices.length) return;

    const normalized = ((idx % slides.length) + slides.length) % slides.length;
    window.currentPhotoWheelIndex = visibleIndices.includes(normalized) ? normalized : visibleIndices[0];

    const posInVisible = visibleIndices.indexOf(window.currentPhotoWheelIndex);
    const totalVisible = visibleIndices.length;

    slides.forEach((slide, i) => {
      slide.classList.remove(...SLOT_CLASSES, 'active');

      const visIdx = visibleIndices.indexOf(i);
      if (visIdx === -1) {
        slide.classList.add('slot-hidden');
        slide.setAttribute('aria-hidden', 'true');
        return;
      }

      let delta = visIdx - posInVisible;
      if (totalVisible > 2) {
        if (delta > totalVisible / 2) delta -= totalVisible;
        if (delta < -totalVisible / 2) delta += totalVisible;
      }

      if (delta === 0) {
        slide.classList.add('slot-center', 'active');
        slide.setAttribute('aria-hidden', 'false');
        const vid = slide.querySelector('video');
        if (vid) vid.play().catch(() => {});
      } else {
        const vid = slide.querySelector('video');
        if (vid) vid.pause();
        if (delta === -1) {
          slide.classList.add('slot-left-1');
          slide.setAttribute('aria-hidden', 'false');
        } else if (delta === 1) {
          slide.classList.add('slot-right-1');
          slide.setAttribute('aria-hidden', 'false');
        } else if (delta === -2) {
          slide.classList.add('slot-left-2');
          slide.setAttribute('aria-hidden', 'false');
        } else if (delta === 2) {
          slide.classList.add('slot-right-2');
          slide.setAttribute('aria-hidden', 'false');
        } else {
          slide.classList.add('slot-hidden');
          slide.setAttribute('aria-hidden', 'true');
        }
      }

      if (Math.abs(delta) <= 1) {
        const slideImg = slide.querySelector('img[data-animated-src]');
        if (slideImg) {
          const animSrc = slideImg.getAttribute('data-animated-src');
          if (animSrc && !slideImg.getAttribute('src').endsWith('.gif')) {
            slideImg.setAttribute('src', animSrc);
          }
        }
      }
    });

    dots.forEach((dot, i) => {
      const isVisible = visibleIndices.includes(i);
      dot.classList.toggle('is-filtered-out', !isVisible);
      dot.classList.toggle('active', i === window.currentPhotoWheelIndex);
    });

    const thumbStrip = document.getElementById('coverflowThumbStrip');
    thumbs.forEach((thumb, i) => {
      const isVisible = visibleIndices.includes(i);
      const isActive = i === window.currentPhotoWheelIndex;
      thumb.classList.toggle('is-filtered-out', !isVisible);
      thumb.classList.toggle('active', isActive);
      thumb.setAttribute('aria-current', isActive ? 'true' : 'false');

      if (isActive && thumbStrip) {
        const targetLeft = thumb.offsetLeft - (thumbStrip.clientWidth / 2) + (thumb.offsetWidth / 2);
        thumbStrip.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
      }
    });

    const activeData = photoWheelData[window.currentPhotoWheelIndex];
    const tagEl = document.getElementById('coverflowActiveTag');
    const capEl = document.getElementById('coverflowActiveCaption');
    const countEl = document.getElementById('coverflowActiveCounter');
    if (tagEl && activeData) tagEl.textContent = activeData.tag || '✦ Sanctuary Moment';
    if (capEl && activeData) capEl.textContent = activeData.caption;
    if (countEl) countEl.textContent = `Moment ${posInVisible + 1} of ${totalVisible}`;
  }

  function stepFilteredSlide(dir) {
    const visible = getFilteredSlideIndices();
    if (!visible.length) return;
    const pos = Math.max(0, visible.indexOf(window.currentPhotoWheelIndex));
    const nextIdx = visible[(pos + dir + visible.length) % visible.length];
    updatePhotoWheelUI(nextIdx);
  }

  window.nextPhotoSlide = function(e) {
    if (e) e.stopPropagation();
    stepFilteredSlide(1);
  };

  window.prevPhotoSlide = function(e) {
    if (e) e.stopPropagation();
    stepFilteredSlide(-1);
  };

  window.goToPhotoSlide = function(idx) {
    updatePhotoWheelUI(idx);
  };

  window.handleCoverflowSlideClick = function(origIdx, e) {
    if (e) e.stopPropagation();
    if (origIdx === window.currentPhotoWheelIndex) {
      window.openPhotoWheelModal(origIdx);
    } else {
      updatePhotoWheelUI(origIdx);
    }
  };

  window.filterPhotoMoments = function(category) {
    currentMomentFilter = category || 'all';
    document.querySelectorAll('.moment-filter-btn').forEach(btn => {
      const active = btn.getAttribute('data-moment-filter') === currentMomentFilter;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    const visible = getFilteredSlideIndices();
    if (visible.length) {
      updatePhotoWheelUI(visible.includes(window.currentPhotoWheelIndex) ? window.currentPhotoWheelIndex : visible[0]);
    }
  };

  window.togglePhotoWheelAutoPlay = function() {
    photoWheelPausedByUser = !photoWheelPausedByUser;
    const btn = document.getElementById('btnCoverflowAutoToggle');
    if (photoWheelPausedByUser) {
      stopPhotoWheelAuto();
      if (btn) {
        btn.setAttribute('aria-pressed', 'false');
        btn.innerHTML = '<span>▶ Resume Orbit</span>';
      }
    } else {
      startPhotoWheelAuto();
      if (btn) {
        btn.setAttribute('aria-pressed', 'true');
        btn.innerHTML = '<span>⏸ Auto-Orbit</span>';
      }
    }
  };

  function startPhotoWheelAuto() {
    if (photoWheelPausedByUser) return;
    stopPhotoWheelAuto();
    photoWheelTimer = setInterval(() => {
      stepFilteredSlide(1);
    }, 5000);
  }

  function stopPhotoWheelAuto() {
    if (photoWheelTimer) clearInterval(photoWheelTimer);
  }

  const wheelCard = document.getElementById('openmic-photo-wheel');
  const wheelCardInner = document.querySelector('#openmic-photo-wheel .photo-wheel-card') || wheelCard;
  const coverflowStageTrack = document.getElementById('photoWheelSlides');
  const coverflowViewport = document.querySelector('#openmic-photo-wheel .photo-wheel-viewport');

  function renderLivingArchiveEvent(ev) {
    if (!ev) return;
    photoWheelData = ev.media || [];
    currentMomentFilter = 'all';

    // Update ambient backdrop & accent tint
    const section = document.getElementById('openmic-photo-wheel');
    const backdrop = document.getElementById('livingArchiveBackdrop');
    if (section) section.setAttribute('data-archive-tint', ev.tint || 'hearth');
    if (backdrop && ev.heroImage) {
      backdrop.style.backgroundImage = `url('${ev.heroImage}')`;
    }

    // Update selector tabs
    document.querySelectorAll('#livingArchiveSelector .archive-event-tab').forEach((tab) => {
      const isSelected = tab.getAttribute('data-archive-event') === ev.id;
      tab.classList.toggle('is-active', isSelected);
      tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
    });

    // Update header & filter count
    const kindTag = document.getElementById('livingArchiveMediaKindTag');
    const stageTitle = document.getElementById('livingArchiveStageTitle');
    const allFilterBtn = document.getElementById('momentFilterAllBtn');
    if (kindTag) kindTag.textContent = ev.mediaKindBadge;
    if (stageTitle) stageTitle.textContent = ev.shortTitle;
    if (allFilterBtn) allFilterBtn.textContent = `✦ All Moments (${photoWheelData.length})`;

    document.querySelectorAll('.moment-filter-btn').forEach((btn) => {
      const isAll = btn.getAttribute('data-moment-filter') === 'all';
      btn.classList.toggle('active', isAll);
      btn.setAttribute('aria-pressed', isAll ? 'true' : 'false');
    });

    // Render event-matched slides
    const slidesContainer = document.getElementById('photoWheelSlides');
    const thumbStrip = document.getElementById('coverflowThumbStrip');
    const dotsContainer = document.getElementById('photoWheelDots');

    if (slidesContainer) {
      slidesContainer.innerHTML = photoWheelData
        .map((item, idx) => {
          const cats = (item.categories || ['community']).join(' ');
          const mediaHtml = item.videoSrc
            ? `<video muted loop playsinline preload="metadata" poster="${item.src}" aria-label="${item.alt || item.caption}">
                ${item.webmSrc ? `<source src="${item.webmSrc}" type="video/webm">` : ''}
                <source src="${item.videoSrc}" type="video/mp4">
              </video>
              <span class="coverflow-gif-badge" aria-label="Live Video Clip">🎬 LIVE CLIP</span>`
            : `<img src="${item.src}" alt="${item.alt || item.caption}" loading="lazy">`;

          return `
            <div class="photo-wheel-slide ${idx === 0 ? 'slot-center active' : 'slot-hidden'}" data-slide-idx="${idx}" data-categories="${cats}" onclick="handleCoverflowSlideClick(${idx}, event)">
              ${mediaHtml}
              <span class="coverflow-expand-hint">🔍 Click to Expand</span>
              <div class="slide-caption-bar">
                <span class="slide-caption-text">${item.caption}</span>
                <span class="slide-counter">Moment ${idx + 1} of ${photoWheelData.length}</span>
              </div>
            </div>
          `;
        })
        .join('');
    }

    if (thumbStrip) {
      thumbStrip.innerHTML = photoWheelData
        .map(
          (item, idx) => `
          <button type="button" class="coverflow-thumb-btn ${idx === 0 ? 'active' : ''}" data-thumb-idx="${idx}" onclick="goToPhotoSlide(${idx})" aria-label="Jump to Moment ${idx + 1}: ${item.alt || item.caption}" aria-current="${idx === 0 ? 'true' : 'false'}">
            <img src="${item.src}" alt="${item.alt || ''}" loading="lazy">
          </button>
        `
        )
        .join('');
    }

    if (dotsContainer) {
      dotsContainer.innerHTML = photoWheelData
        .map(
          (_, idx) => `
          <button type="button" class="wheel-dot ${idx === 0 ? 'active' : ''}" onclick="goToPhotoSlide(${idx})" aria-label="Slide ${idx + 1}"></button>
        `
        )
        .join('');
    }

    // Update Verified Gathering Receipt Summary Bar
    const receiptBadge = document.getElementById('receiptMediaBadge');
    const receiptDateVenue = document.getElementById('receiptDateVenue');
    const receiptMetrics = document.getElementById('receiptMetricsLine');
    const receiptStory = document.getElementById('receiptStoryHighlights');
    const receiptLink = document.getElementById('receiptActionLink');

    if (receiptBadge) receiptBadge.textContent = ev.mediaKindBadge;
    if (receiptDateVenue) receiptDateVenue.textContent = `${ev.dateLabel} • ${ev.venueLine}`;
    if (receiptMetrics) receiptMetrics.textContent = ev.metricsLine;
    if (receiptStory) receiptStory.textContent = ev.storyHighlight;
    if (receiptLink) {
      receiptLink.setAttribute('href', ev.receiptUrl);
      receiptLink.textContent = ev.receiptLabel;
      if (ev.receiptExternal) {
        receiptLink.setAttribute('target', '_blank');
        receiptLink.setAttribute('rel', 'noopener noreferrer');
      } else {
        receiptLink.removeAttribute('target');
        receiptLink.removeAttribute('rel');
      }
    }

    window.currentPhotoWheelIndex = 0;
    updatePhotoWheelUI(0);
  }

  window.selectLivingArchiveEvent = function(eventId) {
    const ev = VERIFIED_LIVING_ARCHIVE_EVENTS.find((item) => item.id === eventId) || VERIFIED_LIVING_ARCHIVE_EVENTS[0];
    if (!ev) return;
    activeArchiveEventId = ev.id;
    renderLivingArchiveEvent(ev);
    restartAutoOrbitIfActive();
  };

  function restartAutoOrbitIfActive() {
    if (!photoWheelPausedByUser) {
      startPhotoWheelAuto();
    }
  }

  if (wheelCardInner) {
    renderLivingArchiveEvent(VERIFIED_LIVING_ARCHIVE_EVENTS[0]);
    let pointerStartX = 0;
    let isPointerDown = false;

    wheelCardInner.addEventListener('mouseenter', stopPhotoWheelAuto);
    wheelCardInner.addEventListener('mouseleave', () => {
      if (coverflowStageTrack) {
        coverflowStageTrack.style.setProperty('--stage-rx', '0deg');
        coverflowStageTrack.style.setProperty('--stage-ry', '0deg');
      }
      startPhotoWheelAuto();
    });

    if (coverflowViewport && coverflowStageTrack) {
      coverflowViewport.addEventListener('mousemove', (e) => {
        if (window.innerWidth <= 768) return;
        const rect = coverflowViewport.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) - 0.5;
        const ny = ((e.clientY - rect.top) / rect.height) - 0.5;
        coverflowStageTrack.style.setProperty('--stage-ry', `${(nx * 3.5).toFixed(2)}deg`);
        coverflowStageTrack.style.setProperty('--stage-rx', `${(-ny * 2.2).toFixed(2)}deg`);
      });

      coverflowViewport.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        isPointerDown = true;
        pointerStartX = e.clientX;
      });

      coverflowViewport.addEventListener('pointerup', (e) => {
        if (!isPointerDown) return;
        isPointerDown = false;
        const diffX = e.clientX - pointerStartX;
        if (Math.abs(diffX) > 42) {
          if (diffX < 0) stepFilteredSlide(1);
          else stepFilteredSlide(-1);
        }
      });
    }

    wheelCardInner.addEventListener('touchstart', (e) => {
      stopPhotoWheelAuto();
      if (e.touches && e.touches[0]) {
        pointerStartX = e.touches[0].clientX;
      }
    }, { passive: true });

    wheelCardInner.addEventListener('touchend', (e) => {
      if (e.changedTouches && e.changedTouches[0]) {
        const diffX = e.changedTouches[0].clientX - pointerStartX;
        if (Math.abs(diffX) > 40) {
          if (diffX < 0) stepFilteredSlide(1);
          else stepFilteredSlide(-1);
        }
      }
      startPhotoWheelAuto();
    }, { passive: true });

    updatePhotoWheelUI(0);
    startPhotoWheelAuto();
    window.addEventListener('load', () => {
      setTimeout(() => {
        document.querySelectorAll('.photo-wheel-slide img[data-animated-src]').forEach((img) => {
          const animSrc = img.getAttribute('data-animated-src');
          if (animSrc && !img.getAttribute('src').endsWith('.gif')) {
            const pre = new Image();
            pre.onload = () => { img.setAttribute('src', animSrc); };
            pre.src = animSrc;
          }
        });
      }, 1800);
    }, { once: true });
  }

  // Fullscreen Photo Wheel Modal Window
  window.openPhotoWheelModal = function(idx = 0) {
    stopPhotoWheelAuto();
    window.currentPhotoWheelIndex = ((idx % photoWheelData.length) + photoWheelData.length) % photoWheelData.length;
    const modal = document.getElementById('PhotoWheelModal');
    if (!modal) return;

    updateModalPhotoDisplay();
    modal.style.display = 'flex';
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  window.closePhotoWheelModal = function() {
    const modal = document.getElementById('PhotoWheelModal');
    if (!modal) return;

    const vid = document.getElementById('wheelModalVideo');
    if (vid) {
      vid.pause();
      vid.removeAttribute('src');
    }

    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    startPhotoWheelAuto();
  };

  function updateModalPhotoDisplay() {
    const data = photoWheelData[window.currentPhotoWheelIndex];
    if (!data) return;

    const img = document.getElementById('wheelModalImg');
    const vid = document.getElementById('wheelModalVideo');
    const caption = document.getElementById('wheelModalCaption');
    const counter = document.getElementById('wheelModalCounter');

    if (data.videoSrc && vid) {
      if (img) img.style.display = 'none';
      vid.style.display = 'block';
      vid.poster = data.src || '';
      vid.innerHTML = '';
      if (data.webmSrc) {
        const sWebm = document.createElement('source');
        sWebm.src = data.webmSrc;
        sWebm.type = 'video/webm';
        vid.appendChild(sWebm);
      }
      const sMp4 = document.createElement('source');
      sMp4.src = data.videoSrc;
      sMp4.type = 'video/mp4';
      vid.appendChild(sMp4);
      vid.load();
      vid.play().catch(() => {});
    } else {
      if (vid) {
        vid.pause();
        vid.style.display = 'none';
      }
      if (img) {
        img.style.display = 'block';
        img.src = data.src;
        img.alt = data.alt;
      }
    }
    if (caption) caption.textContent = data.caption;
    if (counter) counter.textContent = `Photo ${window.currentPhotoWheelIndex + 1} of ${photoWheelData.length}`;
  }

  window.modalNextPhoto = function() {
    window.currentPhotoWheelIndex = (window.currentPhotoWheelIndex + 1) % photoWheelData.length;
    updateModalPhotoDisplay();
    updatePhotoWheelUI(window.currentPhotoWheelIndex);
  };

  window.modalPrevPhoto = function() {
    window.currentPhotoWheelIndex = (window.currentPhotoWheelIndex - 1 + photoWheelData.length) % photoWheelData.length;
    updateModalPhotoDisplay();
    updatePhotoWheelUI(window.currentPhotoWheelIndex);
  };

  // Keyboard navigation (Modal + focused Photo Wheel)
  window.addEventListener('keydown', (e) => {
    const modal = document.getElementById('PhotoWheelModal');
    if (modal && modal.style.display === 'flex') {
      if (e.key === 'ArrowRight') window.modalNextPhoto();
      if (e.key === 'ArrowLeft') window.modalPrevPhoto();
      if (e.key === 'Escape') window.closePhotoWheelModal();
      return;
    }
    const activeEl = document.activeElement;
    if (wheelCard && activeEl && wheelCard.contains(activeEl)) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepFilteredSlide(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepFilteredSlide(-1);
      }
    }
  });

  // Modal backdrop click & touch swipe navigation
  const modalElem = document.getElementById('PhotoWheelModal');
  if (modalElem) {
    let modalTouchStartX = 0;
    let modalTouchEndX = 0;

    modalElem.addEventListener('touchstart', (e) => {
      if (e.touches && e.touches[0]) {
        modalTouchStartX = e.touches[0].clientX;
      }
    }, { passive: true });

    modalElem.addEventListener('touchend', (e) => {
      if (e.changedTouches && e.changedTouches[0]) {
        modalTouchEndX = e.changedTouches[0].clientX;
        const diffX = modalTouchEndX - modalTouchStartX;
        if (Math.abs(diffX) > 50) {
          if (diffX < 0) {
            window.modalNextPhoto();
          } else {
            window.modalPrevPhoto();
          }
        }
      }
    }, { passive: true });

    modalElem.addEventListener('click', (e) => {
      if (e.target === modalElem) window.closePhotoWheelModal();
    });
  }

  // =========================================================================
  // INTERACTIVE BREEZE & SKY SANCTUARY PHYSICS ENGINE
  // =========================================================================
  function initInteractiveSky() {
    const feathers = document.querySelectorAll('.ambient-feather');
    const seabirds = document.querySelectorAll('.swallow');
    if (!feathers.length && !seabirds.length) return;

    // Interactive Click / Tap Flurry for Feathers
    feathers.forEach(feather => {
      function triggerFeatherGust(e) {
        if (e) e.stopPropagation();
        feather.style.transition = 'transform 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275), filter 0.5s ease';
        feather.style.filter = 'drop-shadow(0 0 24px #FFFFFF) drop-shadow(0 0 32px rgba(248, 217, 140, 0.95))';
        feather.style.transform = 'scale(1.4) rotate(380deg) translate3d(0, -40px, 0)';
        
        setTimeout(() => {
          feather.style.transform = '';
          feather.style.filter = '';
          setTimeout(() => {
            feather.style.transition = '';
          }, 600);
        }, 850);
      }

      feather.addEventListener('click', triggerFeatherGust);
      feather.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerFeatherGust();
        }
      });
    });

    // Interactive Soar for Seabirds
    seabirds.forEach(bird => {
      bird.addEventListener('click', (e) => {
        e.stopPropagation();
        bird.style.transition = 'transform 1s cubic-bezier(0.2, 0.8, 0.2, 1), filter 0.6s ease';
        bird.style.filter = 'drop-shadow(0 0 24px #FFFFFF) drop-shadow(0 0 36px rgba(248, 217, 140, 1))';
        bird.style.transform = 'scale(1.3) translateY(-30px) rotate(-14deg)';
        setTimeout(() => {
          bird.style.transform = '';
          bird.style.filter = '';
          setTimeout(() => {
            bird.style.transition = '';
          }, 800);
        }, 1100);
      });
    });

    // Subtle Wind Lift Vector on Mouse Movement
    let mouseThrottle = 0;
    window.addEventListener('mousemove', (e) => {
      const now = performance.now();
      if (now - mouseThrottle < 40) return;
      mouseThrottle = now;

      const normX = (e.clientX / window.innerWidth) - 0.5;
      const normY = (e.clientY / window.innerHeight) - 0.5;

      feathers.forEach((f, idx) => {
        const factor = (idx + 1) * 6;
        f.style.setProperty('--cursor-lift-x', normX * factor + 'px');
        f.style.setProperty('--cursor-lift-y', normY * factor + 'px');
      });
    }, { passive: true });
  }

  // Auto-init interactive sky
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initInteractiveSky);
  } else {
    initInteractiveSky();
  }

  // =========================================================================
  // REAL INSTAGRAM STORY (9:16) CANVAS SNAPSHOT GENERATOR
  // =========================================================================
  window.currentStoryData = {
    quote: "Where in your body are you holding yesterday? Soften your jaw, drop your shoulders, and let this breath belong only to right now.",
    badge: "✦ DAILY SANCTUARY REFLECTION ✦",
    source: "— Inner Sanctuary Daily Reflection",
    filename: "inner-sanctuary-reflection.png"
  };

  window.currentStoryTheme = 'lake';

  window.setStoryTheme = function(themeName) {
    window.currentStoryTheme = themeName || 'lake';
    
    // Update active pill UI
    ['lake', 'dawn', 'obsidian', 'hearth', 'redwood'].forEach(t => {
      const pill = document.getElementById('pillTheme' + t.charAt(0).toUpperCase() + t.slice(1));
      if (pill) {
        if (t === window.currentStoryTheme) {
          pill.classList.add('active');
        } else {
          pill.classList.remove('active');
        }
      }
    });

    renderAndShowStoryModal();
  };

  window.openStorySnapshotFromVerse = function(e) {
    if (e) e.preventDefault();
    const lines = (window.getClubhouseVerseLines ? window.getClubhouseVerseLines() : []);
    const recent = lines.slice(-4).map(l => l.text).join(' / ');
    const quote = recent || "We set our heavy armor down beside the cedar door, and remembered how to breathe without keeping score.";

    window.currentStoryData = {
      isBracelet: false,
      quote: quote,
      badge: "✦ PASS THE VERSE • COMMUNITY POEM ✦",
      freq: 528,
      source: `— Collective Poem (${lines.length || 4} Lines) • @ourinnersanctuary`,
      filename: "inner-sanctuary-community-poem.png"
    };

    renderAndShowStoryModal();
  };

  window.openSparkWallpaperStudio = function(e) {
    if (e) e.preventDefault();
    window.currentStoryTheme = 'hearth';
    window.openStorySnapshotFromReflection(e);
    ['lake', 'dawn', 'obsidian', 'hearth', 'redwood'].forEach(t => {
      const pill = document.getElementById('pillTheme' + t.charAt(0).toUpperCase() + t.slice(1));
      if (pill) pill.classList.toggle('active', t === 'hearth');
    });
  };

  window.openStorySnapshotFromReflection = function(e) {
    if (e) e.preventDefault();
    const activeItem = window.activeOracleReflection || ((typeof SANCTUARY_REFLECTIONS !== 'undefined' && typeof currentReflectionIndex !== 'undefined')
      ? SANCTUARY_REFLECTIONS[currentReflectionIndex]
      : null);

    const quoteEl = document.getElementById('reflectionCardQuote');
    const badgeEl = document.getElementById('reflectionCardBadge');

    const quote = activeItem ? activeItem.quote : (quoteEl ? quoteEl.textContent.trim().replace(/^"|"$/g, '') : "Where in your body are you holding yesterday? Soften your jaw, drop your shoulders, and let this breath belong only to right now.");
    const badge = activeItem ? (activeItem.badge || `✦ ${activeItem.theme || activeItem.category || 'SANCTUARY REFLECTION'} ✦`) : (badgeEl ? badgeEl.textContent.trim() : "✦ SACRED SANCTUARY REFLECTION ✦");

    window.currentStoryData = {
      isBracelet: false,
      quote: quote,
      badge: badge,
      freq: (activeItem && activeItem.freq) ? activeItem.freq : 528,
      source: "— Inner Sanctuary Reflection • @ourinnersanctuary",
      filename: "inner-sanctuary-reflection.png"
    };

    renderAndShowStoryModal();
  };

  window.openStorySnapshotFromSpark = function(e) {
    if (e) e.preventDefault();
    const quoteEl = document.getElementById('sparkQuote');
    const quote = quoteEl ? quoteEl.textContent.trim().replace(/^"|"$/g, '') : "Rooted in grace, held in softness, glowing from within. You don't have to carry the whole mountain today. Breathe in permission.";
    const summaryEl = document.getElementById('sparkBeadSummary');
    const summary = summaryEl ? summaryEl.textContent.trim() : "Cedar Wood • River Turquoise • Sunburst Gold";

    let beads = (window.lastSelectedBeads && window.lastSelectedBeads.length === 3)
      ? window.lastSelectedBeads
      : [
          { type: 'cedar', name: 'Cedar Wood', meaning: 'Grounded Roots', color: '#8B5A2B' },
          { type: 'turquoise', name: 'River Turquoise', meaning: 'Authentic Voice', color: '#40E0D0' },
          { type: 'gold', name: 'Sunburst Gold', meaning: 'Inner Radiance', color: '#FFD700' }
        ];

    window.currentStoryData = {
      isBracelet: true,
      beads: beads,
      quote: quote,
      badge: "✦ WOVEN WITH LOVE • SANCTUARY CLUBHOUSE ✦",
      source: `— Inner Sanctuary Bracelet Keepsake • ${summary}`,
      filename: "inner-sanctuary-bracelet-keepsake.png"
    };

    renderAndShowStoryModal();
  };

  function renderAndShowStoryModal() {
    const modal = document.getElementById('igStoryModal');
    const canvas = document.getElementById('igStoryCanvas');
    const previewImg = document.getElementById('igStoryPreviewImg');
    if (!canvas || !modal) return;

    const ctx = canvas.getContext('2d');
    const W = 1080;
    const H = 1920;

    const isBracelet = !!(window.currentStoryData && window.currentStoryData.isBracelet);
    const themeName = window.currentStoryTheme || 'lake';

    // =========================================================================
    // THEME PALETTES: ZERO DEEP GREEN. ALL PURE LUMINOUS WATER / MIRROR REFLECTION.
    // =========================================================================
    const palettes = {
      lake: {
        name: 'Tranquil Mirror Lake',
        bg: ['#050A14', '#0E1B2D', '#162C47', '#09111D'],
        auraColor1: 'rgba(180, 225, 255, 0.22)',
        auraColor2: 'rgba(248, 217, 140, 0.12)',
        rippleStroke: (a) => `rgba(175, 230, 255, ${a})`,
        cardFace: ['#0D1624', '#17273C', '#0A111A'],
        sheenBeam: 'rgba(220, 242, 255, 0.15)',
        goldTrim: '#F8D98C',
        goldTrimDim: 'rgba(197, 154, 63, 0.35)',
        headerEmblem: '#F8D98C',
        badgeBg: 'rgba(180, 225, 255, 0.14)',
        badgeBorder: 'rgba(248, 217, 140, 0.65)',
        stardust: 'rgba(220, 240, 255, 0.60)',
        waterHorizonGlow: 'rgba(100, 180, 255, 0.12)'
      },
      dawn: {
        name: 'Golden Dawn Horizon',
        bg: ['#120D1B', '#22162C', '#3B223D', '#180F22'],
        auraColor1: 'rgba(255, 220, 168, 0.28)',
        auraColor2: 'rgba(248, 180, 120, 0.14)',
        rippleStroke: (a) => `rgba(255, 215, 140, ${a})`,
        cardFace: ['#1F1527', '#31213E', '#1A1121'],
        sheenBeam: 'rgba(255, 230, 200, 0.18)',
        goldTrim: '#FFE6B3',
        goldTrimDim: 'rgba(226, 177, 92, 0.40)',
        headerEmblem: '#FFE6B3',
        badgeBg: 'rgba(255, 215, 140, 0.16)',
        badgeBorder: 'rgba(255, 215, 140, 0.70)',
        stardust: 'rgba(255, 235, 190, 0.65)',
        waterHorizonGlow: 'rgba(255, 190, 110, 0.14)'
      },
      obsidian: {
        name: 'Celestial Obsidian Mirror',
        bg: ['#07080B', '#111218', '#1A1C24', '#090A0D'],
        auraColor1: 'rgba(235, 242, 255, 0.22)',
        auraColor2: 'rgba(180, 200, 230, 0.10)',
        rippleStroke: (a) => `rgba(220, 235, 255, ${a})`,
        cardFace: ['#121319', '#1D1F28', '#0E0F14'],
        sheenBeam: 'rgba(255, 255, 255, 0.18)',
        goldTrim: '#F0E6D2',
        goldTrimDim: 'rgba(212, 175, 55, 0.40)',
        headerEmblem: '#F0E6D2',
        badgeBg: 'rgba(255, 255, 255, 0.12)',
        badgeBorder: 'rgba(240, 230, 210, 0.65)',
        stardust: 'rgba(255, 255, 255, 0.75)',
        waterHorizonGlow: 'rgba(200, 220, 255, 0.10)'
      },
      hearth: {
        name: 'Warm Hearth Fire',
        bg: ['#120805', '#24110A', '#3B1B0F', '#140905'],
        auraColor1: 'rgba(255, 195, 110, 0.26)',
        auraColor2: 'rgba(229, 130, 60, 0.14)',
        rippleStroke: (a) => `rgba(255, 200, 125, ${a})`,
        cardFace: ['#1F110B', '#2F1910', '#160B07'],
        sheenBeam: 'rgba(255, 225, 180, 0.18)',
        goldTrim: '#F8D98C',
        goldTrimDim: 'rgba(212, 163, 75, 0.42)',
        headerEmblem: '#F8D98C',
        badgeBg: 'rgba(255, 195, 110, 0.15)',
        badgeBorder: 'rgba(248, 217, 140, 0.70)',
        stardust: 'rgba(255, 225, 165, 0.70)',
        waterHorizonGlow: 'rgba(255, 150, 75, 0.14)'
      },
      redwood: {
        name: 'Redwood Sanctuary Mist',
        bg: ['#07110C', '#0F2218', '#183626', '#09150F'],
        auraColor1: 'rgba(134, 239, 172, 0.22)',
        auraColor2: 'rgba(248, 217, 140, 0.12)',
        rippleStroke: (a) => `rgba(167, 243, 208, ${a})`,
        cardFace: ['#0E1E16', '#162F22', '#0A1610'],
        sheenBeam: 'rgba(220, 252, 231, 0.15)',
        goldTrim: '#F5D77F',
        goldTrimDim: 'rgba(197, 154, 63, 0.38)',
        headerEmblem: '#F5D77F',
        badgeBg: 'rgba(134, 239, 172, 0.14)',
        badgeBorder: 'rgba(245, 215, 127, 0.68)',
        stardust: 'rgba(209, 250, 229, 0.65)',
        waterHorizonGlow: 'rgba(110, 231, 183, 0.12)'
      }
    };

    const P = palettes[themeName] || palettes.lake;

    // 1. Draw Deep Reflective Mirror Water Gradient Background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, P.bg[0]);
    bgGrad.addColorStop(0.35, P.bg[1]);
    bgGrad.addColorStop(0.70, P.bg[2]);
    bgGrad.addColorStop(1, P.bg[3]);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Central Radiant Reflection Aura (Like moonlight or dawn sun reflecting off calm water)
    const auraY = isBracelet ? 640 : 880;
    const auraRadius = isBracelet ? 480 : 620;
    const centerAura = ctx.createRadialGradient(W / 2, auraY, 20, W / 2, auraY, auraRadius);
    centerAura.addColorStop(0, P.auraColor1);
    centerAura.addColorStop(0.55, P.auraColor2);
    centerAura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = centerAura;
    ctx.fillRect(0, auraY - auraRadius, W, auraRadius * 2);

    // 3. Gentle Concentric Water Ripples (The Signature Ripple of Inner Stillness)
    const rippleCenterY = isBracelet ? 640 : 1020;
    const rippleRadii = isBracelet 
      ? [110, 200, 310, 440, 580, 740, 920] 
      : [140, 270, 420, 590, 770, 960];

    rippleRadii.forEach((r, idx) => {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(W / 2, rippleCenterY, r, r * 0.32, 0, 0, Math.PI * 2);
      const alpha = Math.max(0.03, 0.22 - idx * 0.028);
      ctx.strokeStyle = P.rippleStroke(alpha);
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    });

    // 4. Shimmering Water Starbursts & Reflections
    function drawStarGlint(x, y, size, opacity) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = P.stardust;
      ctx.globalAlpha = opacity;
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.quadraticCurveTo(0, 0, size, 0);
      ctx.quadraticCurveTo(0, 0, 0, size);
      ctx.quadraticCurveTo(0, 0, -size, 0);
      ctx.quadraticCurveTo(0, 0, 0, -size);
      ctx.fill();

      // Core point
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.28, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();
    }

    const waterStars = [
      [140, 220, 7, 0.7], [940, 190, 8, 0.8], [170, 560, 6, 0.65], [910, 600, 7, 0.75],
      [130, 1180, 9, 0.85], [950, 1240, 7, 0.7], [290, 140, 5, 0.6], [790, 160, 6, 0.65],
      [210, 1450, 7, 0.7], [870, 1410, 8, 0.8], [100, 900, 6, 0.6], [980, 880, 6, 0.6]
    ];
    waterStars.forEach(([x, y, s, op]) => drawStarGlint(x, y, s, op));

    // 5. Elegant Double Gold Outer Border with Corner Flourishes
    ctx.strokeStyle = P.goldTrimDim;
    ctx.lineWidth = 3;
    ctx.strokeRect(50, 50, W - 100, H - 100);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1;
    ctx.strokeRect(62, 62, W - 124, H - 124);

    ctx.fillStyle = P.goldTrim;
    ctx.font = '24px Cinzel, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦', 56, 56);
    ctx.fillText('✦', W - 56, 56);
    ctx.fillText('✦', 56, H - 56);
    ctx.fillText('✦', W - 56, H - 56);

    // 6. Header Typography & Emblem
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 42px Cinzel, serif';
    ctx.fillText('INNER SANCTUARY', W / 2, 175);

    ctx.fillStyle = P.goldTrim;
    ctx.font = '800 19px Montserrat, sans-serif';
    ctx.fillText('W E L L N E S S   F O U N D A T I O N', W / 2, 215);

    // Pill Badge
    const badgeText = window.currentStoryData.badge || (isBracelet ? '✦ MY SACRED INTENTION BRACELET ✦' : '✦ SANCTUARY MIRROR REFLECTION ✦');
    ctx.font = '800 20px Montserrat, sans-serif';
    const badgeWidth = ctx.measureText(badgeText).width + 48;
    const badgeY = 255;
    
    ctx.fillStyle = P.badgeBg;
    roundRect(ctx, W / 2 - badgeWidth / 2, badgeY, badgeWidth, 42, 21);
    ctx.fill();
    ctx.strokeStyle = P.badgeBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = P.goldTrim;
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, W / 2, badgeY + 21);

    if (isBracelet) {
      // =========================================================================
      // DRAW THE REAL TACTILE 3D INTENTION BRACELET (Over Luminous Reflection Water)
      // =========================================================================
      const ringCx = W / 2;
      const ringCy = 640;
      const ringR = 210;

      // Glow halo behind bracelet
      const ringAura = ctx.createRadialGradient(ringCx, ringCy, 60, ringCx, ringCy, ringR + 80);
      ringAura.addColorStop(0, P.auraColor1);
      ringAura.addColorStop(0.65, P.auraColor2);
      ringAura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = ringAura;
      ctx.beginPath();
      ctx.arc(ringCx, ringCy, ringR + 80, 0, Math.PI * 2);
      ctx.fill();

      // Inverted Mirrored Water Reflection beneath the bracelet
      ctx.save();
      ctx.translate(ringCx, ringCy + ringR * 1.55);
      ctx.scale(1, -0.35); // Flattened water perspective
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.strokeStyle = P.goldTrim;
      ctx.lineWidth = 6;
      ctx.shadowColor = P.goldTrim;
      ctx.shadowBlur = 18;
      ctx.stroke();
      ctx.restore();

      // Elastic Golden Braided Cord Loop
      ctx.save();
      ctx.beginPath();
      ctx.arc(ringCx, ringCy, ringR, 0, Math.PI * 2);
      ctx.strokeStyle = '#FCE6A2';
      ctx.lineWidth = 4;
      ctx.shadowColor = 'rgba(197, 154, 63, 0.65)';
      ctx.shadowBlur = 14;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(ringCx, ringCy, ringR, 0, Math.PI * 2);
      ctx.setLineDash([7, 4]);
      ctx.strokeStyle = '#8C6212';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      // Center Charm Medallion (Polished 24k Gold)
      ctx.save();
      const charmGrad = ctx.createRadialGradient(ringCx - 10, ringCy - 10, 5, ringCx, ringCy, 58);
      charmGrad.addColorStop(0, '#FFF5D6');
      charmGrad.addColorStop(0.3, '#E5B854');
      charmGrad.addColorStop(0.75, '#B27D23');
      charmGrad.addColorStop(1, '#5C3E08');

      ctx.beginPath();
      ctx.arc(ringCx, ringCy, 58, 0, Math.PI * 2);
      ctx.fillStyle = charmGrad;
      ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
      ctx.shadowBlur = 20;
      ctx.shadowOffsetY = 6;
      ctx.fill();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#2B1C04';
      ctx.font = '28px Cinzel, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✦', ringCx, ringCy - 18);

      ctx.font = '800 13px Montserrat, sans-serif';
      ctx.fillText('INNER SANCTUARY', ringCx, ringCy + 8);
      ctx.font = '700 11px Montserrat, sans-serif';
      ctx.fillText('SACRED ANCHOR', ringCx, ringCy + 24);
      ctx.restore();

      // Helper for drawing 3D mineral spherical beads
      function drawSphericalBead(bx, by, rad, beadObj) {
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
        ctx.shadowBlur = 16;
        ctx.shadowOffsetY = 6;

        const bGrad = ctx.createRadialGradient(bx - rad * 0.35, by - rad * 0.35, 1, bx, by, rad);
        const bType = (beadObj.type || '').toLowerCase();

        if (bType.includes('cedar') || bType.includes('wood')) {
          bGrad.addColorStop(0, '#E0BA8F');
          bGrad.addColorStop(0.35, '#A8713D');
          bGrad.addColorStop(0.75, '#73461E');
          bGrad.addColorStop(1, '#42240E');
        } else if (bType.includes('rose') || bType.includes('quartz')) {
          bGrad.addColorStop(0, '#FFFFFF');
          bGrad.addColorStop(0.35, '#FCE4E8');
          bGrad.addColorStop(0.65, '#F4A6B7');
          bGrad.addColorStop(1, '#D86B85');
        } else if (bType.includes('lava') || bType.includes('stone')) {
          bGrad.addColorStop(0, '#666666');
          bGrad.addColorStop(0.4, '#383838');
          bGrad.addColorStop(0.8, '#1F1F1F');
          bGrad.addColorStop(1, '#0A0A0A');
        } else if (bType.includes('turq') || bType.includes('river')) {
          bGrad.addColorStop(0, '#D4FBF7');
          bGrad.addColorStop(0.3, '#48E0D1');
          bGrad.addColorStop(0.7, '#1EA396');
          bGrad.addColorStop(1, '#0E5C55');
        } else if (bType.includes('gold')) {
          bGrad.addColorStop(0, '#FFFFE0');
          bGrad.addColorStop(0.3, '#FFD700');
          bGrad.addColorStop(0.75, '#C98500');
          bGrad.addColorStop(1, '#7A4C00');
        } else if (bType.includes('agate') || bType.includes('moss')) {
          bGrad.addColorStop(0, '#C2DEC2');
          bGrad.addColorStop(0.35, '#568556');
          bGrad.addColorStop(0.75, '#315431');
          bGrad.addColorStop(1, '#1A331A');
        } else {
          bGrad.addColorStop(0, '#FFF5D6');
          bGrad.addColorStop(0.4, beadObj.color || '#C59A3F');
          bGrad.addColorStop(1, '#3D2A08');
        }

        ctx.beginPath();
        ctx.arc(bx, by, rad, 0, Math.PI * 2);
        ctx.fillStyle = bGrad;
        ctx.fill();

        // White/Gold Rim
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.stroke();

        // 3D Specular Highlight Pinpoint (Glass / Stone Light Glare)
        ctx.beginPath();
        ctx.ellipse(bx - rad * 0.35, by - rad * 0.35, rad * 0.32, rad * 0.22, -Math.PI / 4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.fill();

        ctx.restore();
      }

      // 12 Beads around circumference
      const chosenBeads = window.currentStoryData.beads || [];
      const totalBeads = 12;

      for (let i = 0; i < totalBeads; i++) {
        const theta = (i / totalBeads) * Math.PI * 2 - Math.PI / 2;
        const bx = ringCx + ringR * Math.cos(theta);
        const by = ringCy + ringR * Math.sin(theta);

        if (i === 0 || i === 4 || i === 8) {
          const chosenIdx = i === 0 ? 0 : (i === 4 ? 1 : 2);
          const bead = chosenBeads[chosenIdx] || { type: 'gold', name: 'Sunburst Gold', meaning: 'Inner Radiance' };
          drawSphericalBead(bx, by, 35, bead);
        } else {
          const isGold = (i % 2 === 0);
          drawSphericalBead(bx, by, 18, {
            type: isGold ? 'gold' : 'cedar',
            name: isGold ? 'Gold' : 'Cedar'
          });
        }
      }

      // 3 Selected Intentions Ribbon
      const ribbonY = 930;
      const pillW = 280;
      const pillH = 50;
      const gap = 20;
      const startX = (W - (pillW * 3 + gap * 2)) / 2;

      chosenBeads.slice(0, 3).forEach((bead, idx) => {
        const px = startX + idx * (pillW + gap);
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        roundRect(ctx, px, ribbonY, pillW, pillH, 12);
        ctx.fill();
        ctx.strokeStyle = P.badgeBorder;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 18px Cinzel, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(bead.name, px + pillW / 2, ribbonY + 18);

        ctx.fillStyle = P.goldTrim;
        ctx.font = '600 14px Montserrat, sans-serif';
        ctx.fillText(bead.meaning || 'Sacred Intention', px + pillW / 2, ribbonY + 36);
        ctx.restore();
      });

      // Frosted Glass Quote Card Frame with Diagonal Specular Sheen
      const cardX = 90;
      const cardY = 1015;
      const cardW = W - 180;
      const cardH = 530;

      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
      roundRect(ctx, cardX, cardY, cardW, cardH, 26);
      ctx.fill();
      ctx.strokeStyle = P.goldTrimDim;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Diagonal Specular Reflection Sheen across glass card
      ctx.save();
      roundRect(ctx, cardX, cardY, cardW, cardH, 26);
      ctx.clip();
      const glassSheen = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
      glassSheen.addColorStop(0, 'rgba(255, 255, 255, 0)');
      glassSheen.addColorStop(0.38, 'rgba(255, 255, 255, 0)');
      glassSheen.addColorStop(0.48, P.sheenBeam);
      glassSheen.addColorStop(0.54, 'rgba(255, 255, 255, 0.04)');
      glassSheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = glassSheen;
      ctx.fillRect(cardX, cardY, cardW, cardH);
      ctx.restore();

      // Top flourish
      ctx.fillStyle = P.goldTrim;
      ctx.font = '20px Cinzel, serif';
      ctx.textAlign = 'center';
      ctx.fillText('✦  ✦  ✦', W / 2, cardY + 45);

      // Quote text
      ctx.fillStyle = '#FFFDF5';
      ctx.font = 'italic 40px "Cormorant Garamond", Georgia, serif';
      const cleanQuote = (window.currentStoryData.quote || '').replace(/^"|"$/g, '');
      const maxTextWidth = cardW - 120;
      const lineHeight = 62;
      const words = cleanQuote.split(' ');
      const lines = [];
      let currentLine = words[0];

      for (let i = 1; i < words.length; i++) {
        const testLine = currentLine + ' ' + words[i];
        if (ctx.measureText(testLine).width < maxTextWidth) {
          currentLine = testLine;
        } else {
          lines.push(currentLine);
          currentLine = words[i];
        }
      }
      lines.push(currentLine);

      const totalH = lines.length * lineHeight;
      let qStartY = cardY + 115 + (cardH - 210 - totalH) / 2;
      lines.forEach((line, idx) => {
        ctx.fillText(line, W / 2, qStartY + (idx * lineHeight));
      });

      // Attribution
      ctx.font = '600 22px Montserrat, sans-serif';
      ctx.fillStyle = '#CBD7D0';
      ctx.fillText(window.currentStoryData.source || '— Woven with Love at Inner Sanctuary Clubhouse', W / 2, cardY + cardH - 45);
      ctx.restore();

    } else {
      // =========================================================================
      // DRAW THE SACRED MIRROR REFLECTION CARD (Luminous Obsidian / Lake Mirror)
      // =========================================================================
      const cardX = 90;
      const cardY = 370;
      const cardW = W - 180;
      const cardH = 1180;

      // Outer Card Shadow & Glow
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
      ctx.shadowBlur = 42;
      ctx.shadowOffsetY = 18;

      // Card Face Gradient (Deep Luminous Polished Obsidian Mirror)
      const cardGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
      cardGrad.addColorStop(0, P.cardFace[0]);
      cardGrad.addColorStop(0.5, P.cardFace[1]);
      cardGrad.addColorStop(1, P.cardFace[2]);

      roundRect(ctx, cardX, cardY, cardW, cardH, 32);
      ctx.fillStyle = cardGrad;
      ctx.fill();
      ctx.restore();

      // DIAGONAL SPECULAR MIRROR BEAM (Light cutting across the glass mirror surface)
      ctx.save();
      roundRect(ctx, cardX, cardY, cardW, cardH, 32);
      ctx.clip();
      const mirrorSheen = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
      mirrorSheen.addColorStop(0, 'rgba(255, 255, 255, 0)');
      mirrorSheen.addColorStop(0.38, 'rgba(255, 255, 255, 0)');
      mirrorSheen.addColorStop(0.48, P.sheenBeam);
      mirrorSheen.addColorStop(0.52, 'rgba(248, 217, 140, 0.22)');
      mirrorSheen.addColorStop(0.56, 'rgba(255, 255, 255, 0.06)');
      mirrorSheen.addColorStop(0.66, 'rgba(255, 255, 255, 0)');
      mirrorSheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = mirrorSheen;
      ctx.fillRect(cardX, cardY, cardW, cardH);
      ctx.restore();

      // Card Double Gold Foil Border
      ctx.save();
      ctx.strokeStyle = P.goldTrim;
      ctx.lineWidth = 3.5;
      roundRect(ctx, cardX + 16, cardY + 16, cardW - 32, cardH - 32, 24);
      ctx.stroke();

      ctx.strokeStyle = P.goldTrimDim;
      ctx.lineWidth = 1.5;
      roundRect(ctx, cardX + 26, cardY + 26, cardW - 52, cardH - 52, 18);
      ctx.stroke();

      // Corner Card Ornaments
      ctx.fillStyle = P.goldTrim;
      ctx.font = '22px Cinzel, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✦', cardX + 44, cardY + 44);
      ctx.fillText('✦', cardX + cardW - 44, cardY + 44);
      ctx.fillText('✦', cardX + 44, cardY + cardH - 44);
      ctx.fillText('✦', cardX + cardW - 44, cardY + cardH - 44);

      // Card Header Emblem & Badge
      ctx.font = '700 24px Cinzel, serif';
      ctx.fillText('✦ SANCTUARY REFLECTION ✦', W / 2, cardY + 95);

      ctx.fillStyle = '#CBD7D0';
      ctx.font = '600 18px Montserrat, sans-serif';
      ctx.fillText('SACRED SOMATIC STILLNESS', W / 2, cardY + 135);

      // Big Elegant Gold Quotation Mark
      ctx.font = 'italic 160px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = 'rgba(248, 217, 140, 0.25)';
      ctx.textAlign = 'left';
      ctx.fillText('“', cardX + 70, cardY + 270);

      // Auto-Wrapped Quote Text
      ctx.textAlign = 'center';
      ctx.fillStyle = '#FFFDF5';
      ctx.font = 'italic 48px "Cormorant Garamond", Georgia, serif';
      
      const cleanQuote = (window.currentStoryData.quote || '').replace(/^"|"$/g, '');
      const maxTextWidth = cardW - 140;
      const lineHeight = 76;
      const words = cleanQuote.split(' ');
      const lines = [];
      let currentLine = words[0];

      for (let i = 1; i < words.length; i++) {
        const testLine = currentLine + ' ' + words[i];
        if (ctx.measureText(testLine).width < maxTextWidth) {
          currentLine = testLine;
        } else {
          lines.push(currentLine);
          currentLine = words[i];
        }
      }
      lines.push(currentLine);

      const totalH = lines.length * lineHeight;
      let qStartY = cardY + 340 + (cardH - 580 - totalH) / 2;
      lines.forEach((line, idx) => {
        ctx.fillText(line, W / 2, qStartY + (idx * lineHeight));
      });

      // Somatic Breath Reminder Box
      const breathBoxY = cardY + cardH - 180;
      const breathBoxW = cardW - 140;
      const breathBoxH = 65;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      roundRect(ctx, W / 2 - breathBoxW / 2, breathBoxY, breathBoxW, breathBoxH, 16);
      ctx.fill();
      ctx.strokeStyle = P.badgeBorder;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#FCE6A2';
      ctx.font = '600 20px Montserrat, sans-serif';
      ctx.fillText('🕊️ Inhale Stillness • Soften Your Heart • Exhale Yesterday', W / 2, breathBoxY + breathBoxH / 2);

      // Attribution
      ctx.font = '600 22px Montserrat, sans-serif';
      ctx.fillStyle = '#CBD7D0';
      ctx.fillText('— Inner Sanctuary Reflection • @ourinnersanctuary', W / 2, cardY + cardH - 55);
      ctx.restore();
    }

    // Common Footer Branding
    ctx.textAlign = 'center';
    ctx.font = '700 28px Cinzel, serif';
    ctx.fillStyle = P.goldTrim;
    ctx.fillText('Pause.  Breathe.  Remember.', W / 2, 1625);

    ctx.font = '700 22px Montserrat, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('@ourinnersanctuary  •  innersanctuarywellnessfoundation.org', W / 2, 1675);

    ctx.font = '500 18px Montserrat, sans-serif';
    ctx.fillStyle = '#8EA89A';
    ctx.fillText('501(c)(3) Nonprofit Public Charity  •  Santa Ana, California', W / 2, 1715);

    // Export to Preview Image & Display Modal
    const dataUrl = canvas.toDataURL('image/png');
    if (previewImg) {
      previewImg.src = dataUrl;
      previewImg.style.display = 'block';
    }
    modal.style.display = 'flex';
    modal.setAttribute('aria-hidden', 'false');

    function roundRect(c, x, y, w, h, r) {
      c.beginPath();
      if (typeof c.roundRect === 'function') {
        c.roundRect(x, y, w, h, r);
      } else {
        c.moveTo(x + r, y);
        c.arcTo(x + w, y, x + w, y + h, r);
        c.arcTo(x + w, y + h, x, y + h, r);
        c.arcTo(x, y + h, x, y, r);
        c.arcTo(x, y, x + r, y, r);
        c.closePath();
      }
    }
  }

  window.closeIgStoryModal = function() {
    const modal = document.getElementById('igStoryModal');
    if (modal) {
      modal.style.display = 'none';
      modal.setAttribute('aria-hidden', 'true');
    }
  };

  window.downloadIgStoryImage = function() {
    const canvas = document.getElementById('igStoryCanvas');
    if (!canvas) return;

    canvas.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = window.currentStoryData.filename || 'inner-sanctuary-story.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      const toast = document.getElementById('igStoryToast');
      if (toast) {
        toast.textContent = '✓ 9:16 Story card downloaded! Open Instagram to share to Story.';
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3500);
      }
    }, 'image/png');
  };

  window.shareToNativeInstagram = async function() {
    const canvas = document.getElementById('igStoryCanvas');
    if (!canvas) return;

    canvas.toBlob(async blob => {
      if (!blob) return;
      const filename = window.currentStoryData.filename || 'inner-sanctuary-story.png';
      const file = new File([blob], filename, { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: 'Inner Sanctuary Daily Reflection',
            text: `"${window.currentStoryData.quote}" — @ourinnersanctuary`
          });
          return;
        } catch (err) {
          // User cancelled or share failed, fallback below
        }
      }

      // Desktop fallback: Download image and prompt user
      window.downloadIgStoryImage();
      window.open('https://www.instagram.com/', '_blank');
    }, 'image/png');
  };

  window.copyStoryQuoteText = function() {
    const quote = window.currentStoryData ? window.currentStoryData.quote : '';
    const textToCopy = `"${quote}"\n\n— Inner Sanctuary Wellness Foundation ✦ @ourinnersanctuary`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(textToCopy).catch(() => {});
    }
    const toast = document.getElementById('igStoryToast');
    if (toast) {
      toast.textContent = '✓ Quote text copied to clipboard!';
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 2500);
    }
  };

  // Close modal when clicking backdrop
  window.addEventListener('click', (e) => {
    const modal = document.getElementById('igStoryModal');
    if (modal && e.target === modal) {
      window.closeIgStoryModal();
    }
  });

  // Close modal on Escape
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      window.closeIgStoryModal();
    }
  });


// =========================================================================
// PLANT YOUR SEED: DUAL FREQUENCY (MONTHLY VS ONE-TIME) CONTROLLER
// =========================================================================
(function initSeedFrequencyController() {
  // Primary 501(c)(3) Zeffy Form (One-Time default enabled in Zeffy dashboard alongside Monthly)
  const ZEFFY_FORM_URLS = {
    onetime: 'https://www.zeffy.com/embed/donation-form/donate-to-make-a-difference-inner-sanctuary-wellness-foundation',
    monthly: 'https://www.zeffy.com/embed/donation-form/donate-to-make-a-difference-inner-sanctuary-wellness-foundation'
  };

  // Always default fresh page loads to One-Time Seed as requested (session selection updates interactively)
  let currentFrequency = 'onetime';

  window.setSeedFrequency = function(freq) {
    currentFrequency = freq === 'monthly' ? 'monthly' : 'onetime';

    // Update Inline Box Buttons
    const btnMonthly = document.getElementById('btnSeedFreqMonthly');
    const btnOnetime = document.getElementById('btnSeedFreqOnetime');
    if (btnMonthly && btnOnetime) {
      if (currentFrequency === 'monthly') {
        btnMonthly.classList.add('active');
        btnMonthly.setAttribute('aria-selected', 'true');
        btnOnetime.classList.remove('active');
        btnOnetime.setAttribute('aria-selected', 'false');
      } else {
        btnOnetime.classList.add('active');
        btnOnetime.setAttribute('aria-selected', 'true');
        btnMonthly.classList.remove('active');
        btnMonthly.setAttribute('aria-selected', 'false');
      }
    }

    // Update Modal Buttons
    const modalBtnMonthly = document.getElementById('modalBtnSeedFreqMonthly');
    const modalBtnOnetime = document.getElementById('modalBtnSeedFreqOnetime');
    if (modalBtnMonthly && modalBtnOnetime) {
      if (currentFrequency === 'monthly') {
        modalBtnMonthly.classList.add('active');
        modalBtnOnetime.classList.remove('active');
      } else {
        modalBtnOnetime.classList.add('active');
        modalBtnMonthly.classList.remove('active');
      }
    }

    // Update Explanations with clear guidance
    const badge = document.getElementById('seedFreqBadge');
    const text = document.getElementById('seedFreqText');
    if (badge && text) {
      if (currentFrequency === 'monthly') {
        badge.textContent = '✨ Monthly Sustaining Care';
        text.textContent = 'Sustains free weekly open mic stages, artist stipends, sound bowl resets, and trauma-informed healing spaces month after month.';
      } else {
        badge.textContent = '🌱 Instant 1-Time Seed • $1 Sparks a Circle';
        text.textContent = 'Directly sparks this week\'s community open mic and helps provide tokens and sacred materials for local neighbors.';
      }
    }

    const targetUrl = ZEFFY_FORM_URLS[currentFrequency] || ZEFFY_FORM_URLS.onetime;
    const inlineIframe = document.getElementById('zeffy-inline-iframe');
    const modalIframe = document.getElementById('zeffy-modal-iframe');

    if (inlineIframe && (!inlineIframe.src || !inlineIframe.src.includes('zeffy.com/embed/donation-form/') || (ZEFFY_FORM_URLS.onetime !== ZEFFY_FORM_URLS.monthly && inlineIframe.src !== targetUrl))) {
      inlineIframe.src = targetUrl;
    }
    if (modalIframe && (!modalIframe.src || !modalIframe.src.includes('zeffy.com/embed/donation-form/') || (ZEFFY_FORM_URLS.onetime !== ZEFFY_FORM_URLS.monthly && modalIframe.src !== targetUrl))) {
      modalIframe.src = targetUrl;
    }

    // Harmonic audio chime feedback
    if (typeof playHarmonicTone === 'function') {
      playHarmonicTone(currentFrequency === 'monthly' ? 528 : 432, 0.15, 0.02);
    }
  };

  // Initialize on load
  document.addEventListener('DOMContentLoaded', () => {
    window.setSeedFrequency(currentFrequency);
  });
})();

// =========================================================================
// SANCTUARY IN YOUR POCKET: UNIVERSAL PWA CONTROLLER (ALL PHONE TYPES)
// =========================================================================
(function initSanctuaryPwaController() {
  let deferredPwaPrompt = null;
  const DISMISS_DURATION_DAYS = 5;
  const DISMISS_KEY = 'sanctuary_pwa_dismissed';

  // 1. Register Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      if (window.location.protocol.startsWith('http')) {
        navigator.serviceWorker.register('./sw.js')
          .then((registration) => {
            console.log('[Sanctuary PWA] Service Worker active with scope:', registration.scope);
          })
          .catch((err) => {
            console.warn('[Sanctuary PWA] Service Worker registration failed:', err);
          });
      }
    });
  }

  // Device Detectors
  function isIosDevice() {
    const ua = window.navigator.userAgent.toLowerCase();
    return /iphone|ipad|ipod/.test(ua);
  }

  function isAndroidDevice() {
    const ua = window.navigator.userAgent.toLowerCase();
    return /android/.test(ua);
  }

  function isStandalone() {
    return window.matchMedia('(display-mode: standalone)').matches || ('standalone' in navigator && navigator.standalone);
  }

  // Universal Modal Tab Switcher
  window.switchPwaModalTab = function(targetOs) {
    const tabs = ['ios', 'android', 'desktop'];
    tabs.forEach((os) => {
      const btn = document.getElementById('pwaTabBtn' + os.charAt(0).toUpperCase() + os.slice(1));
      const pane = document.getElementById('pwaPane' + os.charAt(0).toUpperCase() + os.slice(1));
      if (btn && pane) {
        if (os === targetOs) {
          btn.classList.add('active');
          pane.classList.add('active');
        } else {
          btn.classList.remove('active');
          pane.classList.remove('active');
        }
      }
    });
    if (typeof playHarmonicTone === 'function') playHarmonicTone(587, 0.1, 0.015);
  };

  // 2. Capture install prompt on Chromium / Android / Desktop
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPwaPrompt = e;

    const navBtn = document.getElementById('btnPwaNavInstall');
    if (navBtn && !isStandalone()) navBtn.style.display = 'inline-flex';

    const mobileItem = document.getElementById('mobilePwaInstallItem');
    if (mobileItem && !isStandalone()) mobileItem.style.display = 'block';
  });

  // Ensure download buttons are visible across all devices & surface welcoming prompt on join
  document.addEventListener('DOMContentLoaded', () => {
    if (!isStandalone()) {
      const navBtn = document.getElementById('btnPwaNavInstall');
      if (navBtn) navBtn.style.display = 'inline-flex';
      const mobileItem = document.getElementById('mobilePwaInstallItem');
      if (mobileItem) mobileItem.style.display = 'block';

      // Gentle milestone-based PWA prompt (triggered after pause/bracelet/plinko instead of cold load)
    }
  });

  window.triggerGentlePwaMilestone = function(reason) {
    if (isStandalone()) return;
    const dismissedAt = localStorage.getItem(DISMISS_KEY);
    const sessionDismissed = sessionStorage.getItem('sanctuary_welcome_dismissed');
    const now = Date.now();
    const isDismissedRecently = dismissedAt && (now - parseInt(dismissedAt, 10)) < (DISMISS_DURATION_DAYS * 24 * 60 * 60 * 1000);
    if (isDismissedRecently || sessionDismissed) return;

    setTimeout(() => {
      const banner = document.getElementById('pwaInstallBanner');
      if (banner && banner.style.display !== 'block') {
        banner.style.display = 'block';
      }
    }, 950);
  };

  // Direct trigger prompt for Android button inside modal
  window.triggerPwaPromptDirect = function() {
    if (deferredPwaPrompt) {
      deferredPwaPrompt.prompt();
      deferredPwaPrompt.userChoice.then((choiceResult) => {
        if (choiceResult.outcome === 'accepted') {
          if (typeof playHarmonicTone === 'function') playHarmonicTone(528, 1.2, 0.03);
          if (typeof showToast === 'function') showToast('✨ Sanctuary installed to your Home Screen! Welcome home.');
          window.closePwaIosModal();
        }
        deferredPwaPrompt = null;
      });
    } else {
      if (typeof showToast === 'function') {
        showToast('📱 Tap your browser menu (⋮) and tap "Install App" or "Add to Home screen"');
      }
    }
  };

  // Universal User Trigger: Clicked Install anywhere
  window.triggerPwaInstall = function(e) {
    if (e && e.preventDefault) e.preventDefault();

    if (isStandalone()) {
      if (typeof showToast === 'function') showToast('✨ Inner Sanctuary is already installed and active on your device!');
      return;
    }

    if (deferredPwaPrompt) {
      deferredPwaPrompt.prompt();
      deferredPwaPrompt.userChoice.then((choiceResult) => {
        if (choiceResult.outcome === 'accepted') {
          if (typeof playHarmonicTone === 'function') playHarmonicTone(528, 1.2, 0.03);
          if (typeof showToast === 'function') showToast('✨ Inner Sanctuary installed to your Home Screen!');
        }
        deferredPwaPrompt = null;
        window.dismissPwaBanner();
      });
      return;
    }

    // Open Universal Modal with OS tab preselected
    const modal = document.getElementById('pwaIosModal');
    if (modal) {
      modal.style.display = 'flex';
      if (isIosDevice()) {
        window.switchPwaModalTab('ios');
      } else if (isAndroidDevice()) {
        window.switchPwaModalTab('android');
      } else {
        window.switchPwaModalTab('desktop');
      }
      if (typeof playHarmonicTone === 'function') playHarmonicTone(659, 0.2, 0.02);
    }
  };

  window.acceptPwaInstall = function() {
    window.triggerPwaInstall();
  };

  window.dismissPwaBanner = function() {
    const banner = document.getElementById('pwaInstallBanner');
    if (banner) banner.style.display = 'none';
    sessionStorage.setItem('sanctuary_welcome_dismissed', 'true');
    localStorage.setItem(DISMISS_KEY, Date.now().toString());
  };

  window.closePwaIosModal = function() {
    const modal = document.getElementById('pwaIosModal');
    if (modal) modal.style.display = 'none';
  };

  window.addEventListener('appinstalled', () => {
    deferredPwaPrompt = null;
    const banner = document.getElementById('pwaInstallBanner');
    if (banner) banner.style.display = 'none';
    const navBtn = document.getElementById('btnPwaNavInstall');
    if (navBtn) navBtn.style.display = 'none';
    const mobileItem = document.getElementById('mobilePwaInstallItem');
    if (mobileItem) mobileItem.style.display = 'none';

    if (typeof playHarmonicTone === 'function') {
      playHarmonicTone(528, 1.5, 0.03);
      setTimeout(() => playHarmonicTone(880, 1.0, 0.02), 150);
    }
    if (typeof createHeartFlourish === 'function') createHeartFlourish();
    if (typeof showToast === 'function') {
      showToast('🕊️ Inner Sanctuary successfully installed! Your sanctuary is always one tap away.');
    }
  });

  window.addEventListener('click', (e) => {
    const modal = document.getElementById('pwaIosModal');
    if (modal && e.target === modal) {
      window.closePwaIosModal();
    }
  });
})();

// =========================================================================
// LIVING CAMPFIRE HEARTH & THERMODYNAMIC EMBER CANVAS ENGINE
// =========================================================================
(function initLivingCampfireHearthEngine() {
  const canvas = document.getElementById('sanctuary-3d-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  // Hearth origin location (aligned with campfire in nature-fire-8k.jpg)
  function getHearthOrigin() {
    return {
      x: width * 0.50,
      y: height < 600 ? height * 0.88 : (height * 0.82)
    };
  }

  // Interactive Sparks on Cursor / Touch
  const interactiveSparks = [];
  function addSparksAt(px, py, count = 4) {
    for (let i = 0; i < count; i++) {
      interactiveSparks.push({
        x: px + (Math.random() - 0.5) * 16,
        y: py + (Math.random() - 0.5) * 16,
        vx: (Math.random() - 0.5) * 3.5,
        vy: -(Math.random() * 3.2 + 1.2),
        size: Math.random() * 3.0 + 1.2,
        life: 0,
        maxLife: Math.random() * 45 + 30,
        colorPrefix: Math.random() > 0.4 ? '255, 245, 180' : '255, 165, 30'
      });
    }
  }

  window.addEventListener('mousemove', (e) => {
    if (Math.random() > 0.65) addSparksAt(e.clientX, e.clientY, 2);
  });

  window.addEventListener('click', (e) => {
    addSparksAt(e.clientX, e.clientY, 8);
  });

  window.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches[0] && Math.random() > 0.60) {
      addSparksAt(e.touches[0].clientX, e.touches[0].clientY, 2);
    }
  }, { passive: true });

  // Twilight Dusk Stars in Sky
  const skyStars = [];
  const starCount = Math.min(32, Math.floor(width / 45));
  for (let i = 0; i < starCount; i++) {
    skyStars.push({
      x: Math.random() * width,
      y: Math.random() * (height * 0.42),
      radius: Math.random() * 1.5 + 0.6,
      baseAlpha: Math.random() * 0.45 + 0.15,
      twinkleSpeed: Math.random() * 0.03 + 0.01,
      twinklePhase: Math.random() * Math.PI * 2
    });
  }

  // Living Flame Plumes
  const flameCount = width < 768 ? 16 : 24;
  const flameParticles = [];
  for (let i = 0; i < flameCount; i++) {
    flameParticles.push({
      relX: (Math.random() - 0.5) * 60,
      y: 0,
      radius: Math.random() * 16 + 10,
      speedY: Math.random() * 2.2 + 1.4,
      swaySpeed: Math.random() * 0.04 + 0.02,
      swayOffset: Math.random() * Math.PI * 2,
      age: Math.random() * 50,
      maxAge: Math.random() * 40 + 35
    });
  }

  // Thermodynamic Ascending Embers
  const emberCount = width < 768 ? 38 : 72;
  const hearthEmbers = [];
  for (let i = 0; i < emberCount; i++) {
    hearthEmbers.push({
      x: (Math.random() - 0.5) * (width * 0.65),
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.8,
      vy: -(Math.random() * 1.8 + 0.8),
      size: Math.random() * 2.6 + 1.2,
      alpha: Math.random() * 0.75 + 0.25,
      swaySpeed: Math.random() * 0.02 + 0.01,
      swayOffset: Math.random() * Math.PI * 2,
      swayAmp: Math.random() * 1.8 + 0.8,
      age: Math.random() * 160,
      maxAge: Math.random() * 140 + 80
    });
  }

// Wavy lines & wind currents removed per user request

  let interactiveWind = 0;
  window.addEventListener('mousemove', () => {
    interactiveWind = Math.min(interactiveWind + 0.04, 1.0);
  });
  window.addEventListener('touchmove', () => {
    interactiveWind = Math.min(interactiveWind + 0.06, 1.0);
  }, { passive: true });

  let isEngineRunning = true;

  function renderLivingCampfire(now) {
    if (!isEngineRunning) return;
    requestAnimationFrame(renderLivingCampfire);

    if (document.hidden) return;

    ctx.clearRect(0, 0, width, height);

    const hearth = getHearthOrigin();
    const t = now * 0.001;

    // Somatic Breathwork + Audio-Reactive Stoking Dynamics
    let breathStoke = 1.0;
    if (window.sanctuaryBreathSync && window.sanctuaryBreathSync.active) {
      const bStep = window.sanctuaryBreathSync.step; // 0 = Inhale, 1 = Exhale
      const bEase = window.sanctuaryBreathSync.ease || 0.5;
      // Inhale stokes the fire with thermal oxygen; exhale relaxes into deep cozy warmth
      breathStoke = bStep === 0 ? (1.0 + bEase * 0.40) : (1.0 - bEase * 0.15);
    }
    const audioEnergy = typeof window.getSanctuaryAudioEnergy === 'function' ? window.getSanctuaryAudioEnergy() : 0;
    breathStoke += audioEnergy * 0.38;

    // Wavy lines & wave ribbons removed per user request

    // 1. Render Twilight Stars in Upper Atmosphere
    for (let i = 0; i < skyStars.length; i++) {
      const s = skyStars[i];
      const twinkle = (Math.sin(now * s.twinkleSpeed + s.twinklePhase) + 1) * 0.5;
      const alpha = s.baseAlpha * (0.4 + twinkle * 0.6);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 248, 220, ${alpha})`;
      ctx.fill();
    }

    // 2. Ambient Hearth Radiant Warmth Aura (Warm firelight flickers across ground)
    const flickerPulse = Math.sin(t * 7.5) * 0.03 + Math.sin(t * 14.2) * 0.02;
    const hearthGlowRadius = Math.min(width * 0.48, 360) * breathStoke;
    const hearthGrad = ctx.createRadialGradient(hearth.x, hearth.y, 10, hearth.x, hearth.y - 30, hearthGlowRadius);
    const baseGlowAlpha = (0.20 + flickerPulse) * breathStoke;
    hearthGrad.addColorStop(0, `rgba(255, 185, 75, ${baseGlowAlpha * 0.85})`);
    hearthGrad.addColorStop(0.35, `rgba(240, 110, 30, ${baseGlowAlpha * 0.50})`);
    hearthGrad.addColorStop(0.70, `rgba(180, 45, 15, ${baseGlowAlpha * 0.20})`);
    hearthGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = hearthGrad;
    ctx.fillRect(0, 0, width, height);

    // 3. Living Campfire Flame Tongues (Dancing Fire Plumes)
    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    for (let i = 0; i < flameParticles.length; i++) {
      const f = flameParticles[i];
      f.age += 1;
      f.y -= f.speedY * breathStoke;
      const sway = Math.sin(now * f.swaySpeed + f.swayOffset) * 14;

      const progress = f.age / f.maxAge;
      if (progress >= 1.0) {
        f.age = 0;
        f.y = 0;
        f.relX = (Math.random() - 0.5) * 55;
        f.radius = Math.random() * 16 + 10;
      }

      const currentRadius = f.radius * (1 - progress * 0.75) * breathStoke;
      const curX = hearth.x + f.relX + sway;
      const curY = hearth.y + f.y;

      let flameColor;
      if (progress < 0.28) {
        flameColor = '255, 252, 230'; // Hot golden-white core
      } else if (progress < 0.65) {
        flameColor = '255, 175, 40';  // Radiant sunburst orange
      } else {
        flameColor = '225, 60, 20';   // Ruby flame apex
      }

      const flameAlpha = (1 - progress) * 0.55 * breathStoke;
      ctx.beginPath();
      ctx.arc(curX, curY, Math.max(1, currentRadius), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${flameColor}, ${flameAlpha})`;
      ctx.fill();
    }
    ctx.restore();

    // 4. Thermodynamic Ascending Embers & Wind Eddies
    ctx.save();
    for (let i = 0; i < hearthEmbers.length; i++) {
      const e = hearthEmbers[i];
      e.age += 1;
      e.y += e.vy * breathStoke;
      e.x += e.vx + Math.sin(now * e.swaySpeed + e.swayOffset) * e.swayAmp;

      const progress = e.age / e.maxAge;
      if (e.y < -20 || progress >= 1.0) {
        e.age = 0;
        e.x = hearth.x + (Math.random() - 0.5) * 50;
        e.y = hearth.y + (Math.random() - 0.5) * 15;
        e.vy = -(Math.random() * 2.0 + 0.9);
        e.vx = (Math.random() - 0.5) * 1.2;
      }

      let emberColor;
      if (progress < 0.25) {
        emberColor = '255, 245, 180'; // Hot golden spark
      } else if (progress < 0.60) {
        emberColor = '255, 160, 45';  // Radiant amber
      } else {
        emberColor = '215, 65, 25';   // Deep ruby ember
      }

      const emberAlpha = (1 - progress) * e.alpha * breathStoke;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size * (1 - progress * 0.4), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${emberColor}, ${emberAlpha})`;
      ctx.fill();

      // Soft ember halo
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size * 2.4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${emberColor}, ${emberAlpha * 0.25})`;
      ctx.fill();
    }
    ctx.restore();

    // 5. Interactive Cursor Sparks
    for (let i = interactiveSparks.length - 1; i >= 0; i--) {
      const sp = interactiveSparks[i];
      sp.life += 1;
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vy += 0.05; // Gentle gravity

      const spProg = sp.life / sp.maxLife;
      if (spProg >= 1.0) {
        interactiveSparks.splice(i, 1);
        continue;
      }

      const spAlpha = (1 - spProg) * 0.95;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.size * (1 - spProg * 0.5), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${sp.colorPrefix}, ${spAlpha})`;
      ctx.fill();
    }
  }

  requestAnimationFrame(renderLivingCampfire);

  // Global toggle control
  window.toggleSanctuaryCampfire = function(state) {
    if (state !== undefined) {
      isEngineRunning = !!state;
    } else {
      isEngineRunning = !isEngineRunning;
    }
    canvas.style.opacity = isEngineRunning ? '0.98' : '0';
    return isEngineRunning;
  };
})();

// Global Pulse Presence Modal Handler
window.openPulsePresenceModal = function(e) {
  if (e && typeof e.preventDefault === 'function') e.preventDefault();
  const breathTarget = document.getElementById('box-breathing-section') || document.querySelector('.box-breathing-container') || document.getElementById('remember');
  if (breathTarget) {
    breathTarget.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
};


/* ========================================================
   THE SANCTUARY GREENROOM (SPEAKEASY & COMMUNITY MIC)
   ======================================================== */

(function() {
  // 1. Knock System State
  let knockCount = 0;
  let knockTimer = null;
  let activeTab = 'wheel';

  // 2. Play wooden knock tone using Web Audio
  function playWoodenKnock(pitchMultiplier = 1.0) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(380 * pitchMultiplier, ctx.currentTime);

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140 * pitchMultiplier, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(45 * pitchMultiplier, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.14);
    } catch (e) {
      console.warn('Knock audio suppressed:', e);
    }
  }

  // 3. Play needle drop crackle sound
  function playNeedleDrop() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const bufferSize = ctx.sampleRate * 0.45;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        const t = i / ctx.sampleRate;
        const pop = Math.random() > 0.985 ? (Math.random() * 0.4 - 0.2) : 0;
        data[i] = (Math.random() * 0.03 - 0.015 + pop) * (1 - t / 0.45);
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.08, ctx.currentTime);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      noise.start();
    } catch (e) {}
  }

  
  // =========================================================================
  // SACRED HEALING FREQUENCY BELLS (432Hz • 528Hz • CATHEDRAL TOLL)
  // =========================================================================
  function playHealingBellKnock(stage = 1) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      const masterGain = ctx.createGain();
      masterGain.connect(ctx.destination);

      if (stage === 1) {
        // 🌿 KNOCK 1: 432 Hz Root / Grounding Bronze Bell
        masterGain.gain.setValueAtTime(0.001, now);
        masterGain.gain.linearRampToValueAtTime(0.38, now + 0.012);
        masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

        const partials = [
          { f: 216.0, g: 0.35, d: 3.2 },
          { f: 432.0, g: 0.60, d: 2.8 },
          { f: 864.0, g: 0.25, d: 2.0 },
          { f: 1296.0, g: 0.15, d: 1.4 },
          { f: 1728.0, g: 0.08, d: 0.9 }
        ];

        partials.forEach(p => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(p.f, now);
          g.gain.setValueAtTime(p.g, now);
          g.gain.exponentialRampToValueAtTime(0.0001, now + p.d);
          osc.connect(g);
          g.connect(masterGain);
          osc.start(now);
          osc.stop(now + p.d + 0.05);
        });

      } else if (stage === 2) {
        // ✨ KNOCK 2: 528 Hz Heart / Miracle Transformation Silver Bell
        masterGain.gain.setValueAtTime(0.001, now);
        masterGain.gain.linearRampToValueAtTime(0.42, now + 0.012);
        masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);

        const partials = [
          { f: 264.0, g: 0.30, d: 3.8 },
          { f: 528.0, g: 0.65, d: 3.4 },
          { f: 1056.0, g: 0.30, d: 2.4 },
          { f: 1584.0, g: 0.18, d: 1.6 },
          { f: 2112.0, g: 0.10, d: 1.0 }
        ];

        partials.forEach(p => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(p.f + 0.6, now);
          g.gain.setValueAtTime(p.g, now);
          g.gain.exponentialRampToValueAtTime(0.0001, now + p.d);
          osc.connect(g);
          g.connect(masterGain);
          osc.start(now);
          osc.stop(now + p.d + 0.05);
        });

      } else {
        // 🔔 KNOCK 3: Resounding Cathedral Sanctuary Bell (Notre Dame Cathedral Toll)
        masterGain.gain.setValueAtTime(0.001, now);
        masterGain.gain.linearRampToValueAtTime(0.55, now + 0.02);
        masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 6.0);

        const partials = [
          { f: 108.0, g: 0.70, d: 5.8 },
          { f: 216.0, g: 0.45, d: 5.0 },
          { f: 432.0, g: 0.50, d: 4.4 },
          { f: 648.0, g: 0.25, d: 3.6 },
          { f: 864.0, g: 0.20, d: 3.0 },
          { f: 963.0, g: 0.18, d: 2.4 },
          { f: 1296.0, g: 0.12, d: 1.8 }
        ];

        partials.forEach((p, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          const detune = (idx % 2 === 0 ? 0.8 : -0.8);
          osc.type = 'sine';
          osc.frequency.setValueAtTime(p.f + detune, now);
          g.gain.setValueAtTime(p.g, now);
          g.gain.exponentialRampToValueAtTime(0.0001, now + p.d);
          osc.connect(g);
          g.connect(masterGain);
          osc.start(now);
          osc.stop(now + p.d + 0.05);
        });

        // Clapper strike transient
        const bufferSize = Math.floor(ctx.sampleRate * 0.04);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.008));
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const noiseFilter = ctx.createBiquadFilter();
        noiseFilter.type = 'bandpass';
        noiseFilter.frequency.setValueAtTime(1050, now);
        noiseFilter.Q.setValueAtTime(2.5, now);
        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.20, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        noise.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(masterGain);
        noise.start(now);
      }

      // Visual Bell Resonance Shockwave on Medallions
      const targets = document.querySelectorAll('.hero-emblem, .nav-emblem, .hero-emblem-ring, .hero-emblem-halo');
      targets.forEach(el => {
        el.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), filter 0.4s ease';
        el.style.transform = stage === 3 ? 'scale(1.18)' : 'scale(1.08)';
        el.style.filter = stage === 3 
          ? 'drop-shadow(0 0 30px rgba(248, 217, 140, 1)) brightness(1.3)' 
          : 'drop-shadow(0 0 16px rgba(197, 154, 63, 0.8)) brightness(1.15)';
        setTimeout(() => {
          el.style.transform = '';
          el.style.filter = '';
        }, stage === 3 ? 1000 : 500);
      });

    } catch (err) {
      console.warn('[HealingBell] Audio error:', err);
    }
  }

  // 4. Handle Knock on Nav Key Badge
  // 4. Handle Knock on Medallion or Nav Key Badge (Healing Frequency Bells)
  window.handleSpeakeasyKnock = function(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();

    knockCount++;
    const counterEl = document.getElementById('speakeasyKnockCounter');
    
    // Clear reset timer
    if (knockTimer) clearTimeout(knockTimer);
    knockTimer = setTimeout(() => {
      knockCount = 0;
      if (counterEl) counterEl.textContent = '✦';
    }, 4500);

    // Visual & Healing Frequency Bell Audio Feedback
    if (knockCount === 1) {
      playHealingBellKnock(1);
      if (counterEl) counterEl.textContent = '1/3';
      showKnockToast('🔔 432 Hz Sanctuary Bell (Knock 1/3) — Grounding & Presence');
    } else if (knockCount === 2) {
      playHealingBellKnock(2);
      if (counterEl) counterEl.textContent = '2/3';
      showKnockToast('✨ 528 Hz Healing Bell (Knock 2/3) — Transformation & Harmony');
    } else if (knockCount >= 3) {
      playHealingBellKnock(3);
      if (counterEl) counterEl.textContent = '🔓';
      showKnockToast('🕊️ Cathedral Sanctuary Bell Tolls... Door Unlocked! Welcome Backstage.');
      knockCount = 0;
      setTimeout(() => {
        if (counterEl) counterEl.textContent = '✦';
        openSpeakeasyModal();
      }, 450);
    }
  };

  function showKnockToast(msg) {
    const existing = document.querySelector('.speakeasy-knock-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'speakeasy-knock-toast';
    toast.textContent = msg;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-10px)';
      setTimeout(() => toast.remove(), 320);
    }, 1800);
  }

  // 5. Open / Close Speakeasy Modal
  window.openSpeakeasyModal = function(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    const modal = document.getElementById('speakeasyModal');
    if (!modal) {
      window.location.href = 'community-hub.html?unlock=greenroom#greenroom-vault';
      return;
    }
    
    playNeedleDrop();
    modal.style.display = 'flex';
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // Open directly to the Secret Raffle Wheel at the front of the Secret Clubhouse
    switchSpeakeasyTab('wheel');

    // Initialize Guestbook on first open
    renderGuestbook();
  };

  window.closeSpeakeasyModal = function() {
    const modal = document.getElementById('speakeasyModal');
    if (!modal) return;
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    // Stop playback when closed to be respectful
    stopGreenroomAudio();
  };

  // Close on Escape or Backdrop Click
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const modal = document.getElementById('speakeasyModal');
      if (modal && modal.style.display !== 'none') {
        closeSpeakeasyModal();
      }
    }
  });

  document.addEventListener('click', (e) => {
    const modal = document.getElementById('speakeasyModal');
    if (modal && e.target === modal) {
      closeSpeakeasyModal();
    }
  });

  // 6. Tab Switching
  window.switchSpeakeasyTab = function(tabName) {
    activeTab = tabName;
    const tabs = ['wheel', 'elixir', 'vinyl', 'mic'];
    tabs.forEach(t => {
      const btn = document.getElementById('tabBtn' + t.charAt(0).toUpperCase() + t.slice(1));
      const pane = document.getElementById('tabPane' + t.charAt(0).toUpperCase() + t.slice(1));
      if (btn) btn.classList.toggle('active', t === tabName);
      if (pane) {
        pane.style.display = t === tabName ? (t === 'vinyl' || t === 'wheel' ? 'flex' : 'block') : 'none';
        pane.classList.toggle('active', t === tabName);
      }
    });
    if (tabName === 'wheel' && window.sanctuaryRaffleWheel && window.sanctuaryRaffleWheel.initWheelCanvas) {
      setTimeout(() => window.sanctuaryRaffleWheel.initWheelCanvas(), 60);
    }
  };

  // 6b. Secret Clubhouse Elixir Bar & Living Room Prompts
  const CLUBHOUSE_ELIXIRS = {
    hibiscus: {
      icon: '🌺',
      title: 'Hibiscus & Ginger Glow',
      note: 'Crisp ruby hibiscus steeped with warm ginger root, cardamom, and raw orange peel.',
      prompt: '"What is one thing in your life right now that deserves your warmth?"'
    },
    chamomile: {
      icon: '🍯',
      title: 'Chamomile Honey Mist',
      note: 'Sun-dried chamomile blossoms swirled with wildflower honey and steamed oat milk.',
      prompt: '"If you didn’t have to rush anything tonight, what would you notice first?"'
    },
    cedar: {
      icon: '🌲',
      title: 'Smoked Cedar & Bergamot',
      note: 'Earl Grey bergamot over toasted cedarwood bitters and a twist of charred lemon.',
      prompt: '"Where in your story do you already feel deeply rooted?"'
    },
    matcha: {
      icon: '🍵',
      title: 'Lavender Matcha Tonic',
      note: 'Ceremonial stone-ground green tea whisked with culinary lavender and sparkling spring water.',
      prompt: '"What creative spark has been quietly tapping on your shoulder lately?"'
    }
  };

  window.pourClubhouseElixir = function(key, btnEl) {
    const item = CLUBHOUSE_ELIXIRS[key] || CLUBHOUSE_ELIXIRS.hibiscus;
    document.querySelectorAll('.elixir-card-btn').forEach(b => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');

    const card = document.getElementById('elixirServingCard');
    const iconEl = document.getElementById('elixirServingIcon');
    const titleEl = document.getElementById('elixirServingTitle');
    const noteEl = document.getElementById('elixirServingNote');
    const promptEl = document.getElementById('elixirServingPrompt');

    if (iconEl) iconEl.textContent = item.icon;
    if (titleEl) titleEl.textContent = item.title;
    if (noteEl) noteEl.textContent = item.note;
    if (promptEl) promptEl.textContent = item.prompt;
    if (card) card.style.display = 'block';

    try { localStorage.setItem('sanctuary_clubhouse_elixir', key); } catch (_) {}
    if (typeof playHarmonicTone === 'function') playHarmonicTone(528, 0.5, 0.02);
    if (typeof showToast === 'function') showToast(`${item.icon} Poured ${item.title} — take a slow sip.`);
  };

  window.selectClubhousePrompt = function(promptPrefix) {
    const form = document.getElementById('textWhisperForm');
    const input = document.getElementById('textWhisperInput');
    const btn = document.getElementById('btnOpenTextWhisper');
    if (form && form.style.display === 'none') {
      form.style.display = 'flex';
      if (btn) btn.classList.add('active');
    }
    if (input) {
      input.value = promptPrefix;
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
  };

  // 7. Greenroom Web Audio Synthesis Engine (3 Tracks)
  const TRACKS = [
    {
      title: "Midnight Embers & 432Hz Dusk",
      credits: "Acoustic Guitar, Fire Cracks & Grounding Harmonics • Live Session",
      badge: "NOW PLAYING • TRACK 01",
      notes: [146.83, 220.00, 293.66, 369.99, 440.00, 554.37, 587.33] // D-Major pentatonic acoustic guitar arpeggios
    },
    {
      title: "Rain on MacArthur & Cello",
      credits: "C2/G2 Drone, Singing Bowls & Evening Rain • Live Session",
      badge: "NOW PLAYING • TRACK 02",
      notes: [65.41, 98.00, 130.81, 196.00, 261.63, 392.00] // Deep cello resonance
    },
    {
      title: "Sanctuary Exhale & Chimes",
      credits: "4-4 Somatic Breath Cycle & Bamboo Windchimes • Live Session",
      badge: "NOW PLAYING • TRACK 03",
      notes: [659.25, 783.99, 880.00, 987.77, 1174.66, 1318.51] // Pentatonic chimes
    }
  ];

  let currentTrackIdx = 0;
  let isPlaying = false;
  let audioCtx = null;
  let masterGain = null;
  let synthInterval = null;
  let noiseNode = null;

  function initAudioCtx() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContext();
      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(0.12, audioCtx.currentTime);
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  // Play a single warm synthesized guitar or chime pluck
  function playSynthPluck(freq, decay = 1.6) {
    if (!audioCtx || !isPlaying) return;
    try {
      const osc = audioCtx.createOscillator();
      const oscGain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();

      // Pluck timbre
      osc.type = currentTrackIdx === 1 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(currentTrackIdx === 1 ? 260 : 780, audioCtx.currentTime);

      const now = audioCtx.currentTime;
      oscGain.gain.setValueAtTime(0.001, now);
      oscGain.gain.linearRampToValueAtTime(0.06, now + 0.015);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

      osc.connect(filter);
      filter.connect(oscGain);
      oscGain.connect(masterGain);

      osc.start(now);
      osc.stop(now + decay);
    } catch (e) {}
  }

  // Start the background ambient crackle/rain texture
  function startAmbientTexture() {
    if (!audioCtx) return;
    try {
      const bufferSize = audioCtx.sampleRate * 2;
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        // Soft pink noise with warm random pops
        const pop = Math.random() > 0.992 ? (Math.random() * 0.15 - 0.075) : 0;
        data[i] = (Math.random() * 0.02 - 0.01) + pop;
      }

      noiseNode = audioCtx.createBufferSource();
      noiseNode.buffer = buffer;
      noiseNode.loop = true;

      const noiseFilter = audioCtx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(currentTrackIdx === 1 ? 800 : 1400, audioCtx.currentTime);

      const noiseGain = audioCtx.createGain();
      noiseGain.gain.setValueAtTime(0.025, audioCtx.currentTime);

      noiseNode.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(masterGain);

      noiseNode.start();
    } catch (e) {}
  }

  function startGreenroomAudio() {
    initAudioCtx();
    isPlaying = true;
    startAmbientTexture();

    const track = TRACKS[currentTrackIdx];
    let noteStep = 0;

    // Pattern arpeggiator
    synthInterval = setInterval(() => {
      if (!isPlaying) return;
      const freq = track.notes[noteStep % track.notes.length];
      playSynthPluck(freq, currentTrackIdx === 2 ? 2.5 : 1.8);
      noteStep++;
    }, currentTrackIdx === 1 ? 950 : (currentTrackIdx === 2 ? 1400 : 480));

    // UI Updates
    updateVinylUI(true);
  }

  function stopGreenroomAudio() {
    isPlaying = false;
    if (synthInterval) clearInterval(synthInterval);
    if (noiseNode) {
      try { noiseNode.stop(); } catch (e) {}
      noiseNode = null;
    }
    updateVinylUI(false);
  }

  window.toggleGreenroomPlayback = function() {
    if (isPlaying) {
      stopGreenroomAudio();
    } else {
      startGreenroomAudio();
    }
  };

  function updateVinylUI(playing) {
    const disc = document.getElementById('speakeasyVinylDisc');
    const arm = document.getElementById('speakeasyToneArm');
    const playIcon = document.getElementById('speakeasyPlayIcon');

    if (disc) disc.classList.toggle('spinning', playing);
    if (arm) arm.classList.toggle('playing', playing);
    if (playIcon) playIcon.textContent = playing ? '⏸' : '▶';
  }

  window.selectGreenroomTrack = function(idx) {
    currentTrackIdx = idx;
    const track = TRACKS[idx];

    // Update track display
    const titleEl = document.getElementById('speakeasyTrackTitle');
    const creditsEl = document.getElementById('speakeasyTrackCredits');
    const badgeEl = document.getElementById('speakeasyTrackBadge');

    if (titleEl) titleEl.textContent = track.title;
    if (creditsEl) creditsEl.textContent = track.credits;
    if (badgeEl) badgeEl.textContent = track.badge;

    // Update Pill Buttons
    for (let i = 0; i < TRACKS.length; i++) {
      const btn = document.getElementById('btnTrack' + i);
      if (btn) btn.classList.toggle('active', i === idx);
    }

    if (isPlaying) {
      stopGreenroomAudio();
      startGreenroomAudio();
    }
  };

  window.prevGreenroomTrack = function() {
    const nextIdx = (currentTrackIdx - 1 + TRACKS.length) % TRACKS.length;
    selectGreenroomTrack(nextIdx);
  };

  window.nextGreenroomTrack = function() {
    const nextIdx = (currentTrackIdx + 1) % TRACKS.length;
    selectGreenroomTrack(nextIdx);
  };

  // 8. "Pass the Mic" Voice Recorder Logic
  let mediaRecorder = null;
  let audioChunks = [];
  let recordTimerInterval = null;
  let recordedBlobUrl = null;

  window.toggleVoiceRecording = async function() {
    const recordBtn = document.getElementById('btnStartVoiceRecord');
    const activeBar = document.getElementById('voiceRecordingActiveBar');
    const timerEl = document.getElementById('recordingTimer');

    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunks = [];
      mediaRecorder = new MediaRecorder(stream);

      mediaRecorder.ondataavailable = e => {
        if (e.data.size > 0) audioChunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        clearInterval(recordTimerInterval);
        if (activeBar) activeBar.style.display = 'none';
        if (recordBtn) {
          recordBtn.style.display = 'inline-flex';
          const label = document.getElementById('voiceRecordLabel');
          if (label) label.textContent = 'Record 10s Voice Note';
        }
        
        const blob = new Blob(audioChunks, { type: 'audio/webm' });
        recordedBlobUrl = URL.createObjectURL(blob);
        
        // Show preview card
        const previewCard = document.getElementById('voicePreviewCard');
        if (previewCard) previewCard.style.display = 'block';

        // Stop all tracks to release microphone
        stream.getTracks().forEach(t => t.stop());
      };

      mediaRecorder.start();
      if (recordBtn) recordBtn.style.display = 'none';
      if (activeBar) activeBar.style.display = 'flex';

      let secondsLeft = 10;
      if (timerEl) timerEl.textContent = '0:10';
      recordTimerInterval = setInterval(() => {
        secondsLeft--;
        if (timerEl) timerEl.textContent = '0:0' + secondsLeft;
        if (secondsLeft <= 0) {
          if (mediaRecorder && mediaRecorder.state === 'recording') {
            mediaRecorder.stop();
          }
        }
      }, 1000);

    } catch (err) {
      console.warn('Microphone unavailable, switching to written whisper:', err);
      toggleTextWhisperForm();
    }
  };

  window.playVoicePreview = function() {
    if (!recordedBlobUrl) return;
    const audio = new Audio(recordedBlobUrl);
    audio.play();
  };

  window.discardVoiceRecording = function() {
    recordedBlobUrl = null;
    const previewCard = document.getElementById('voicePreviewCard');
    if (previewCard) previewCard.style.display = 'none';
    const recordBtn = document.getElementById('btnStartVoiceRecord');
    if (recordBtn) recordBtn.style.display = 'inline-flex';
  };

  window.saveVoiceNoteToGuestbook = function() {
    if (!recordedBlobUrl) return;
    addWhisperToGuestbook({
      id: 'voice_' + Date.now(),
      author: 'A Backstage Soul • Voice Keepsake',
      text: '🎙️ [10-Second Voice Keepsake Recorded Live]',
      time: 'Just now',
      isVoice: true,
      audioUrl: recordedBlobUrl,
      warmth: 1
    });

    discardVoiceRecording();
    showWhisperToast('✓ Your voice note is now live in the Greenroom Hearth!');
  };

  // Written Whisper Form Toggle
  window.toggleTextWhisperForm = function() {
    const form = document.getElementById('textWhisperForm');
    if (!form) return;
    form.style.display = form.style.display === 'none' ? 'block' : 'none';
    if (form.style.display === 'block') {
      const input = document.getElementById('textWhisperInput');
      if (input) input.focus();
    }
  };

  window.submitTextWhisper = function() {
    const textEl = document.getElementById('textWhisperInput');
    const authorEl = document.getElementById('textWhisperAuthor');
    if (!textEl) return;

    const text = textEl.value.trim();
    if (!text) return;
    const author = (authorEl && authorEl.value.trim()) || 'A Gentle Soul • Greenroom';

    addWhisperToGuestbook({
      id: 'text_' + Date.now(),
      author: author,
      text: text,
      time: 'Just now',
      isVoice: false,
      warmth: 1
    });

    textEl.value = '';
    if (authorEl) authorEl.value = '';
    document.getElementById('textWhisperForm').style.display = 'none';
    showWhisperToast('✓ Your note was pinned to the Sanctuary Greenroom!');
  };

  function showWhisperToast(msg) {
    const toast = document.getElementById('whisperToast');
    if (toast) {
      toast.textContent = msg;
      toast.style.display = 'block';
      setTimeout(() => { toast.style.display = 'none'; }, 3400);
    }
  }

  // 9. Guestbook Management & LocalStorage
  const DEFAULT_WHISPERS = [
    { id: 'w1', author: 'Elena S. • Orange County', text: 'Breathe in permission, exhale comparison. You are right on time.', time: '2 hours ago', warmth: 14 },
    { id: 'w2', author: 'Marcus • Irvine', text: 'Tonight was the first time in years I read my poetry out loud without shaking. Thank you for this space.', time: 'Yesterday', warmth: 28 },
    { id: 'w3', author: 'Jordan • Santa Ana', text: "To whoever is listening late tonight: you don't have to carry the whole mountain. Rest your spirit.", time: '2 days ago', warmth: 35 }
  ];

  function getStoredWhispers() {
    try {
      const data = localStorage.getItem('sanctuary_greenroom_guestbook');
      return data ? JSON.parse(data) : DEFAULT_WHISPERS;
    } catch (e) {
      return DEFAULT_WHISPERS;
    }
  }

  function addWhisperToGuestbook(item) {
    const list = getStoredWhispers();
    list.unshift(item);
    try {
      localStorage.setItem('sanctuary_greenroom_guestbook', JSON.stringify(list));
    } catch (e) {}
    renderGuestbook();
  }

  function renderGuestbook() {
    const container = document.getElementById('guestbookCardsList');
    if (!container) return;
    const whispers = getStoredWhispers();

    container.innerHTML = whispers.map((w, index) => {
      return `
        <div class="guestbook-card" id="whisperCard_${w.id}">
          <p class="guestbook-card-quote">"${escapeHtml(w.text)}"</p>
          <div class="guestbook-card-meta">
            <span><strong>${escapeHtml(w.author)}</strong> • ${w.time}</span>
            <button type="button" class="guestbook-warmth-btn" onclick="sendWarmthToWhisper('${w.id}')">
              <span>🕯️</span> <span id="warmthCount_${w.id}">${w.warmth || 1}</span>
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  window.sendWarmthToWhisper = function(id) {
    const countEl = document.getElementById('warmthCount_' + id);
    if (countEl) {
      let count = parseInt(countEl.textContent, 10) || 1;
      countEl.textContent = count + 1;
      playWoodenKnock(1.8); // Gentle harmonic pop
    }
  };

  function escapeHtml(str) {
    return (str || '').replace(/[&<>"']/g, function(m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  // 10. Instagram Story Snapshot for Backstage Pass
  window.openBackstagePassSnapshot = function(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    window.currentStoryData = {
      badge: "✦ VIP BACKSTAGE GREENROOM PASS ✦",
      quote: "You have arrived. Unhurried voices, raw acoustics, and late-night community poetry recorded live at Our Sanctuary Clubhouse.",
      source: `— All-Access Pass #0842 • Admitted on ${today} • innersanctuarywellnessfoundation.org`,
      filename: "inner-sanctuary-backstage-pass.png"
    };

    if (typeof renderAndShowStoryModal === 'function') {
      renderAndShowStoryModal();
    }
  };

  // Copy Speakeasy Invite Link
  window.copySpeakeasyInviteLink = function() {
    const url = window.location.origin + window.location.pathname + '#greenroom';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => {
        showInviteToast();
      }).catch(() => fallbackCopy(url));
    } else {
      fallbackCopy(url);
    }
  };

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showInviteToast();
  }

  function showInviteToast() {
    const toast = document.getElementById('inviteToast');
    if (toast) {
      toast.style.display = 'block';
      setTimeout(() => { toast.style.display = 'none'; }, 3200);
    }
  }

  // 11. Check URL Hash on Load for Direct Link
  if (window.location.hash === '#greenroom' || window.location.search.includes('greenroom=1')) {
    setTimeout(() => {
      openSpeakeasyModal();
    }, 600);
  }

  /* ==========================================================================
     12. THE HEARTH MIRROR (GEMINI WISDOM COMPANION)
     ========================================================================== */
  function initHearthMirror() {
    const hearthPortal = document.getElementById('hearth-mirror-portal');
    if (!hearthPortal) return;

    const inputArea = document.getElementById('hearthReflectionInput');
    const btnReceive = document.getElementById('btnReceiveReflection');
    const btnChime432 = document.getElementById('btnChime432');
    const btnChime528 = document.getElementById('btnChime528');
    const pillBtns = document.querySelectorAll('.hearth-pill-btn');
    const resultBox = document.getElementById('hearthReflectionResult');
    const resultTag = document.getElementById('hearthResultTag');
    const resultQuote = document.getElementById('hearthResultQuote');
    const resultPractice = document.getElementById('hearthResultPractice');
    const btnText = document.getElementById('hearthBtnText');
    const btnSpinner = document.getElementById('hearthBtnSpinner');

    let selectedEmotion = 'seeking-peace';

    const reflectionsDatabase = {
      'overwhelmed': {
        tag: 'Release & Soften',
        quote: '"You have been carrying the sky on your shoulders today. Let this breath belong only to you. You do not have to fix everything right this second. Soften your jaw, drop your hands, and let the room hold you."',
        practice: '🌿 Grounding Micro-Practice: Unclench your teeth, place one hand on your heart, and take 3 slow breaths with the Living Breath Orb above.'
      },
      'heavy-heart': {
        tag: 'Gentle Witness',
        quote: '"Grief and heaviness are sacred messengers—they show how deeply you love and feel. You don’t have to rush past this moment or explain it to anyone. In our circle, every heavy heart is met with warmth and belonging."',
        practice: '🌿 Grounding Micro-Practice: Inhale for 4 seconds, gently affirm \"I am here\", and exhale for 8 seconds. You are never alone in what you feel.'
      },
      'seeking-peace': {
        tag: 'Unhurried Presence',
        quote: '"Peace is not the absence of noise; it is the quiet room you build inside yourself in the middle of it all. Pause. Breathe. Remember who you are when the demands of the world fade away."',
        practice: '🌿 Grounding Micro-Practice: Listen closely to the 432 Hz bronze bell tone until it completely melts into silence.'
      },
      'creative-spark': {
        tag: 'Honor Your Voice',
        quote: '"That subtle inner tug is your soul asking to play. Whether it is two lines of poetry, a hummingbird melody, or an honest conversation—your truth deserves to take up space. Bring it to the hearth."',
        practice: '🌿 Grounding Micro-Practice: Jot down the first 3 honest words that come to your mind without editing them. That is your poem for today.'
      },
      'lonely': {
        tag: 'Sacred Belonging',
        quote: '"Isolation is a trick of the mind. Underneath the surface, we are all navigating the same tender human experience. The journey home to yourself was never meant to be walked alone."',
        practice: '🌿 Grounding Micro-Practice: Look outside at the open sky or a living leaf. Connect with the breath shared by all of us.'
      },
      'grateful': {
        tag: 'Living Abundance',
        quote: '"Gratitude turns what we have into enough. In honoring this moment of sweetness, you water the seeds of peace for everyone who crosses your path today. As within, so without."',
        practice: '🌿 Grounding Micro-Practice: Send a silent blessing of gratitude to someone who held space for you when you needed it most.'
      }
    };

    // Emotion Pill Selection
    pillBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        pillBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedEmotion = btn.getAttribute('data-emotion') || 'seeking-peace';
        
        const emotionLabel = btn.innerText.replace(/[^\w\s]/gi, '').trim();
        inputArea.setAttribute('placeholder', `Exploring "${emotionLabel}"... Add your own words or tap "Receive Hearth Reflection"`);
      });
    });

    // 432 Hz Bell Button
    if (btnChime432) {
      btnChime432.addEventListener('click', () => {
        playHealingBellKnock(1);
      });
    }

    // 528 Hz Bell Button
    if (btnChime528) {
      btnChime528.addEventListener('click', () => {
        playHealingBellKnock(2);
      });
    }

    // Receive Reflection Handler
    if (btnReceive) {
      btnReceive.addEventListener('click', async () => {
        const userText = (inputArea.value || '').trim();

        btnSpinner.style.display = 'inline-block';
        btnText.innerText = 'Listening to the Hearth...';
        btnReceive.disabled = true;

        // Play 432 Hz grounding chime on reflection request
        playHealingBellKnock(1);

        try {
          const apiKey = window.GEMINI_API_KEY || localStorage.getItem('gemini_api_key');
          let customReflection = null;

          if (apiKey && userText.length > 5) {
            try {
              const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  contents: [{
                    parts: [{
                      text: `You are the compassionate Hearth Keeper of Inner Sanctuary Wellness Foundation (IRS 501(c)(3)).
Our pillars: Pause. Breathe. Remember. Come home to yourself. Threefold method: Tune In (witness yourself), Express (honor your voice), Connect (experience belonging).
The visitor shares: "${userText}".
Provide a deeply compassionate, grounded 2-3 sentence reflection. Never use clinical medical jargon or robot corporate platitudes. Address them with warmth, poetic presence, and unhurried calm. Remind them they are worthy of rest and belonging. End with one gentle grounding action.`
                    }]
                  }]
                })
              });
              const data = await response.json();
              if (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0].text) {
                customReflection = data.candidates[0].content.parts[0].text.trim();
              }
            } catch (err) {
              console.warn('Gemini API fetch fallback to curated wisdom:', err);
            }
          }

          // Unhurried thoughtful pause (700ms)
          await new Promise(r => setTimeout(r, 700));

          if (customReflection) {
            resultTag.innerText = 'Gemini Reflection Spark';
            resultQuote.innerText = `"${customReflection}"`;
            resultPractice.innerHTML = '<strong>🌿 Grounding Micro-Practice:</strong> Take 3 conscious breaths with the Living Breath Orb above. As within, so without.';
          } else {
            const data = reflectionsDatabase[selectedEmotion] || reflectionsDatabase['seeking-peace'];
            resultTag.innerText = data.tag;
            resultQuote.innerText = data.quote;
            resultPractice.innerHTML = data.practice;
          }

          resultBox.style.display = 'block';
          resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        } catch (e) {
          console.error(e);
        } finally {
          btnSpinner.style.display = 'none';
          btnText.innerText = '✦ Receive Hearth Reflection';
          btnReceive.disabled = false;
        }
      });
    }
  }

  initHearthMirror();

  /* ==========================================================================
     13. LIVING TWILIGHT CONSTELLATION (ATMOSPHERIC BACKGROUND)
     ========================================================================== */
  function initTwilightConstellation() {
    const canvas = document.getElementById('twilightConstellationCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let animationId = null;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    // 36 Ambient Living Stars & Hearth Embers
    const STAR_COUNT = 36;
    const stars = [];
    const colors = ['#FFFDF7', '#FCE6A2', '#C59A3F', '#E2C275'];

    for (let i = 0; i < STAR_COUNT; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.6 + 0.8,
        vx: (Math.random() - 0.5) * 0.15,
        vy: -Math.random() * 0.18 - 0.04, // Gentle upward drifting hearth breath
        baseAlpha: Math.random() * 0.45 + 0.35,
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: Math.random() * 0.02 + 0.012,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }

    function render() {
      ctx.clearRect(0, 0, width, height);

      // Connective subtle constellation lines
      for (let i = 0; i < stars.length; i++) {
        for (let j = i + 1; j < stars.length; j++) {
          const dx = stars[i].x - stars[j].x;
          const dy = stars[i].y - stars[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 90) {
            const lineAlpha = (1 - dist / 90) * 0.16;
            ctx.strokeStyle = `rgba(197, 154, 63, ${lineAlpha})`;
            ctx.lineWidth = 0.75;
            ctx.beginPath();
            ctx.moveTo(stars[i].x, stars[i].y);
            ctx.lineTo(stars[j].x, stars[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw and update stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.x += s.vx;
        s.y += s.vy;
        s.phase += s.phaseSpeed;

        // Loop boundaries
        if (s.y < -10) s.y = height + 10;
        if (s.x < -10) s.x = width + 10;
        if (s.x > width + 10) s.x = -10;

        const currentAlpha = s.baseAlpha + Math.sin(s.phase) * 0.28;
        const clampedAlpha = Math.max(0.1, Math.min(1.0, currentAlpha));

        ctx.save();
        ctx.shadowBlur = 8;
        ctx.shadowColor = 'rgba(197, 154, 63, 0.4)';
        ctx.globalAlpha = clampedAlpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animationId = requestAnimationFrame(render);
    }

    // Pause animation when tab is not active to save battery/CPU
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (animationId) cancelAnimationFrame(animationId);
      } else {
        animationId = requestAnimationFrame(render);
      }
    });

    animationId = requestAnimationFrame(render);
  }

  initTwilightConstellation();

  /* ==========================================================================
     14. DIGITAL LABYRINTH MODAL CONTROLLER
     ========================================================================== */
  function initLabyrinthModal() {
    const modal = document.getElementById('labyrinthModal');
    const btnOpen = document.getElementById('btnOpenLabyrinth');
    const btnClose = document.getElementById('btnCloseLabyrinthModal');
    const travelerOrb = document.getElementById('modalTravelerOrb');
    const guidePath = document.getElementById('modalGuidePath');
    const thresholdBadge = document.getElementById('modalThresholdBadge');
    const thresholdQuote = document.getElementById('modalThresholdQuote');
    const btnAutoWalk = document.getElementById('btnModalAutoWalk');
    const btnChime528 = document.getElementById('btnModalChime528');
    const centerHearth = document.getElementById('modalCenterHearth');
    const labyrinthSvg = document.getElementById('modalLabyrinthSvg');

    if (!modal || !btnOpen) return;

    let isAutoWalking = false;
    let walkProgress = 0;
    let animId = null;
    let pathLength = 0;

    const thresholds = [
      { p: 0.0, badge: 'Threshold 1 • The Entry Gate', quote: '"Leave behind what you have been carrying outside the gate. Soften your jaw and let the room hold you."' },
      { p: 0.35, badge: 'Threshold 2 • The Turn Inward', quote: '"Notice the breath moving through you right now. There is nowhere else you need to be."' },
      { p: 0.70, badge: 'Threshold 3 • The Surrender', quote: '"You are safe to release the noise of the world. Peace is not found—it is remembered."' },
      { p: 0.96, badge: 'Threshold 4 • The Hearth Center', quote: '"You have arrived at the center of yourself. As within, so without."' }
    ];

    function updateTraveler(prg) {
      if (!guidePath) return;
      if (!pathLength) pathLength = guidePath.getTotalLength();
      const clamped = Math.max(0, Math.min(1, prg));
      const pt = guidePath.getPointAtLength(clamped * pathLength);
      travelerOrb.setAttribute('cx', pt.x);
      travelerOrb.setAttribute('cy', pt.y);

      let cur = thresholds[0];
      for (const t of thresholds) {
        if (clamped >= t.p) cur = t;
      }
      thresholdBadge.textContent = cur.badge;
      thresholdQuote.textContent = cur.quote;

      if (clamped >= 0.97) {
        playHealingBellKnock(2); // 528 Hz Silver chime
      }
    }

    function openModal() {
      modal.style.display = 'flex';
      playHealingBellKnock(1); // 432 Hz Bronze entrance chime
      setTimeout(() => {
        if (guidePath) pathLength = guidePath.getTotalLength();
        updateTraveler(0);
      }, 50);
    }

    function closeModal() {
      modal.style.display = 'none';
      if (isAutoWalking) {
        isAutoWalking = false;
        if (animId) cancelAnimationFrame(animId);
        btnAutoWalk.textContent = '▶ Begin Guided Walk';
      }
    }

    btnOpen.addEventListener('click', openModal);
    if (btnClose) btnClose.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    // Auto Walk
    btnAutoWalk.addEventListener('click', () => {
      if (walkProgress >= 1) walkProgress = 0;
      if (isAutoWalking) {
        isAutoWalking = false;
        btnAutoWalk.textContent = '▶ Resume Walk';
        if (animId) cancelAnimationFrame(animId);
      } else {
        isAutoWalking = true;
        btnAutoWalk.textContent = '⏸ Pause Walk';
        playHealingBellKnock(1);
        const duration = 20000;
        let start = null;
        const initial = walkProgress;

        function step(ts) {
          if (!start) start = ts;
          const el = ts - start;
          walkProgress = initial + (el / duration);
          if (walkProgress >= 1) {
            walkProgress = 1;
            updateTraveler(1);
            isAutoWalking = false;
            btnAutoWalk.textContent = '↺ Walk Again';
            return;
          }
          updateTraveler(walkProgress);
          if (isAutoWalking) animId = requestAnimationFrame(step);
        }
        animId = requestAnimationFrame(step);
      }
    });

    if (btnChime528) {
      btnChime528.addEventListener('click', () => playHealingBellKnock(2));
    }
    if (centerHearth) {
      centerHearth.addEventListener('click', () => {
        walkProgress = 1;
        updateTraveler(1);
      });
    }

    // Touch & Mouse Dragging on SVG
    let isDragging = false;
    function handleMove(e) {
      if (!isDragging || !guidePath) return;
      const rect = labyrinthSvg.getBoundingClientRect();
      const cx = e.clientX || (e.touches && e.touches[0].clientX);
      const cy = e.clientY || (e.touches && e.touches[0].clientY);
      if (!cx || !cy) return;

      const svgX = ((cx - rect.left) / rect.width) * 320;
      const svgY = ((cy - rect.top) / rect.height) * 320;

      if (!pathLength) pathLength = guidePath.getTotalLength();
      let bestDist = Infinity;
      let bestP = walkProgress;
      for (let i = 0; i <= 50; i++) {
        const prg = i / 50;
        const pt = guidePath.getPointAtLength(prg * pathLength);
        const dist = (pt.x - svgX) ** 2 + (pt.y - svgY) ** 2;
        if (dist < bestDist) {
          bestDist = dist;
          bestP = prg;
        }
      }
      if (bestDist < 1400) {
        walkProgress = bestP;
        updateTraveler(walkProgress);
      }
    }

    labyrinthSvg.addEventListener('mousedown', () => { isDragging = true; });
    window.addEventListener('mouseup', () => { isDragging = false; });
    labyrinthSvg.addEventListener('mousemove', handleMove);

    labyrinthSvg.addEventListener('touchstart', () => { isDragging = true; }, { passive: true });
    window.addEventListener('touchend', () => { isDragging = false; });
    labyrinthSvg.addEventListener('touchmove', handleMove, { passive: true });
  }

  initLabyrinthModal();

})();


  // ------------------------------------------------------------------------
  // SANCTUARY DISCOVERY OS POPUP WINDOW HANDLER
  // ------------------------------------------------------------------------
  window.openDiscoveryOsWindow = function(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    const w = Math.min(1280, window.screen.availWidth - 40);
    const h = Math.min(900, window.screen.availHeight - 60);
    const left = Math.max(0, Math.floor((window.screen.availWidth - w) / 2));
    const top = Math.max(0, Math.floor((window.screen.availHeight - h) / 2));
    const features = `width=${w},height=${h},left=${left},top=${top},resizable=yes,scrollbars=yes,status=no,toolbar=no,menubar=no,location=no`;
    const popWin = window.open('sanctuary-discovery-os.html', 'SanctuaryDiscoveryOS', features);
    if (popWin && !popWin.closed) {
      popWin.focus();
    } else {
      window.location.href = 'sanctuary-discovery-os.html';
    }
  };


  // ------------------------------------------------------------------------
  // CALENDAR (.ICS) GENERATOR & DOWNLOAD HELPER
  // ------------------------------------------------------------------------
  window.downloadEventIcs = function(eventId) {
    const events = {
      'friendsgiving': {
        title: '🍂 Friendsgiving: Good Food, Good Humans & Good Vibes',
        description: 'A RECONNECT × Inner Sanctuary Wellness Foundation Gathering. Good food. Good humans. Alcohol-free creative sanctuary. Details: https://www.meetup.com/socal-creatives-collective/events/317482553/',
        location: 'Our Sanctuary Clubhouse, Orange County, CA',
        start: '20261122T140000',
        end: '20261122T180000'
      },
      'jam-session': {
        title: '🎶 Jam Session: The Unplugged Playground',
        description: 'An Intimate Jam Session with SoCal Creatives Collective & Inner Sanctuary. 10 Humans. A Few Instruments. Endless Possibilities. Details: https://www.meetup.com/socal-creatives-collective/events/317462800/',
        location: '1501 W Alton Ave, Santa Ana, CA 92704',
        start: '20261210T180000',
        end: '20261210T200000'
      }
    };

    const ev = events[eventId];
    if (!ev) return;

    const icsData = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Inner Sanctuary Wellness Foundation//Calendar Event//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:' + Date.now() + '@innersanctuarywellnessfoundation.org',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z',
      'DTSTART;TZID=America/Los_Angeles:' + ev.start,
      'DTEND;TZID=America/Los_Angeles:' + ev.end,
      'SUMMARY:' + ev.title,
      'DESCRIPTION:' + ev.description,
      'LOCATION:' + ev.location,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsData], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', eventId + '-inner-sanctuary.ics');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  // ------------------------------------------------------------------------
  // SANCTUARY SPOTIFY PLAYER TRAY CONTROLLER
  // ------------------------------------------------------------------------
  window.toggleSpotifyPlayer = function() {
    const tray = document.getElementById('sanctuarySpotifyTray');
    const btn = document.getElementById('spotify-toggle-btn');
    if (!tray) return;
    const isHidden = tray.style.display === 'none' || !tray.style.display;
    tray.style.display = isHidden ? 'block' : 'none';
    if (btn) {
      btn.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
      btn.style.background = isHidden ? 'rgba(30, 215, 96, 0.35)' : 'rgba(30, 215, 96, 0.16)';
      btn.style.borderColor = isHidden ? '#1ED760' : 'rgba(30, 215, 96, 0.45)';
      btn.style.boxShadow = isHidden ? '0 0 14px rgba(30, 215, 96, 0.5)' : 'none';
    }
  };


  // ------------------------------------------------------------------------
  // 60-SECOND PERMISSION TO PAUSE MODAL CONTROLLER
  // ------------------------------------------------------------------------
  let pauseTimer = null;
  let pauseSecondsLeft = 60;
  let pauseIsRunning = false;
  let pausePhaseInterval = null;
  let pauseAudioCtx = null;

  function playSoftChime(freq) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!pauseAudioCtx) pauseAudioCtx = new AudioCtx();
      if (pauseAudioCtx.state === 'suspended') pauseAudioCtx.resume();
      
      const osc = pauseAudioCtx.createOscillator();
      const gain = pauseAudioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq || 432, pauseAudioCtx.currentTime);
      gain.gain.setValueAtTime(0.001, pauseAudioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.05, pauseAudioCtx.currentTime + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, pauseAudioCtx.currentTime + 2.5);
      osc.connect(gain);
      gain.connect(pauseAudioCtx.destination);
      osc.start();
      osc.stop(pauseAudioCtx.currentTime + 2.6);
    } catch (e) {}
  }

  const pauseAffirmations = [
    "Soften your shoulders. There is nowhere else you need to be right now.",
    "Breathe in peace... release the pressure to perform.",
    "You are worthy of rest simply because you exist.",
    "Your breath is your anchor. It's okay to put yourself first.",
    "Feel the floor beneath your feet. You are safe in this moment."
  ];

  window.openPauseModal = function(e) {
    if (e && e.preventDefault) e.preventDefault();
    const modal = document.getElementById('pauseModal');
    if (!modal) return;
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    startPauseExperience();
  };

  window.closePauseModal = function() {
    const modal = document.getElementById('pauseModal');
    if (!modal) return;
    modal.style.display = 'none';
    document.body.style.overflow = '';
    stopPauseExperience();
  };

  function startPauseExperience() {
    stopPauseExperience();
    pauseSecondsLeft = 60;
    pauseIsRunning = true;
    updatePauseTimerUI();

    const orb = document.getElementById('pauseOrb');
    const phaseText = document.getElementById('pausePhaseText');
    const affirmEl = document.getElementById('pauseAffirmation');
    const playIcon = document.getElementById('pausePlayIcon');
    const btnText = document.getElementById('pauseBtnText');
    if (playIcon) playIcon.textContent = '⏸';
    if (btnText) btnText.textContent = 'Pause';

    let cycleStep = 0;
    function runBreathStep() {
      if (!pauseIsRunning) return;
      if (cycleStep === 0) {
        if (orb) orb.className = 'pause-orb inhale';
        if (phaseText) phaseText.textContent = 'Inhale';
        playSoftChime(432);
      } else if (cycleStep === 1) {
        if (orb) orb.className = 'pause-orb hold';
        if (phaseText) phaseText.textContent = 'Hold';
      } else if (cycleStep === 2) {
        if (orb) orb.className = 'pause-orb exhale';
        if (phaseText) phaseText.textContent = 'Exhale';
        playSoftChime(528);
      } else {
        if (orb) orb.className = 'pause-orb';
        if (phaseText) phaseText.textContent = 'Rest';
        if (affirmEl) {
          const rand = pauseAffirmations[Math.floor(Math.random() * pauseAffirmations.length)];
          affirmEl.textContent = `"${rand}"`;
        }
      }
      cycleStep = (cycleStep + 1) % 4;
    }

    runBreathStep();
    pausePhaseInterval = setInterval(runBreathStep, 4000);

    pauseTimer = setInterval(() => {
      if (!pauseIsRunning) return;
      pauseSecondsLeft--;
      updatePauseTimerUI();
      if (pauseSecondsLeft <= 0) {
        finishPauseExperience();
      }
    }, 1000);
  }

  function updatePauseTimerUI() {
    const bar = document.getElementById('pauseProgressBar');
    const label = document.getElementById('pauseTimerLabel');
    const pct = ((60 - pauseSecondsLeft) / 60) * 100;
    if (bar) bar.style.width = pct + '%';
    if (label) label.textContent = `${pauseSecondsLeft}s remaining`;
  }

  function stopPauseExperience() {
    pauseIsRunning = false;
    clearInterval(pauseTimer);
    clearInterval(pausePhaseInterval);
    pauseTimer = null;
    pausePhaseInterval = null;
  }

  function finishPauseExperience() {
    stopPauseExperience();
    playSoftChime(528);
    const phaseText = document.getElementById('pausePhaseText');
    const affirmEl = document.getElementById('pauseAffirmation');
    const label = document.getElementById('pauseTimerLabel');
    const orb = document.getElementById('pauseOrb');
    if (orb) orb.className = 'pause-orb hold';
    if (phaseText) phaseText.textContent = 'Complete 🕊️';
    if (label) label.textContent = 'Somatic Reset Complete';
    if (affirmEl) {
      affirmEl.innerHTML = '<strong>Your breath is your anchor.</strong> Thank you for honoring yourself with this pause today.';
    }
    const actions = document.querySelector('.pause-modal-actions');
    if (actions) {
      const gatheringHref = document.getElementById('open-mic') ? '#open-mic' : 'index.html#open-mic';
      actions.innerHTML = `
        <a href="${gatheringHref}" onclick="closePauseModal()" class="btn btn-gold">Join Next Gathering 🌿</a>
        <button type="button" onclick="startPauseExperience()" class="btn btn-outline" style="border-color: rgba(197, 154, 63, 0.5); color: var(--forest-green);">Breathe Again</button>
      `;
    }
    if (typeof window.triggerGentlePwaMilestone === 'function') {
      window.triggerGentlePwaMilestone('pause');
    }
  }

  window.togglePauseExperience = function() {
    const playIcon = document.getElementById('pausePlayIcon');
    const btnText = document.getElementById('pauseBtnText');
    if (pauseIsRunning) {
      pauseIsRunning = false;
      if (playIcon) playIcon.textContent = '▶';
      if (btnText) btnText.textContent = 'Resume';
    } else {
      pauseIsRunning = true;
      if (playIcon) playIcon.textContent = '⏸';
      if (btnText) btnText.textContent = 'Pause';
    }
  };

  // Auto-open Sanctuary Greenroom on community-hub.html when navigated with ?unlock=greenroom
  document.addEventListener('DOMContentLoaded', () => {
    if (window.location.search.includes('unlock=greenroom') && document.getElementById('speakeasyModal')) {
      setTimeout(() => {
        if (typeof window.openSpeakeasyModal === 'function') {
          window.openSpeakeasyModal();
        }
      }, 300);
    }
    // =========================================================================
  // THE CYPHER: 8-PAD WEB AUDIO BEAT MACHINE & SPOKEN-WORD ROULETTE
  // =========================================================================
  (function initClubhouseCypher() {
    if (!document.getElementById('cypherPadsGrid')) return;

    let cypherCtx = null;
    let cypherLoopTimer = null;
    let cypherStep = 0;
    let cypherPlaying = false;
    let cypherStyle = 'neosoul';
    let cypherPromptIdx = 0;

    const CYPHER_THEMES = [
      '"2 AM in Santa Ana — what keeps you up, and what brings you peace?"',
      '"Things we never said out loud at the dinner table"',
      '"What peace actually costs when you stop people-pleasing"',
      '"A letter to the version of you that survived last year"',
      '"The exact moment you finally exhaled and felt safe"',
      '"Unapologetic Black & brown joy in a rushed world"',
      '"If your heartbeat had a tempo right now, what would it say?"'
    ];

    const CYPHER_PATTERNS = {
      neosoul: {
        bpm: 82,
        steps: [
          ['kick', 'rhodes', 'bass'], [], ['hat'], ['rim'],
          ['snare', 'hat'], [], ['kick'], ['hat'],
          ['kick', 'bass'], ['hat'], ['hat'], ['rim'],
          ['snare', 'hat'], ['bell'], ['kick'], ['hat']
        ]
      },
      boombap: {
        bpm: 88,
        steps: [
          ['kick', 'bass'], [], ['hat'], [],
          ['snare', 'hat'], [], ['hat'], ['kick'],
          ['kick'], ['kick', 'hat'], ['rhodes'], [],
          ['snare', 'hat'], [], ['hat'], ['rim']
        ]
      },
      cypher: {
        bpm: 94,
        steps: [
          ['kick', 'rhodes', 'bass'], ['hat'], ['rim'], ['hat'],
          ['snare', 'snap'], ['hat'], ['kick'], ['hat'],
          ['kick', 'bass'], ['hat'], ['kick'], ['bell'],
          ['snare', 'snap'], ['hat'], ['rim'], ['hat']
        ]
      }
    };

    function getCtx() {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!cypherCtx) cypherCtx = new Ctx();
      if (cypherCtx.state === 'suspended') cypherCtx.resume();
      return cypherCtx;
    }

    function playNoiseBurst(ctx, duration, filterFreq, gainVal, type = 'highpass') {
      const bufferSize = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = filterFreq;
      const g = ctx.createGain();
      g.gain.setValueAtTime(gainVal, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      noise.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      noise.start();
    }

    function synthCypherSound(padId) {
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;

      if (padId === 'kick') {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(135, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
        g.gain.setValueAtTime(0.65, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.3);
      } else if (padId === 'rim') {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(820, now);
        osc.frequency.exponentialRampToValueAtTime(340, now + 0.04);
        g.gain.setValueAtTime(0.32, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.07);
      } else if (padId === 'snare') {
        playNoiseBurst(ctx, 0.16, 1200, 0.28, 'bandpass');
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(185, now);
        osc.frequency.exponentialRampToValueAtTime(95, now + 0.08);
        g.gain.setValueAtTime(0.24, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.12);
      } else if (padId === 'hat') {
        playNoiseBurst(ctx, 0.05, 6500, 0.16, 'highpass');
      } else if (padId === 'snap') {
        playNoiseBurst(ctx, 0.04, 2400, 0.26, 'bandpass');
      } else if (padId === 'rhodes') {
        [261.63, 329.63, 392.0, 493.88, 587.33].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = i % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.075, now + 0.03);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
          osc.connect(g); g.connect(ctx.destination);
          osc.start(now); osc.stop(now + 0.9);
        });
      } else if (padId === 'bass') {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(65.41, now);
        g.gain.setValueAtTime(0.45, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.48);
      } else if (padId === 'bell') {
        [523.25, 659.25, 783.99].forEach(freq => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.06, now + 0.04);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
          osc.connect(g); g.connect(ctx.destination);
          osc.start(now); osc.stop(now + 0.72);
        });
      }
    }

    window.triggerCypherPad = function(padId, btnEl) {
      synthCypherSound(padId);
      const target = btnEl || document.querySelector(`.cypher-pad[data-pad="${padId}"]`);
      if (target) {
        target.classList.add('is-hitting');
        setTimeout(() => target.classList.remove('is-hitting'), 120);
      }
    };

    window.spinCypherPrompt = function() {
      cypherPromptIdx = (cypherPromptIdx + 1) % CYPHER_THEMES.length;
      const el = document.getElementById('cypherPromptDisplay');
      if (el) el.textContent = CYPHER_THEMES[cypherPromptIdx];
      synthCypherSound('bell');
    };

    window.setCypherStyle = function(styleKey, btnEl) {
      if (!CYPHER_PATTERNS[styleKey]) return;
      cypherStyle = styleKey;
      document.querySelectorAll('.cypher-style-pill').forEach(p => p.classList.remove('active'));
      if (btnEl) btnEl.classList.add('active');
      if (cypherPlaying) {
        clearInterval(cypherLoopTimer);
        startLoopInterval();
      }
    };

    function startLoopInterval() {
      const cfg = CYPHER_PATTERNS[cypherStyle] || CYPHER_PATTERNS.neosoul;
      const stepMs = Math.round((60 / cfg.bpm / 4) * 1000);
      const dots = document.querySelectorAll('#cypherStepDots .c-dot');

      cypherLoopTimer = setInterval(() => {
        const hits = cfg.steps[cypherStep % 16] || [];
        hits.forEach(p => window.triggerCypherPad(p));
        const beatIdx = Math.floor((cypherStep % 16) / 4);
        dots.forEach((d, idx) => d.classList.toggle('active', idx === beatIdx));
        cypherStep = (cypherStep + 1) % 16;
      }, stepMs);
    }

    window.toggleCypherLoop = function() {
      const iconEl = document.getElementById('cypherLoopIcon');
      const labelEl = document.getElementById('cypherLoopLabel');
      if (cypherPlaying) {
        cypherPlaying = false;
        clearInterval(cypherLoopTimer);
        document.querySelectorAll('#cypherStepDots .c-dot').forEach(d => d.classList.remove('active'));
        if (iconEl) iconEl.textContent = '▶';
        if (labelEl) labelEl.textContent = 'Drop Pocket Loop';
      } else {
        cypherPlaying = true;
        cypherStep = 0;
        startLoopInterval();
        if (iconEl) iconEl.textContent = '⏸';
        if (labelEl) labelEl.textContent = 'Pause Loop';
      }
    };

    // Keyboard playability (A S D F J K L ;)
    document.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = (e.key || '').toLowerCase();
      const padBtn = document.querySelector(`.cypher-pad[data-key="${k}"]`);
      if (padBtn) {
        const padId = padBtn.getAttribute('data-pad');
        window.triggerCypherPad(padId, padBtn);
      }
    });
  })();

  // =========================================================================
  // THE CONSTELLATION: INTERACTIVE LANTERN & STAR SKY
  // =========================================================================
  (function initConstellationSky() {
    const canvas = document.getElementById('constellationSkyCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const tooltip = document.getElementById('constellationTooltip');
    const tipWord = document.getElementById('constellationTooltipWord');
    const tipMeta = document.getElementById('constellationTooltipMeta');
    const STORAGE_KEY = 'sanctuary_constellation_stars_v1';

    let selectedColor = '#F8D98C';
    let hoveredStar = null;

    const SEED_STARS = [
      { word: 'Unhurried', color: '#F8D98C', x: 0.16, y: 0.34, vx: 0.00012, vy: 0.00008, meta: '✦ Sanctuary Neighbor' },
      { word: 'Hopeful', color: '#86EFAC', x: 0.31, y: 0.56, vx: -0.00010, vy: 0.00011, meta: '✦ Sanctuary Neighbor' },
      { word: 'Rooted', color: '#F8D98C', x: 0.44, y: 0.28, vx: 0.00009, vy: -0.00009, meta: '✦ Sanctuary Neighbor' },
      { word: 'Softness', color: '#F9A8D4', x: 0.57, y: 0.62, vx: -0.00011, vy: -0.00007, meta: '✦ Sanctuary Neighbor' },
      { word: 'Breathe', color: '#93C5FD', x: 0.68, y: 0.32, vx: 0.00010, vy: 0.00010, meta: '✦ Sanctuary Neighbor' },
      { word: 'Home', color: '#F8D98C', x: 0.82, y: 0.48, vx: -0.00008, vy: 0.00009, meta: '✦ Sanctuary Neighbor' },
      { word: 'Steady', color: '#86EFAC', x: 0.23, y: 0.72, vx: 0.00011, vy: -0.00008, meta: '✦ Sanctuary Neighbor' },
      { word: 'Light', color: '#93C5FD', x: 0.76, y: 0.74, vx: -0.00009, vy: -0.00010, meta: '✦ Sanctuary Neighbor' }
    ];

    let stars = [...SEED_STARS];
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (Array.isArray(saved) && saved.length) {
        stars = [...SEED_STARS, ...saved.slice(-16)];
      }
    } catch (_) {}

    const bgStars = Array.from({ length: 55 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.2,
      phase: Math.random() * Math.PI * 2
    }));

    function resizeCanvas() {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        canvas.width = Math.round(rect.width * (window.devicePixelRatio || 1));
        canvas.height = Math.round(rect.height * (window.devicePixelRatio || 1));
      }
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    window.selectStarColor = function(color, btnEl) {
      selectedColor = color;
      document.querySelectorAll('.c-color-pill').forEach(p => p.classList.remove('active'));
      if (btnEl) btnEl.classList.add('active');
    };

    window.launchConstellationStar = function() {
      const input = document.getElementById('constellationWordInput');
      if (!input) return;
      const word = input.value.trim();
      if (!word) return;

      const newStar = {
        word,
        color: selectedColor,
        x: 0.25 + Math.random() * 0.5,
        y: 0.25 + Math.random() * 0.5,
        vx: (Math.random() - 0.5) * 0.00024,
        vy: (Math.random() - 0.5) * 0.00024,
        meta: '✦ Launched by You Tonight',
        born: Date.now()
      };
      stars.push(newStar);
      if (stars.length > 26) stars.splice(SEED_STARS.length, 1);

      try {
        const userStars = stars.slice(SEED_STARS.length);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(userStars));
      } catch (_) {}

      input.value = '';
      if (typeof playHarmonicTone === 'function') playHarmonicTone(528, 0.7, 0.025);
      if (typeof showToast === 'function') showToast(`✨ "${word}" is now shining in the Sanctuary Sky!`);
    };

    function findStarAt(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const nx = (clientX - rect.left) / rect.width;
      const ny = (clientY - rect.top) / rect.height;
      let closest = null;
      let minDist = 0.06;
      stars.forEach(s => {
        const d = Math.hypot(s.x - nx, s.y - ny);
        if (d < minDist) {
          minDist = d;
          closest = s;
        }
      });
      return { star: closest, rect };
    }

    canvas.addEventListener('mousemove', (e) => {
      const { star, rect } = findStarAt(e.clientX, e.clientY);
      hoveredStar = star;
      if (star && tooltip && tipWord && tipMeta) {
        tipWord.textContent = `✦ "${star.word}"`;
        tipMeta.textContent = star.meta || '✦ Sanctuary Neighbor';
        tooltip.style.left = (star.x * rect.width) + 'px';
        tooltip.style.top = (star.y * rect.height) + 'px';
        tooltip.style.display = 'block';
      } else if (tooltip) {
        tooltip.style.display = 'none';
      }
    });

    canvas.addEventListener('mouseleave', () => {
      hoveredStar = null;
      if (tooltip) tooltip.style.display = 'none';
    });

    canvas.addEventListener('click', (e) => {
      const { star, rect } = findStarAt(e.clientX, e.clientY);
      hoveredStar = star;
      if (star && tooltip && tipWord && tipMeta) {
        tipWord.textContent = `✦ "${star.word}"`;
        tipMeta.textContent = star.meta || '✦ Sanctuary Neighbor';
        tooltip.style.left = (star.x * rect.width) + 'px';
        tooltip.style.top = (star.y * rect.height) + 'px';
        tooltip.style.display = 'block';
        if (typeof playHarmonicTone === 'function') playHarmonicTone(659, 0.25, 0.015);
      }
    });

    function animateSky(t) {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Background twinkle
      bgStars.forEach(bs => {
        const alpha = 0.25 + 0.45 * Math.sin(t * 0.0018 + bs.phase);
        ctx.fillStyle = `rgba(255, 253, 247, ${alpha})`;
        ctx.beginPath();
        ctx.arc(bs.x * w, bs.y * h, bs.r * (window.devicePixelRatio || 1), 0, Math.PI * 2);
        ctx.fill();
      });

      // Drift stars gently
      stars.forEach(s => {
        s.x += s.vx;
        s.y += s.vy;
        if (s.x < 0.07 || s.x > 0.93) s.vx *= -1;
        if (s.y < 0.12 || s.y > 0.88) s.vy *= -1;
      });

      // Draw constellation threads between nearby stars
      for (let i = 0; i < stars.length; i++) {
        for (let j = i + 1; j < stars.length; j++) {
          const d = Math.hypot(stars[i].x - stars[j].x, stars[i].y - stars[j].y);
          if (d < 0.26) {
            const isLit = hoveredStar && (hoveredStar === stars[i] || hoveredStar === stars[j]);
            const alpha = isLit ? 0.55 : Math.max(0.05, 0.22 * (1 - d / 0.26));
            ctx.strokeStyle = `rgba(248, 217, 140, ${alpha})`;
            ctx.lineWidth = (isLit ? 1.8 : 1) * (window.devicePixelRatio || 1);
            ctx.beginPath();
            ctx.moveTo(stars[i].x * w, stars[i].y * h);
            ctx.lineTo(stars[j].x * w, stars[j].y * h);
            ctx.stroke();
          }
        }
      }

      // Draw glowing community stars + word labels
      const dpr = window.devicePixelRatio || 1;
      stars.forEach((s, idx) => {
        const sx = s.x * w;
        const sy = s.y * h;
        const pulse = 1 + 0.18 * Math.sin(t * 0.003 + idx);
        const radius = (hoveredStar === s ? 6.5 : 4.5) * dpr * pulse;

        const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, radius * 4.5);
        grad.addColorStop(0, s.color);
        grad.addColorStop(0.35, s.color + '66');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(sx, sy, radius * 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(sx, sy, radius * 0.65, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = `600 ${Math.round(11 * dpr)}px Montserrat, sans-serif`;
        ctx.fillStyle = hoveredStar === s ? '#FFFFFF' : 'rgba(248, 243, 232, 0.82)';
        ctx.textAlign = 'center';
        ctx.fillText(s.word, sx, sy + radius * 2.5 + 8 * dpr);
      });

      requestAnimationFrame(animateSky);
    }
    requestAnimationFrame(animateSky);
  })();

  // =========================================================================
  // 5-ELEMENT REAL-TIME SKY MOTION LOOPS (FIRE / WATER / AIR / EARTH / ETHER)
  // =========================================================================
  (function initElementalSkyMotion() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const skyHost = document.getElementById('realistic-element-sky');
    if (!skyHost) return;

    let canvas = document.getElementById('elemental-sky-motion-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'elemental-sky-motion-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      skyHost.appendChild(canvas);
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let currentEl = document.body.getAttribute('data-element') || 'fire';
    let particles = [];
    let shootingStar = null;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function seedParticles(el) {
      const count = el === 'air' ? 18 : 42;
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: el === 'air' ? (40 + Math.random() * 90) : (1.2 + Math.random() * 2.8),
        vx: el === 'air' ? (0.35 + Math.random() * 0.55) : (Math.random() - 0.5) * 0.45,
        vy: el === 'fire' ? -(0.45 + Math.random() * 0.9) : (el === 'water' ? (0.15 + Math.random() * 0.35) : (Math.random() - 0.5) * 0.3),
        phase: Math.random() * Math.PI * 2,
        alpha: 0.25 + Math.random() * 0.65
      }));
    }
    seedParticles(currentEl);

    const observer = new MutationObserver(() => {
      const nextEl = document.body.getAttribute('data-element') || 'fire';
      if (nextEl !== currentEl) {
        currentEl = nextEl;
        seedParticles(currentEl);
      }
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ['data-element'] });

    function frame(t) {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (currentEl === 'fire') {
        // Warm rising hearth embers
        particles.forEach(p => {
          p.y += p.vy;
          p.x += Math.sin(t * 0.002 + p.phase) * 0.45;
          if (p.y < -12) { p.y = h + 10; p.x = Math.random() * w; }
          const flicker = 0.5 + 0.5 * Math.sin(t * 0.008 + p.phase);
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.2);
          g.addColorStop(0, `rgba(255, 224, 150, ${p.alpha * flicker})`);
          g.addColorStop(0.45, `rgba(245, 130, 50, ${p.alpha * 0.5 * flicker})`);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (currentEl === 'water') {
        // Shimmering water caustic bands & mist droplets
        for (let i = 0; i < 4; i++) {
          const yBase = h * (0.25 + i * 0.18);
          ctx.strokeStyle = `rgba(165, 230, 255, ${0.07 + 0.03 * Math.sin(t * 0.0015 + i)})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 36) {
            const y = yBase + Math.sin(x * 0.006 + t * 0.0016 + i) * 14;
            if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        particles.forEach(p => {
          p.y += p.vy;
          p.x += Math.sin(t * 0.001 + p.phase) * 0.25;
          if (p.y > h + 10) { p.y = -10; p.x = Math.random() * w; }
          ctx.fillStyle = `rgba(186, 235, 255, ${p.alpha * 0.55})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.9, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (currentEl === 'air') {
        // Drifting luminous cloud/breeze wisps
        particles.forEach(p => {
          p.x += p.vx;
          if (p.x - p.r > w) { p.x = -p.r; p.y = Math.random() * h * 0.75; }
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          g.addColorStop(0, 'rgba(235, 248, 255, 0.09)');
          g.addColorStop(1, 'rgba(235, 248, 255, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.r * 1.6, p.r * 0.65, 0, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (currentEl === 'earth') {
        // Golden forest fireflies & soft sunbeam shimmer
        particles.forEach(p => {
          p.x += Math.cos(t * 0.0012 + p.phase) * 0.35;
          p.y += Math.sin(t * 0.0015 + p.phase) * 0.3;
          const glow = 0.4 + 0.6 * Math.sin(t * 0.0035 + p.phase);
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.5);
          g.addColorStop(0, `rgba(248, 230, 140, ${p.alpha * glow})`);
          g.addColorStop(0.5, `rgba(134, 239, 172, ${p.alpha * 0.35 * glow})`);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 3.5, 0, Math.PI * 2);
          ctx.fill();
        });
      } else {
        // Ether: Twinkling cosmos + periodic shooting stars
        particles.forEach(p => {
          const twinkle = 0.3 + 0.7 * Math.sin(t * 0.003 + p.phase);
          ctx.fillStyle = `rgba(230, 220, 255, ${p.alpha * twinkle})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.85, 0, Math.PI * 2);
          ctx.fill();
        });
        if (!shootingStar && Math.random() < 0.006) {
          shootingStar = { x: Math.random() * w * 0.7, y: Math.random() * h * 0.35, vx: 9, vy: 4.5, life: 1 };
        }
        if (shootingStar) {
          ctx.strokeStyle = `rgba(255, 244, 210, ${shootingStar.life})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(shootingStar.x, shootingStar.y);
          ctx.lineTo(shootingStar.x - 45, shootingStar.y - 22);
          ctx.stroke();
          shootingStar.x += shootingStar.vx;
          shootingStar.y += shootingStar.vy;
          shootingStar.life -= 0.025;
          if (shootingStar.life <= 0) shootingStar = null;
        }
      }

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();

  // =========================================================================
  // PASS THE VERSE: BLIND COLLABORATIVE COMMUNITY POEM
  // =========================================================================
  (function initPassTheVerse() {
    const quoteEl = document.getElementById('verseLastLineQuote');
    if (!quoteEl) return;

    const STORAGE_KEY = 'sanctuary_pass_the_verse_v1';
    const SEED_LINES = [
      { text: 'In Santa Ana twilight, the acoustic strings begin to glow,', author: 'Teshia' },
      { text: 'Someone in the back row exhales everything they held all week,', author: 'Sanctuary Neighbor' },
      { text: 'No armor needed here, no mask to keep the peace,', author: 'SoCal Creative' },
      { text: 'We set our heavy armor down beside the cedar door,', author: 'Marlon' }
    ];

    let lines = [...SEED_LINES];
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (Array.isArray(saved) && saved.length) {
        lines = [...SEED_LINES, ...saved.slice(-20)];
      }
    } catch (_) {}

    let isScrollOpen = false;

    function renderVerseUI() {
      const last = lines[lines.length - 1] || SEED_LINES[SEED_LINES.length - 1];
      const authorEl = document.getElementById('verseLastLineAuthor');
      const countEl = document.getElementById('verseLineCountBadge');
      const listEl = document.getElementById('verseFullScrollList');

      quoteEl.textContent = `"${last.text}"`;
      if (authorEl) authorEl.textContent = `— Passed by ${last.author || 'A Sanctuary Neighbor'}`;
      if (countEl) countEl.textContent = `${lines.length} Lines in Scroll`;

      if (listEl) {
        listEl.innerHTML = '';
        lines.forEach(item => {
          const li = document.createElement('li');
          li.className = 'verse-scroll-line';
          li.textContent = item.text;
          const by = document.createElement('span');
          by.className = 'verse-scroll-by';
          by.textContent = `(${item.author || 'Neighbor'})`;
          li.appendChild(by);
          listEl.appendChild(li);
        });
      }
    }

    window.getClubhouseVerseLines = () => lines;

    window.submitPassTheVerse = function() {
      const lineInput = document.getElementById('verseLineInput');
      const authorInput = document.getElementById('verseAuthorInput');
      if (!lineInput) return;

      const text = lineInput.value.trim();
      if (!text) return;
      const author = (authorInput && authorInput.value.trim()) ? authorInput.value.trim() : 'Sanctuary Neighbor';

      lines.push({ text, author });
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(lines.slice(SEED_LINES.length)));
      } catch (_) {}

      lineInput.value = '';
      renderVerseUI();
      if (typeof playHarmonicTone === 'function') playHarmonicTone(528, 0.6, 0.02);
      if (typeof showToast === 'function') showToast('✍️ Your line was passed to the scroll!');
    };

    window.toggleVerseScroll = function() {
      const box = document.getElementById('verseFullScrollBox');
      const btn = document.getElementById('btnToggleVerseScroll');
      if (!box) return;
      isScrollOpen = !isScrollOpen;
      box.style.display = isScrollOpen ? 'block' : 'none';
      if (btn) {
        btn.innerHTML = isScrollOpen ? '<span>🙈 Hide Full Poem</span>' : '<span>📜 Unroll Full Poem</span>';
      }
    };

    renderVerseUI();
  })();
});
