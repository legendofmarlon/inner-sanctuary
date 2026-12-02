/**
 * Inner Sanctuary Wellness Foundation — Members Galaxy Portal
 * Powered directly by Supabase Auth + Row-Level Security (zero extra DB/function cost),
 * with automatic user_metadata fallback before SQL tables are applied.
 */
(function () {
  'use strict';

  const SUPABASE_URL = 'https://xleadnehhbzjltykhtsn.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_QbXx1RuAukuz7M-fgCXH7w_fBOj25wm';
  const SESSION_KEY = 'sanctuary_member_session_v1';

  const ELEMENTS = [
    { key: 'fire', label: '🔥 Fire' },
    { key: 'water', label: '🌊 Water' },
    { key: 'earth', label: '🌿 Earth' },
    { key: 'air', label: '🌬️ Air' },
    { key: 'ether', label: '✨ Ether' }
  ];

  let session = null;
  let storageBackend = 'supabase-tables';
  let activeAuthTab = 'join';

  function qs(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (m) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[m]));
  }

  function showNotice(text, type = 'info') {
    const el = qs('memberAuthNotice');
    if (!el) return;
    if (!text) {
      el.hidden = true;
      el.textContent = '';
      el.className = 'members-notice';
      return;
    }
    el.hidden = false;
    el.textContent = text;
    el.className = `members-notice${type === 'error' ? ' is-error' : type === 'success' ? ' is-success' : ''}`;
  }

  function showDashNotice(text, type = 'info') {
    const el = qs('memberDashNotice');
    if (!el) return;
    if (!text) {
      el.hidden = true;
      el.textContent = '';
      el.className = 'members-notice';
      return;
    }
    el.hidden = false;
    el.textContent = text;
    el.className = `members-notice${type === 'error' ? ' is-error' : type === 'success' ? ' is-success' : ''}`;
  }

  function saveSession(next) {
    session = next || null;
    try {
      if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      else localStorage.removeItem(SESSION_KEY);
    } catch (_) {}
  }

  function loadStoredSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  async function supaFetch(path, options = {}) {
    const headers = {
      apikey: SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };
    if (session && session.access_token) {
      headers.Authorization = `Bearer ${session.access_token}`;
    } else if (!headers.Authorization) {
      headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
    }

    const res = await fetch(`${SUPABASE_URL}${path}`, {
      method: options.method || 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    });

    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch (_) {
      data = null;
    }

    if (!res.ok) {
      const msg = (data && (data.msg || data.error_description || data.message || data.error)) || `Request failed (${res.status})`;
      const err = new Error(msg);
      err.status = res.status;
      err.code = data && data.code;
      throw err;
    }
    return data;
  }

  function requireSignedIn() {
    if (!session || !session.access_token || !session.user) {
      showNotice('Please sign in to access your Sanctuary dashboard.', 'error');
      renderView();
      return false;
    }
    return true;
  }

  async function refreshSessionIfNeeded() {
    const stored = loadStoredSession();
    if (!stored || !stored.access_token) return null;
    session = stored;
    try {
      const user = await supaFetch('/auth/v1/user');
      session.user = user;
      saveSession(session);
      return session;
    } catch (err) {
      if (stored.refresh_token) {
        try {
          const refreshed = await supaFetch('/auth/v1/token?grant_type=refresh_token', {
            method: 'POST',
            headers: { Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
            body: { refresh_token: stored.refresh_token }
          });
          if (refreshed && refreshed.access_token) {
            saveSession(refreshed);
            return refreshed;
          }
        } catch (_) {}
      }
      saveSession(null);
      return null;
    }
  }

  async function handleUrlAuthTokens() {
    const hash = window.location.hash ? window.location.hash.replace(/^#/, '') : '';
    const query = window.location.search ? window.location.search.replace(/^\?/, '') : '';
    const hashParams = new URLSearchParams(hash);
    const queryParams = new URLSearchParams(query);

    const errDesc = hashParams.get('error_description') || queryParams.get('error_description');
    if (errDesc) {
      showNotice(errDesc.replace(/\+/g, ' '), 'error');
      return;
    }

    const accessToken = hashParams.get('access_token');
    const refreshToken = hashParams.get('refresh_token');
    const type = hashParams.get('type') || queryParams.get('type') || '';

    if (accessToken) {
      session = {
        access_token: accessToken,
        refresh_token: refreshToken || '',
        token_type: 'bearer',
        user: null
      };
      try {
        const user = await supaFetch('/auth/v1/user');
        session.user = user;
        saveSession(session);
        window.history.replaceState({}, document.title, window.location.pathname);

        if (type === 'recovery') {
          activeAuthTab = 'set-password';
          showNotice('Password recovery verified! Enter your new password below.', 'success');
        } else if (type === 'signup' || type === 'email') {
          showDashNotice('Email confirmed! Welcome into the Inner Sanctuary Galaxy.', 'success');
        }
      } catch (err) {
        saveSession(null);
        showNotice(err.message || 'Could not validate confirmation link.', 'error');
      }
    }
  }

  function setAuthTab(tab) {
    activeAuthTab = tab;
    document.querySelectorAll('.members-auth-tab').forEach((btn) => {
      const match = btn.getAttribute('data-auth-tab') === tab;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-selected', match ? 'true' : 'false');
    });
    const joinForm = qs('memberJoinForm');
    const signInForm = qs('memberSignInForm');
    const recoverForm = qs('memberRecoverForm');
    const setPassForm = qs('memberSetPasswordForm');
    if (joinForm) joinForm.hidden = tab !== 'join';
    if (signInForm) signInForm.hidden = tab !== 'signin';
    if (recoverForm) recoverForm.hidden = tab !== 'recover';
    if (setPassForm) setPassForm.hidden = tab !== 'set-password';
  }

  async function handleJoinSubmit(e) {
    e.preventDefault();
    showNotice('');
    const displayName = (qs('joinDisplayName')?.value || '').trim().slice(0, 80);
    const email = (qs('joinEmail')?.value || '').trim();
    const password = qs('joinPassword')?.value || '';
    const anchorWord = (qs('joinAnchorWord')?.value || 'PRESENCE').trim().toUpperCase().slice(0, 32) || 'PRESENCE';

    if (!email || password.length < 6) {
      showNotice('Please enter a valid email and a password of at least 6 characters.', 'error');
      return;
    }

    try {
      const res = await supaFetch('/auth/v1/signup', {
        method: 'POST',
        headers: { Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
        body: {
          email,
          password,
          data: {
            role: 'member',
            display_name: displayName || email.split('@')[0],
            anchor_word: anchorWord,
            element: 'fire'
          },
          options: {
            emailRedirectTo: `${window.location.origin}/members.html`
          }
        }
      });

      if (res && res.access_token) {
        saveSession(res);
        showDashNotice('Welcome into Inner Sanctuary! Your member role is active.', 'success');
        await loadDashboardData();
        renderView();
      } else {
        showNotice('Check your inbox to confirm your email link and enter your Sanctuary dashboard!', 'success');
        setAuthTab('signin');
      }
    } catch (err) {
      showNotice(err.message || 'Unable to sign up right now.', 'error');
    }
  }

  async function handleSignInSubmit(e) {
    e.preventDefault();
    showNotice('');
    const email = (qs('signInEmail')?.value || '').trim();
    const password = qs('signInPassword')?.value || '';
    if (!email || !password) {
      showNotice('Enter your email and password to sign in.', 'error');
      return;
    }
    try {
      const res = await supaFetch('/auth/v1/token?grant_type=password', {
        method: 'POST',
        headers: { Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
        body: { email, password }
      });
      saveSession(res);
      showDashNotice('Signed in cleanly. Welcome back home.', 'success');
      await loadDashboardData();
      renderView();
    } catch (err) {
      showNotice(err.message || 'Invalid email or password.', 'error');
    }
  }

  async function handleRecoverSubmit(e) {
    e.preventDefault();
    showNotice('');
    const email = (qs('recoverEmail')?.value || '').trim();
    if (!email) {
      showNotice('Enter the email linked to your Sanctuary account.', 'error');
      return;
    }
    try {
      await supaFetch('/auth/v1/recover', {
        method: 'POST',
        headers: { Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
        body: {
          email,
          redirect_to: `${window.location.origin}/members.html`
        }
      });
      showNotice('Recovery email sent! Open the link in your inbox to reset your password.', 'success');
    } catch (err) {
      showNotice(err.message || 'Could not send recovery email.', 'error');
    }
  }

  async function handleSetPasswordSubmit(e) {
    e.preventDefault();
    if (!requireSignedIn()) return;
    const newPassword = qs('newRecoveryPassword')?.value || '';
    if (newPassword.length < 6) {
      showNotice('New password must be at least 6 characters.', 'error');
      return;
    }
    try {
      const updatedUser = await supaFetch('/auth/v1/user', {
        method: 'PUT',
        body: { password: newPassword }
      });
      session.user = updatedUser;
      saveSession(session);
      activeAuthTab = 'signin';
      showDashNotice('Password updated! Your Sanctuary dashboard is ready.', 'success');
      await loadDashboardData();
      renderView();
    } catch (err) {
      showNotice(err.message || 'Unable to update password.', 'error');
    }
  }

  async function signOutMember() {
    try {
      if (session && session.access_token) {
        await supaFetch('/auth/v1/logout', { method: 'POST' });
      }
    } catch (_) {}
    saveSession(null);
    showNotice('You have signed out peacefully.', 'info');
    renderView();
  }

  function isMissingRelationErr(err) {
    return err && (err.status === 404 || err.code === 'PGRST205' || err.code === '42P01');
  }

  function applyElementTint(elKey) {
    const valid = ['fire', 'water', 'earth', 'air', 'ether'].includes(elKey) ? elKey : 'fire';
    document.body.setAttribute('data-element', valid);
    document.querySelectorAll('.members-element-pills .members-pill-btn').forEach((btn) => {
      const active = btn.getAttribute('data-el') === valid;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (qs('profileElement')) qs('profileElement').value = valid;
  }

  async function loadDashboardData() {
    if (!requireSignedIn()) return;
    const userId = session.user.id;
    const meta = session.user.user_metadata || {};

    let profile = {
      display_name: meta.display_name || session.user.email?.split('@')[0] || 'Sanctuary Member',
      anchor_word: meta.anchor_word || 'PRESENCE',
      element: meta.element || 'fire'
    };
    let rsvps = Array.isArray(meta.sanctuary_rsvps) ? meta.sanctuary_rsvps : [];
    let donations = Array.isArray(meta.sanctuary_donations) ? meta.sanctuary_donations : [];

    try {
      const rows = await supaFetch(`/rest/v1/member_profiles?user_id=eq.${encodeURIComponent(userId)}&select=*`);
      storageBackend = 'supabase-tables';
      if (Array.isArray(rows) && rows[0]) {
        profile = rows[0];
      }
      const rsvpRows = await supaFetch(`/rest/v1/member_rsvps?user_id=eq.${encodeURIComponent(userId)}&order=created_at.desc`);
      if (Array.isArray(rsvpRows)) rsvps = rsvpRows;

      const donRows = await supaFetch(`/rest/v1/member_donations?user_id=eq.${encodeURIComponent(userId)}&order=donated_at.desc,created_at.desc`);
      if (Array.isArray(donRows)) donations = donRows;
    } catch (err) {
      if (isMissingRelationErr(err)) {
        storageBackend = 'supabase-auth-meta';
      }
    }

    renderDashboard(profile, rsvps, donations);
  }

  function renderDashboard(profile, rsvps, donations) {
    const email = (session && session.user && session.user.email) || '';
    const name = profile.display_name || email.split('@')[0] || 'Member';
    const anchor = (profile.anchor_word || 'PRESENCE').toUpperCase();
    const element = profile.element || 'fire';

    if (qs('dashGreetingName')) qs('dashGreetingName').textContent = name;
    if (qs('dashGreetingMeta')) {
      qs('dashGreetingMeta').textContent = `${email} · Anchor: ${anchor} · ${storageBackend === 'supabase-tables' ? 'Synced Postgres + RLS' : 'Synced Auth Vault'}`;
    }
    if (qs('profileDisplayName')) qs('profileDisplayName').value = name;
    if (qs('profileAnchorWord')) qs('profileAnchorWord').value = anchor;
    applyElementTint(element);

    // Render RSVPs
    const rsvpListEl = qs('memberRsvpList');
    if (rsvpListEl) {
      if (!rsvps.length) {
        rsvpListEl.innerHTML = '<div class="members-list-item"><div class="members-item-sub">No gathering seats reserved yet. Pull up to Dec 10!</div></div>';
      } else {
        rsvpListEl.innerHTML = rsvps
          .map((item) => {
            const cancelled = item.status === 'cancelled';
            return `
            <div class="members-list-item${cancelled ? ' is-cancelled' : ''}">
              <div class="members-item-top">
                <div>
                  <div class="members-item-title">${escapeHtml(item.event_title)}</div>
                  <div class="members-item-sub">${escapeHtml(item.event_date)} • ${Number(item.seats || 1)} seat${Number(item.seats || 1) === 1 ? '' : 's'}</div>
                  ${item.notes ? `<div class="members-item-sub" style="margin-top:4px;color:#FCE6A2;">"${escapeHtml(item.notes)}"</div>` : ''}
                </div>
                <span class="members-status-chip${cancelled ? ' is-cancelled' : ''}">${cancelled ? 'Cancelled' : 'Going'}</span>
              </div>
              <div class="members-item-actions">
                <button type="button" class="members-mini-btn" data-toggle-rsvp="${escapeHtml(item.id)}" data-next-status="${cancelled ? 'going' : 'cancelled'}">${cancelled ? '↺ Re-Confirm' : '✕ Cancel Seat'}</button>
                <button type="button" class="members-mini-btn is-danger" data-delete-rsvp="${escapeHtml(item.id)}">Remove</button>
              </div>
            </div>`;
          })
          .join('');
      }
    }

    // Render Giving + Lifetime Total
    const lifetimeTotal = donations.reduce((sum, d) => sum + (Number(d.amount_usd) || 0), 0);
    if (qs('memberLifetimeTotal')) {
      qs('memberLifetimeTotal').textContent = `$${lifetimeTotal.toFixed(2)}`;
    }
    const donListEl = qs('memberDonationList');
    if (donListEl) {
      if (!donations.length) {
        donListEl.innerHTML = '<div class="members-list-item"><div class="members-item-sub">No seeds logged yet — donate on Zeffy or record a gift above.</div></div>';
      } else {
        donListEl.innerHTML = donations
          .map((d) => `
          <div class="members-list-item">
            <div class="members-item-top">
              <div>
                <div class="members-item-title">$${Number(d.amount_usd).toFixed(2)} • ${d.frequency === 'monthly' ? 'Monthly Seed' : 'One-Time Seed'}</div>
                <div class="members-item-sub">${escapeHtml(d.donated_at || '')} • ${escapeHtml(d.campaign || '$1 Community Seed')}</div>
                ${d.note ? `<div class="members-item-sub" style="margin-top:4px;color:#FCE6A2;">${escapeHtml(d.note)}</div>` : ''}
              </div>
              <button type="button" class="members-mini-btn is-danger" data-delete-donation="${escapeHtml(d.id)}">Remove</button>
            </div>
          </div>`)
          .join('');
      }
    }
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    if (!requireSignedIn()) return;
    const display_name = (qs('profileDisplayName')?.value || '').trim().slice(0, 80);
    const anchor_word = (qs('profileAnchorWord')?.value || 'PRESENCE').trim().toUpperCase().slice(0, 32) || 'PRESENCE';
    const element = qs('profileElement')?.value || 'fire';

    try {
      await supaFetch('/auth/v1/user', {
        method: 'PUT',
        body: { data: { ...(session.user.user_metadata || {}), display_name, anchor_word, element } }
      });

      if (storageBackend === 'supabase-tables') {
        await supaFetch('/rest/v1/member_profiles?on_conflict=user_id', {
          method: 'POST',
          headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
          body: { user_id: session.user.id, display_name, anchor_word, element, updated_at: new Date().toISOString() }
        });
      }
      session.user.user_metadata = { ...(session.user.user_metadata || {}), display_name, anchor_word, element };
      saveSession(session);
      showDashNotice('Sanctuary profile saved.', 'success');
      await loadDashboardData();
    } catch (err) {
      showDashNotice(err.message || 'Could not save profile.', 'error');
    }
  }

  async function handleCreateRsvp(e) {
    e.preventDefault();
    if (!requireSignedIn()) return;
    const select = qs('rsvpEventSelect');
    const selectedOpt = select && select.options[select.selectedIndex];
    const event_id = (select && select.value) || 'dec-10-unplugged-playground';
    const event_title = (selectedOpt && selectedOpt.dataset.title) || 'Jam Session: The Unplugged Playground';
    const event_date = (selectedOpt && selectedOpt.dataset.date) || 'Thu, Dec 10 • 6:00 PM PST';
    const seats = Math.max(1, Math.min(10, Number(qs('rsvpSeats')?.value || 1)));
    const notes = (qs('rsvpNotes')?.value || '').trim().slice(0, 240);

    try {
      if (storageBackend === 'supabase-tables') {
        await supaFetch('/rest/v1/member_rsvps', {
          method: 'POST',
          headers: { Prefer: 'return=representation' },
          body: { user_id: session.user.id, event_id, event_title, event_date, seats, status: 'going', notes }
        });
      } else {
        const list = Array.isArray(session.user.user_metadata?.sanctuary_rsvps) ? [...session.user.user_metadata.sanctuary_rsvps] : [];
        list.unshift({ id: String(Date.now()), event_id, event_title, event_date, seats, status: 'going', notes });
        const updated = await supaFetch('/auth/v1/user', { method: 'PUT', body: { data: { ...(session.user.user_metadata || {}), sanctuary_rsvps: list } } });
        session.user = updated;
        saveSession(session);
      }
      if (qs('rsvpNotes')) qs('rsvpNotes').value = '';
      showDashNotice(`Reserved ${seats} seat${seats === 1 ? '' : 's'} for ${event_title}.`, 'success');
      await loadDashboardData();
    } catch (err) {
      showDashNotice(err.message || 'Unable to save RSVP.', 'error');
    }
  }

  async function handleRsvpAction(id, action, nextStatus) {
    if (!requireSignedIn()) return;
    try {
      if (storageBackend === 'supabase-tables') {
        if (action === 'delete') {
          await supaFetch(`/rest/v1/member_rsvps?id=eq.${encodeURIComponent(id)}&user_id=eq.${encodeURIComponent(session.user.id)}`, { method: 'DELETE' });
        } else {
          await supaFetch(`/rest/v1/member_rsvps?id=eq.${encodeURIComponent(id)}&user_id=eq.${encodeURIComponent(session.user.id)}`, {
            method: 'PATCH',
            body: { status: nextStatus }
          });
        }
      } else {
        let list = Array.isArray(session.user.user_metadata?.sanctuary_rsvps) ? [...session.user.user_metadata.sanctuary_rsvps] : [];
        if (action === 'delete') list = list.filter((item) => String(item.id) !== String(id));
        else list = list.map((item) => (String(item.id) === String(id) ? { ...item, status: nextStatus } : item));
        const updated = await supaFetch('/auth/v1/user', { method: 'PUT', body: { data: { ...(session.user.user_metadata || {}), sanctuary_rsvps: list } } });
        session.user = updated;
        saveSession(session);
      }
      await loadDashboardData();
    } catch (err) {
      showDashNotice(err.message || 'Could not update RSVP.', 'error');
    }
  }

  async function handleLogDonation(e) {
    e.preventDefault();
    if (!requireSignedIn()) return;
    const amount_usd = Number(qs('donationAmount')?.value || 0);
    const frequency = qs('donationFrequency')?.value === 'monthly' ? 'monthly' : 'once';
    const donated_at = qs('donationDate')?.value || new Date().toISOString().slice(0, 10);
    const note = (qs('donationNote')?.value || '').trim().slice(0, 240);
    if (!amount_usd || amount_usd <= 0) {
      showDashNotice('Enter a valid gift amount greater than $0.', 'error');
      return;
    }

    try {
      if (storageBackend === 'supabase-tables') {
        await supaFetch('/rest/v1/member_donations', {
          method: 'POST',
          headers: { Prefer: 'return=representation' },
          body: { user_id: session.user.id, amount_usd, frequency, campaign: '$1 Community Seed', donated_at, note }
        });
      } else {
        const list = Array.isArray(session.user.user_metadata?.sanctuary_donations) ? [...session.user.user_metadata.sanctuary_donations] : [];
        list.unshift({ id: String(Date.now()), amount_usd, frequency, campaign: '$1 Community Seed', donated_at, note });
        const updated = await supaFetch('/auth/v1/user', { method: 'PUT', body: { data: { ...(session.user.user_metadata || {}), sanctuary_donations: list } } });
        session.user = updated;
        saveSession(session);
      }
      if (qs('donationAmount')) qs('donationAmount').value = '';
      if (qs('donationNote')) qs('donationNote').value = '';
      showDashNotice(`Logged $${amount_usd.toFixed(2)} gift to your Sanctuary history.`, 'success');
      await loadDashboardData();
    } catch (err) {
      showDashNotice(err.message || 'Unable to log donation.', 'error');
    }
  }

  async function handleDeleteDonation(id) {
    if (!requireSignedIn()) return;
    try {
      if (storageBackend === 'supabase-tables') {
        await supaFetch(`/rest/v1/member_donations?id=eq.${encodeURIComponent(id)}&user_id=eq.${encodeURIComponent(session.user.id)}`, { method: 'DELETE' });
      } else {
        const list = (session.user.user_metadata?.sanctuary_donations || []).filter((item) => String(item.id) !== String(id));
        const updated = await supaFetch('/auth/v1/user', { method: 'PUT', body: { data: { ...(session.user.user_metadata || {}), sanctuary_donations: list } } });
        session.user = updated;
        saveSession(session);
      }
      await loadDashboardData();
    } catch (err) {
      showDashNotice(err.message || 'Could not remove donation entry.', 'error');
    }
  }

  function renderView() {
    const authCard = qs('memberAuthCard');
    const dash = qs('memberDashboard');
    const isSignedIn = Boolean(session && session.access_token && session.user) && activeAuthTab !== 'set-password';

    if (authCard) authCard.hidden = isSignedIn;
    if (dash) dash.hidden = !isSignedIn;
    setAuthTab(activeAuthTab);
  }

  function initGalaxyCanvas() {
    const canvas = qs('membersGalaxyCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stars = [];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      stars.length = 0;
      const count = window.innerWidth <= 768 ? 55 : 110;
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          r: 0.6 + Math.random() * 1.9,
          phase: Math.random() * Math.PI * 2,
          speed: 0.006 + Math.random() * 0.015,
          gold: i % 4 === 0
        });
      }
    }

    function drawFrame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of stars) {
        if (!reduceMotion) s.phase += s.speed;
        const alpha = 0.25 + (Math.sin(s.phase) + 1) * 0.34;
        ctx.fillStyle = s.gold ? `rgba(250, 210, 119, ${alpha.toFixed(3)})` : `rgba(235, 248, 240, ${(alpha * 0.85).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduceMotion) window.requestAnimationFrame(drawFrame);
    }

    resize();
    drawFrame();
    window.addEventListener('resize', resize, { passive: true });
  }

  async function boot() {
    initGalaxyCanvas();

    if (qs('donationDate') && !qs('donationDate').value) {
      qs('donationDate').value = new Date().toISOString().slice(0, 10);
    }

    document.querySelectorAll('.members-auth-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        showNotice('');
        setAuthTab(btn.getAttribute('data-auth-tab') || 'join');
      });
    });

    qs('memberJoinForm')?.addEventListener('submit', handleJoinSubmit);
    qs('memberSignInForm')?.addEventListener('submit', handleSignInSubmit);
    qs('memberRecoverForm')?.addEventListener('submit', handleRecoverSubmit);
    qs('memberSetPasswordForm')?.addEventListener('submit', handleSetPasswordSubmit);
    qs('btnMemberSignOut')?.addEventListener('click', signOutMember);
    qs('memberProfileForm')?.addEventListener('submit', handleSaveProfile);
    qs('memberRsvpForm')?.addEventListener('submit', handleCreateRsvp);
    qs('memberDonationForm')?.addEventListener('submit', handleLogDonation);

    document.querySelectorAll('.members-anchor-chips [data-anchor]').forEach((chip) => {
      chip.addEventListener('click', () => {
        if (qs('profileAnchorWord')) qs('profileAnchorWord').value = chip.getAttribute('data-anchor');
      });
    });

    document.querySelectorAll('.members-element-pills [data-el]').forEach((pill) => {
      pill.addEventListener('click', () => {
        applyElementTint(pill.getAttribute('data-el'));
      });
    });

    qs('memberRsvpList')?.addEventListener('click', (e) => {
      const toggleBtn = e.target.closest('[data-toggle-rsvp]');
      if (toggleBtn) {
        handleRsvpAction(toggleBtn.getAttribute('data-toggle-rsvp'), 'toggle', toggleBtn.getAttribute('data-next-status'));
        return;
      }
      const delBtn = e.target.closest('[data-delete-rsvp]');
      if (delBtn) {
        handleRsvpAction(delBtn.getAttribute('data-delete-rsvp'), 'delete');
      }
    });

    qs('memberDonationList')?.addEventListener('click', (e) => {
      const delBtn = e.target.closest('[data-delete-donation]');
      if (delBtn) handleDeleteDonation(delBtn.getAttribute('data-delete-donation'));
    });

    await handleUrlAuthTokens();
    if (!session) await refreshSessionIfNeeded();

    if (session && session.user && activeAuthTab !== 'set-password') {
      await loadDashboardData();
    }
    renderView();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
