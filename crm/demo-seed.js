// Demo only (GitHub Pages). Seeds sample requests on the first visit and shows a "Demo" badge.
(() => {
  const KEY = 'gsone_crm_leads', SEEDED = 'gsone_crm_demo_seeded';
  try {
    if (!localStorage.getItem(SEEDED)) {
      const now = Date.now();
      const ago = (h) => new Date(now - h * 3600000).toISOString();
      const samples = [
        { id: 'demo-1', name: 'Jane Doe', contact_name: 'Jane Doe', phone: '(386) 555-0199', email: 'jane@example.com', zip: '32137', project_type: 'Summer kitchen', timeline: '1–3 months', budget_range: '$30,000–$50,000', lead_score: 'A', stage: 'Novo pedido', source: 'Site · google', utm_source: 'google', utm_campaign: 'summer-kitchens', gclid: 'demo', service_page: '/summer-kitchens', interest: 'Covered patio, about 20x14. Want a grill, sink and pizza oven.', created_at: ago(2) },
        { id: 'demo-2', name: 'Mark Rivera', contact_name: 'Mark Rivera', phone: '(904) 555-0144', email: 'mark@example.com', zip: '32084', project_type: 'Bathroom remodeling', timeline: 'As soon as possible', budget_range: '$15,000–$30,000', lead_score: 'A', stage: 'Contato feito', source: 'Site · meta', utm_source: 'facebook', utm_campaign: 'bathroom-remodeling', service_page: '/bathroom-remodeling', created_at: ago(30) },
        { id: 'demo-3', name: 'Lucia Alves', contact_name: 'Lucia Alves', phone: '(386) 555-0120', zip: '32164', project_type: 'Flooring', timeline: '3–6 months', budget_range: 'Under $15,000', lead_score: 'B', stage: 'Visita marcada', visit_at: new Date(now + 2 * 86400000).toISOString(), preferred_language: 'Português', source: 'Indicação', created_at: ago(80) },
        { id: 'demo-4', name: 'Tom Becker', contact_name: 'Tom Becker', phone: '(386) 555-0177', zip: '32136', project_type: 'Summer kitchen', timeline: '1–3 months', budget_range: '$50,000+', lead_score: 'A', stage: 'Orçamento enviado', estimated_value: 48500, source: 'Site · google', utm_source: 'google', created_at: ago(200) },
      ];
      let current = [];
      try { current = JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch { current = []; }
      localStorage.setItem(KEY, JSON.stringify([...current, ...samples]));
      localStorage.setItem(SEEDED, '1');
    }
  } catch { /* storage blocked: the CRM still opens, just empty */ }

  const cfg = { site: '/gsone-demo/' };
  window.addEventListener('load', () => setTimeout(() => {
    const el = document.createElement('div');
    el.setAttribute('style', 'position:fixed;right:12px;bottom:12px;z-index:9999;max-width:calc(100vw - 24px);padding:8px 12px;border-radius:8px;background:#1f1a16;color:#f3ece4;font:500 12px/1.4 system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.3)');
    el.innerHTML = `<b style="color:#e7b48f">Demo</b> · os dados ficam só neste navegador · <a href="${cfg.site}" style="color:#e7b48f">← site</a>`;
    document.body.appendChild(el);
  }, 800));
})();
