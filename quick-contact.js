/* Community Pools LLC: optional first-visit language chooser and short quote request.
   The existing quote form remains the sole Netlify form registration and notification route. */
(function () {
  'use strict';
  var d = document, w = window;
  var path = location.pathname;
  // Explicit language links remain functional on the translated confirmation page, too.
  d.addEventListener('click',function(e){var a=e.target.closest('a[data-cp-set-locale]');if(a){try{localStorage.setItem('cp_locale',a.dataset.cpSetLocale);}catch(_){}}});
  if (/^\/thank-you(?:\.html)?\/?$|^\/es\/gracias(?:\/|$)|^\/privacy(?:\.html)?\/?$|^\/404(?:\.html)?\/?$/.test(path)) return;
  var esPage = /^\/es(?:\/|$)/.test(path);
  var local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  var live = /(^|\.)communitypoolsllc\.com$/.test(location.hostname);
  var read = function (key, session) { try { return (session ? sessionStorage : localStorage).getItem(key); } catch (_) { return null; } };
  var save = function (key, value, session) { try { (session ? sessionStorage : localStorage).setItem(key, value); } catch (_) {} };
  var preference = read('cp_locale');
  var lang = esPage || preference === 'es' ? 'es' : 'en';
  var chosen = esPage || preference === 'en' || preference === 'es' || read('cp_language_dismissed', true) === '1';
  if (esPage) { save('cp_locale', 'es'); chosen = true; }
  var words = {
    en: { lang: 'Language', quote: 'Free quote', langAria: 'Choose your language', heading: 'Welcome to Community Pools', desc: 'Choose the language you prefer.', skip: 'Continue without choosing', teaser: 'Thinking about a pool upgrade?', teaserBody: 'A free estimate is just a few details away.', later: 'Not now', title: 'Get your free quote', sub: 'Welcome! Tell us how we can help with your pool. Add your phone number for easier contact (recommended), or we can follow up by email.', first: 'First name', last: 'Last name', email: 'Email address', phone: 'Phone (optional, recommended)', service: 'Which service are you interested in?', choose: 'Choose one service', resurf: 'Pool resurfacing', pump: 'Pool pump installation', repair: 'Pool pump repair', heater: 'Electric pool heater installation', submit: 'Request my free quote', consent: 'We use your details to respond to this request. No marketing subscription.', privacy: 'Privacy policy', close: 'Close', preview: 'Review preview only. No inquiry will be sent.', unsupported: 'Please open the full quote form or call us.', invalid: 'Please enter a name, not just spaces.' },
    es: { lang: 'Idioma', quote: 'Cotización gratis', langAria: 'Elija su idioma', heading: 'Bienvenido a Community Pools', desc: 'Elija el idioma que prefiera.', skip: 'Continuar sin elegir', teaser: '¿Quiere mejorar su piscina?', teaserBody: 'Solicite un presupuesto gratuito en pocos pasos.', later: 'Ahora no', title: 'Solicite una cotización gratis', sub: '¡Bienvenido! Cuéntenos cómo podemos ayudarle con su piscina. Añada su teléfono para facilitar el contacto (recomendado), o le responderemos por correo electrónico.', first: 'Nombre', last: 'Apellido', email: 'Correo electrónico', phone: 'Teléfono (opcional, recomendado)', service: '¿Qué servicio le interesa?', choose: 'Elija un servicio', resurf: 'Renovación del revestimiento de la piscina', pump: 'Instalación de bomba de piscina', repair: 'Reparación de bomba de piscina', heater: 'Instalación de calentador eléctrico (bomba de calor)', submit: 'Solicitar mi cotización gratis', consent: 'Usamos sus datos para responder a esta solicitud. No le inscribimos en listas de publicidad.', privacy: 'Política de privacidad (en inglés)', close: 'Cerrar', preview: 'Vista previa de revisión. No se enviará ninguna solicitud.', unsupported: 'Use el formulario completo o llámenos.', invalid: 'Escriba un nombre; no use solo espacios.' }
  };
  var t = words[lang], dock = d.createElement('aside');
  dock.className = 'cp-contact-dock'; dock.setAttribute('aria-label', lang === 'es' ? 'Opciones de contacto' : 'Contact options'); dock.lang = lang;
  // These strings are app-owned, never assembled from visitor input or third-party content.
  dock.innerHTML = '<div class="cp-contact-card" id="cp-language-panel" hidden><button type="button" class="cp-contact-x" data-dismiss-language aria-label="'+t.close+'">×</button><p class="cp-contact-kicker">COMMUNITY POOLS LLC</p><h2>'+t.heading+'</h2><p>'+t.desc+(lang==='en'?' / <span lang="es">Elija su idioma.</span>':' / <span lang="en">Choose your language.</span>')+'</p><div class="cp-lang-actions"><button type="button" lang="en" data-locale="en">English</button><button type="button" lang="es" data-locale="es">Español</button></div><button type="button" class="cp-contact-subtle" data-dismiss-language>'+t.skip+'</button></div>'+
    '<div class="cp-contact-card" id="cp-quote-panel" hidden><button type="button" class="cp-contact-x" data-dismiss-quote aria-label="'+t.close+'">×</button><p class="cp-contact-kicker">'+(lang==='es'?'PRESUPUESTO GRATIS':'FREE ESTIMATE')+'</p><h2>'+t.teaser+'</h2><p>'+t.teaserBody+'</p><button type="button" class="cp-contact-primary" data-cp-quick-open>'+t.quote+' →</button><button type="button" class="cp-contact-subtle" data-dismiss-quote>'+t.later+'</button></div>'+
    '<div class="cp-contact-rail"><button type="button" class="cp-contact-lang" data-cp-language aria-expanded="false" aria-controls="cp-language-panel" aria-label="'+t.langAria+'"><span aria-hidden="true">◎</span> EN / ES</button><button type="button" class="cp-contact-primary" data-cp-quick-open aria-haspopup="dialog">'+t.quote+' <span aria-hidden="true">→</span></button></div>';
  d.body.appendChild(dock);
  var languagePanel = dock.querySelector('#cp-language-panel'), quotePanel = dock.querySelector('#cp-quote-panel'), languageBtn = dock.querySelector('[data-cp-language]');
  var dialog = d.createElement('dialog');
  dialog.className = 'cp-quote-dialog'; dialog.id = 'cp-quick-quote'; dialog.lang = lang;
  dialog.setAttribute('aria-labelledby','cp-quick-title'); dialog.setAttribute('aria-describedby','cp-quick-desc');
  dialog.innerHTML = '<div class="cp-quote-shell"><button type="button" class="cp-contact-x" data-cp-close aria-label="'+t.close+'">×</button><p class="cp-contact-kicker">COMMUNITY POOLS LLC · CPC1459841</p><h2 id="cp-quick-title">'+t.title+'</h2><p id="cp-quick-desc">'+t.sub+'</p>'+
      '<form id="cp-quick-form" method="post" action="'+(lang==='es'?'/es/gracias/':'/thank-you')+'" data-cp-language="'+lang+'">'+
      '<input type="hidden" name="form-name" value="quote"><input type="hidden" name="name"><input type="hidden" name="contact_preference" value="Email"><input type="hidden" name="message"><p hidden aria-hidden="true"><label>Leave empty <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>'+
      '<div class="cp-quote-name"><div><label for="cp-first">'+t.first+' *</label><input id="cp-first" type="text" autocomplete="given-name" required maxlength="80"></div><div><label for="cp-last">'+t.last+' *</label><input id="cp-last" type="text" autocomplete="family-name" required maxlength="80"></div></div>'+
      '<label for="cp-email">'+t.email+' *</label><input id="cp-email" type="email" name="email" autocomplete="email" required maxlength="254">'+
      '<label for="cp-phone">'+t.phone+'</label><input id="cp-phone" type="tel" name="phone" autocomplete="tel" inputmode="tel" maxlength="40">'+
      '<label for="cp-service">'+t.service+' *</label><select id="cp-service" name="service" required><option value="">'+t.choose+'</option><option value="pool-resurfacing">'+t.resurf+'</option><option value="equipment-upgrade">'+t.pump+'</option><option value="pool-repair">'+t.repair+'</option><option value="heat-pump">'+t.heater+'</option></select>'+
      '<button class="cp-contact-primary cp-quote-submit" type="submit">'+t.submit+' →</button><p class="cp-quote-privacy">'+t.consent+' <a href="/privacy" target="_blank" rel="noopener">'+t.privacy+'</a>.</p><p class="cp-quote-status" role="status" hidden></p></form></div>';
  var browse = d.createElement('button');browse.type='button';browse.className='cp-intro-browse';browse.hidden=true;browse.setAttribute('data-cp-close','');browse.textContent=lang==='es'?'Continuar al sitio ↓':'Continue browsing ↓';dialog.querySelector('.cp-quote-shell').appendChild(browse);
  var localeControls = d.createElement('div');localeControls.className='cp-inline-languages';localeControls.hidden=true;localeControls.setAttribute('aria-label',t.langAria);localeControls.innerHTML='<span>'+t.lang+'</span><button type="button" lang="en" data-locale="en">English</button><button type="button" lang="es" data-locale="es">Español</button>';dialog.querySelector('.cp-quote-shell').insertBefore(localeControls,dialog.querySelector('#cp-quick-title'));
  d.body.appendChild(dialog);
  var form = dialog.querySelector('form'), first = form.querySelector('#cp-first'), last = form.querySelector('#cp-last'), service = form.querySelector('#cp-service'), status = form.querySelector('.cp-quote-status');
  var introObserver, introOpen = false, immediate = /^\/(?:index\.html|services\/pool-(?:resurfacing|equipment-repair|heater-installation)(?:\.html)?\/?|es\/?|lp\/pool-(?:resurfacing|repair)(?:\.html)?\/?)?$/.test(path);
  var quoteTimer, opener, quoteDismissed = read('cp_quick_snooze', true) === '1', dialogOpen = false;
  function hideLanguage(dismiss) {
    languagePanel.hidden = true; languageBtn.setAttribute('aria-expanded','false');
    if (dismiss) { chosen = true; save('cp_language_dismissed','1',true); }
  }
  function showLanguage() {
    if(introOpen) dismissIntro(false);
    quotePanel.hidden = true; languagePanel.hidden = false; languageBtn.setAttribute('aria-expanded','true');
  }
  function hideQuote(dismiss) { quotePanel.hidden = true; if(dismiss){quoteDismissed=true;save('cp_quick_snooze','1',true);} }
  function scheduleQuote() {
    clearTimeout(quoteTimer);
    if (quoteDismissed || !chosen || esPage || immediate) return;
    quoteTimer = setTimeout(function () {
      // No interruption while a visitor is filling an existing quote or another form.
      var focused = d.activeElement;
      if (dialogOpen || !languagePanel.hidden || focused && focused.closest && focused.closest('form')) return;
      var forms = Array.from(d.querySelectorAll('main form, .quote-section form'));
      var formVisible = forms.some(function(f){ var r=f.getBoundingClientRect();return r.bottom>0 && r.top<innerHeight; });
      if (!formVisible) quotePanel.hidden = false;
    }, 10000);
  }
  function selectLocale(value) {
    if(value!=='en' && value!=='es') return;
    chosen=true;save('cp_locale', value);hideLanguage(false);
    if(value==='es' && !esPage){
      // Explicit same-origin navigation, not an automatic redirect. Keep only existing campaign attribution parameters in the URL; never persist or transmit separately.
      var anchor = /heater|heat-pump/.test(path)?'#calentador':/resurfac/.test(path)?'#revestimiento':/pump|equipment/.test(path)?'#bomba':'';
      var carry = new URLSearchParams();
      var qs = new URLSearchParams(location.search);
      ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','gclid','gbraid','wbraid','gad_source'].forEach(function(k){if(qs.has(k))carry.set(k,qs.get(k));});
      location.assign('/es/'+(carry.toString()?'?'+carry.toString():'')+anchor);return;
    }
    if(value==='en' && (esPage || lang==='es')){ location.assign(esPage?'/'+location.search:location.href);return; }
    if(introOpen) dialog.querySelector('.cp-inline-languages').hidden = false;
    scheduleQuote();
  }
  // An ad visitor who searched for a pump repair starts on that choice. The term is only read here, never stored or sent.
  var adTerm = (new URLSearchParams(location.search).get('utm_term') || '').toLowerCase();
  function preselect(button) {
    if(!service.value && /repair/.test(adTerm) && /pump/.test(adTerm)) service.value='pool-repair';
    if(button && button.dataset.service && Array.from(service.options).some(function(o){return o.value===button.dataset.service;})) service.value=button.dataset.service;
    else if(!service.value){if(/heater|heat-pump/.test(path)||location.hash==='#calentador')service.value='heat-pump'; if(/resurfac/.test(path)||location.hash==='#revestimiento')service.value='pool-resurfacing'; if(/variable-speed-pumps|pool-equipment-repair/.test(path)||location.hash==='#bomba')service.value='equipment-upgrade';}
  }
  function showIntro() {
    var main=d.querySelector('main');if(!main)return;
    introOpen=true;dialog.classList.add('cp-quote-intro');dialog.setAttribute('open','');dialog.setAttribute('aria-modal','false');
    dialog.querySelector('.cp-inline-languages').hidden=false;browse.hidden=false;main.prepend(dialog);preselect();dock.classList.add('cp-inline-active');
    hideLanguage(false);hideQuote(false);
    if('IntersectionObserver' in w){introObserver=new IntersectionObserver(function(entries){if(introOpen)dock.classList.toggle('cp-inline-active',entries[0].isIntersecting);});introObserver.observe(dialog);}
    if(!live&&!local){status.hidden=false;status.textContent=t.preview;}
  }
  function dismissIntro(dismiss) {
    if(!introOpen)return;introOpen=false;if(introObserver){introObserver.disconnect();introObserver=null;}dialog.removeAttribute('open');dialog.removeAttribute('aria-modal');dialog.classList.remove('cp-quote-intro');d.body.appendChild(dialog);
    dialog.querySelector('.cp-inline-languages').hidden=true;browse.hidden=true;dock.classList.remove('cp-inline-active');
    if(dismiss){hideQuote(true);dock.querySelector('.cp-contact-rail [data-cp-quick-open]').focus({preventScroll:true});}
  }
  function openQuote(button) {
    if (typeof dialog.showModal !== 'function' || typeof w.CPQuickLead !== 'function') { location.assign('/#quote'); return; }
    opener=button||d.activeElement;hideLanguage(false);hideQuote(false);clearTimeout(quoteTimer);
    if(introOpen) dismissIntro(false);
    if(dialog.open) return;
    dialogOpen=true;dialog.showModal();first.focus({preventScroll:true});
    if(button && button.dataset.service && Array.from(service.options).some(function(o){return o.value===button.dataset.service;})) service.value=button.dataset.service;
    else if (!service.value) {
      if(/heater|heat-pump/.test(path))service.value='heat-pump';
      if(/resurfac/.test(path))service.value='pool-resurfacing';
      if(/variable-speed-pumps|pool-equipment-repair/.test(path))service.value='equipment-upgrade';
    }
    if(!live&&!local){status.hidden=false;status.textContent=t.preview;}
  }
  function closeQuote(){if(introOpen){dismissIntro(true);return;}if(dialog.open)dialog.close();}
  dialog.addEventListener('close',function(){dialogOpen=false; if(opener&&d.contains(opener)&&!opener.closest('[hidden]'))opener.focus();else dock.querySelector('.cp-contact-rail [data-cp-quick-open]').focus();hideQuote(true);});
  dialog.addEventListener('click',function(e){if(e.target===dialog)closeQuote();});
  d.addEventListener('click',function(e){
    var b=e.target.closest('button, a[data-cp-quick-open]');if(!b)return;
    if(b.hasAttribute('data-cp-language')){if(languagePanel.hidden)showLanguage();else hideLanguage(true);scheduleQuote();}
    if(b.hasAttribute('data-dismiss-language')){hideLanguage(true);languageBtn.focus();scheduleQuote();}
    if(b.hasAttribute('data-dismiss-quote')){hideQuote(true);dock.querySelector('.cp-contact-rail [data-cp-quick-open]').focus();}
    if(b.dataset.locale)selectLocale(b.dataset.locale);
    if(b.hasAttribute('data-cp-quick-open')){if(b.tagName==='A')e.preventDefault();openQuote(b);}
    if(b.hasAttribute('data-cp-close'))closeQuote();
  });
  d.addEventListener('keydown',function(e){if(e.key==='Escape'&&introOpen){dismissIntro(true);}else if(e.key==='Escape'&&!dialogOpen&&!languagePanel.hidden){hideLanguage(true);languageBtn.focus();scheduleQuote();} else if(e.key==='Escape'&&!dialogOpen&&!quotePanel.hidden)hideQuote(true);});
  [first,last].forEach(function(input){input.addEventListener('input',function(){input.setCustomValidity('');});});
  form.addEventListener('submit',function(e){
    e.preventDefault();
    first.setCustomValidity(first.value.trim()?'':t.invalid);last.setCustomValidity(last.value.trim()?'':t.invalid);
    if(!form.reportValidity())return;
    var services={'pool-resurfacing':'Pool resurfacing','equipment-upgrade':'Pool pump installation','pool-repair':'Pool pump repair','heat-pump':'Electric pool heater installation'};
    if(!Object.prototype.hasOwnProperty.call(services,service.value))return;
    // A public branch preview must never send a visitor's contact data to Netlify/live notifications.
    if(!live&&!local){status.hidden=false;status.textContent=t.preview;return;}
    form.querySelector('[name=name]').value=first.value.trim()+' '+last.value.trim();
    form.querySelector('[name=message]').value='Quick quote: '+services[service.value]+'. Preferred language: '+(lang==='es'?'Spanish':'English')+'.';
    w.CPQuickLead(form,e);
  });
  if(immediate&&!quoteDismissed) showIntro();
  else if(!chosen) { showLanguage(); }
  else scheduleQuote();
  // Direct visits to a translated section remain fully usable without a forced prompt.
})();
