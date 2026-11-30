(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desktop = matchMedia('(min-width: 961px)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const store = { get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} } };

  /* ---------- Attribution + events (works with or without GTM) ---------- */
  window.dataLayer = window.dataLayer || [];
  const track = (event, params = {}) => window.dataLayer.push({ event, page_type: document.body.className.split(' ')[0], ...params });
  const qs = new URLSearchParams(location.search);
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'gbraid', 'wbraid', 'fbclid', 'msclkid'];
  const touch = Object.fromEntries(keys.filter((k) => qs.get(k)).map((k) => [k, qs.get(k).slice(0, 200)]));
  if (!store.get('gs_first') && (Object.keys(touch).length || document.referrer)) store.set('gs_first', { ...touch, landing: location.pathname, referrer: document.referrer.slice(0, 300), at: new Date().toISOString() });
  if (Object.keys(touch).length) store.set('gs_last', { ...touch, landing: location.pathname });
  document.addEventListener('click', (e) => { const t = e.target.closest('[data-track]'); if (t) track(t.dataset.track === 'call' ? 'click_to_call' : 'cta_click', { cta: t.dataset.track }); });

  /* ---------- Message match: ?city=Jacksonville swaps the location in ad heroes ---------- */
  const cities = ['Palm Coast', 'St. Augustine', 'Jacksonville', 'Daytona Beach', 'Ormond Beach', 'Flagler Beach', 'Bunnell', 'Port Orange', 'Nocatee', 'Vilano Beach', 'Palatka'];
  const cityParam = (qs.get('city') || '').toLowerCase().replace(/[-_+]/g, ' ').replace(/\bst\b\.?/, 'st.');
  const city = cities.find((c) => c.toLowerCase() === cityParam);
  if (city) $$('[data-city]').forEach((el) => (el.textContent = city));

  /* ---------- Header, menu, sticky CTA ---------- */
  const hdr = $('.hdr');
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    hdr.classList.toggle('solid', y > 40);
    hdr.classList.toggle('away', y > 600 && y > lastY && !$('.hdr-nav.open'));
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const menuBtn = $('.menu-btn');
  if (menuBtn) {
    const nav = $('#nav');
    const set = (open) => { nav.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); hdr.classList.toggle('solid', open || scrollY > 40); };
    menuBtn.addEventListener('click', () => set(!nav.classList.contains('open')));
    $$('a', nav).forEach((a) => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', (e) => e.key === 'Escape' && set(false));
  }
  const sticky = $('[data-sticky]');
  if (sticky && 'IntersectionObserver' in window) {
    let pastHero = false, formVisible = false;
    const upd = () => sticky.classList.toggle('on', pastHero && !formVisible);
    const hero = $('.ad-hero, .ty');
    if (hero) new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; upd(); }, { rootMargin: '-40% 0px 0px 0px' }).observe(hero);
    const est = $('#estimate');
    if (est) new IntersectionObserver(([e]) => { formVisible = e.isIntersecting; upd(); }).observe(est);
  }

  /* ---------- Dialogs ---------- */
  $$('[data-open]').forEach((b) => b.addEventListener('click', () => $('#' + b.dataset.open)?.showModal()));
  $$('dialog').forEach((d) => { $('[data-close]', d)?.addEventListener('click', () => d.close()); d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); });

  /* ---------- Before / after ---------- */
  $$('.ba-frame').forEach((f) => { const r = $('.ba-range', f); const set = () => f.style.setProperty('--pos', r.value + '%'); r.addEventListener('input', set); let once = false; r.addEventListener('change', () => { if (!once) { once = true; track('before_after_used'); } }); set(); });
  $$('[data-ba-tab]').forEach((t) => t.addEventListener('click', () => {
    $$('[data-ba-tab]').forEach((x) => x.setAttribute('aria-selected', x === t));
    $$('[data-ba]').forEach((x) => (x.hidden = x.dataset.baI !== t.dataset.baTab));
  }));

  /* ---------- Reviews ---------- */
  const qBox = $('[data-quotes]');
  if (qBox) {
    const items = $$('.quote', qBox), dots = $$('[data-q]', qBox);
    let i = 0, timer;
    const show = (n) => { i = (n + items.length) % items.length; items.forEach((q, k) => q.classList.toggle('on', k === i)); dots.forEach((d, k) => d.setAttribute('aria-current', k === i)); };
    const auto = () => { clearInterval(timer); if (!reduced) timer = setInterval(() => show(i + 1), 6500); };
    dots.forEach((d) => d.addEventListener('click', () => { show(+d.dataset.q); auto(); }));
    auto();
  }

  /* ---------- Services: floating preview follows the cursor ---------- */
  const float = $('.svc-float');
  if (float && fine) {
    const fimg = $('img', float);
    let x = 0, y = 0, cx = 0, cy = 0, raf;
    const loop = () => { cx += (x - cx) * .14; cy += (y - cy) * .14; float.style.left = cx + 'px'; float.style.top = cy + 'px'; raf = requestAnimationFrame(loop); };
    $$('.svc-row').forEach((row) => {
      row.addEventListener('mouseenter', (e) => { fimg.src = row.dataset.img; x = cx = e.clientX; y = cy = e.clientY; float.classList.add('on'); cancelAnimationFrame(raf); loop(); });
      row.addEventListener('mousemove', (e) => { x = e.clientX + 170; y = e.clientY; });
      row.addEventListener('mouseleave', () => { float.classList.remove('on'); setTimeout(() => cancelAnimationFrame(raf), 400); });
    });
  }

  /* ---------- Estimate form ---------- */
  const form = $('#estimate-form');
  if (form) {
    const steps = $$('fieldset', form), label = $('[data-step-label]'), bar = $('[data-step-bar]'), status = $('.form-status', form);
    let started = false;
    form.addEventListener('focusin', () => { if (!started) { started = true; track('form_start', { service: form.dataset.service }); } });
    form.addEventListener('change', () => { if (!started) { started = true; track('form_start', { service: form.dataset.service }); } });
    const check = (fs) => {
      let ok = true, first;
      const groups = new Set($$('input[type=radio]', fs).map((r) => r.name));
      groups.forEach((n) => { const q = form.elements[n][0].closest('.q'); const v = !!form.elements[n].value; q.classList.toggle('invalid', !v); if (!v) { ok = false; first ||= form.elements[n][0]; } });
      $$('input:not([type=radio]):not([type=checkbox]),textarea', fs).forEach((el) => { if (el.name === 'website') return; let v = el.checkValidity(); if (el.name === 'phone') v = el.value.replace(/\D/g, '').length >= 10; el.classList.toggle('invalid', !v); if (!v) { ok = false; first ||= el; } });
      const c = $('input[type=checkbox]', fs); if (c && !c.checked) { ok = false; first ||= c; }
      const why = { zip: 'Please enter a 5-digit US ZIP code (e.g. 32137).', phone: 'Please enter a 10-digit phone number.', email: 'Please enter a valid email address.', name: 'Please enter your name.' };
      if (!ok) { status.textContent = first?.type === 'checkbox' ? 'Please confirm we can contact you.' : first?.type === 'radio' ? 'Please pick an option in the highlighted question.' : why[first?.name] || 'Please complete the highlighted fields.'; first?.focus({ preventScroll: false }); }
      else status.textContent = '';
      return ok;
    };
    const go = (n) => {
      steps.forEach((s, k) => (s.hidden = k !== n - 1));
      label.textContent = `Step ${n} of 2`; bar.style.width = n === 1 ? '50%' : '100%'; status.textContent = '';
      const top = $('.form-wrap').getBoundingClientRect().top; if (top < 0) (window.__lenis ? window.__lenis.scrollTo($('.form-wrap'), { offset: -90 }) : $('.form-wrap').scrollIntoView({ behavior: 'smooth' }));
      $('input', steps[n - 1])?.focus({ preventScroll: true });
      if (n === 2) track('form_step_2', { service: form.dataset.service });
    };
    $('[data-next]', form).addEventListener('click', () => check(steps[0]) && go(2));
    $('[data-back]', form).addEventListener('click', () => go(1));
    form.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !steps[0].hidden && e.target.tagName === 'INPUT') { e.preventDefault(); $('[data-next]', form).click(); } });
    form.addEventListener('input', (e) => { e.target.classList?.remove('invalid'); if (e.target.name === 'zip') e.target.value = e.target.value.replace(/[^\d-]/g, ''); });
    form.addEventListener('change', (e) => e.target.closest('.q')?.classList.remove('invalid'));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!check(steps[0])) return go(1);
      if (!check(steps[1])) return;
      const btn = $('button[type=submit]', form); btn.disabled = true; const html = btn.innerHTML; btn.textContent = 'Sending…';
      const data = Object.fromEntries(new FormData(form));
      data.consent = form.elements.consent.checked;
      data.service = form.dataset.service;
      data.attribution = { first: store.get('gs_first'), last: store.get('gs_last'), page: location.pathname + location.search.slice(0, 300) };
      try {
        const r = window.GS_DEMO ? await window.GS_DEMO.submit(data) : await fetch('/api/estimate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
        const out = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(out.error || 'Something went wrong. Please try again.');
        store.set('gs_lead', { service: data.service, type: data.type, id: out.id });
        location.href = (window.GS_DEMO ? window.GS_DEMO.base : '') + '/thank-you?service=' + encodeURIComponent(data.service);
      } catch (err) { status.textContent = err.message || 'We could not send your request. Please call (386) 348-1386.'; btn.disabled = false; btn.innerHTML = html; }
    });
  }
  // Conversion fires once on the thank-you page (GTM trigger: event = generate_lead).
  if (document.body.classList.contains('thanks')) { const lead = store.get('gs_lead'); if (lead) { track('generate_lead', { service: lead.service, project_type: lead.type, lead_id: lead.id }); store.set('gs_lead', null); } }

  /* ---------- Motion ---------- */
  const g = window.gsap, ST = window.ScrollTrigger;
  if (!g || !ST || reduced) { root.classList.add('no-anim'); return; }
  g.registerPlugin(ST);

  if (window.Lenis) {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    window.__lenis = lenis;
    lenis.on('scroll', ST.update);
    g.ticker.add((t) => lenis.raf(t * 1000)); g.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { const id = a.getAttribute('href'); if (id.length > 1 && $(id)) { e.preventDefault(); lenis.scrollTo($(id), { offset: -70, duration: 1.4 }); } }));
  }

  // Signature: images are "laid" tile by tile, the way the work itself is.
  const tile = (el) => {
    const [c, r] = (el.dataset.tiles || '6x8').split('x').map(Number);
    const cover = document.createElement('div'); cover.className = 'tile-cover'; cover.setAttribute('aria-hidden', 'true');
    cover.style.gridTemplateColumns = `repeat(${c},1fr)`; cover.style.gridTemplateRows = `repeat(${r},1fr)`;
    cover.innerHTML = '<i></i>'.repeat(c * r); el.appendChild(cover);
    const img = $('img', el);
    const tl = g.timeline({ paused: true, onComplete: () => cover.remove() });
    tl.to($$('i', cover), { scale: 0, duration: .7, ease: 'power3.inOut', stagger: { grid: [r, c], from: 'start', amount: .9 } }, 0);
    if (img && !el.closest('.hero')) tl.fromTo(img, { scale: 1.18 }, { scale: 1, duration: 1.9, ease: 'power3.out', clearProps: 'transform' }, 0);
    if (el.hasAttribute('data-tiles-auto')) g.delayedCall(.15, () => tl.play());
    else ST.create({ trigger: el, start: 'top 80%', once: true, onEnter: () => tl.play() });
  };
  $$('.tile-reveal').forEach(tile);

  // Headlines rise line by line.
  $$('.split-lines').forEach((h) => {
    $$(':scope>span', h).forEach((s) => { const w = document.createElement('span'); w.style.cssText = 'display:block;overflow:hidden;padding-bottom:.08em;margin-bottom:-.08em'; s.parentNode.insertBefore(w, s); w.appendChild(s); });
    const lines = $$(':scope>span>span', h);
    const inHero = h.closest('.hero,.ad-hero,.ty');
    g.from(lines, { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: .1, delay: inHero ? .35 : 0, scrollTrigger: inHero ? null : { trigger: h, start: 'top 85%', once: true } });
  });
  g.from('.hero-foot,.hero-meta,.hero-copy .eyebrow,.ad-lede,.ad-actions,.proof,.ad-hero-copy .eyebrow', { y: 24, opacity: 0, duration: 1, ease: 'power3.out', stagger: .08, delay: .7 });

  // Home hero: image settles and darkens as you leave it.
  if ($('.hero')) {
    g.to('.hero-media img', { yPercent: 12, scale: 1.08, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    g.to('.hero-copy', { yPercent: -18, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true } });
  }

  // Section headings and lists.
  $$('.h2:not(.split-lines),.eyebrow:not(.hero .eyebrow):not(.ad-hero .eyebrow),.body,.gabe-quote,.incl-list li,.steps-list li,.faq-list details,.form-wrap,.est-points,.quotes,.reviews-score').forEach((el) => {
    g.from(el, { y: 36, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });
  ST.batch('.svc-row', { start: 'top 92%', once: true, onEnter: (b) => g.from(b, { y: 50, opacity: 0, stagger: .08, duration: 1, ease: 'power3.out', overwrite: true }) });
  if ($('.score')) g.from('.score', { textContent: 0, duration: 1.6, ease: 'power2.out', snap: { textContent: .1 }, scrollTrigger: { trigger: '.reviews', start: 'top 75%', once: true }, onUpdate() { const el = this.targets()[0]; el.textContent = Number(el.textContent).toFixed(1); } });

  // Statement lights up word by word as you read.
  $$('.words').forEach((p) => {
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) { const frag = document.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach((t) => { if (!t) return; if (/^\s+$/.test(t)) frag.append(t); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = t; frag.append(s); } }); n.replaceWith(frag); }
      else if (n.nodeType === 1) walk(n);
    });
    walk(p);
    g.to($$('.w', p), { opacity: 1, stagger: .05, ease: 'none', scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 45%', scrub: true } });
  });

  // Selected work: pinned horizontal travel on desktop, native swipe on mobile.
  ST.matchMedia({
    '(min-width: 961px)': () => {
      $$('.work').forEach((sec) => {
        const track = $('.work-track', sec), pin = $('.work-pin', sec);
        const dist = () => Math.max(0, track.scrollWidth - (innerWidth - track.getBoundingClientRect().left) + 40);
        if (dist() < 40) return;
        const tw = g.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: pin, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .8, invalidateOnRefresh: true, anticipatePin: 1 } });
        $$('.work-img img', sec).forEach((im) => g.fromTo(im, { scale: 1.18, xPercent: -6 }, { scale: 1.02, xPercent: 6, ease: 'none', scrollTrigger: { trigger: im.closest('.work-item'), containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } }));
      });
    },
  });

  // Gabe image drifts; footer wordmark rises into place.
  g.fromTo('.ftr-word', { yPercent: 40 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.ftr', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  addEventListener('load', () => ST.refresh());
  document.fonts?.ready.then(() => ST.refresh());
})();
