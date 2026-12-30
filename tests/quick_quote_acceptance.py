"""Local-only integration test. All POSTs mocked in browser; outbound traffic blocked."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright
import os, json
ROOT=Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs): super().__init__(*args,directory=str(ROOT),**kwargs)
    def translate_path(self,path):
        f=Path(super().translate_path(path))
        if not f.exists() and Path(str(f)+'.html').is_file(): return str(f)+'.html'
        return str(f)
    def log_message(self,*args): pass
    def do_POST(self):
        raise AssertionError("No POST should reach the server")
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
count=0
def check(cond,label):
    global count
    assert cond,label
    count+=1
    print('PASS',label)
def context(browser,viewport):
    c=browser.new_context(viewport=viewport, service_workers='block')
    posts=[]; errors=[]; track=[]
    def route(r):
        if not r.request.url.startswith(base+'/'):
            r.abort(); return
        if r.request.method=='POST':
            posts.append(parse_qs(r.request.post_data or '',keep_blank_values=True))
            r.fulfill(status=200,body='mock receipt')
        else:r.continue_()
    c.route('**/*',route)
    p=c.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:track.append(m.text))
    return c,p,posts,errors,track
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CP_TEST_BROWSER','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    c,p,posts,errors,track=context(b,{'width':1440,'height':900})
    p.goto(base+'/');p.locator('.cp-quote-intro').wait_for()
    check(p.locator('.cp-inline-languages').is_visible(),'First visit presents immediate nonmodal language choices and quote')
    check(p.locator('main h1').is_visible(),'Existing homepage remains visible')
    if os.getenv('CP_SCREENSHOT_DIR'):p.screenshot(path=str(Path(os.environ['CP_SCREENSHOT_DIR'])/'cp-language-desktop.png'))
    p.locator('.cp-inline-languages [data-locale=en]').click()
    check(p.evaluate("localStorage.getItem('cp_locale')")=='en','English selection persists')
    p.reload();p.locator('.cp-quote-intro').wait_for()
    check(not p.locator('#cp-language-panel').is_visible(),'No repeat language prompt')
    check(p.locator('.cp-quote-intro').is_visible(),'Immediate welcome form stays visible until dismissed')
    check(p.locator('#cp-quick-quote').evaluate('(el)=>!el.matches(":modal")'),'Initial quote does not block browsing')
    p.locator('.cp-intro-browse').click()
    check(not p.locator('#cp-quick-quote').is_visible(),'Continue browsing dismisses form')
    check(p.locator('.cp-contact-rail [data-cp-quick-open]').is_visible(),'Reopen control remains available')
    for route, expected in [('/services/pool-resurfacing','pool-resurfacing'),('/services/pool-equipment-repair','equipment-upgrade'),('/services/pool-heater-installation','heat-pump')]:
        p.goto(base+route)
        check(p.locator('#cp-quick-form').count()==1,'Quick form present on '+route)
        check(p.locator('form[data-netlify]').count()>=1 if 'equipment-repair' not in route else p.locator('.cp-full-estimate-link a[href="/#quote"]').count()==1,'Existing long form or link preserved on '+route)
        p.locator('.inner-hero-actions [data-cp-quick-open]').click()
        check(p.locator('#cp-quick-quote').evaluate('(el)=>el.open'),'Hero quick dialog opens from '+route)
        check(p.locator('#cp-service').input_value()==expected,'Correct editable service preselection on '+route)
        check(p.locator('#cp-service option').count()==4,'Exactly three service choices plus placeholder')
        check(p.locator('#cp-first').get_attribute('required') is not None and p.locator('#cp-last').get_attribute('required') is not None,'Separate required first and last names')
        check(p.locator('#cp-email').get_attribute('required') is not None and p.locator('#cp-phone').get_attribute('required') is None,'Email required; phone optional')
        p.keyboard.press('Escape')
        check(not p.locator('#cp-quick-quote').evaluate('(el)=>el.open'),'Escape dismisses and native dialog closes')
        check(p.locator('.inner-hero-actions [data-cp-quick-open]').evaluate('(el)=>document.activeElement===el'),'Escape returns focus')
    p.goto(base+'/services/pool-equipment-repair')
    p.locator('.cp-contact-rail [data-cp-quick-open]').click()
    p.locator('#cp-quick-form [type=submit]').click();p.wait_for_timeout(150);check(len(posts)==0,'Required fields block empty submit');p.locator('#cp-first').fill('Synthetic');p.locator('#cp-last').fill('Tester');p.locator('#cp-email').fill('synthetic@example.invalid')
    p.locator('#cp-service').select_option('equipment-upgrade')
    p.locator('#cp-quick-form [type=submit]').click();p.wait_for_url('**/thank-you')
    check(len(posts)==1,'Exactly one mocked POST')
    payload=posts[0]
    check(payload['form-name']==['quote'] and payload['name']==['Synthetic Tester'] and payload['email']==['synthetic@example.invalid'] and payload['phone']==[''],'Established quote schema + optional phone')
    check(payload['service']==['equipment-upgrade'] and 'Pool pump installation' in payload['message'][0],'Existing equipment routing + explicit installation scope')
    check(payload['contact_preference']==['Email'],'Email response preference, no marketing subscription')
    check(sum('[CP track] generate_lead' in x for x in track)==1,'One confirmed mock lead event')
    p.reload();p.wait_for_timeout(250)
    check(sum('[CP track] generate_lead' in x for x in track)==1,'Thank-you refresh does not count twice')
    check(not p.locator('#cp-quick-quote').count(),'No quote prompts on thank-you')
    check(not errors,'No JS exceptions on desktop')
    c.close()
    cm,pm,postm,errm,trackm=context(b,{'width':390,'height':844})
    pm.goto(base+'/services/pool-heater-installation?utm_source=test&utm_campaign=synthetic&unknown=drop')
    pm.locator('.cp-inline-languages [data-locale=es]').click();pm.wait_for_url('**/es/**')
    check(pm.locator('html').get_attribute('lang')=='es','Spanish explicit route and language')
    check('utm_source=test' in pm.url and 'utm_campaign=synthetic' in pm.url and 'unknown=' not in pm.url,'Existing campaign parameters preserved; arbitrary parameters omitted')
    check('#calentador' in pm.url,'Spanish page opens relevant service section')
    check(pm.locator('h1').inner_text().startswith('Disfrute'),'Genuine Spanish service overview')
    check(pm.locator('#cp-first').count()==1 and pm.evaluate("localStorage.getItem('cp_locale')")=='es','Spanish locale persisted')
    pm.locator('.cp-intro-browse').click();pm.locator('.cp-contact-rail [data-cp-quick-open]').click()
    check(pm.locator('#cp-quick-title').inner_text().startswith('Solicite'),'Spanish quote dialog')
    pm.wait_for_timeout(350)
    if os.getenv('CP_SCREENSHOT_DIR'):pm.screenshot(path=str(Path(os.environ['CP_SCREENSHOT_DIR'])/'cp-quote-mobile-es.png'))
    check(pm.locator('#cp-first').evaluate('(el)=>document.activeElement===el'),'Focus enters dialog')
    check(pm.locator('#cp-quick-quote').evaluate('(el)=>{const r=el.getBoundingClientRect();return r.top>=0 && r.left>=0 && r.right<=innerWidth && r.bottom<=innerHeight}'),'Mobile dialog stays within viewport')
    pm.locator('#cp-first').fill('   ');pm.locator('#cp-last').fill('Prueba');pm.locator('#cp-email').fill('prueba@example.invalid');pm.locator('#cp-service').select_option('heat-pump')
    pm.locator('#cp-quick-form [type=submit]').click();pm.wait_for_timeout(150)
    check(len(postm)==0 and not pm.locator('#cp-first').evaluate('(el)=>el.checkValidity()'),'Whitespace name rejected; no POST')
    pm.locator('#cp-first').fill('Persona');pm.locator('#cp-email').fill('not-an-email');pm.locator('#cp-quick-form [type=submit]').click();pm.wait_for_timeout(150)
    check(len(postm)==0 and not pm.locator('#cp-email').evaluate('(el)=>el.checkValidity()'),'Invalid email rejected; no POST')
    pm.locator('#cp-email').fill('prueba@example.invalid');pm.locator('#cp-phone').fill('');pm.locator('#cp-quick-form [type=submit]').click()
    pm.wait_for_url('**/es/gracias/')
    check(len(postm)==1 and 'Spanish' in postm[0]['message'][0],'Spanish request identifies language, uses one existing quote POST')
    check(pm.locator('html').get_attribute('lang')=='es' and pm.locator('h1').inner_text().startswith('¡Gracias'),'Spanish confirmation')
    check(sum('[CP track] generate_lead' in x for x in trackm)==1,'Spanish success tracks one confirmed mock lead')
    check(not errm,'No JS exceptions on mobile')
    pm.locator('.cp-es-header [data-cp-set-locale=en]').click();pm.wait_for_url(base+'/')
    check(pm.evaluate("localStorage.getItem('cp_locale')")=='en','English link persists the changed preference')
    cm.close()
    # Confirm preview hostname cannot POST even when visitor fills required fields.
    cp=b.new_context(viewport={'width':400,'height':840})
    preview_posts=[]
    def preview_route(r):
        if r.request.method=='POST':preview_posts.append(r.request.url);r.abort();return
        u=urlparse(r.request.url)
        if u.hostname!='example-preview.invalid':r.abort();return
        f=ROOT/u.path.lstrip('/')
        if f.is_dir():f=f/'index.html'
        if not f.exists() and Path(str(f)+'.html').is_file():f=Path(str(f)+'.html')
        if not f.is_file():r.fulfill(status=404,body='missing');return
        import mimetypes
        r.fulfill(status=200,body=f.read_bytes(),content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream')
    cp.route('**/*',preview_route);pp=cp.new_page();pp.goto('https://example-preview.invalid/')
    pp.locator('.cp-inline-languages [data-locale=en]').click()
    pp.locator('#cp-first').fill('Synthetic');pp.locator('#cp-last').fill('Tester');pp.locator('#cp-email').fill('preview@example.invalid');pp.locator('#cp-service').select_option('pool-resurfacing');pp.locator('#cp-quick-form [type=submit]').click();pp.wait_for_timeout(300)
    check(not preview_posts and pp.locator('.cp-quote-status').is_visible(),'Non-production review preview never sends quick quote')
    cp.close()
    for viewport in [{'width':1440,'height':900},{'width':390,'height':844},{'width':375,'height':667}]:
        for route,expected in [('/', ''),('/services/pool-resurfacing','pool-resurfacing'),('/services/pool-equipment-repair','equipment-upgrade'),('/services/pool-heater-installation','heat-pump')]:
            nc,np,nposts,nerrors,ntrack=context(b,viewport);np.goto(base+route)
            check(np.locator('.cp-quote-intro').is_visible(),'Immediate first-visit '+str(viewport['width'])+' '+route)
            check(np.locator('#cp-service').input_value()==expected,'Initial service default '+route)
            check(np.locator('#cp-first').evaluate('(el)=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}'),'First name visible above fold')
            check(np.locator('#cp-service').evaluate('(el)=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}'),'Service choice above fold')
            check(np.locator('.cp-quote-intro').evaluate('(el)=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth}'),'No horizontal overflow')
            if os.getenv('CP_SCREENSHOT_DIR') and route=='/':np.screenshot(path=str(Path(os.environ['CP_SCREENSHOT_DIR'])/('quote-immediate-'+str(viewport['width'])+'.png')))
            np.keyboard.press('Escape');check(not np.locator('#cp-quick-quote').is_visible(),'Escape allows browsing');check(not nposts and not nerrors,'No network POST or JS exception')
            nc.close()
    nc,np,nposts,nerrors,ntrack=context(b,{'width':390,'height':844})
    np.goto(base+'/services/pool-heater-installation?utm_source=mock')
    np.locator('#cp-first').fill('Fictional')
    np.locator('#cp-last').fill('QA')
    np.locator('#cp-email').fill('fictional@example.invalid')
    np.locator('#cp-phone').fill('555-0100')
    np.locator('#cp-quick-form [type=submit]').click()
    np.wait_for_url('**/thank-you')
    check(len(nposts)==1 and nposts[0]['phone']==['555-0100'] and nposts[0]['name']==['Fictional QA'] and nposts[0]['service']==['heat-pump'],'Initial inline form submits one mocked request with optional supplied phone')
    check(sum('[CP track] generate_lead' in x for x in ntrack)==1,'Inline form tracks one confirmed mock lead')
    nc.close()
    nc,np,nposts,nerrors,ntrack=context(b,{'width':390,'height':844});np.goto(base+'/')
    np.evaluate('window.scrollTo(0,document.body.scrollHeight)')
    np.locator('.cp-contact-rail [data-cp-quick-open]').wait_for()
    check(np.locator('.cp-contact-rail [data-cp-quick-open]').is_visible(),'Reopen control appears while browsing below inline card')
    np.locator('.cp-contact-rail [data-cp-quick-open]').click()
    check(np.locator('#cp-quick-quote').evaluate('(el)=>el.matches(":modal")'),'Scrolled visitor can reopen modal')
    nc.close()
    b.close()
server.shutdown()
print(f'{count} acceptance checks passed. No real client requests, email, Ads or third-party requests.')
