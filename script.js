/* Community Pools LLC — site script v5 (Dec 2026). No dependencies. */
(function () {
  'use strict';
  var d = document, w = window, root = d.documentElement;
  root.classList.remove('no-js');
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  /* Tracking: gtag is only wired to Google on the production host (see CP_TRACKING in <head>).
     On previews/local, events are logged to the console instead so QA can verify them without sending hits. */
  var T = w.CP_TRACKING || {};
  function track(name, params) {
    try {
      if (!T.live) { if (w.console) console.info('[CP track]', name, params || {}); return; }
      if (typeof w.gtag === 'function') w.gtag('event', name, params || {});
    } catch (e) {}
  }
  function adsConversion(label, extra) {
    if (!label || !T.ads || !T.live || typeof w.gtag !== 'function') return;
    var p = { send_to: T.ads + '/' + label }; for (var k in extra || {}) p[k] = extra[k];
    try { w.gtag('event', 'conversion', p); } catch (e) {}
  }
  function store(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }

  /* ─── Scroll progress + header state + mobile bar ─────────────────────── */
  var bar = $('.scroll-progress'), header = $('.site-header'), mbar = $('.mobile-bar');
  var ticking = false;
  function onScroll() {
    var y = w.scrollY || w.pageYOffset, h = root.scrollHeight - w.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
    if (header) header.classList.toggle('scrolled', y > 10);
    if (mbar) mbar.classList.toggle('show', y > 380);
    ticking = false;
  }
  w.addEventListener('scroll', function () { if (!ticking) { ticking = true; w.requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ─── Open-now status (Mon–Fri 8–5, America/New_York) ─────────────────── */
  (function () {
    var els = $$('[data-open-status]'); if (!els.length) return;
    var open = false;
    try {
      var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', hour12: false }).formatToParts(new Date());
      var wd = '', hr = 0;
      parts.forEach(function (p) { if (p.type === 'weekday') wd = p.value; if (p.type === 'hour') hr = parseInt(p.value, 10) % 24; });
      open = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].indexOf(wd) > -1 && hr >= 8 && hr < 17;
    } catch (e) {}
    els.forEach(function (el) {
      var dot = $('.pulse-dot', el), txt = $('[data-open-text]', el);
      if (dot) dot.classList.toggle('closed', !open);
      if (txt) txt.textContent = open ? 'Open now · Call for fast help' : 'Closed now · Send a request anytime';
    });
  })();

  /* ─── Mobile menu + mega menus ────────────────────────────────────────── */
  (function () {
    var toggle = $('.menu-toggle'), links = $('.nav-links');
    if (toggle && links) {
      toggle.addEventListener('click', function () {
        var open = !d.body.classList.contains('menu-open');
        d.body.classList.toggle('menu-open', open);
        toggle.setAttribute('aria-expanded', open);
        var tb = $('.topbar');
        root.style.setProperty('--tb-h', (tb && (w.scrollY < tb.offsetHeight) ? tb.offsetHeight - w.scrollY : 0) + 'px');
      });
      $$('a', links).forEach(function (a) { a.addEventListener('click', function () { d.body.classList.remove('menu-open'); toggle.setAttribute('aria-expanded', 'false'); }); });
    }
    $$('.nav-item > button').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var item = btn.parentElement, open = !item.classList.contains('open');
        $$('.nav-item.open').forEach(function (o) { if (o !== item) { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); } });
        item.classList.toggle('open', open); btn.setAttribute('aria-expanded', open);
      });
    });
    d.addEventListener('click', function (e) { if (!e.target.closest('.nav-item')) $$('.nav-item.open').forEach(function (o) { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); }); });
    d.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      $$('.nav-item.open').forEach(function (o) { o.classList.remove('open'); var b = $('button', o); b.setAttribute('aria-expanded', 'false'); b.focus(); });
      if (d.body.classList.contains('menu-open')) { d.body.classList.remove('menu-open'); if (toggle) toggle.setAttribute('aria-expanded', 'false'); }
    });
  })();

  /* ─── Reveal on scroll + count-up ─────────────────────────────────────── */
  function countUp(el) {
    var end = parseFloat(el.getAttribute('data-count')), dec = (el.getAttribute('data-count').split('.')[1] || '').length;
    if (reduce) { el.textContent = end.toFixed(dec); return; }
    var start = null, dur = 1400;
    function step(t) { if (!start) start = t; var p = Math.min(1, (t - start) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = (end * e).toFixed(dec); if (p < 1) w.requestAnimationFrame(step); }
    w.requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in w) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        $$('[data-count]', en.target).concat(en.target.hasAttribute('data-count') ? [en.target] : []).forEach(function (c) { if (!c._done) { c._done = 1; countUp(c); } });
        if (en.target.matches('[data-compare]')) { en.target.classList.add('hint'); }
        io.unobserve(en.target);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal, [data-count], [data-compare]').forEach(function (el) { io.observe(el); });
  } else { $$('.reveal').forEach(function (el) { el.classList.add('in'); }); }

  /* ─── Before / After sliders ──────────────────────────────────────────── */
  $$('[data-compare]').forEach(function (slider) {
    var before = $('.compare-before', slider), handle = $('.compare-handle', slider), range = $('.compare-range', slider);
    if (!before || !handle) return;
    var moved = false;
    function set(v) { v = Math.max(0, Math.min(100, v)); before.style.clipPath = 'inset(0 ' + (100 - v) + '% 0 0)'; handle.style.left = v + '%'; if (range) range.value = v; }
    set(50);
    if (range) range.addEventListener('input', function () { set(+range.value); });
    var drag = false;
    function pos(e) { var r = slider.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; }
    slider.addEventListener('pointerdown', function (e) { drag = true; slider.classList.add('dragging'); slider.classList.remove('hint'); set(pos(e)); try { slider.setPointerCapture(e.pointerId); } catch (x) {} });
    slider.addEventListener('pointermove', function (e) { if (!drag) return; set(pos(e)); if (!moved) { moved = true; track('before_after_interact', { item: slider.getAttribute('data-name') || '' }); } });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { slider.addEventListener(ev, function () { drag = false; slider.classList.remove('dragging'); }); });
  });

  /* ─── Before / After tabs ─────────────────────────────────────────────── */
  $$('[data-ba-tabs]').forEach(function (wrap) {
    var tabs = $$('[role="tab"]', wrap);
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(i); });
      tab.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
        if (n === null) return; e.preventDefault(); n = (n + tabs.length) % tabs.length; select(n); tabs[n].focus();
      });
    });
    function select(i) {
      tabs.forEach(function (t, j) {
        var on = i === j, p = d.getElementById(t.getAttribute('aria-controls'));
        t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (p) p.hidden = !on;
        if (on && p) { var s = $('[data-compare]', p); if (s) { s.classList.remove('hint'); void s.offsetWidth; s.classList.add('hint'); } }
      });
    }
  });

  /* ─── Review rail ─────────────────────────────────────────────────────── */
  $$('[data-rail]').forEach(function (rail) {
    var id = rail.id, prev = $('[data-rail-prev="' + id + '"]'), next = $('[data-rail-next="' + id + '"]');
    function by(dir) { var c = rail.firstElementChild; rail.scrollBy({ left: dir * ((c ? c.offsetWidth : 320) + 16), behavior: reduce ? 'auto' : 'smooth' }); }
    if (prev) prev.addEventListener('click', function () { by(-1); });
    if (next) next.addEventListener('click', function () { by(1); });
  });

  /* ─── FAQ accordion ───────────────────────────────────────────────────── */
  $$('.faq-q').forEach(function (btn) {
    var item = btn.closest('.faq-item'), ans = item && $('.faq-a', item);
    if (!ans) return;
    btn.addEventListener('click', function () {
      var open = item.classList.contains('open');
      $$('.faq-item.open', item.parentElement).forEach(function (el) { el.classList.remove('open'); $('.faq-a', el).style.maxHeight = null; $('.faq-q', el).setAttribute('aria-expanded', 'false'); });
      if (!open) { item.classList.add('open'); ans.style.maxHeight = ans.scrollHeight + 'px'; btn.setAttribute('aria-expanded', 'true'); track('faq_open', { question: btn.textContent.trim().slice(0, 90) }); }
    });
  });

  /* FAQ hub chips: highlight current category */
  (function () {
    var chips = $$('.faq-nav-chips a'); if (!chips.length || !('IntersectionObserver' in w)) return;
    var map = {}; chips.forEach(function (c) { map[c.getAttribute('href').slice(1)] = c; });
    var ob = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && map[e.target.id]) { chips.forEach(function (c) { c.classList.remove('active'); }); map[e.target.id].classList.add('active'); map[e.target.id].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); } });
    }, { rootMargin: '-35% 0px -60% 0px' });
    $$('.faq-category').forEach(function (s) { ob.observe(s); });
  })();

  /* ─── Toast + confetti (the good kind of dopamine) ────────────────────── */
  function toast(msg) {
    var t = $('.toast'); if (!t) { t = d.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); d.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
  function confetti(n) {
    if (reduce) return;
    var c = d.createElement('canvas'); c.className = 'confetti'; c.setAttribute('aria-hidden', 'true'); d.body.appendChild(c);
    var x = c.getContext('2d'), W = c.width = w.innerWidth, H = c.height = w.innerHeight;
    var cols = ['#19b9cc', '#31c7bd', '#8ff0e3', '#ffb33f', '#ff8f3f', '#ffffff', '#0f6384'], ps = [];
    for (var i = 0; i < (n || 140); i++) ps.push({ x: W / 2 + (Math.random() - .5) * 120, y: H * .45, vx: (Math.random() - .5) * 16, vy: -Math.random() * 16 - 6, s: Math.random() * 7 + 4, r: Math.random() * 6, vr: (Math.random() - .5) * .3, c: cols[i % cols.length], b: Math.random() < .35 });
    var f = 0;
    (function loop() {
      x.clearRect(0, 0, W, H);
      ps.forEach(function (p) { p.vy += .42; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; if (p.b) { x.beginPath(); x.arc(0, 0, p.s / 2, 0, 6.3); x.fill(); } else x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); });
      if (++f < 170) w.requestAnimationFrame(loop); else c.remove();
    })();
  }
  w.cpConfetti = confetti;

  /* ─── Pool Health Check quiz ──────────────────────────────────────────── */
  (function () {
    var quiz = $('[data-quiz]'); if (!quiz) return;
    var steps = $$('.q-step', quiz), barI = $('.q-bar i', quiz), cnt = $('.q-count', quiz), answers = {}, idx = 0, total = steps.length - 1;
    function show(i) {
      idx = i; steps.forEach(function (s, j) { s.hidden = j !== i; });
      if (barI) barI.style.width = (Math.min(i, total) / total * 100) + '%';
      if (cnt) cnt.textContent = i < total ? 'Question ' + (i + 1) + ' of ' + total : 'Your results';
    }
    $$('.q-opt', quiz).forEach(function (o) {
      o.addEventListener('click', function () {
        var st = o.closest('.q-step'); $$('.q-opt', st).forEach(function (x) { x.classList.remove('picked'); }); o.classList.add('picked');
        answers[st.getAttribute('data-key')] = { v: o.getAttribute('data-v'), s: +o.getAttribute('data-score') || 0, label: (function () { var sp = o.querySelector('span:not(.e)'); var t = sp && sp.childNodes[0] ? sp.childNodes[0].textContent : o.textContent; return t.replace(/\s+/g, ' ').trim(); })() };
        if (idx === 0) track('quiz_start');
        setTimeout(function () { if (idx + 1 >= total) result(); else show(idx + 1); }, reduce ? 0 : 260);
      });
    });
    $$('.q-back', quiz).forEach(function (b) { b.addEventListener('click', function () { show(Math.max(0, idx - 1)); }); });
    function result() {
      show(total);
      var score = 100; Object.keys(answers).forEach(function (k) { score -= answers[k].s; }); score = Math.max(8, Math.min(100, score));
      var need = (answers.issue && answers.issue.v) || 'unsure';
      var map = {
        green: ['Green pool recovery', 'green-pool-recovery', 'Green or cloudy water means chlorine has lost the battle with algae. In Florida heat it gets worse fast, so book a recovery visit soon.'],
        equipment: ['Pool repair diagnosis', 'pool-repair', 'Equipment noises, leaks or a pump that won\'t prime usually get worse (and pricier) with time. A licensed repair diagnosis finds the real cause.'],
        surface: ['Resurfacing estimate', 'pool-resurfacing', 'Rough, stained, chalky or peeling plaster is a sign the finish is near the end of its life. A resurfacing estimate tells you your options and timeline.'],
        leak: ['Leak detection', 'leak-detection', 'Losing more than about 1/4" a day beyond normal evaporation points to a leak. Finding it early protects your deck and shell.'],
        cold: ['Electric heat pump estimate', 'heat-pump', 'Want more swim days in the cooler months? An electric heat pump keeps your water at the temperature you choose. We\'ll size one for your pool.'],
        upkeep: ['Free pool check-up', 'unsure', 'Your pool sounds healthy. If you\'re thinking about upgrades, ask us about heat pumps, efficient pumps or a fresh finish.'],
        unsure: ['Free pool check-up', 'unsure', 'Not sure what\'s going on? Tell us what you\'re seeing and we\'ll recommend the right next step. No pressure.']
      };
      var m = map[need] || map.unsure;
      var g = $('.gauge', quiz), gb = $('.gauge b', quiz);
      var col = score >= 75 ? '#8ff0e3' : score >= 50 ? '#ffb33f' : '#ff6f59';
      if (g) { g.style.setProperty('--gc', col); var cur = 0, t0 = null; (function an(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / (reduce ? 1 : 1100)); cur = Math.round(score * (1 - Math.pow(1 - p, 3))); g.style.setProperty('--p', cur); if (gb) gb.innerHTML = cur + '<small>/100</small>'; if (p < 1) w.requestAnimationFrame(an); })(performance.now()); }
      var rt = $('[data-q-title]', quiz), rp = $('[data-q-text]', quiz), rr = $('[data-q-rec]', quiz);
      if (rt) rt.textContent = score >= 75 ? 'Looking good! 🎉' : score >= 50 ? 'Needs some attention' : 'Your pool needs help soon';
      if (rp) rp.textContent = m[2];
      if (rr) rr.textContent = 'Recommended: ' + m[0];
      quiz.setAttribute('data-rec', m[1]);
      if (score >= 75) confetti(90);
      track('quiz_complete', { score: score, recommendation: m[0] });
      store('cp_quiz', JSON.stringify({ score: score, rec: m[0], svc: m[1], answers: Object.keys(answers).map(function (k) { return k + ': ' + answers[k].label; }) }));
    }
    $$('[data-q-restart]', quiz).forEach(function (b) { b.addEventListener('click', function () { answers = {}; $$('.q-opt', quiz).forEach(function (x) { x.classList.remove('picked'); }); show(0); }); });
    $$('[data-q-quote]', quiz).forEach(function (b) {
      b.addEventListener('click', function (e) {
        var form = $('#quote-form'); if (!form) return;
        e.preventDefault();
        var data = {}; try { data = JSON.parse(store('cp_quiz') || '{}'); } catch (x) {}
        pickService(form, data.svc);
        var msg = $('textarea[name="message"]', form);
        if (msg && data.answers && !msg.value) msg.value = 'Pool Health Check score: ' + data.score + '/100\n' + data.answers.join('\n');
        if (form._go && data.svc) form._go(2);
        d.getElementById('quote').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
        toast('✨ We pre-filled your quote from the quiz');
      });
    });
    show(0);
  })();

  function pickService(form, svc) {
    if (!form || !svc) return;
    var r = $('input[name="service"][value="' + svc + '"]', form); if (r) r.checked = true;
  }

  /* Hero quick-pick → preselect service + jump to form */
  $$('[data-pick]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      var form = $('#quote-form'); if (!form) return;
      e.preventDefault(); pickService(form, b.getAttribute('data-pick'));
      var s1 = $('.fstep[data-step="1"]', form); if (s1 && form._go) form._go(2);
      d.getElementById('quote').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      track('service_quick_pick', { service: b.getAttribute('data-pick') });
    });
  });

  /* ─── Multi-step quote form (Netlify) ─────────────────────────────────── */
  (function () {
    var form = $('#quote-form'); if (!form) return;
    var steps = $$('.fstep', form), dots = $$('.form-progress i', form), cur = 1;
    function go(n) {
      cur = n; steps.forEach(function (s) { s.hidden = +s.getAttribute('data-step') !== n; });
      dots.forEach(function (dt, i) { dt.classList.toggle('on', i < n); });
      var f = $('.fstep[data-step="' + n + '"] input:not([type=radio]), .fstep[data-step="' + n + '"] select', form);
      if (f && n > 1 && form._touched) setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (x) {} }, 60);
    }
    form._go = go;
    $$('[data-next]', form).forEach(function (b) {
      b.addEventListener('click', function () {
        form._touched = 1;
        var st = b.closest('.fstep'), bad = $$('input,select,textarea', st).filter(function (i) { return !i.checkValidity(); })[0];
        if (bad) { bad.reportValidity(); return; }
        if (cur === 1) track('quote_step', { step: 1 });
        go(Math.min(steps.length, cur + 1));
      });
    });
    $$('[data-prev]', form).forEach(function (b) { b.addEventListener('click', function () { go(Math.max(1, cur - 1)); }); });
    $$('input[name="service"]', form).forEach(function (r) { r.addEventListener('change', function () { form._touched = 1; setTimeout(function () { if (cur === 1) go(2); }, reduce ? 0 : 220); }); });
    form.addEventListener('submit', function (e) {
      var bad = $$('[required]', form).filter(function (i) { return !i.checkValidity(); })[0];
      if (bad) { e.preventDefault(); var st = bad.closest('.fstep'); if (st) go(+st.getAttribute('data-step')); setTimeout(function () { bad.reportValidity(); }, 50); return; }
      sendLead(form, e);
    });
    form._cpBound = 1;
    go(1);
  })();

/* cp:lead-tracking v5 */
  /* Landing-page + other Netlify forms. Netlify removes data-netlify from published pages, so a form is also
     recognised by its hidden form-name input or a known form name. Each form is bound once. */
  var LEAD_FORMS = ['quote', 'estimate', 'lp-quote', 'lp-resurfacing-quote'];
  function formName(form) {
    var h = form.querySelector('input[name="form-name"]');
    return (h && h.value) || form.getAttribute('name') || 'form';
  }
  $$('form').forEach(function (form) {
    if (form._cpBound || form.id === 'quote-form') return;
    if (!form.hasAttribute('data-netlify') && !form.querySelector('input[name="form-name"]') && LEAD_FORMS.indexOf(form.getAttribute('name')) < 0) return;
    form._cpBound = 1;
    form.addEventListener('submit', function (e) { sendLead(form, e); });
  });

  function leadInfo(form) {
    var sv = $('[name="service"]:checked', form) || $('select[name="service"]', form);
    /* one id per submission: kept across retries of the same submission, cleared after it succeeds */
    if (!form._cpTxn) form._cpTxn = 'cp' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    return { id: form._cpTxn, form: formName(form), service: sv ? sv.value : '', page: location.pathname };
  }
  function formError(form, show) {
    var el = $('.cp-form-error', form);
    if (!show) { if (el) el.hidden = true; return; }
    if (!el) {
      el = d.createElement('p'); el.className = 'cp-form-error'; el.setAttribute('role', 'alert');
      el.style.cssText = 'background:#fff4f2;color:#8a1c1c;border:1px solid #f3c2bb;border-radius:10px;padding:.7em 1em;margin:.8em 0;font-weight:600;line-height:1.4';
      el.innerHTML = form.getAttribute('data-cp-language') === 'es'
        ? 'Lo sentimos, no se pudo enviar su solicitud. Revise su conexión e inténtelo de nuevo, o llame al <a href="tel:+19412587529" style="color:inherit">(941) 258-7529</a>.'
        : 'Sorry, your request didn\u2019t go through. Please check your connection and try again, or call <a href="tel:+19412587529" style="color:inherit">(941) 258-7529</a>.';
      var btn = $('[type=submit]', form);
      if (btn && btn.parentNode) btn.parentNode.insertBefore(el, btn); else form.appendChild(el);
    }
    el.hidden = false;
  }
  /* Which page and ad campaign brought this visit. Kept in this tab only; a new ad click replaces it. Click IDs are never kept or sent. */
  (function () {
    var q; try { q = new URLSearchParams(location.search); } catch (e) { return; }
    var name = (q.get('utm_campaign') || '').replace(/[^\w &+|()-]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
    var ad = name || (['gclid', 'gbraid', 'wbraid'].some(function (k) { return q.has(k); }) ? 'Google Ads (campaign not named in the link)' : '');
    if (ad || !store('cp_source')) store('cp_source', JSON.stringify({ page: location.pathname.slice(0, 120), ad: ad }));
  })();
  function sourceNote(page) {
    var s = {}; try { s = JSON.parse(store('cp_source') || '{}') || {}; } catch (e) {}
    return 'Sent from page: ' + page + '\nArrived on page: ' + (s.page || page) + '\nAd campaign: ' + (s.ad || 'none detected');
  }
  /* Send to Netlify in the background. Only a 2xx answer counts: then /thank-you records the lead once. */
  function sendLead(form, e) {
    var info = leadInfo(form);
    var n = $('input[name="name"]', form); if (n) store('cp_name', (n.value || '').split(' ')[0]);
    track('form_submit', { form_name: info.form, service: info.service, page_path: info.page });
    if (!w.fetch || !w.FormData || !w.URLSearchParams) return; /* native POST, as before; not counted */
    e.preventDefault();
    if (form._cpSending) return; /* no double POST */
    form._cpSending = 1;
    var btn = $('[type=submit]', form);
    if (btn) { if (!btn._cpText) btn._cpText = btn.textContent; btn.disabled = true; btn.textContent = form.getAttribute('data-cp-language') === 'es' ? 'Enviando…' : 'Sending…'; }
    formError(form, false);
    var fd = new FormData(form);
    if (!fd.get('form-name')) fd.set('form-name', info.form);
    var honeypot = !!fd.get('bot-field');
    /* Added to the message, which every form already registers with Netlify, so it shows in the notification email. */
    fd.set('message', [String(fd.get('message') || '').trim(), sourceNote(info.page)].filter(Boolean).join('\n\n'));
    var ctl = w.AbortController ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, 20000) : 0;
    w.fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(fd).toString(), credentials: 'same-origin', signal: ctl ? ctl.signal : undefined })
      .then(function (r) {
        clearTimeout(timer);
        if (!r.ok) throw new Error('http_' + r.status);
        if (!honeypot) store('cp_lead_confirmed', JSON.stringify({ id: info.id, form: info.form, service: info.service, page: info.page, t: Date.now() }));
        form._cpTxn = null;
        w.location.assign(form.getAttribute('action') || '/thank-you');
      })
      .catch(function (err) {
        clearTimeout(timer);
        form._cpSending = 0;
        if (btn) { btn.disabled = false; btn.textContent = btn._cpText; }
        formError(form, true);
        track('form_submit_error', { form_name: info.form, page_path: info.page, reason: err && err.name === 'AbortError' ? 'timeout' : String((err && err.message) || 'network').slice(0, 40) });
      });
  }
  /* Quick quote uses the existing receipt/confirmation path; no second tracking implementation. */
  w.CPQuickLead = function (form, e) { sendLead(form, e); };
  /* /cp:lead-tracking */

  /* ─── Call / text click tracking ──────────────────────────────────────── */
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="tel:"],a[href^="sms:"]');
    if (!a) return;
    var sms = a.getAttribute('href').indexOf('sms:') === 0;
    var where = a.getAttribute('data-loc') || (a.closest('header,footer,.mobile-bar,section') || {}).className || '';
    /* A click on the number, not a confirmed call. Real call tracking needs a Google forwarding number (Ads call assets/call reporting). */
    track(sms ? 'text_click' : 'phone_click', { location: where, page_path: location.pathname });
    if (!sms) adsConversion(T.callClickLabel, {});
  });

  /* ─── Thank-you page ──────────────────────────────────────────────────── */
  (function () {
    var ty = $('[data-thankyou]'); if (!ty) return;
    /* Counts only a submission whose POST succeeded (sendLead), once. A refresh, a direct visit, an old
       attempt from the previous script (cp_lead_pending) or a failed POST never counts. */
    var lead = null; try { lead = JSON.parse(store('cp_lead_confirmed') || 'null'); } catch (x) {}
    try { sessionStorage.removeItem('cp_lead_confirmed'); sessionStorage.removeItem('cp_lead_pending'); } catch (x) {}
    var counted = (store('cp_lead_counted') || '').split(',');
    if (lead && lead.id && lead.t && Date.now() - lead.t < 10 * 60 * 1000 && counted.indexOf(lead.id) < 0) {
      store('cp_lead_counted', counted.concat(lead.id).slice(-20).join(','));
      track('generate_lead', { form_name: lead.form, service: lead.service, page_path: lead.page });
      adsConversion(T.leadLabel, { transaction_id: lead.id });
    }
    var nm = store('cp_name'), h = $('.ty-heading', ty);
    if (nm && h && /^[\w'\- ]{1,30}$/.test(nm)) h.textContent = (root.lang === 'es' ? '¡Gracias, ' : 'Thank you, ') + nm + '!';
    setTimeout(function () { confetti(180); }, 450);
  })();

  /* Current year */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
