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

  /* 6. Netlify Form Handling with Graceful Local Preview Confirmation */
  function bindNetlifyForm(formId, statusId, confirmationMsg) {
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
      '🌱 You’re on the Rooted & Rising list! We’ll share confirmed date, venue, and gathering details as soon as everything locks in.'
    );
    bindNetlifyForm(
      'rootedCollabForm',
      'rootedCollabStatus',
      '🌿 Thank you for raising your hand to collaborate on Rooted & Rising! Teesh & Marlon will follow up personally.'
    );
    bindNetlifyForm(
      'phoenixInterestForm',
      'phoenixInterestStatus',
      '✨ Noted! You’re on the separate Phoenix Rising interest list — we’ll share updates if and when future plans take shape.'
    );
    bindNetlifyForm(
      'voicesAttendForm',
      'voicesAttendStatus',
      '🎟️ You’re on the Voices of SoCal guest list! No donation is required — we’ll send your free Zeffy ticket link once the date and venue are confirmed.'
    );
    bindNetlifyForm(
      'voicesSponsorForm',
      'voicesSponsorStatus',
      '💛 Thank you for supporting local Southern California artists! We received your sponsor inquiry separately from donations and will follow up personally.'
    );
    bindNetlifyForm(
      'voicesPerformForm',
      'voicesPerformStatus',
      '🎤 Application received! Thank you for sharing your craft with Voices of SoCal. Selected artists will be contacted to agree on fair compensation, deliverables, and permissions in writing.'
    );
  }

  function init() {
    initScrollChoreography();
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
