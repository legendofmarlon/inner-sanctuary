import {
  signup,
  login,
  logout,
  getUser,
  handleAuthCallback,
  requestPasswordRecovery,
  AuthError,
  MissingIdentityError,
} from "https://esm.sh/@netlify/identity@2.0.1";

const UPCOMING_EVENTS = [
  {
    slug: "dec-10-jam-session",
    title: "Jam Session: The Unplugged Playground",
    detail: "Thu, Dec 10, 2026 • 6:00–8:00 PM PST • SoCal Creatives Alton Studio, 1501 W Alton Ave, Santa Ana • Free, substance-free",
  },
  {
    slug: "monthly-open-mic",
    title: "Monthly Community Open Mic",
    detail: "Next date announced soon • Our Sanctuary Clubhouse • RSVP to get first word",
  },
];

const $ = (id) => document.getElementById(id);
const msg = $("member-msg");

function showMessage(text, kind = "ok") {
  msg.textContent = text;
  msg.className = `member-msg show ${kind}`;
  msg.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function authErrorMessage(err) {
  if (err instanceof MissingIdentityError) return "Member sign-in is still waking up. Please refresh in a minute.";
  if (err instanceof AuthError) {
    if (err.status === 401) return "Invalid email or password.";
    if (err.status === 403) return "Signups are currently paused. Contact hello@innersanctuarywellnessfoundation.org for an invite.";
    if (err.status === 422) return "Check your entries — passwords need 8+ characters.";
    if (err.status === 429) return "Too many tries. Wait a few minutes and try again.";
    return err.message || "Something gentle went wrong. Try again.";
  }
  return (err && err.message) || "Something gentle went wrong. Try again.";
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
    await logout().catch(() => {});
    renderSignedOut();
    throw new Error("Your session expired. Please sign in again.");
  }
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

function renderSignedOut() {
  $("auth-card").classList.remove("hidden");
  $("dashboard").classList.add("hidden");
}

function renderUpcoming(mySlugs) {
  $("upcoming-events").innerHTML = UPCOMING_EVENTS.map(
    (e) => `
    <div class="event-row">
      <div><div class="event-title">${e.title}</div><div class="event-detail">${e.detail}</div></div>
      <div style="display:flex;gap:8px;align-items:center">
        <select id="guests-${e.slug}" aria-label="Guests" style="padding:8px;border-radius:8px;border:1.5px solid rgba(43,68,54,.25)">
          ${[1, 2, 3, 4, 5].map((n) => `<option value="${n}">${n} seat${n > 1 ? "s" : ""}</option>`).join("")}
        </select>
        <button type="button" class="btn-sanctuary" data-rsvp="${e.slug}" ${mySlugs.has(e.slug) ? "disabled style='opacity:.5'" : ""}>
          ${mySlugs.has(e.slug) ? "✓ Saved" : "RSVP"}
        </button>
      </div>
    </div>`
  ).join("");
  $("upcoming-events").querySelectorAll("[data-rsvp]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const slug = btn.dataset.rsvp;
      const ev = UPCOMING_EVENTS.find((x) => x.slug === slug);
      const guests = Number($(`guests-${slug}`).value) || 1;
      btn.disabled = true;
      try {
        await api("/.netlify/functions/member-rsvps", {
          method: "POST",
          body: JSON.stringify({ eventSlug: slug, eventTitle: ev.title, guests }),
        });
        showMessage(`Seat saved for ${ev.title} 🌿`);
        await loadDashboard();
      } catch (err) {
        showMessage(err.message, "err");
        btn.disabled = false;
      }
    })
  );
}

function renderRsvps(rsvps) {
  if (!rsvps.length) {
    $("my-rsvps").innerHTML = `<p class="sub">No RSVPs yet — pick a gathering above.</p>`;
    return;
  }
  $("my-rsvps").innerHTML = rsvps
    .map(
      (r) => `
    <div class="history-row">
      <div><div class="event-title">${r.eventTitle}</div>
      <div class="event-detail">${r.guests} seat${r.guests > 1 ? "s" : ""} • saved ${new Date(r.createdAt).toLocaleDateString()}</div></div>
      <button type="button" class="btn-danger-ghost" data-cancel="${r.eventSlug}">Cancel</button>
    </div>`
    )
    .join("");
  $("my-rsvps").querySelectorAll("[data-cancel]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      if (!confirm("Release this seat?")) return;
      try {
        await api(`/.netlify/functions/member-rsvps?slug=${encodeURIComponent(btn.dataset.cancel)}`, { method: "DELETE" });
        showMessage("Seat released. The circle will hold you next time.");
        await loadDashboard();
      } catch (err) {
        showMessage(err.message, "err");
      }
    })
  );
}

function renderDonations({ donations, totalCents, count }) {
  $("donation-total").textContent = `$${(totalCents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  $("donation-count").textContent =
    count === 0 ? "No seeds planted yet" : `${count} seed${count > 1 ? "s" : ""} planted • lifetime giving`;
  $("donation-history").innerHTML = donations.length
    ? donations
        .map(
          (d) => `
      <div class="history-row">
        <div><div class="event-title">$${(d.amountCents / 100).toFixed(2)}</div>
        <div class="event-detail">${d.fund.replace(/-/g, " ")} • ${d.occurredOn}${d.note ? ` • ${d.note}` : ""}</div></div>
        <span class="pill">logged</span>
      </div>`
        )
        .join("")
    : "";
}

async function loadDashboard() {
  const [profileRes, rsvpRes, donationRes] = await Promise.all([
    api("/.netlify/functions/member-profile"),
    api("/.netlify/functions/member-rsvps"),
    api("/.netlify/functions/member-donations"),
  ]);
  const p = profileRes.profile || {};
  $("pf-name").value = p.displayName || "";
  $("pf-anchor").value = p.anchorWord || "";
  $("pf-element").value = p.favoriteElement || "";
  renderUpcoming(new Set(rsvpRes.rsvps.map((r) => r.eventSlug)));
  renderRsvps(rsvpRes.rsvps);
  renderDonations(donationRes);
}

async function refreshAuthUI() {
  const user = await getUser();
  if (!user) {
    renderSignedOut();
    return;
  }
  $("auth-card").classList.add("hidden");
  $("dashboard").classList.remove("hidden");
  const name = user.name || user.email;
  $("welcome-line").textContent = `Welcome home, ${name} 🌿`;
  $("member-since").textContent = `${user.email} • member of the circle`;
  try {
    await loadDashboard();
  } catch (err) {
    showMessage(err.message, "err");
  }
}

function wireAuth() {
  $("tab-signup").addEventListener("click", () => {
    $("tab-signup").classList.add("on");
    $("tab-login").classList.remove("on");
    $("signup-form").classList.remove("hidden");
    $("login-form").classList.add("hidden");
  });
  $("tab-login").addEventListener("click", () => {
    $("tab-login").classList.add("on");
    $("tab-signup").classList.remove("on");
    $("login-form").classList.remove("hidden");
    $("signup-form").classList.add("hidden");
  });

  $("signup-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $("su-name").value.trim();
    try {
      const user = await signup($("su-email").value.trim(), $("su-password").value, { full_name: name });
      if (user.emailVerified) {
        showMessage(`Welcome to the circle, ${name || user.email} 🌻 You are signed in.`);
      } else {
        showMessage("Check your email to confirm your account, then sign in. 🌿");
      }
      await refreshAuthUI();
    } catch (err) {
      showMessage(authErrorMessage(err), "err");
    }
  });

  $("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const user = await login($("li-email").value.trim(), $("li-password").value);
      showMessage(`Welcome back, ${user.email} 🌿`);
      await refreshAuthUI();
    } catch (err) {
      showMessage(authErrorMessage(err), "err");
    }
  });

  $("btn-forgot").addEventListener("click", async () => {
    const email = $("li-email").value.trim();
    if (!email) {
      showMessage("Enter your email first, then tap Forgot password.", "err");
      return;
    }
    try {
      await requestPasswordRecovery(email);
      showMessage("Check your inbox for a password reset link. 💌");
    } catch (err) {
      showMessage(authErrorMessage(err), "err");
    }
  });

  $("btn-logout").addEventListener("click", async () => {
    await logout().catch(() => {});
    renderSignedOut();
    showMessage("Signed out. The circle keeps your seat warm. 🌙");
  });
}

function wireDashboard() {
  $("profile-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await api("/.netlify/functions/member-profile", {
        method: "PUT",
        body: JSON.stringify({
          displayName: $("pf-name").value,
          anchorWord: $("pf-anchor").value,
          favoriteElement: $("pf-element").value,
        }),
      });
      showMessage("Profile saved 🌻 Echo will remember.");
    } catch (err) {
      showMessage(err.message, "err");
    }
  });

  $("donation-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await api("/.netlify/functions/member-donations", {
        method: "POST",
        body: JSON.stringify({
          amountDollars: $("dn-amount").value,
          occurredOn: $("dn-date").value,
          fund: $("dn-fund").value,
          note: $("dn-note").value,
        }),
      });
      $("donation-form").reset();
      showMessage("Seed logged. Thank you for growing the circle. 🌱");
      await loadDashboard();
    } catch (err) {
      showMessage(err.message, "err");
    }
  });
}

(async function init() {
  wireAuth();
  wireDashboard();
  $("dn-date").value = new Date().toISOString().slice(0, 10);
  try {
    const cb = await handleAuthCallback();
    if (cb?.type === "confirmation") showMessage("Email confirmed — you are signed in. 🌻");
    if (cb?.type === "recovery") showMessage("Set a new password below, then sign in. 💌");
  } catch (err) {
    showMessage(authErrorMessage(err), "err");
  }
  await refreshAuthUI();
})();
