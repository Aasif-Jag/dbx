const form = document.querySelector('.mem-form');
const fields = form.elements;
const statusLine = document.querySelector('#enquiry-status');
const organisationField = document.querySelector('#organisation-field');
const campaignCode = new URLSearchParams(location.search).get('utm_campaign') || '';
let pendingPayload;
let sending = false;
fields['enquiry-fields'].disabled = form.dataset.ready !== 'true';

function updateSource() {
  const needed = ['school', 'club', 'organisation'].includes(fields.source.value);
  organisationField.hidden = !needed;
  fields.organisation.disabled = !needed;
  fields.organisation.required = needed;
}
fields.source.addEventListener('change', updateSource);
updateSource();

document.querySelectorAll('a[href*="#enquire"]').forEach(link => {
  link.addEventListener('click', () => {
    fields.intended_route.value = link.dataset.route || 'unsure';
  });
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (sending || fields['enquiry-fields'].disabled) return;
  const values = Object.fromEntries(new FormData(form));
  values.campaign = /^[a-z0-9_-]{1,80}$/i.test(campaignCode) ? campaignCode : '';
  const content = JSON.stringify(values);
  if (pendingPayload?.content !== content) {
    pendingPayload = { content, requestId: crypto.randomUUID() };
  }
  sending = true;
  fields['enquiry-fields'].disabled = true;
  statusLine.textContent = 'Sending your enquiry…';
  try {
    const response = await fetch(form.action, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...values, request_id: pendingPayload.requestId })
    });
    if (response.status === 400) {
      statusLine.textContent = 'Please check your email address, the player’s age and the required fields, then try again.';
      return;
    }
    if (!response.ok || !(await response.json()).received) throw Error();
    form.reset();
    updateSource();
    fields['enquiry-fields'].hidden = true;
    statusLine.textContent = 'DBX has received your enquiry and will contact you about the next step. Attendance is confirmed separately.';
    statusLine.focus();
  } catch {
    statusLine.textContent = 'Receipt could not be confirmed. Your details are still here. Please try again.';
  } finally {
    sending = false;
    fields['enquiry-fields'].disabled = false;
  }
});
