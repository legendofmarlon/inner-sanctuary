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
