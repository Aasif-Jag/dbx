// The private register receiver acknowledges a saved enquiry with its request_id.
// It must treat repeat requests with the same ID as one enquiry and one notification.
module.exports = async function enquiry(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end();
  }
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') return res.status(415).end();
  const { DBX_REGISTER_URL: url, DBX_REGISTER_TOKEN: token, DBX_PRIVACY_URL: privacy, DBX_STAGING: staging } = process.env;
  if (staging !== 'true' && (!url?.startsWith('https://') || !token || !privacy?.startsWith('https://'))) return res.status(503).end();

  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) return res.status(400).end();
  const text = (key, max, required = false) => {
    const value = body[key] ?? '';
    if (typeof value !== 'string' || value.length > max || /[\u0000-\u001f\u007f]/.test(value) ||
        (required && !value.trim())) throw Error(key);
    return value.trim();
  };
  const choice = (key, allowed) => {
    if (!allowed.includes(body[key])) throw Error(key);
    return body[key];
  };

  let record;
  try {
    const id = text('request_id', 36, true);
    if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id)) throw Error();
    const email = text('parent_email', 254, true);
    const age = text('player_age', 2, true);
    const campaign = text('campaign', 80);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^[1-9]\d?$/.test(age) ||
        !/^[a-z0-9_-]*$/i.test(campaign)) throw Error();
    const source = choice('source', ['word_of_mouth', 'social_media', 'google', 'school', 'club', 'organisation', 'event', 'other']);
    record = {
      request_id: id, received_at: new Date().toISOString(), campaign, source,
      organisation: ['school', 'club', 'organisation'].includes(source) ? text('organisation', 120, true) : '',
      referral_name: text('referral_name', 100), player_name: text('player_name', 80, true), player_age: Number(age),
      parent_name: text('parent_name', 100, true), parent_email: email, parent_phone: text('parent_phone', 32),
      family_type: choice('family_type', ['new', 'returning']),
      intended_route: choice('intended_route', ['xp_experience', 'soccer3_experience', 'complete_experience', 'unsure']),
      marketing_consent: body.marketing_consent === 'yes'
    };
  } catch {
    return res.status(400).json({ received: false });
  }
  if (staging === 'true') return res.status(200).json({ received: true });
  try {
    const response = await fetch(url, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json', 'Idempotency-Key': record.request_id },
      body: JSON.stringify(record)
    });
    if (!response.ok || (await response.json()).request_id !== record.request_id) throw Error();
    return res.status(200).json({ received: true });
  } catch {
    return res.status(503).json({ received: false });
  }
};
