/**
 * Inner Sanctuary Wellness Foundation — Members Galaxy & Living Circle
 * Unified Community Feed (IG Stories + Photo Grid + Reactions + Comments + Opt-In Directory)
 * + Personal Sanctuary Dashboard (Profile, Gathering RSVPs, Giving Ledger)
 * Powered directly by existing Supabase project (xleadnehhbzjltykhtsn) with zero extra SaaS cost.
 */
(function () {
  'use strict';

  const SUPABASE_URL = 'https://xleadnehhbzjltykhtsn.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_QbXx1RuAukuz7M-fgCXH7w_fBOj25wm';
  const PHOTO_BUCKET = 'clubhouse-gratitude-photos';
  const SESSION_KEY = 'sanctuary_member_session_v1';
  const CLIENT_TAG_KEY = 'sanctuary_clubhouse_visitor_tag';
  const RX_MAP_KEY = 'sanctuary_galaxy_reactions_v1';
  const BOOKMARKS_KEY = 'sanctuary_saved_posts_v1';
  const HIDDEN_POSTS_KEY = 'sanctuary_hidden_posts_v1';
  const LOCAL_COMMENTS_KEY = 'sanctuary_local_comments_v1';
  const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
  const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

  const ELEMENT_META = {
    fire: { key: 'fire', emoji: '🔥', label: '🔥 Fire' },
    water: { key: 'water', emoji: '🌊', label: '🌊 Water' },
    earth: { key: 'earth', emoji: '🌿', label: '🌿 Earth' },
    air: { key: 'air', emoji: '🌬️', label: '🌬️ Air' },
    ether: { key: 'ether', emoji: '✨', label: '✨ Ether' }
  };

  const CATEGORY_META = {
    gratitude: { badge: '🌿 Gratitude', label: 'Gratitude' },
    shoutout: { badge: '🎤 Stage Shoutout', label: 'Stage Shoutout' },
    win: { badge: '🏆 Daily Win', label: 'Daily Win' },
    'jam-vibe': { badge: '🎶 Jam Vibe', label: 'Jam Vibe' }
  };

  const REACTIONS = [
    { key: 'warmth', emoji: '🕯️', label: 'Warmth' },
    { key: 'love', emoji: '💛', label: 'Love' },
    { key: 'fire', emoji: '🔥', label: 'Fire' },
    { key: 'felt', emoji: '🙏🏾', label: 'Felt That' }
  ];

  const FEATURED_STORIES = [
    {
      id: 'story-dec10',
      author: 'Dec 10 Unplugged',
      sub: 'Thursday 6–8 PM • Santa Ana',
      badge: '🎶',
      img: 'images/openmic/openmic-nov15-acoustic-duo-harmony.jpg',
      caption: 'Next gathering: Jam Session — The Unplugged Playground at SoCal Creatives Alton Studio (1501 W Alton Ave). Free admission, 100% substance-free.'
    },
    {
      id: 'story-circle',
      author: 'Living Circle',
      sub: 'Nov 15 • Sanctuary Clubhouse',
      badge: '🔥',
      img: 'images/openmic/community-sanctuary-family.jpg',
      caption: '52 neighbors gathered around the hearth for acoustic open mic, spoken word, and unhurried belonging.'
    },
    {
      id: 'story-spoken',
      author: 'Spoken Word',
      sub: 'Open Mic • Honor Your Voice',
      badge: '🎤',
      img: 'images/openmic/openmic-nov15-spoken-word-circle.jpg',
      caption: 'Non-competitive stage where every first-timer and seasoned artist gets a warm room to exhale.'
    },
    {
      id: 'story-dusk',
      author: 'Pause at Dusk',
      sub: 'Permission to Pause',
      badge: '🌊',
      img: 'images/openmic/openmic-nov15-clubhouse-pool-dusk.jpg',
      caption: 'Guided breathwork, 432Hz tuning, and Intention Anchor Bracelets that travel home on your wrist.'
    }
  ];

  const FOUNDER_CIRCLE_CARDS = [
    {
      id: 'host-teshia',
      display_name: 'Teshia Campbell',
      role_label: 'Director of Purpose & Partnerships',
      anchor_word: 'PRESENCE',
      element: 'earth',
      bio: 'Holding space across Orange County for restorative community gathering, sober creative expression, and unhurried belonging.'
    },
    {
      id: 'host-marlon',
      display_name: 'Marlon Smith',
      role_label: 'Director of Creative Impact',
      anchor_word: 'COURAGE',
      element: 'fire',
      bio: 'Hosting monthly Open Mic & Jam Sessions — making sure every voice, acoustic instrument, and poem lands in a loving room.'
    },
    {
      id: 'host-sanctuary',
      display_name: 'Inner Sanctuary Circle',
      role_label: 'Official 501(c)(3) Hub',
      anchor_word: 'STILLNESS',
      element: 'ether',
      bio: 'Witness yourself. Express your truth. Connect with others. Pull up free every month in Santa Ana & across OC/IE.'
    }
  ];

  let session = null;
  let storageBackend = 'supabase-tables';
  let commentsBackend = 'supabase';
  let bookmarksBackend = 'supabase';

  let activeGalaxyView = 'feed';
  let activeAuthTab = 'join';
  let activeFeedFilter = 'all';
  let activeFeedLayout = 'timeline';
  let activeAuthorFilter = '';
  let guestComposerOpen = false;
  let activeCircleElement = 'all';
  let circleSearchQuery = '';

  let posts = [];
  let commentsByPost = {};
  let savedPostIds = new Set();
  let publicMembers = [];
  let currentProfile = null;
  let openCommentsFor = new Set();

  let selectedPhotoFile = null;
  let selectedPhotoPreview = '';
  let activeStories = [...FEATURED_STORIES];
  let activeStoryIndex = 0;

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

  function sanitizeImageUrl(url) {
    const raw = String(url || '').trim();
    if (!raw) return '';
    if (/^https:\/\/xleadnehhbzjltykhtsn\.supabase\.co\/storage\/v1\/object\/public\//i.test(raw)) return raw;
    if (/^images\/[a-z0-9_./-]+$/i.test(raw)) return raw;
    return '';
  }

  function getClientTag() {
    try {
      let existing = localStorage.getItem(CLIENT_TAG_KEY);
      if (!existing) {
        existing = 'nbr_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
        localStorage.setItem(CLIENT_TAG_KEY, existing);
      }
      return existing.slice(0, 48);
    } catch (_) {
      return 'nbr_sess_' + Math.random().toString(36).slice(2, 8);
    }
  }

  function readJsonStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeJsonStorage(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  function formatRelativeTime(iso) {
    if (!iso) return 'In the Circle';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return 'In the Circle';
    const mins = Math.max(0, Math.round((Date.now() - d.getTime()) / 60000));
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.round(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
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

  function showComposerNotice(text, type = 'info') {
    const el = qs('composerStatusMsg');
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
    return readJsonStorage(SESSION_KEY, null);
  }

  async function supaFetch(path, options = {}) {
    const headers = {
      apikey: SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };
    if (!options.publicOnly && session && session.access_token) {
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

  function isMissingRelationErr(err) {
    return err && (err.status === 404 || err.status === 400 || err.code === 'PGRST205' || err.code === '42P01' || err.code === '42703');
  }

  function requireSignedIn(customNotice) {
    if (!session || !session.access_token || !session.user) {
      setGalaxyView('sanctuary');
      setAuthTab('signin');
      showNotice(customNotice || 'Sign in or join free to post moments, comment, and save to your Sanctuary.', 'info');
      return false;
    }
    return true;
  }

  function getActiveMemberIdentity() {
    const meta = (session && session.user && session.user.user_metadata) || {};
    const emailName = session && session.user && session.user.email ? session.user.email.split('@')[0] : 'Sanctuary Member';
    const guestInputName = (qs('composerGuestName')?.value || '').trim();
    const isSignedIn = Boolean(session && session.access_token && session.user);
    const name = isSignedIn
      ? ((currentProfile && currentProfile.display_name) || meta.display_name || meta.full_name || meta.name || emailName)
      : (guestInputName || 'Sanctuary Neighbor');
    const anchor = ((currentProfile && currentProfile.anchor_word) || meta.anchor_word || (isSignedIn ? 'PRESENCE' : 'GUEST CIRCLE')).toUpperCase();
    const element = (currentProfile && currentProfile.element) || meta.element || 'fire';
    return { name, anchor, element };
  }

  async function startOAuthSignIn(provider) {
    const safeProvider = provider === 'facebook' ? 'facebook' : 'google';
    const label = safeProvider === 'facebook' ? 'Facebook' : 'Google';
    try {
      const settingsRes = await fetch(`${SUPABASE_URL}/auth/v1/settings`, {
        headers: { apikey: SUPABASE_ANON_KEY }
      });
      if (settingsRes.ok) {
        const settings = await settingsRes.json();
        if (settings && settings.external && settings.external[safeProvider] === false) {
          setGalaxyView('sanctuary');
          setAuthTab('join');
          showNotice(`${label} sign-in isn't enabled in Supabase yet — use Email Join above or Post as Guest on the Feed!`, 'info');
          return;
        }
      }
    } catch (_) {}
    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    window.location.href = `${SUPABASE_URL}/auth/v1/authorize?provider=${encodeURIComponent(safeProvider)}&redirect_to=${encodeURIComponent(redirectTo)}`;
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
    } catch (_) {
      if (stored.refresh_token) {
        try {
          const refreshed = await supaFetch('/auth/v1/token?grant_type=refresh_token', {
            method: 'POST',
            publicOnly: true,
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
      setGalaxyView('sanctuary');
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

        setGalaxyView('sanctuary');
        if (type === 'recovery') {
          activeAuthTab = 'set-password';
          showNotice('Password recovery verified! Enter your new password below.', 'success');
        } else {
          showDashNotice('Email confirmed! Welcome into the Inner Sanctuary Galaxy.', 'success');
        }
      } catch (err) {
        saveSession(null);
        setGalaxyView('sanctuary');
        showNotice(err.message || 'Could not validate confirmation link.', 'error');
      }
    }
  }

  function setGalaxyView(view) {
    activeGalaxyView = ['feed', 'circle', 'sanctuary'].includes(view) ? view : 'feed';
    document.querySelectorAll('.galaxy-mode-tab').forEach((btn) => {
      const active = btn.getAttribute('data-galaxy-view') === activeGalaxyView;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    if (qs('galaxyViewFeed')) qs('galaxyViewFeed').hidden = activeGalaxyView !== 'feed';
    if (qs('galaxyViewCircle')) qs('galaxyViewCircle').hidden = activeGalaxyView !== 'circle';
    if (qs('galaxyViewSanctuary')) qs('galaxyViewSanctuary').hidden = activeGalaxyView !== 'sanctuary';
  }

  function setAuthTab(tab) {
    activeAuthTab = tab;
    document.querySelectorAll('.members-auth-tab').forEach((btn) => {
      const match = btn.getAttribute('data-auth-tab') === tab;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-selected', match ? 'true' : 'false');
    });
    if (qs('memberJoinForm')) qs('memberJoinForm').hidden = tab !== 'join';
    if (qs('memberSignInForm')) qs('memberSignInForm').hidden = tab !== 'signin';
    if (qs('memberRecoverForm')) qs('memberRecoverForm').hidden = tab !== 'recover';
    if (qs('memberSetPasswordForm')) qs('memberSetPasswordForm').hidden = tab !== 'set-password';
  }

  function applyElementTint(elKey) {
    const valid = ELEMENT_META[elKey] ? elKey : 'fire';
    document.body.setAttribute('data-element', valid);
    document.querySelectorAll('.members-element-pills .members-pill-btn').forEach((btn) => {
      const active = btn.getAttribute('data-el') === valid;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (qs('profileElement')) qs('profileElement').value = valid;
  }

  /* =========================================================
     AUTH HANDLERS
     ========================================================= */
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
      const redirectTo = encodeURIComponent(`${window.location.origin}/members.html`);
      const res = await supaFetch(`/auth/v1/signup?redirect_to=${redirectTo}`, {
        method: 'POST',
        publicOnly: true,
        body: {
          email,
          password,
          data: {
            role: 'member',
            display_name: displayName || email.split('@')[0],
            anchor_word: anchorWord,
            element: 'fire',
            bio: '',
            is_public: false
          }
        }
      });

      if (res && res.access_token) {
        saveSession(res);
        showDashNotice('Welcome into Inner Sanctuary! Your member role is active.', 'success');
        await loadDashboardData();
        await fetchCommunityData();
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
        publicOnly: true,
        body: { email, password }
      });
      saveSession(res);
      showDashNotice('Signed in cleanly. Welcome back home.', 'success');
      await loadDashboardData();
      await fetchCommunityData();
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
        publicOnly: true,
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
    currentProfile = null;
    showNotice('You have signed out peacefully.', 'info');
    renderView();
    renderFeed();
    renderCircle();
  }

  /* =========================================================
     DASHBOARD: PROFILE, RSVPS & GIVING
     ========================================================= */
  async function loadDashboardData() {
    if (!session || !session.access_token || !session.user) return;
    const userId = session.user.id;
    const meta = session.user.user_metadata || {};

    let profile = {
      display_name: meta.display_name || session.user.email?.split('@')[0] || 'Sanctuary Member',
      anchor_word: meta.anchor_word || 'PRESENCE',
      element: meta.element || 'fire',
      bio: meta.bio || '',
      is_public: Boolean(meta.is_public)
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

    currentProfile = profile;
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
    if (qs('profileBio')) qs('profileBio').value = profile.bio || '';
    if (qs('profileIsPublic')) qs('profileIsPublic').checked = Boolean(profile.is_public);
    applyElementTint(element);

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

    const lifetimeTotal = donations.reduce((sum, d) => sum + (Number(d.amount_usd) || 0), 0);
    if (qs('memberLifetimeTotal')) qs('memberLifetimeTotal').textContent = `$${lifetimeTotal.toFixed(2)}`;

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
    const bio = (qs('profileBio')?.value || '').trim().slice(0, 220);
    const is_public = Boolean(qs('profileIsPublic')?.checked);

    try {
      const nextMeta = { ...(session.user.user_metadata || {}), display_name, anchor_word, element, bio, is_public };
      await supaFetch('/auth/v1/user', { method: 'PUT', body: { data: nextMeta } });

      if (storageBackend === 'supabase-tables') {
        try {
          await supaFetch('/rest/v1/member_profiles?on_conflict=user_id', {
            method: 'POST',
            headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
            body: { user_id: session.user.id, display_name, anchor_word, element, bio, is_public, updated_at: new Date().toISOString() }
          });
        } catch (profileErr) {
          if (!isMissingRelationErr(profileErr)) throw profileErr;
        }
      }

      session.user.user_metadata = nextMeta;
      saveSession(session);
      showDashNotice('Sanctuary profile saved.', 'success');
      await loadDashboardData();
      await fetchPublicCircle();
      renderView();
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

  /* =========================================================
     COMMUNITY SOCIAL FEED, STORIES, COMMENTS & CIRCLE
     ========================================================= */
  async function compressPhotoForUpload(file) {
    if (typeof createImageBitmap !== 'function' || file.type === 'image/gif') return file;
    try {
      const bitmap = await createImageBitmap(file);
      const maxDim = 1400;
      const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
      if (scale === 1 && file.size <= 1.2 * 1024 * 1024) {
        bitmap.close();
        return file;
      }
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext('2d');
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();

      const targetMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, targetMime, 0.85));
      if (!blob || blob.size > file.size) return file;
      const ext = targetMime === 'image/png' ? 'png' : 'jpg';
      return new File([blob], `sanctuary-${Date.now()}.${ext}`, { type: targetMime });
    } catch (_) {
      return file;
    }
  }

  async function uploadPhotoToSupabaseStorage(rawFile) {
    const fileToSend = await compressPhotoForUpload(rawFile);
    if (fileToSend.size > MAX_IMAGE_BYTES) throw new Error('Please choose a photo under 5 MB.');

    const extMatch = (fileToSend.name || '').toLowerCase().match(/\.(jpe?g|png|webp|gif)$/);
    const extFromMime = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' }[fileToSend.type];
    const ext = (extMatch && extMatch[1]) || extFromMime || 'jpg';
    const objectPath = `wall/${Date.now()}-${Math.random().toString(36).slice(2, 9)}.${ext}`;

    const res = await fetch(`${SUPABASE_URL}/storage/v1/object/${PHOTO_BUCKET}/${objectPath}`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${(session && session.access_token) || SUPABASE_ANON_KEY}`,
        'Content-Type': fileToSend.type || 'image/jpeg'
      },
      body: fileToSend
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Photo upload failed (${res.status}): ${errText || res.statusText}`);
    }

    return {
      objectPath,
      publicUrl: `${SUPABASE_URL}/storage/v1/object/public/${PHOTO_BUCKET}/${objectPath}`
    };
  }

  async function fetchPostsAndReactions() {
    const badge = qs('galaxyFeedSyncStatus');
    try {
      const rows = await supaFetch('/rest/v1/clubhouse_gratitude_posts?select=*,clubhouse_gratitude_reactions(id,client_tag)&order=created_at.desc&limit=40', { publicOnly: true });
      posts = Array.isArray(rows) ? rows : [];
      if (badge) badge.textContent = `Live Circle • ${posts.length} Moment${posts.length === 1 ? '' : 's'}`;
    } catch (_) {
      posts = [];
      if (badge) badge.textContent = 'Offline preview • connect to sync live posts';
    }
  }

  async function fetchComments() {
    commentsByPost = {};
    try {
      const rows = await supaFetch('/rest/v1/clubhouse_post_comments?select=*&order=created_at.asc&limit=250', { publicOnly: true });
      commentsBackend = 'supabase';
      if (Array.isArray(rows)) {
        rows.forEach((c) => {
          const key = String(c.post_id);
          if (!commentsByPost[key]) commentsByPost[key] = [];
          commentsByPost[key].push(c);
        });
      }
    } catch (err) {
      if (isMissingRelationErr(err)) commentsBackend = 'local';
      commentsByPost = readJsonStorage(LOCAL_COMMENTS_KEY, {});
    }
  }

  async function fetchBookmarks() {
    const localIds = readJsonStorage(BOOKMARKS_KEY, []).map(String);
    savedPostIds = new Set(localIds);
    if (!session || !session.access_token || !session.user) return;
    try {
      const rows = await supaFetch(`/rest/v1/member_bookmarks?user_id=eq.${encodeURIComponent(session.user.id)}&select=post_id`);
      bookmarksBackend = 'supabase';
      if (Array.isArray(rows)) {
        savedPostIds = new Set(rows.map((r) => String(r.post_id)));
        writeJsonStorage(BOOKMARKS_KEY, [...savedPostIds]);
      }
    } catch (err) {
      if (isMissingRelationErr(err)) bookmarksBackend = 'local';
    }
  }

  async function fetchPublicCircle() {
    let dbMembers = [];
    try {
      const rows = await supaFetch('/rest/v1/member_profiles?is_public=eq.true&select=user_id,display_name,anchor_word,element,bio,updated_at&order=updated_at.desc&limit=40', { publicOnly: true });
      if (Array.isArray(rows)) dbMembers = rows;
    } catch (_) {}

    const list = [...FOUNDER_CIRCLE_CARDS];
    const seenIds = new Set(list.map((m) => m.id));

    dbMembers.forEach((m) => {
      if (seenIds.has(m.user_id)) return;
      seenIds.add(m.user_id);
      list.push({
        id: m.user_id,
        display_name: m.display_name || 'Sanctuary Member',
        role_label: 'Sanctuary Member',
        anchor_word: (m.anchor_word || 'PRESENCE').toUpperCase(),
        element: m.element || 'fire',
        bio: m.bio || 'Walking gently in the Inner Sanctuary Circle.'
      });
    });

    if (session && session.user && currentProfile && currentProfile.is_public && !seenIds.has(session.user.id)) {
      list.push({
        id: session.user.id,
        display_name: currentProfile.display_name || 'Member',
        role_label: 'Sanctuary Member (You)',
        anchor_word: (currentProfile.anchor_word || 'PRESENCE').toUpperCase(),
        element: currentProfile.element || 'fire',
        bio: currentProfile.bio || 'Active inside the Inner Sanctuary Galaxy.'
      });
    }

    publicMembers = list;
  }

  async function fetchCommunityData() {
    await Promise.all([fetchPostsAndReactions(), fetchComments(), fetchBookmarks(), fetchPublicCircle()]);
    renderStories();
    renderFeed();
    renderCircle();
  }

  function buildStoriesList() {
    const livePhotoStories = posts
      .filter((p) => Boolean(sanitizeImageUrl(p.photo_url)))
      .slice(0, 6)
      .map((p) => ({
        id: `post-${p.id}`,
        postId: p.id,
        author: p.author_name || 'Neighbor',
        sub: `${p.neighborhood || 'Orange County'} • ${formatRelativeTime(p.created_at)}`,
        badge: (CATEGORY_META[p.category] || CATEGORY_META.gratitude).badge.split(' ')[0],
        img: sanitizeImageUrl(p.photo_url),
        caption: p.message || ''
      }));
    return [...livePhotoStories, ...FEATURED_STORIES];
  }

  function renderStories() {
    const rail = qs('galaxyStoriesBar');
    if (!rail) return;
    activeStories = buildStoriesList();
    rail.innerHTML = activeStories
      .map(
        (st, idx) => `
        <button type="button" class="galaxy-story-tile" role="listitem" data-open-story="${idx}">
          <span class="galaxy-story-ring">
            <span class="galaxy-story-thumb">
              ${st.img ? `<img src="${escapeHtml(st.img)}" alt="${escapeHtml(st.author)}" loading="lazy" />` : `<span>${escapeHtml(st.badge)}</span>`}
            </span>
          </span>
          <span class="galaxy-story-label">${escapeHtml(st.author)}</span>
        </button>`
      )
      .join('');
  }

  function openStoryModal(index) {
    if (!activeStories.length) return;
    activeStoryIndex = ((index % activeStories.length) + activeStories.length) % activeStories.length;
    const story = activeStories[activeStoryIndex];
    const modal = qs('galaxyStoryModal');
    if (!modal || !story) return;

    if (qs('storyProgressTrack')) {
      qs('storyProgressTrack').innerHTML = activeStories
        .map((_, idx) => `<span class="galaxy-story-seg${idx === activeStoryIndex ? ' is-active' : ''}"></span>`)
        .join('');
    }
    if (qs('storyModalBadge')) qs('storyModalBadge').textContent = story.badge || '✨';
    if (qs('storyModalAuthor')) qs('storyModalAuthor').textContent = story.author;
    if (qs('storyModalMeta')) qs('storyModalMeta').textContent = story.sub || 'Inner Sanctuary Circle';
    if (qs('storyModalCaption')) qs('storyModalCaption').textContent = story.caption || '';
    if (qs('storyModalMedia')) {
      qs('storyModalMedia').innerHTML = story.img
        ? `<img src="${escapeHtml(story.img)}" alt="Sanctuary Story from ${escapeHtml(story.author)}" />`
        : '';
    }
    const warmthBtn = qs('btnStoryWarmth');
    if (warmthBtn) {
      warmthBtn.hidden = !story.postId;
      warmthBtn.setAttribute('data-story-post-id', story.postId || '');
    }
    modal.hidden = false;
  }

  function closeStoryModal() {
    const modal = qs('galaxyStoryModal');
    if (modal) modal.hidden = true;
  }

  function computeReactionCounts(post) {
    const counts = { warmth: Number(post.warmth_base) || 1, love: 0, fire: 0, felt: 0 };
    const rxArr = Array.isArray(post.clubhouse_gratitude_reactions) ? post.clubhouse_gratitude_reactions : [];
    rxArr.forEach((rx) => {
      const tag = String(rx.client_tag || '');
      const parts = tag.split(':');
      const kind = parts[1];
      if (kind && Object.prototype.hasOwnProperty.call(counts, kind) && kind !== 'warmth') {
        counts[kind] += 1;
      } else {
        counts.warmth += 1;
      }
    });
    return counts;
  }

  function renderFeed() {
    const feedEl = qs('galaxyFeedList');
    if (!feedEl) return;

    const rxLocal = readJsonStorage(RX_MAP_KEY, {});
    const hiddenSet = new Set(readJsonStorage(HIDDEN_POSTS_KEY, []).map(String));

    const filtered = posts.filter((p) => {
      if (hiddenSet.has(String(p.id))) return false;
      if (activeAuthorFilter && String(p.author_name || '').toLowerCase() !== activeAuthorFilter.toLowerCase()) return false;
      if (activeFeedFilter === 'photos') return Boolean(sanitizeImageUrl(p.photo_url));
      if (activeFeedFilter === 'saved') return savedPostIds.has(String(p.id));
      if (activeFeedFilter !== 'all') return p.category === activeFeedFilter;
      return true;
    });

    if (qs('galaxyActiveAuthorBanner')) {
      qs('galaxyActiveAuthorBanner').hidden = !activeAuthorFilter;
      if (qs('galaxyActiveAuthorText')) qs('galaxyActiveAuthorText').textContent = `Showing Sanctuary moments from ${activeAuthorFilter}`;
    }

    feedEl.classList.toggle('is-grid', activeFeedLayout === 'grid');

    if (!filtered.length) {
      feedEl.innerHTML =
        '<div class="members-card" style="grid-column: 1 / -1; text-align: center; padding: 28px;"><p class="members-subtitle" style="font-size:0.94rem;">No moments match this filter yet. Try another category or share the first photo!</p></div>';
      return;
    }

    if (activeFeedLayout === 'grid') {
      feedEl.innerHTML = filtered
        .map((post) => {
          const safePhoto = sanitizeImageUrl(post.photo_url);
          const meta = CATEGORY_META[post.category] || CATEGORY_META.gratitude;
          const totalComments = (commentsByPost[String(post.id)] || []).length;
          return `
            <button type="button" class="galaxy-grid-tile" data-grid-open="${post.id}">
              ${
                safePhoto
                  ? `<img src="${escapeHtml(safePhoto)}" alt="Shared photo by ${escapeHtml(post.author_name)}" loading="lazy" />`
                  : `<div class="galaxy-grid-text-fallback"><span>${meta.badge}</span><strong>"${escapeHtml(post.message)}"</strong></div>`
              }
              <div class="galaxy-grid-overlay">
                <span>${escapeHtml(post.author_name || 'Neighbor')}</span>
                <span>💬 ${totalComments}</span>
              </div>
            </button>`;
        })
        .join('');
      return;
    }

    feedEl.innerHTML = filtered
      .map((post) => {
        const safePhoto = sanitizeImageUrl(post.photo_url);
        const cat = CATEGORY_META[post.category] || CATEGORY_META.gratitude;
        const counts = computeReactionCounts(post);
        const myPostRx = Array.isArray(rxLocal[String(post.id)]) ? rxLocal[String(post.id)] : [];
        const isSaved = savedPostIds.has(String(post.id));
        const postComments = commentsByPost[String(post.id)] || [];
        const isCommentsOpen = openCommentsFor.has(String(post.id)) || postComments.length > 0;
        const place = post.neighborhood ? ` • ${escapeHtml(post.neighborhood)}` : '';
        const initials = escapeHtml((post.author_name || 'S').trim().charAt(0).toUpperCase());

        return `
          <article class="galaxy-post-card" data-post-id="${post.id}">
            <div class="galaxy-post-header">
              <div class="galaxy-post-author-row">
                <span class="galaxy-post-avatar" aria-hidden="true">${initials}</span>
                <div>
                  <div class="galaxy-post-author-name">${escapeHtml(post.author_name || 'Neighbor')}</div>
                  <div class="galaxy-post-meta">${formatRelativeTime(post.created_at)}${place}</div>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:6px;">
                <span class="galaxy-post-cat-chip">${cat.badge}</span>
                <button type="button" class="members-mini-btn" data-hide-post="${post.id}" title="Hide this post">Hide</button>
              </div>
            </div>

            <p class="galaxy-post-quote">${escapeHtml(post.message)}</p>

            ${
              safePhoto
                ? `<button type="button" class="galaxy-post-media-btn" data-grid-open="${post.id}" aria-label="Expand photo from ${escapeHtml(post.author_name)}">
                     <img src="${escapeHtml(safePhoto)}" alt="Shared photo by ${escapeHtml(post.author_name)}" loading="lazy" />
                   </button>`
                : ''
            }

            <div class="galaxy-post-actions">
              <div class="galaxy-rx-group">
                ${REACTIONS.map((rx) => {
                  const active = myPostRx.includes(rx.key);
                  return `<button type="button" class="galaxy-rx-btn${active ? ' is-active' : ''}" data-react-post="${post.id}" data-react-kind="${rx.key}" aria-pressed="${active ? 'true' : 'false'}">
                    <span>${rx.emoji}</span>
                    <span>${counts[rx.key] || 0}</span>
                  </button>`;
                }).join('')}
              </div>

              <div class="galaxy-post-util-group">
                <button type="button" class="members-mini-btn" data-toggle-comments="${post.id}">💬 ${postComments.length}</button>
                <button type="button" class="members-mini-btn${isSaved ? ' is-active' : ''}" data-toggle-bookmark="${post.id}">${isSaved ? '🔖 Saved' : '🔖 Save'}</button>
              </div>
            </div>

            ${
              isCommentsOpen
                ? `<div class="galaxy-comments-box">
                     <div class="galaxy-comment-list">
                       ${
                         postComments.length
                           ? postComments
                               .map((c) => {
                                 const elIcon = (ELEMENT_META[c.element] && ELEMENT_META[c.element].emoji) || '✨';
                                 const canDel = session && session.user && String(c.user_id) === String(session.user.id);
                                 return `
                                   <div class="galaxy-comment-item">
                                     <div>
                                       <strong>${elIcon} ${escapeHtml(c.author_name)}</strong>
                                       ${c.anchor_word ? `<span style="color:#FAD277;font-size:0.7rem;margin-left:4px;">· ${escapeHtml(c.anchor_word)}</span>` : ''}
                                       <div style="margin-top:2px;">${escapeHtml(c.body)}</div>
                                     </div>
                                     ${canDel ? `<button type="button" class="members-mini-btn is-danger" data-delete-comment="${escapeHtml(c.id)}" data-post-id="${post.id}">✕</button>` : ''}
                                   </div>`;
                               })
                               .join('')
                           : '<div style="font-size:0.78rem;color:#B6C9BE;">No replies yet — drop an encouraging note!</div>'
                       }
                     </div>
                     ${
                       session && session.user
                         ? `<form class="galaxy-comment-form" data-comment-form="${post.id}">
                              <input type="text" maxlength="280" required placeholder="Encourage your neighbor..." aria-label="Write a reply" />
                              <button type="submit" class="members-pill-btn" style="padding:7px 14px;">Reply</button>
                            </form>`
                         : `<button type="button" class="members-mini-btn" data-prompt-signin="1">🔑 Sign in to reply in comments</button>`
                     }
                   </div>`
                : ''
            }
          </article>`;
      })
      .join('');
  }

  function renderCircle() {
    const grid = qs('galaxyCircleGrid');
    if (!grid) return;

    const q = circleSearchQuery.trim().toLowerCase();
    const filtered = publicMembers.filter((m) => {
      if (activeCircleElement !== 'all' && m.element !== activeCircleElement) return false;
      if (!q) return true;
      return `${m.display_name} ${m.anchor_word} ${m.bio} ${m.role_label}`.toLowerCase().includes(q);
    });

    if (!filtered.length) {
      grid.innerHTML =
        '<div class="members-card" style="grid-column: 1 / -1; text-align: center;"><p class="members-subtitle">No circle members match that search yet.</p></div>';
      return;
    }

    grid.innerHTML = filtered
      .map((m) => {
        const el = ELEMENT_META[m.element] || ELEMENT_META.fire;
        return `
          <article class="galaxy-circle-card">
            <div class="galaxy-circle-card-top">
              <span class="galaxy-post-avatar">${el.emoji}</span>
              <div>
                <div class="galaxy-post-author-name">${escapeHtml(m.display_name)}</div>
                <div class="galaxy-post-meta">${escapeHtml(m.role_label || 'Sanctuary Member')}</div>
              </div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <span class="galaxy-anchor-tag">${el.label}</span>
              <span class="galaxy-anchor-tag">ANCHOR: ${escapeHtml(m.anchor_word)}</span>
            </div>
            <p class="galaxy-circle-bio">${escapeHtml(m.bio || '')}</p>
            <button type="button" class="members-pill-btn" data-filter-author="${escapeHtml(m.display_name)}" style="margin-top:auto;">📸 See Moments</button>
          </article>`;
      })
      .join('');
  }

  async function handleReactionClick(postId, kind) {
    const rxLocal = readJsonStorage(RX_MAP_KEY, {});
    const key = String(postId);
    const list = Array.isArray(rxLocal[key]) ? [...rxLocal[key]] : [];
    if (list.includes(kind)) return;

    const baseTag = getClientTag();
    const client_tag = kind === 'warmth' ? baseTag : `${baseTag}:${kind}`;

    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/clubhouse_gratitude_reactions`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal'
        },
        body: JSON.stringify({ post_id: Number(postId), client_tag })
      });
      if (res.ok || res.status === 409) {
        list.push(kind);
        rxLocal[key] = list;
        writeJsonStorage(RX_MAP_KEY, rxLocal);
        await fetchPostsAndReactions();
        renderFeed();
      }
    } catch (_) {}
  }

  async function handleToggleBookmark(postId) {
    if (!requireSignedIn('Sign in to bookmark favorite moments to your personal Sanctuary.')) return;
    const idStr = String(postId);
    const already = savedPostIds.has(idStr);

    if (already) savedPostIds.delete(idStr);
    else savedPostIds.add(idStr);
    writeJsonStorage(BOOKMARKS_KEY, [...savedPostIds]);
    renderFeed();

    if (bookmarksBackend === 'supabase') {
      try {
        if (already) {
          await supaFetch(`/rest/v1/member_bookmarks?user_id=eq.${encodeURIComponent(session.user.id)}&post_id=eq.${encodeURIComponent(postId)}`, { method: 'DELETE' });
        } else {
          await supaFetch('/rest/v1/member_bookmarks', {
            method: 'POST',
            headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
            body: { user_id: session.user.id, post_id: Number(postId) }
          });
        }
      } catch (err) {
        if (isMissingRelationErr(err)) bookmarksBackend = 'local';
      }
    }
  }

  async function handleCommentSubmit(postId, formEl) {
    if (!requireSignedIn('Sign in to reply to community moments.')) return;
    const input = formEl.querySelector('input');
    const body = (input ? input.value : '').trim().slice(0, 280);
    if (!body) return;

    const identity = getActiveMemberIdentity();
    const entry = {
      id: `loc_${Date.now()}`,
      post_id: Number(postId),
      user_id: session.user.id,
      author_name: identity.name.slice(0, 60),
      anchor_word: identity.anchor.slice(0, 32),
      element: identity.element,
      body,
      created_at: new Date().toISOString()
    };

    if (commentsBackend === 'supabase') {
      try {
        const inserted = await supaFetch('/rest/v1/clubhouse_post_comments', {
          method: 'POST',
          headers: { Prefer: 'return=representation' },
          body: {
            post_id: Number(postId),
            user_id: session.user.id,
            author_name: entry.author_name,
            anchor_word: entry.anchor_word,
            element: entry.element,
            body
          }
        });
        if (Array.isArray(inserted) && inserted[0]) entry.id = inserted[0].id;
      } catch (err) {
        if (isMissingRelationErr(err)) commentsBackend = 'local';
        else return;
      }
    }

    const key = String(postId);
    if (!commentsByPost[key]) commentsByPost[key] = [];
    commentsByPost[key].push(entry);
    writeJsonStorage(LOCAL_COMMENTS_KEY, commentsByPost);
    openCommentsFor.add(key);
    if (input) input.value = '';
    renderFeed();
  }

  async function handleDeleteComment(postId, commentId) {
    if (!requireSignedIn()) return;
    const key = String(postId);
    commentsByPost[key] = (commentsByPost[key] || []).filter((c) => String(c.id) !== String(commentId));
    writeJsonStorage(LOCAL_COMMENTS_KEY, commentsByPost);
    renderFeed();

    if (commentsBackend === 'supabase' && !String(commentId).startsWith('loc_')) {
      try {
        await supaFetch(`/rest/v1/clubhouse_post_comments?id=eq.${encodeURIComponent(commentId)}&user_id=eq.${encodeURIComponent(session.user.id)}`, { method: 'DELETE' });
      } catch (_) {}
    }
  }

  function clearComposerPhoto() {
    selectedPhotoFile = null;
    if (selectedPhotoPreview) {
      URL.revokeObjectURL(selectedPhotoPreview);
      selectedPhotoPreview = '';
    }
    if (qs('composerPhotoInput')) qs('composerPhotoInput').value = '';
    if (qs('composerPhotoPreviewWrap')) qs('composerPhotoPreviewWrap').hidden = true;
    if (qs('composerPhotoPreviewImg')) qs('composerPhotoPreviewImg').src = '';
  }

  async function handlePostSubmit(e) {
    e.preventDefault();
    const isSignedIn = Boolean(session && session.access_token && session.user);
    if (!isSignedIn && !guestComposerOpen) {
      guestComposerOpen = true;
      renderView();
    }

    const msgEl = qs('composerMessage');
    const message = (msgEl ? msgEl.value : '').trim().slice(0, 320);
    if (!message) {
      showComposerNotice('Write a quick thought or intention before sharing.', 'error');
      return;
    }

    const btn = qs('btnSubmitPost');
    if (btn) btn.disabled = true;
    showComposerNotice('Sharing moment with the Circle...', 'info');

    try {
      const identity = getActiveMemberIdentity();
      let photo_url = null;
      let photo_path = null;
      if (selectedPhotoFile) {
        const uploaded = await uploadPhotoToSupabaseStorage(selectedPhotoFile);
        photo_url = uploaded.publicUrl;
        photo_path = uploaded.objectPath;
      }

      const category = qs('composerCategory')?.value || 'gratitude';
      const neighborhood = (qs('composerNeighborhood')?.value || 'Orange County').trim().slice(0, 60) || 'Orange County';

      await supaFetch('/rest/v1/clubhouse_gratitude_posts', {
        method: 'POST',
        publicOnly: true,
        headers: { Prefer: 'return=minimal' },
        body: {
          author_name: identity.name.slice(0, 60) || 'Member',
          neighborhood,
          category: ['gratitude', 'shoutout', 'win', 'jam-vibe'].includes(category) ? category : 'gratitude',
          message,
          photo_url,
          photo_path,
          warmth_base: 1
        }
      });

      if (msgEl) msgEl.value = '';
      if (qs('composerCharCount')) qs('composerCharCount').textContent = '0 / 320';
      clearComposerPhoto();
      showComposerNotice('Shared! Your moment is now live in the Sanctuary Circle.', 'success');
      await fetchPostsAndReactions();
      renderStories();
      renderFeed();
    } catch (err) {
      showComposerNotice(err.message || 'Unable to post right now.', 'error');
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function renderView() {
    const authCard = qs('memberAuthCard');
    const dash = qs('memberDashboard');
    const isSignedIn = Boolean(session && session.access_token && session.user) && activeAuthTab !== 'set-password';

    if (authCard) authCard.hidden = isSignedIn;
    if (dash) dash.hidden = !isSignedIn;
    setAuthTab(activeAuthTab);

    if (qs('galaxyComposerGuest')) qs('galaxyComposerGuest').hidden = isSignedIn || guestComposerOpen;
    if (qs('galaxyPostForm')) qs('galaxyPostForm').hidden = !isSignedIn && !guestComposerOpen;
    if (qs('composerGuestNameWrap')) qs('composerGuestNameWrap').hidden = isSignedIn || !guestComposerOpen;

    const identity = getActiveMemberIdentity();
    if (isSignedIn) {
      const el = ELEMENT_META[identity.element] || ELEMENT_META.fire;
      if (qs('composerAvatarBadge')) qs('composerAvatarBadge').textContent = el.emoji;
      if (qs('composerAuthorLabel')) qs('composerAuthorLabel').textContent = identity.name;
      if (qs('composerAnchorBadge')) qs('composerAnchorBadge').textContent = `ANCHOR: ${identity.anchor}`;
      if (qs('navQuickAuthLabel')) qs('navQuickAuthLabel').textContent = identity.name.split(' ')[0];
      if (qs('sanctuaryTabLabel')) qs('sanctuaryTabLabel').textContent = 'My Sanctuary';
    } else {
      if (qs('composerAvatarBadge')) qs('composerAvatarBadge').textContent = '🌿';
      if (qs('composerAuthorLabel')) qs('composerAuthorLabel').textContent = identity.name;
      if (qs('composerAnchorBadge')) qs('composerAnchorBadge').textContent = 'GUEST CIRCLE';
      if (qs('navQuickAuthLabel')) qs('navQuickAuthLabel').textContent = 'Sign In / Join';
      if (qs('sanctuaryTabLabel')) qs('sanctuaryTabLabel').textContent = 'Join / Sign In';
    }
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

    // Galaxy mode tabs
    document.querySelectorAll('.galaxy-mode-tab').forEach((btn) => {
      btn.addEventListener('click', () => setGalaxyView(btn.getAttribute('data-galaxy-view')));
    });

    qs('navQuickAuthBtn')?.addEventListener('click', () => {
      setGalaxyView('sanctuary');
      if (!session) setAuthTab('signin');
    });
    qs('btnComposerGuestPost')?.addEventListener('click', () => {
      guestComposerOpen = true;
      renderView();
      qs('composerMessage')?.focus();
    });
    qs('btnCloseGuestComposer')?.addEventListener('click', () => {
      guestComposerOpen = false;
      renderView();
    });
    qs('composerGuestName')?.addEventListener('input', () => {
      if (qs('composerAuthorLabel')) qs('composerAuthorLabel').textContent = getActiveMemberIdentity().name;
    });
    document.querySelectorAll('[data-oauth-provider]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const provider = btn.getAttribute('data-oauth-provider');
        if (provider) startOAuthSignIn(provider);
      });
    });
    qs('btnComposerGoJoin')?.addEventListener('click', () => {
      setGalaxyView('sanctuary');
      setAuthTab('join');
    });
    qs('btnComposerGoSignIn')?.addEventListener('click', () => {
      setGalaxyView('sanctuary');
      setAuthTab('signin');
    });
    qs('btnDashJumpFeed')?.addEventListener('click', () => setGalaxyView('feed'));

    // Auth tabs & forms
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
      pill.addEventListener('click', () => applyElementTint(pill.getAttribute('data-el')));
    });

    qs('memberRsvpList')?.addEventListener('click', (e) => {
      const toggleBtn = e.target.closest('[data-toggle-rsvp]');
      if (toggleBtn) {
        handleRsvpAction(toggleBtn.getAttribute('data-toggle-rsvp'), 'toggle', toggleBtn.getAttribute('data-next-status'));
        return;
      }
      const delBtn = e.target.closest('[data-delete-rsvp]');
      if (delBtn) handleRsvpAction(delBtn.getAttribute('data-delete-rsvp'), 'delete');
    });

    qs('memberDonationList')?.addEventListener('click', (e) => {
      const delBtn = e.target.closest('[data-delete-donation]');
      if (delBtn) handleDeleteDonation(delBtn.getAttribute('data-delete-donation'));
    });

    // Social composer & photo picker
    qs('composerMessage')?.addEventListener('input', (e) => {
      if (qs('composerCharCount')) qs('composerCharCount').textContent = `${e.target.value.length} / 320`;
    });
    qs('btnAttachComposerPhoto')?.addEventListener('click', () => qs('composerPhotoInput')?.click());
    qs('btnRemoveComposerPhoto')?.addEventListener('click', clearComposerPhoto);
    qs('composerPhotoInput')?.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (!ALLOWED_MIME.includes(file.type)) {
        showComposerNotice('Please pick a JPG, PNG, WebP, or GIF image.', 'error');
        clearComposerPhoto();
        return;
      }
      selectedPhotoFile = file;
      selectedPhotoPreview = URL.createObjectURL(file);
      if (qs('composerPhotoPreviewImg')) qs('composerPhotoPreviewImg').src = selectedPhotoPreview;
      if (qs('composerPhotoPreviewWrap')) qs('composerPhotoPreviewWrap').hidden = false;
      showComposerNotice('');
    });
    qs('galaxyPostForm')?.addEventListener('submit', handlePostSubmit);

    // Feed filter & layout toggles
    document.querySelectorAll('[data-feed-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFeedFilter = btn.getAttribute('data-feed-filter') || 'all';
        document.querySelectorAll('[data-feed-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderFeed();
      });
    });

    document.querySelectorAll('[data-feed-layout]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFeedLayout = btn.getAttribute('data-feed-layout') || 'timeline';
        document.querySelectorAll('[data-feed-layout]').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderFeed();
      });
    });

    qs('btnClearAuthorFilter')?.addEventListener('click', () => {
      activeAuthorFilter = '';
      renderFeed();
    });

    // Feed interaction delegation
    qs('galaxyFeedList')?.addEventListener('click', (e) => {
      const rxBtn = e.target.closest('[data-react-post]');
      if (rxBtn) {
        handleReactionClick(rxBtn.getAttribute('data-react-post'), rxBtn.getAttribute('data-react-kind'));
        return;
      }
      const bmBtn = e.target.closest('[data-toggle-bookmark]');
      if (bmBtn) {
        handleToggleBookmark(bmBtn.getAttribute('data-toggle-bookmark'));
        return;
      }
      const cmtBtn = e.target.closest('[data-toggle-comments]');
      if (cmtBtn) {
        const pid = String(cmtBtn.getAttribute('data-toggle-comments'));
        if (openCommentsFor.has(pid)) openCommentsFor.delete(pid);
        else openCommentsFor.add(pid);
        renderFeed();
        return;
      }
      const delCmtBtn = e.target.closest('[data-delete-comment]');
      if (delCmtBtn) {
        handleDeleteComment(delCmtBtn.getAttribute('data-post-id'), delCmtBtn.getAttribute('data-delete-comment'));
        return;
      }
      const hideBtn = e.target.closest('[data-hide-post]');
      if (hideBtn) {
        const hidden = new Set(readJsonStorage(HIDDEN_POSTS_KEY, []).map(String));
        hidden.add(String(hideBtn.getAttribute('data-hide-post')));
        writeJsonStorage(HIDDEN_POSTS_KEY, [...hidden]);
        renderFeed();
        return;
      }
      const signPrompt = e.target.closest('[data-prompt-signin]');
      if (signPrompt) {
        setGalaxyView('sanctuary');
        setAuthTab('signin');
        return;
      }
      const gridOpen = e.target.closest('[data-grid-open]');
      if (gridOpen) {
        const pid = gridOpen.getAttribute('data-grid-open');
        const idx = activeStories.findIndex((s) => String(s.postId) === String(pid));
        if (idx >= 0) {
          openStoryModal(idx);
        } else {
          const post = posts.find((p) => String(p.id) === String(pid));
          if (post) {
            activeStories.unshift({
              id: `post-${post.id}`,
              postId: post.id,
              author: post.author_name || 'Neighbor',
              sub: `${post.neighborhood || 'Orange County'} • ${formatRelativeTime(post.created_at)}`,
              badge: '✨',
              img: sanitizeImageUrl(post.photo_url),
              caption: post.message || ''
            });
            openStoryModal(0);
          }
        }
      }
    });

    qs('galaxyFeedList')?.addEventListener('submit', (e) => {
      const form = e.target.closest('[data-comment-form]');
      if (form) {
        e.preventDefault();
        handleCommentSubmit(form.getAttribute('data-comment-form'), form);
      }
    });

    // Stories events
    qs('galaxyStoriesBar')?.addEventListener('click', (e) => {
      const tile = e.target.closest('[data-open-story]');
      if (tile) openStoryModal(Number(tile.getAttribute('data-open-story') || 0));
    });
    qs('btnCloseStoryModal')?.addEventListener('click', closeStoryModal);
    document.querySelector('[data-close-story]')?.addEventListener('click', closeStoryModal);
    qs('btnStoryPrev')?.addEventListener('click', () => openStoryModal(activeStoryIndex - 1));
    qs('btnStoryNext')?.addEventListener('click', () => openStoryModal(activeStoryIndex + 1));
    qs('btnStoryWarmth')?.addEventListener('click', (e) => {
      const pid = e.currentTarget.getAttribute('data-story-post-id');
      if (pid) handleReactionClick(pid, 'warmth');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && qs('galaxyStoryModal') && !qs('galaxyStoryModal').hidden) closeStoryModal();
    });

    // Circle Directory filters & deep links
    document.querySelectorAll('[data-circle-element]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCircleElement = btn.getAttribute('data-circle-element') || 'all';
        document.querySelectorAll('[data-circle-element]').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderCircle();
      });
    });
    qs('circleSearchInput')?.addEventListener('input', (e) => {
      circleSearchQuery = e.target.value || '';
      renderCircle();
    });
    qs('galaxyCircleGrid')?.addEventListener('click', (e) => {
      const authorBtn = e.target.closest('[data-filter-author]');
      if (authorBtn) {
        activeAuthorFilter = authorBtn.getAttribute('data-filter-author') || '';
        setGalaxyView('feed');
        renderFeed();
      }
    });

    await handleUrlAuthTokens();
    if (!session) await refreshSessionIfNeeded();

    if (session && session.user && activeAuthTab !== 'set-password') {
      await loadDashboardData();
    }
    renderView();
    await fetchCommunityData();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
