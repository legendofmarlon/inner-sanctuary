/**
 * Netlify Event-Triggered Serverless Function: submission-created
 * Automatically invoked by Netlify Forms on verified form submissions:
 *   - sanctuary-intake
 *   - community-loop
 *   - sanctuary-newsletter
 *
 * Exports a callable default handler (compatible with Netlify's standard ESM
 * function runtime) with `.formSubmitted` attached (plus named export) for
 * event-handler compatibility.
 */

const TRACKED_FORMS = new Set([
  'sanctuary-intake',
  'community-loop',
  'sanctuary-newsletter'
]);

const LANE_RULES = [
  {
    lane: 'Funder / Sponsor / CRA Lead',
    priority: 'high',
    rolePatterns: ['sponsorship', 'donation', 'funder', 'grant', 'cra', 'sponsor'],
    textPatterns: ['cra', 'community reinvestment', 'grantmaker', 'foundation', 'sponsor', '501(c)(3)', 'tax-exempt', 'ein', 'philanthrop', 'lmi']
  },
  {
    lane: 'Venue / Housing Partner',
    priority: 'high',
    rolePatterns: ['housing', 'retreat center', 'studio partnership', 'host a permission to pause', 'venue'],
    textPatterns: ['affordable housing', 'retreat center', 'venue', 'space partner', 'property', 'campus', 'workplace activation', 'innertunement studio']
  },
  {
    lane: 'Open Mic Artist',
    priority: 'medium',
    rolePatterns: ['artist', 'performer', 'open mic'],
    textPatterns: ['open mic', 'spoken word', 'poetry', 'acoustic', 'jam session', 'unplugged', 'singer', 'musician', 'perform', 'stage slot']
  },
  {
    lane: 'Volunteer / Care',
    priority: 'medium',
    rolePatterns: ['volunteer', 'care'],
    textPatterns: ['volunteer', 'facilitator', 'trauma-informed', 'breathwork', 'sound bowl', 'counselor', 'therapist', 'help out', 'mutual aid']
  }
];

function pickField(data, humanFields, keys) {
  for (const key of keys) {
    if (data && typeof data[key] === 'string' && data[key].trim()) {
      return data[key].trim();
    }
    if (humanFields && typeof humanFields[key] === 'string' && humanFields[key].trim()) {
      return humanFields[key].trim();
    }
  }
  return '';
}

function classifyPriorityLane({ formName, role, message }) {
  const roleLower = (role || '').toLowerCase();
  const textLower = `${formName || ''} ${role || ''} ${message || ''}`.toLowerCase();

  for (const rule of LANE_RULES) {
    if (rule.rolePatterns.some((kw) => roleLower.includes(kw))) {
      return { lane: rule.lane, priority: rule.priority, matchedBy: 'role' };
    }
  }

  for (const rule of LANE_RULES) {
    if (rule.textPatterns.some((kw) => textLower.includes(kw))) {
      return { lane: rule.lane, priority: rule.priority, matchedBy: 'content' };
    }
  }

  return { lane: 'Community Member', priority: 'standard', matchedBy: 'default' };
}

function buildSummary(rawPayload = {}) {
  const payload = rawPayload.payload && typeof rawPayload.payload === 'object'
    ? rawPayload.payload
    : rawPayload;

  const formName = payload.form_name || payload.formName || 'unknown-form';
  const data = payload.data && typeof payload.data === 'object' ? payload.data : {};
  const humanFields = payload.human_fields && typeof payload.human_fields === 'object' ? payload.human_fields : {};

  const fields = {
    name: pickField(data, humanFields, ['name', 'Name', 'full_name']),
    email: pickField(data, humanFields, ['email', 'Email']).toLowerCase(),
    role: pickField(data, humanFields, ['role', 'Role']),
    contact_info: pickField(data, humanFields, ['contact_info', 'Contact Info', 'handle', 'phone']),
    message: pickField(data, humanFields, ['message', 'Message', 'notes'])
  };

  const classification = classifyPriorityLane({
    formName,
    role: fields.role,
    message: fields.message
  });

  return {
    event: 'submission-created',
    form_name: formName,
    tracked_site_form: TRACKED_FORMS.has(formName),
    submitted_at: payload.created_at || new Date().toISOString(),
    priority_lane: classification.lane,
    priority: classification.priority,
    matched_by: classification.matchedBy,
    fields
  };
}

async function forwardToWebhooks(summary) {
  const discordUrl = process.env.DISCORD_WEBHOOK_URL;
  const sanctuaryUrl = process.env.SANCTUARY_WEBHOOK_URL;
  const results = [];

  if (discordUrl) {
    try {
      const res = await fetch(discordUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'Inner Sanctuary Forms',
          embeds: [
            {
              title: `[${summary.priority_lane}] ${summary.form_name}`,
              color: summary.priority === 'high' ? 0xC59A3F : 0x2B4436,
              fields: [
                { name: 'Name', value: summary.fields.name || '—', inline: true },
                { name: 'Email', value: summary.fields.email || '—', inline: true },
                { name: 'Role', value: summary.fields.role || '—', inline: true },
                { name: 'Contact Info', value: summary.fields.contact_info || '—', inline: true },
                { name: 'Message', value: (summary.fields.message || '—').slice(0, 1000) }
              ],
              timestamp: summary.submitted_at
            }
          ]
        })
      });
      results.push({ target: 'discord', ok: res.ok, status: res.status });
    } catch (err) {
      console.error('[submission-created] Discord webhook error:', err.message);
      results.push({ target: 'discord', ok: false, error: err.message });
    }
  }

  if (sanctuaryUrl && sanctuaryUrl !== discordUrl) {
    try {
      const res = await fetch(sanctuaryUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(summary)
      });
      results.push({ target: 'sanctuary_webhook', ok: res.ok, status: res.status });
    } catch (err) {
      console.error('[submission-created] Sanctuary webhook error:', err.message);
      results.push({ target: 'sanctuary_webhook', ok: false, error: err.message });
    }
  }

  return results;
}

export async function formSubmitted(payload) {
  const summary = buildSummary(payload);
  console.log(JSON.stringify(summary));
  const webhookResults = await forwardToWebhooks(summary);
  return { ok: true, summary, webhookResults };
}

async function handler(reqOrEvent) {
  const isWebRequest = reqOrEvent && typeof reqOrEvent.json === 'function';
  let rawPayload = {};

  try {
    if (isWebRequest) {
      rawPayload = await reqOrEvent.json();
    } else if (reqOrEvent && typeof reqOrEvent.body === 'string') {
      rawPayload = JSON.parse(reqOrEvent.body || '{}');
    } else if (reqOrEvent && typeof reqOrEvent === 'object') {
      rawPayload = reqOrEvent;
    }
  } catch (err) {
    console.error('[submission-created] Failed to parse payload:', err.message);
    if (isWebRequest) {
      return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON payload' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: false, error: 'Invalid JSON payload' })
    };
  }

  const result = await formSubmitted(rawPayload);

  if (isWebRequest) {
    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(result)
  };
}

handler.formSubmitted = formSubmitted;
export default handler;
export { classifyPriorityLane, buildSummary };
