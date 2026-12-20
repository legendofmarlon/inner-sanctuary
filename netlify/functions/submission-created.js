const { EVENT_FORMS, generateEventSubmissionPdf } = require('./_event-pdf');

function escapeHtml(val) {
  return String(val == null ? '' : val).replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}

function getEventRecipients() {
  const raw = (process.env.EVENT_FORM_RECIPIENTS || '').trim();
  const parsed = raw
    .split(/[,;]+/)
    .map((e) => e.trim())
    .filter((e) => e && e.includes('@'));
  if (parsed.length) return parsed.map((e) => ({ email: e }));
  return [{ email: 'hello@innersanctuarywellnessfoundation.org', name: 'Inner Sanctuary Team' }];
}

/**
 * Netlify Serverless Event Function: submission-created
 * Automatically triggered by Netlify Forms when a submission is verified.
 */

function classifyPriorityTier(formName = '', role = '', message = '') {
  const formLower = String(formName).toLowerCase();
  const roleLower = String(role).toLowerCase();
  const msgLower = String(message).toLowerCase();
  const combined = `${roleLower} ${msgLower}`;

  if (
    roleLower.includes('sponsor') ||
    roleLower.includes('donation') ||
    roleLower.includes('funder') ||
    roleLower.includes('grant') ||
    roleLower.includes('cra') ||
    roleLower.includes('housing') ||
    roleLower.includes('retreat center') ||
    roleLower.includes('studio partnership') ||
    combined.includes('community reinvestment') ||
    combined.includes('501(c)(3)')
  ) {
    return 'HIGH PRIORITY: Sponsor / Grant / CRA Partner';
  }

  if (
    roleLower.includes('artist') ||
    roleLower.includes('performer') ||
    roleLower.includes('open mic') ||
    msgLower.includes('open mic') ||
    msgLower.includes('spoken word')
  ) {
    return 'STAGE: Open Mic Artist';
  }

  if (
    roleLower.includes('host') ||
    roleLower.includes('volunteer') ||
    roleLower.includes('care') ||
    roleLower.includes('collaboration') ||
    msgLower.includes('volunteer')
  ) {
    return 'OPS: Volunteer / Care';
  }

  if (formLower === 'community-loop' || formLower === 'sanctuary-newsletter') {
    return 'CIRCLE: Community Member';
  }

  return 'CIRCLE: Community Member';
}

exports.handler = async function (event) {
  let payload = {};
  try {
    const parsed = JSON.parse(event && event.body ? event.body : '{}');
    payload = parsed.payload || parsed || {};
  } catch (err) {
    console.error('[submission-created] Invalid JSON body:', err.message);
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: false, error: 'Invalid JSON payload' })
    };
  }

  const formName = payload.form_name || payload.formName || 'unknown-form';
  const data = payload.data && typeof payload.data === 'object' ? payload.data : {};
  const name = String(data.name || '').trim();
  const email = String(data.email || '').trim().toLowerCase();
  const role = String(data.role || '').trim();
  const contactInfo = String(data.contact_info || '').trim();
  const message = String(data.message || '').trim();

  const priorityTier = classifyPriorityTier(formName, role, message);

  const summary = {
    event: 'submission-created',
    form_name: formName,
    priority_tier: priorityTier,
    submitted_at: payload.created_at || new Date().toISOString(),
    data: {
      name,
      email,
      role,
      contact_info: contactInfo,
      message
    }
  };

  console.log(JSON.stringify(summary));

  const brevoApiKey = (process.env.BREVO_API_KEY || '').trim();
  const isWelcomeForm = formName === 'community-loop' || formName === 'sanctuary-newsletter';
  const isTrackedBrevoForm = isWelcomeForm || formName === 'sanctuary-intake';
  const isEventForm = Boolean(EVENT_FORMS[formName]);

  // 0. Branded HTML + PDF Attachment Email for 2027 Event Forms
  if (brevoApiKey && isEventForm) {
    try {
      const pdfResult = await generateEventSubmissionPdf(
        formName,
        data,
        payload.created_at || new Date().toISOString()
      );
      if (pdfResult) {
        const recipients = getEventRecipients();
        const rowsHtml = pdfResult.entries
          .map(
            (item, idx) => `
              <tr>
                <td style="padding:10px 14px;background:${idx % 2 === 0 ? '#FFFFFF' : '#F4EEE6'};border-bottom:1px solid #E5DDD0;border-left:3px solid ${pdfResult.accentHex};">
                  <div style="font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#584C56;margin-bottom:3px;">${escapeHtml(item.label)}</div>
                  <div style="font-size:14px;color:#16241E;line-height:1.5;white-space:pre-wrap;">${escapeHtml(item.value)}</div>
                </td>
              </tr>`
          )
          .join('');

        const eventEmailHtml = `
          <div style="font-family:'Plus Jakarta Sans',Arial,sans-serif;max-width:640px;margin:0 auto;background:#FAF7EF;border:1.5px solid ${pdfResult.accentHex};border-radius:16px;overflow:hidden;">
            <div style="background:${pdfResult.headerHex};padding:26px 28px;text-align:center;border-bottom:3px solid ${pdfResult.accentHex};">
              <img src="https://innersanctuarywellnessfoundation.org/images/nav-emblem-96.png" alt="Inner Sanctuary Emblem" width="58" height="58" style="display:block;margin:0 auto 10px;border-radius:50%;border:2px solid #F6D884;" />
              <div style="font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#F6D884;font-weight:700;">Inner Sanctuary Wellness Foundation &bull; ${escapeHtml(pdfResult.meta.badge)}</div>
              <h1 style="margin:8px 0 4px;font-size:22px;color:#FFFDF7;font-family:Georgia,serif;">${escapeHtml(pdfResult.meta.title)}</h1>
              <div style="font-size:13px;color:#EAE3DC;">${escapeHtml(pdfResult.meta.subtitle)}</div>
              <div style="font-size:12px;color:#F6D884;margin-top:6px;">Submitted: ${escapeHtml(pdfResult.formattedDate)}</div>
            </div>
            <div style="padding:22px 24px;">
              <p style="margin:0 0 14px;font-size:13px;color:#3C5046;">A branded PDF copy (<strong>${escapeHtml(pdfResult.filename)}</strong>) is attached to this email for easy saving and printing.</p>
              <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border:1px solid #DED6C6;border-radius:8px;overflow:hidden;">
                ${rowsHtml}
              </table>
              <p style="margin:18px 0 0;font-size:12px;color:#526359;text-align:center;">Inner Sanctuary Wellness Foundation &bull; California 501(c)(3) &bull; EIN: 39-3757168</p>
            </div>
          </div>
        `.trim();

        const submitterLabel =
          data.name || data.contact_name || data.name_stage_contact || 'New Submission';

        const eventEmailRes = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'api-key': brevoApiKey,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            sender: {
              name: 'Inner Sanctuary Events',
              email: 'hello@innersanctuarywellnessfoundation.org'
            },
            to: recipients,
            subject: `[${pdfResult.meta.badge}] ${pdfResult.meta.title} — ${submitterLabel}`.slice(0, 140),
            htmlContent: eventEmailHtml,
            attachment: [
              {
                name: pdfResult.filename,
                content: pdfResult.base64
              }
            ]
          })
        });

        if (!eventEmailRes.ok) {
          const errBody = await eventEmailRes.text().catch(() => '');
          console.error('[submission-created] Event PDF email failed:', eventEmailRes.status, errBody.slice(0, 200));
        } else {
          console.log('[submission-created] Event PDF email sent:', {
            status: eventEmailRes.status,
            formName,
            filename: pdfResult.filename,
            recipientCount: recipients.length
          });
        }
      }
    } catch (err) {
      console.error('[submission-created] Event PDF email error:', err.message);
    }
  }

  if (brevoApiKey && email && isTrackedBrevoForm) {
    const nameParts = name ? name.split(/\s+/) : [];
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ');
    const listId = Number(process.env.BREVO_LIST_ID) || 2;

    // 1. Upsert contact into Brevo
    try {
      const brevoPayload = {
        email,
        attributes: {
          FIRSTNAME: firstName,
          LASTNAME: lastName,
          SOURCE_FORM: formName,
          ROLE: role,
          PRIORITY_TIER: priorityTier,
          CONTACT_INFO: contactInfo
        },
        listIds: [listId],
        updateEnabled: true
      };

      const brevoRes = await fetch('https://api.brevo.com/v3/contacts', {
        method: 'POST',
        headers: {
          'api-key': brevoApiKey,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(brevoPayload)
      });

      if (!brevoRes.ok) {
        const errBody = await brevoRes.text().catch(() => '');
        console.error('[submission-created] Brevo contact sync failed:', brevoRes.status, errBody.slice(0, 200));
      } else {
        console.log('[submission-created] Brevo contact synced:', { status: brevoRes.status, listId, sourceForm: formName });
      }
    } catch (err) {
      console.error('[submission-created] Brevo contact sync error:', err.message);
    }

    // 2. Automated HTML welcome email for community-loop / sanctuary-newsletter
    if (isWelcomeForm) {
      try {
        const rawGreeting = firstName || 'Friend';
        const greetingName = rawGreeting.replace(/[&<>"']/g, (ch) => (
          { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
        ));
        const htmlContent = `
          <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #FAF7F0; color: #1E3127; border: 1.5px solid #C59A3F; border-radius: 16px; overflow: hidden;">
            <div style="background: #17271E; padding: 26px 28px; text-align: center; border-bottom: 2px solid #C59A3F;">
              <div style="font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: #F5D77F; font-weight: 700;">Inner Sanctuary Wellness Foundation • 501(c)(3)</div>
              <h1 style="margin: 8px 0 0; font-size: 24px; color: #FFFDF7; font-family: Georgia, serif;">Welcome Home to the Circle, ${greetingName}</h1>
            </div>
            <div style="padding: 26px 28px; line-height: 1.65; font-size: 15px;">
              <p style="margin-top: 0;">We're honored to have you with us. Inner Sanctuary is a substance-free, trauma-informed creative wellness community—holding unhurried space to breathe, express, and belong without pressure or masks.</p>
              <p><strong>Need a quiet reset today?</strong> Step into our <a href="https://innersanctuarywellnessfoundation.org/#experience" style="color: #8C6D23; font-weight: 700;">60-Second Pause Booth &amp; Digital Sanctuary</a> anytime you need a moment to ground.</p>
              <div style="background: #F0ECE1; border-left: 4px solid #C59A3F; padding: 14px 16px; border-radius: 8px; margin: 18px 0;">
                <div style="font-weight: 700; color: #17271E;">🎶 Upcoming Gathering: Jam Session — The Unplugged Playground</div>
                <div style="font-size: 14px; margin-top: 4px;">Thursday, Dec 10 • 6:00 PM – 8:00 PM PST • 1501 W Alton Ave, Santa Ana, CA</div>
              </div>
              <p style="margin-bottom: 0; font-size: 14px; color: #526359;">With warmth,<br><strong>Teshia Campbell &amp; Marlon Smith</strong><br>Inner Sanctuary Wellness Foundation</p>
            </div>
          </div>
        `.trim();

        const emailRes = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'api-key': brevoApiKey,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            sender: {
              name: 'Inner Sanctuary Wellness Foundation',
              email: 'hello@innersanctuarywellnessfoundation.org'
            },
            to: [{ email, name: name || greetingName }],
            subject: `Welcome to the Sanctuary Circle, ${greetingName} 🌿`,
            htmlContent
          })
        });

        if (!emailRes.ok) {
          const errBody = await emailRes.text().catch(() => '');
          console.error('[submission-created] Brevo welcome email failed:', emailRes.status, errBody.slice(0, 200));
        } else {
          console.log('[submission-created] Brevo welcome email sent:', { status: emailRes.status, formName });
        }
      } catch (err) {
        console.error('[submission-created] Brevo welcome email error:', err.message);
      }
    }
  }

  const webhookUrl = process.env.SANCTUARY_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(summary)
      });
      if (!res.ok) {
        console.error('[submission-created] Webhook returned status:', res.status);
      }
    } catch (err) {
      console.error('[submission-created] Webhook forward failed:', err.message);
    }
  }

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ok: true, summary })
  };
};
