/**
 * Inner Sanctuary Wellness Foundation — 2027 Upcoming Events Controller
 * Handles:
 *  - Golden scroll thread + subtle IntersectionObserver reveals
 *  - Expandable Rooted & Rising forms (Stay Connected / Collaborator)
 *  - Phoenix Rising separate interest list toggle
 *  - Voices of SoCal 3-pathway tabbed forms (Attend / Sponsor / Perform)
 *  - Copy Zeffy campaign link button
 *  - Graceful Netlify Forms POST with tailored per-form confirmations
 */
(function () {
  'use strict';

  const ZEFFY_CAMPAIGN_URL =
    'https://www.zeffy.com/en-US/donation-form/voices-of-socal-raising-voices-raising-the-frequency-of-fun';

  function qs(id) {
    return document.getElementById(id);
  }

  /* 1. Scroll Thread + Section Reveals */
  function initScrollChoreography() {
    const thread = qs('evScrollThread');
    const onScroll = () => {
      if (!thread) return;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
      thread.style.width = `${pct.toFixed(1)}%`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const reveals = document.querySelectorAll('.ev-reveal');
    if (!('IntersectionObserver' in window)) {
      reveals.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );
    reveals.forEach((el) => io.observe(el));
  }

  /* 2. Rooted & Rising Inline Forms */
  function initRootedForms() {
    const interestPanel = qs('rootedInterestPanel');
    const collabPanel = qs('rootedCollabPanel');

    const openPanel = (panelToOpen, panelToClose) => {
      if (!panelToOpen) return;
      if (panelToClose) panelToClose.hidden = true;
      const willOpen = panelToOpen.hidden;
      panelToOpen.hidden = !willOpen;
      if (willOpen) {
        panelToOpen.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        const firstInput = panelToOpen.querySelector('input:not([type="hidden"])');
        if (firstInput) setTimeout(() => firstInput.focus({ preventScroll: true }), 240);
      }
    };

    qs('btnOpenRootedInterest')?.addEventListener('click', () => openPanel(interestPanel, collabPanel));
    qs('btnOpenRootedCollab')?.addEventListener('click', () => openPanel(collabPanel, interestPanel));
    qs('btnCloseRootedInterest')?.addEventListener('click', () => { if (interestPanel) interestPanel.hidden = true; });
    qs('btnCloseRootedCollab')?.addEventListener('click', () => { if (collabPanel) collabPanel.hidden = true; });
  }

  /* 3. Phoenix Rising Future Travel Interest Toggle */
  function initPhoenixToggle() {
    const box = qs('phoenixInterestBox');
    qs('btnOpenPhoenix')?.addEventListener('click', () => {
      if (!box) return;
      box.hidden = !box.hidden;
      if (!box.hidden) box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    qs('btnClosePhoenix')?.addEventListener('click', () => {
      if (box) box.hidden = true;
    });
  }

  /* 4. Voices of SoCal 3-Pathway Tabs */
  function initPathwayTabs() {
    const tabs = document.querySelectorAll('[data-pathway-tab]');
    const panels = document.querySelectorAll('[data-pathway-panel]');

    const activate = (key) => {
      tabs.forEach((tab) => {
        const match = tab.getAttribute('data-pathway-tab') === key;
        tab.classList.toggle('is-active', match);
        tab.setAttribute('aria-selected', match ? 'true' : 'false');
      });
      panels.forEach((panel) => {
        panel.hidden = panel.getAttribute('data-pathway-panel') !== key;
      });
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => activate(tab.getAttribute('data-pathway-tab')));
    });

    // Optional deep-link triggers
    document.querySelectorAll('[data-jump-pathway]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const target = btn.getAttribute('data-jump-pathway');
        if (target) {
          activate(target);
          const shell = qs('voicesPathways');
          if (shell) shell.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        if (btn.tagName === 'A') e.preventDefault();
      });
    });
  }

  /* 5. Copy Zeffy Campaign Link */
  function initCopyLink() {
    const btn = qs('btnCopyZeffyLink');
    const toast = qs('zeffyCopyToast');
    if (!btn) return;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(ZEFFY_CAMPAIGN_URL);
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = ZEFFY_CAMPAIGN_URL;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (__) {}
        ta.remove();
      }
      if (toast) {
        toast.textContent = '✓ Link copied!';
        setTimeout(() => { toast.textContent = ''; }, 2600);
      }
    });
  }

  const SHARE_CAPTION =
    'Help Inner Sanctuary Wellness Foundation raise $6,500 for Voices of SoCal — a free live community talent show & FUN-raiser in March 2027 paying local SoCal artists fairly! Every dollar via Zeffy has 0% platform fees (501(c)(3) EIN: 39-3757168). Support or share here: ' +
    ZEFFY_CAMPAIGN_URL;

  /* 5b. Smart Launch-Day Ribbon (Dec 20, 2026) */
  function initLaunchDayRibbon() {
    const ribbon = qs('evLaunchRibbon');
    const tag = qs('evLaunchRibbonTag');
    const text = qs('evLaunchRibbonText');
    const kicker = qs('evCampaignKicker');
    if (!ribbon || !tag || !text) return;

    const now = new Date();
    const launchStart = new Date(2026, 11, 20, 0, 0, 0);
    const launchEnd = new Date(2026, 11, 21, 0, 0, 0);

    if (now >= launchStart && now < launchEnd) {
      ribbon.classList.add('is-live-today');
      tag.textContent = '🎉 Live Today! Birthday Campaign Launch • December 20, 2026';
      text.innerHTML =
        'It’s launch day! Help us raise <strong>$6,500</strong> for <strong>Voices of SoCal</strong> via Zeffy (0% fees) to pay local artists fairly.';
      if (kicker) kicker.textContent = '🎉 Live Today • Birthday Campaign (Dec 20, 2026)';
    } else if (now >= launchEnd) {
      tag.textContent = '💛 Birthday Campaign Live • Voices of SoCal';
      text.innerHTML =
        'Help us reach <strong>$6,500</strong> on Zeffy (0% platform fees) to pay local SoCal artists fairly — free admission planned!';
      if (kicker) kicker.textContent = '💛 Campaign Live • Voices of SoCal';
    } else {
      const hoursLeft = Math.max(1, Math.ceil((launchStart - now) / (1000 * 60 * 60)));
      if (hoursLeft <= 48) {
        tag.textContent = `🎂 Birthday Campaign Launches in ${hoursLeft}h • December 20, 2026`;
      }
    }
  }

  /* 5c. 1-Tap Share the Launch Kit */
  function initShareKit() {
    const copyCapBtn = qs('btnCopyCaption');
    const nativeBtn = qs('btnNativeShare');
    const toast = qs('shareKitToast');

    const showToast = (msg) => {
      if (!toast) return;
      toast.textContent = msg;
      setTimeout(() => { toast.textContent = ''; }, 2800);
    };

    const copyText = async (value) => {
      try {
        await navigator.clipboard.writeText(value);
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = value;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (__) {}
        ta.remove();
      }
    };

    copyCapBtn?.addEventListener('click', async () => {
      await copyText(SHARE_CAPTION);
      showToast('✓ Caption copied — ready to paste!');
    });

    nativeBtn?.addEventListener('click', async () => {
      if (navigator.share) {
        try {
          await navigator.share({
            title: 'Voices of SoCal — $6,500 Birthday Campaign',
            text: SHARE_CAPTION,
            url: ZEFFY_CAMPAIGN_URL
          });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      await copyText(ZEFFY_CAMPAIGN_URL);
      showToast('✓ Campaign link copied!');
    });
  }

  /* 5d. Full-Screen Smoked-Glass Poster Lightbox */
  function initLightbox() {
    const box = qs('evLightbox');
    const img = qs('evLightboxImg');
    const title = qs('evLightboxTitle');
    const caption = qs('evLightboxCaption');
    const dl = qs('evLightboxDownload');
    if (!box || !img) return;

    const open = (el) => {
      const src = el.getAttribute('data-lightbox-src');
      if (!src) return;
      img.src = src;
      img.alt = el.getAttribute('data-lightbox-title') || 'Event artwork preview';
      if (title) title.textContent = el.getAttribute('data-lightbox-title') || '';
      if (caption) caption.textContent = el.getAttribute('data-lightbox-caption') || '';
      if (dl) {
        dl.href = src;
        dl.setAttribute('download', el.getAttribute('data-lightbox-download') || 'inner-sanctuary-event.jpg');
      }
      box.hidden = false;
      document.body.style.overflow = 'hidden';
      const closeBtn = box.querySelector('.ev-lightbox-close');
      if (closeBtn) closeBtn.focus();
    };

    const close = () => {
      box.hidden = true;
      img.src = '';
      document.body.style.overflow = '';
    };

    document.querySelectorAll('.ev-lightbox-trigger').forEach((el) => {
      el.addEventListener('click', () => open(el));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open(el);
        }
      });
    });

    box.querySelectorAll('[data-lightbox-close]').forEach((el) => {
      el.addEventListener('click', close);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !box.hidden) close();
    });
  }

  /* 5e. Interactive Giving Impact Tiers */
  const IMPACT_COPY = {
    25: '<strong>$25</strong> helps cover tea, water &amp; welcoming community hospitality.',
    75: '<strong>$75</strong> fuels stage lighting, microphones &amp; live audio setup.',
    150: '<strong>$150</strong> supports accessible production &amp; printed show programs.',
    250: '<strong>$250</strong> helps honor a local SoCal artist with a fair, paid performance set.',
    500: '<strong>$500</strong> powers a full showcase segment &amp; free community entry.'
  };

  function initImpactPicker() {
    const pills = document.querySelectorAll('[data-impact-amount]');
    const note = qs('evImpactNote');
    const cta = qs('evZeffyPrimaryCta');
    if (!pills.length || !note || !cta) return;

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const amt = pill.getAttribute('data-impact-amount');
        pills.forEach((p) => p.classList.toggle('is-selected', p === pill));
        if (IMPACT_COPY[amt]) note.innerHTML = IMPACT_COPY[amt];
        cta.textContent = `💛 Give $${amt} on Zeffy ↗`;
      });
    });
  }

  /* 5f. Floating Act-Hopper & Mobile Sticky Quick-Action Bar */
  function initFloatingNav() {
    const hero = document.querySelector('.ev-hero');
    const voices = qs('voices-of-socal');
    const rooted = qs('rooted-and-rising');
    const hopper = qs('evActHopper');
    const mobileBar = qs('evMobileBar');
    if (!hero) return;

    const update = () => {
      const pastHero = window.scrollY > Math.max(380, hero.offsetHeight - 120);
      if (hopper) hopper.hidden = !pastHero;
      if (mobileBar) mobileBar.hidden = !pastHero;

      if (hopper && voices && rooted) {
        const mid = window.scrollY + window.innerHeight * 0.4;
        const inRooted = mid >= rooted.offsetTop;
        hopper.querySelector('[data-hopper="voices"]')?.classList.toggle('is-current', !inRooted);
        hopper.querySelector('[data-hopper="rooted"]')?.classList.toggle('is-current', inRooted);
      }
    };

    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* 6. Netlify Form Handling with Graceful Local Preview Confirmation */
  function bindNetlifyForm(formId, statusId, confirmationMsg, nextActionsHtml) {
    const form = qs(formId);
    const status = qs(statusId);
    if (!form || !status) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      const origLabel = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      const formData = new FormData(form);
      // Merge multi-value checkboxes cleanly for Netlify Forms
      const disciplines = formData.getAll('discipline');
      if (disciplines.length) {
        formData.set('discipline', disciplines.join(', '));
      }

      const isLocal =
        window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

      try {
        if (!isLocal) {
          const res = await fetch('/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams(formData).toString()
          });
          if (!res.ok) throw new Error('Submission failed');
        }
        // Safe local backup log for preview
        try {
          const key = `sanctuary_form_${formId}`;
          const existing = JSON.parse(localStorage.getItem(key) || '[]');
          existing.push({ submittedAt: new Date().toISOString(), form: formId });
          localStorage.setItem(key, JSON.stringify(existing.slice(-20)));
        } catch (_) {}

        status.textContent = confirmationMsg;
        if (nextActionsHtml) {
          const next = document.createElement('div');
          next.className = 'ev-status-next';
          next.innerHTML = nextActionsHtml;
          status.appendChild(next);
          next.querySelector('[data-copy-share]')?.addEventListener('click', async () => {
            try { await navigator.clipboard.writeText(SHARE_CAPTION); } catch (_) {}
            const b = next.querySelector('[data-copy-share]');
            if (b) b.textContent = '✓ Caption Copied!';
          });
        }
        status.hidden = false;
        form.reset();
        status.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } catch (_) {
        status.textContent =
          'We couldn’t send that right now — please email hello@innersanctuarywellnessfoundation.org and we’ll take care of you!';
        status.hidden = false;
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = origLabel;
        }
      }
    });
  }

  function initAllForms() {
    bindNetlifyForm(
      'rootedInterestForm',
      'rootedInterestStatus',
      '🌱 You’re on the Rooted & Rising list! We’ll share confirmed date, venue, and gathering details as soon as everything locks in.',
      '<a href="#voices-of-socal">Explore Voices of SoCal ↑</a><button type="button" data-copy-share>📝 Copy Share Caption</button>'
    );
    bindNetlifyForm(
      'rootedCollabForm',
      'rootedCollabStatus',
      '🌿 Thank you for raising your hand to collaborate on Rooted & Rising! Teesh & Marlon will follow up personally.',
      '<a href="about.html">Meet the Founders →</a>'
    );
    bindNetlifyForm(
      'phoenixInterestForm',
      'phoenixInterestStatus',
      '✨ Noted! You’re on the separate Phoenix Rising interest list — we’ll share updates if and when future plans take shape.'
    );
    bindNetlifyForm(
      'voicesAttendForm',
      'voicesAttendStatus',
      '🎟️ You’re on the Voices of SoCal guest list! No donation is required — we’ll send your free Zeffy ticket link once the date and venue are confirmed.',
      '<button type="button" data-copy-share>📝 Share With a Friend</button><a href="' + ZEFFY_CAMPAIGN_URL + '" target="_blank" rel="noopener noreferrer">Peek at Zeffy (Optional) ↗</a>'
    );
    bindNetlifyForm(
      'voicesSponsorForm',
      'voicesSponsorStatus',
      '💛 Thank you for supporting local Southern California artists! We received your sponsor inquiry separately from donations and will follow up personally.',
      '<a href="' + ZEFFY_CAMPAIGN_URL + '" target="_blank" rel="noopener noreferrer">View Zeffy Campaign ↗</a>'
    );
    bindNetlifyForm(
      'voicesPerformForm',
      'voicesPerformStatus',
      '🎤 Application received! Thank you for sharing your craft with Voices of SoCal. Selected artists will be contacted to agree on fair compensation, deliverables, and permissions in writing.',
      '<a href="images/events/voices-call-for-talent.jpg" download="voices-of-socal-call-for-talent.jpg">⬇ Save Call for Talent Card</a><button type="button" data-copy-share>📝 Copy Share Caption</button>'
    );
  }

  /* 5g. Gear 4 Subtle GPU Scroll Parallax (Zero transform on body) */
  function initParallax() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const doorImgs = document.querySelectorAll('.ev-door-bg');
    const visionImg = document.querySelector('.ev-vision-media img');
    if (!doorImgs.length && !visionImg) return;

    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      // Subtle drift on hero door artwork while near the top
      if (y < 900) {
        const shift = (y * 0.06).toFixed(1);
        doorImgs.forEach((img) => {
          img.style.transform = `translate3d(0, ${shift}px, 0) scale(1.04)`;
        });
      }
      // Subtle cinematic float on Rooted & Rising breath-circle banner
      if (visionImg) {
        const rect = visionImg.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        if (rect.bottom > 0 && rect.top < vh) {
          const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
          const vShift = (progress * -18).toFixed(1);
          visionImg.style.transform = `translate3d(0, ${vShift}px, 0) scale(1.06)`;
        }
      }
      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  /* 5h. Gear 5 — Interactive Stage Spotlight & Chapter-Aware Scroll Thread */
  function initGear5() {
    const reduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer =
      window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    const voices = qs('voices-of-socal');
    const rooted = qs('rooted-and-rising');
    const thread = qs('evScrollThread');

    if (voices && finePointer && !reduced) {
      let rafId = null;
      let nextX = '50%';
      let nextY = '26%';
      voices.addEventListener(
        'pointermove',
        (e) => {
          const rect = voices.getBoundingClientRect();
          nextX = `${(((e.clientX - rect.left) / Math.max(1, rect.width)) * 100).toFixed(1)}%`;
          nextY = `${(((e.clientY - rect.top) / Math.max(1, rect.height)) * 100).toFixed(1)}%`;
          if (!rafId) {
            rafId = window.requestAnimationFrame(() => {
              voices.style.setProperty('--spot-x', nextX);
              voices.style.setProperty('--spot-y', nextY);
              rafId = null;
            });
          }
        },
        { passive: true }
      );
    }

    if (thread && voices && rooted) {
      const updateThread = () => {
        const y = window.scrollY + window.innerHeight * 0.35;
        const inRooted = y >= rooted.offsetTop;
        const inVoices = !inRooted && y >= voices.offsetTop;
        thread.classList.toggle('is-stage', inVoices);
        thread.classList.toggle('is-retreat', inRooted);
      };
      window.addEventListener('scroll', updateThread, { passive: true });
      updateThread();
    }
  }

  /* 5i. 1-Tap Save-the-Season Calendar Download (.ics, exact date TBD) */
  function initCalendarButtons() {
    const eventsMeta = {
      rooted: {
        uid: 'rooted-and-rising-2027@innersanctuarywellnessfoundation.org',
        dtStart: '20270201',
        dtEnd: '20270202',
        summary: 'Save the Month: Rooted & Rising (Feb 2027 - Date TBD)',
        location: 'Santa Ana / Orange County, CA (Venue TBD)',
        desc: 'Black History Month Wellness Retreat by Inner Sanctuary Wellness Foundation. Exact date & venue TBD — join the interest list at https://innersanctuarywellnessfoundation.org/rooted-and-rising',
        filename: 'rooted-and-rising-feb-2027-reminder.ics'
      },
      voices: {
        uid: 'voices-of-socal-2027@innersanctuarywellnessfoundation.org',
        dtStart: '20270301',
        dtEnd: '20270302',
        summary: 'Save the Month: Voices of SoCal (Mar 2027 - Date TBD)',
        location: 'Southern California (Venue TBD)',
        desc: 'Live Talent Show & Community FUN-raiser ($0 entry planned, fair artist pay). Exact date & venue TBD — details & $6,500 Zeffy campaign at https://innersanctuarywellnessfoundation.org/voices-of-socal',
        filename: 'voices-of-socal-mar-2027-reminder.ics'
      }
    };

    document.querySelectorAll('[data-ics-event]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-ics-event');
        const ev = eventsMeta[key];
        if (!ev) return;
        const ics = [
          'BEGIN:VCALENDAR',
          'VERSION:2.0',
          'PRODID:-//Inner Sanctuary Wellness Foundation//2027 Season//EN',
          'CALSCALE:GREGORIAN',
          'BEGIN:VEVENT',
          `UID:${ev.uid}`,
          `DTSTAMP:20261222T000000Z`,
          `DTSTART;VALUE=DATE:${ev.dtStart}`,
          `DTEND;VALUE=DATE:${ev.dtEnd}`,
          `SUMMARY:${ev.summary}`,
          `LOCATION:${ev.location}`,
          `DESCRIPTION:${ev.desc}`,
          'END:VEVENT',
          'END:VCALENDAR'
        ].join('\r\n');
        const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = ev.filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        const orig = btn.textContent;
        btn.textContent = '✓ Saved!';
        setTimeout(() => { btn.textContent = orig; }, 2200);
      });
    });
  }

  /* 5j. Luxury 3D Foil-Tilt on Door Cards & Posters (Desktop fine pointer only) */
  function initFoilTilt() {
    if (!window.matchMedia) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    document.querySelectorAll('.ev-door-card, .ev-poster-frame').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
        const py = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
        const rx = (-py * 5).toFixed(2);
        const ry = (px * 6).toFixed(2);
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  function init() {
    initScrollChoreography();
    initLaunchDayRibbon();
    initShareKit();
    initCalendarButtons();
    initFoilTilt();
    initImpactPicker();
    initFloatingNav();
    initParallax();
    initGear5();
    initLightbox();
    initRootedForms();
    initPhoenixToggle();
    initPathwayTabs();
    initCopyLink();
    initAllForms();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
