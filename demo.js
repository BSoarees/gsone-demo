// Demo build only (GitHub Pages). The form saves the request straight into the
// CRM demo, which lives on the same origin and reads the same localStorage.
(() => {
  const cfg = window.GS_DEMO_CFG || { base: '', crm: '/crm/' };
  const KEY = 'gsone_crm_leads';
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
  const suggest = (budget, timeline) => {
    if (timeline === 'Just exploring') return 'C';
    const high = ['$15,000–$30,000', '$30,000–$50,000', '$50,000+'].includes(budget);
    const soon = timeline === 'As soon as possible' || timeline === '1–3 months';
    return high && soon ? 'A' : 'B';
  };
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));

  window.GS_DEMO = {
    base: cfg.base,
    async submit(d) {
      const a = d.attribution || {}, first = a.first || {}, last = a.last || {};
      const touch = (k) => last[k] || first[k] || null;
      const click = touch('gclid') ? 'google' : touch('fbclid') ? 'meta' : null;
      const utm = touch('utm_source') || click;
      const now = new Date().toISOString();
      const lead = {
        id: uuid(), name: d.name, contact_name: d.name, email: d.email, phone: d.phone, zip: d.zip,
        project_type: d.type, timeline: d.timeline, budget_range: d.budget, interest: d.message || null,
        service_page: a.page || d.service, source: utm ? `Site · ${utm}` : 'Site', stage: 'Novo pedido',
        utm_source: utm, utm_medium: touch('utm_medium'), utm_campaign: touch('utm_campaign'), utm_content: touch('utm_content'), utm_term: touch('utm_term'),
        gclid: touch('gclid'), fbclid: touch('fbclid'), lead_score: suggest(d.budget, d.timeline),
        consent_at: d.consent ? now : null, created_at: now, updated_at: now,
      };
      try { localStorage.setItem(KEY, JSON.stringify([lead, ...(read(KEY) || [])])); } catch { /* private window */ }
      return { ok: true, json: async () => ({ id: lead.id }) };
    },
  };

  const bar = () => {
    const el = document.createElement('div');
    el.className = 'demo-bar';
    el.innerHTML = `<span><b>Demonstração</b> · envie um pedido de orçamento no formulário e veja ele chegar no CRM.</span><a href="${cfg.crm}" target="_blank" rel="noopener">Abrir o CRM ↗</a>`;
    document.body.prepend(el);
  };
  if (document.body) bar(); else document.addEventListener('DOMContentLoaded', bar);
})();
