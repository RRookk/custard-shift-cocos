"""Cold local UI check for Custard Shift.
The only gameplay inputs are keyboard, mouse, and emulated touch. The optional
storage fault is injected into the last fresh page, never into a live run.
No page-side gameplay methods, fake clock, desktop profile or external service.
"""
import argparse,hashlib,json,platform,re,sys,time
from datetime import datetime,timezone
from pathlib import Path
from urllib.parse import urlsplit,unquote
from importlib.metadata import version
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument('--out',required=True,help='new report directory outside the project')
parser.add_argument('--quick',action='store_true',help='two practice clears instead of twelve')
args=parser.parse_args()
out=Path(args.out).resolve()
if out.is_relative_to(ROOT):raise SystemExit('Use a new directory outside the delivered project')
out.mkdir(parents=True,exist_ok=False)
started=time.monotonic()
def stamp():return datetime.now(timezone.utc).isoformat(timespec='seconds')
def digest(data):return hashlib.sha256(data).hexdigest()
report={'startUTC':stamp(),'playwright':version('playwright'),'python':platform.python_version(),
        'mode':'quick' if args.quick else 'complete','checks':[],'screenshots':{},'outside':[],
        'errors':[],'practice':[],'complete':False,
        'trialSHA256':digest((ROOT/'Trial.html').read_bytes())}
def emit():
    (out/'browser.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8',newline='\n')
def note(m):
    report['checks'].append(m)
    emit()
    print(round(time.monotonic()-started,2),m,flush=True)
def sanitize(err):
    return re.sub(r'(file:|[A-Za-z]:[\\/]).*','[local file]',str(err).splitlines()[0])[:180]
def check(cond,reason):
    if not cond:raise AssertionError(reason)
def allowed(url):
    parts=urlsplit(url)
    if parts.scheme!='file' or parts.netloc:return False
    raw=unquote(parts.path)
    if sys.platform=='win32' and re.match('^/[A-Za-z]:/',raw):raw=raw[1:]
    target=Path(raw).resolve()
    return target.is_relative_to(ROOT) and target.suffix in ('.js','.html','.css')
def guard(route):
    if allowed(route.request.url):route.continue_()
    else:
        report['outside'].append(urlsplit(route.request.url).scheme+' blocked')
        route.abort()
def mem():
    if sys.platform!='win32':return
    import ctypes as ct
    class State(ct.Structure):
        _fields_=[('length',ct.c_ulong),('load',ct.c_ulong)]+[(n,ct.c_ulonglong) for n in ['total','phys','limit','commit','size','virtual','other']]
    data=State()
    data.length=ct.sizeof(data)
    check(ct.windll.kernel32.GlobalMemoryStatusEx(ct.byref(data)),'memory status unavailable')
    check(min(data.phys,data.commit,data.virtual)>=1076*1024**2,'not enough spare memory')
def own_browser_handle(browser):
    """Observe only the freshly launched browser's main PID. Do not enumerate the desktop."""
    if sys.platform!='win32':return None
    import ctypes as ct
    try:
        channel=browser.new_browser_cdp_session()
        ids=[p['id'] for p in channel.send('SystemInfo.getProcessInfo')['processInfo'] if p['type']=='browser']
        channel.detach()
        if len(ids)!=1:return None
        api=ct.windll.kernel32
        api.OpenProcess.restype=ct.c_void_p
        raw=api.OpenProcess(0x100000,False,ids[0])  # SYNCHRONIZE only
        return ct.c_void_p(raw) if raw else None
    except Exception:return None
def confirm_exit(handle):
    if not handle:return None
    import ctypes as ct
    api=ct.windll.kernel32
    try:return api.WaitForSingleObject(handle,20000)==0
    finally:api.CloseHandle(handle)
def run(page):
    witness=json.loads((ROOT/'assess'/'witness.json').read_bytes())
    read=lambda sel:page.locator(sel).inner_text()
    click=lambda sel:page.locator(sel).click()
    press=lambda key:page.keyboard.press(key)
    wait=lambda ms:page.wait_for_timeout(ms)
    def board(path):
        page.goto((ROOT/path).as_uri(),wait_until='load')
        page.wait_for_function("()=>document.body.dataset.engine==='live' && !!window.cc && !!cc.director.getRunningScene()")
        wait(180)
    def look():
        return page.evaluate("""()=>{
          const scene=cc.director.getRunningScene(),names=[],costumes=[];
          let sprites=0,layers=0;
          function visit(n) {
            if(n instanceof cc.Layer)layers++;
            if(n instanceof cc.Sprite)sprites++;
            if(n.kitchenPart){
              names.push(n.kitchenPart);
              if(n.isVisible()&&n.kitchenPart.startsWith('flan-'))costumes.push(n.kitchenPart);
            }
            for(const child of n.getChildren()||[])visit(child);
          }
          visit(scene);
          return {version:cc.ENGINE_VERSION,scene:scene instanceof cc.Scene,layers,sprites,costumes,
             groups:names.filter(n=>['pudding','platforms','hardware','order','effects','syrup'].includes(n)),
             canvas:[cc.game.canvas.width,cc.game.canvas.height]};
        }""")
    def check_scene():
        s=look()
        check('3.12' in s['version'] and s['scene'] and s['layers']>=1 and s['sprites']>16,'engine graph')
        check('platforms' in s['groups'] and 'pudding' in s['groups'] and len(s['costumes'])==1,'actor and platforms')
        check(s['canvas']==[1200,675],'backing store')
        return s
    def shot(label):
        wait(120)
        data=page.screenshot(path=out/(label+'.png'),animations='disabled',timeout=6500)
        report['screenshots'][label+'.png']={'bytes':len(data),'sha256':digest(data)}
        emit()
    def meter():
        return int(page.locator('#distance').evaluate('e=>e.value'))
    def wait_x(n):
        page.wait_for_function("n=>document.querySelector('#distance').value>=n",arg=n,polling=20,timeout=17000)
    def course(n):
        click('#atlas')
        check(page.locator('[data-course]').count()==12,'twelve choices')
        click('[data-course="'+str(n)+'"]')
        check(read('#serial')==str(n).zfill(2) and meter()==78,'switch course')
    def snapshot_lab():
        values=re.findall(r'-?\d+(?:\.\d+)?',read('#inspector'))
        return [float(a) for a in values]
    def no_scroll():
        return page.evaluate("""()=>document.documentElement.scrollWidth<=innerWidth+1
           && [...document.querySelectorAll('header button,.pads button')].every(b=>{
             const r=b.getBoundingClientRect();return r.left>=0 && r.right<=innerWidth+1;
           })""")
    def check_size(label):
        facts=page.evaluate("""()=>{
          const dims=e=>[e.left,e.top,e.right,e.bottom].map(Math.round);
          const rect=s=>dims(document.querySelector(s).getBoundingClientRect());
          return {viewport:[innerWidth,innerHeight],scroll:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],
            footer:rect('footer'),field:rect('#viewport'),pads:rect('.bar'),header:rect('header')};
        }""")
        report.setdefault('layout',{})[label]=facts
        check(no_scroll(),label+' horizontal overflow')
        check(facts['scroll'][1]<=facts['viewport'][1]+1,label+' vertical overflow')
        if facts['footer'][3]:check(facts['footer'][3]<=facts['viewport'][1]-5,label+' clipped footer')
    def right_check():
        page.keyboard.down('ArrowRight')
        try:wait_x(140)
        finally:page.keyboard.up('ArrowRight')
    def wait_result():
        page.locator('dialog[open][data-kind="done"]').wait_for(state='visible',timeout=4300)
    def center(selector,fx=.5,fy=.5):
        b=page.locator(selector).bounding_box()
        return (b['x']+b['width']*fx,b['y']+b['height']*fy)
    def stage_key(mask_old,mask):
        controls=[(1,'ArrowLeft'),(2,'ArrowRight'),(4,'Space'),(8,'x')]
        for bit,key in controls:
            if mask_old&bit and not mask&bit:page.keyboard.up(key)
        for bit,key in controls:
            if mask&bit and not mask_old&bit:page.keyboard.down(key)
    def do_lab(row,retry=False):
        i=row['id']
        course(i)
        check(read('#name')==row['name'],'course title mismatch')
        if i==12:shot('banquet')
        click('#training')
        check(snapshot_lab()[:2]==[0,78],'practice starts fresh')
        held=t=0
        marks=[]
        if retry:
            fails={'check','spike','syrup','respawn'}
            marks=[ts for ts,*tags in row['events'] if any(label in fails for label in tags)]
            check(len(marks)==3 and i==4,'recovery event marks')
            report['recovery']=[]
        try:
            for frames,m in row['input']:
                stage_key(held,m)
                held=m
                end=t+frames
                while t<end:
                    next_tick=min([end]+[m for m in marks+([109] if i==12 else []) if m>t])
                    bulk,tail=divmod(next_tick-t,5)
                    for _ in range(bulk):press('k')
                    for _ in range(tail):press('Period')
                    t=next_tick
                    if t==109 and i==12:shot('arc')
                    if t in marks:
                        observed={'frame':snapshot_lab()[0],'seals':read('#orders'),'sweets':read('#sweets')}
                        check(observed['frame']==t,'recovery input alignment')
                        report['recovery'].append(observed)
                        if t==marks[-1]:shot('flag')
        finally:stage_key(held,0)
        check(snapshot_lab()[0]==t==row['frames'],'frame count mismatch on '+str(i))
        wait_result()
        check(read('#sheetTitle')=='练习完成','practice receipt')
        check(read('#sweets')=='3 / 3' and read('#orders').split(' / ')[0]==read('#orders').split(' / ')[1],'picks in practice')
        if retry:
            check('失误 1 次' in read('#sheetBody'),'recovery receipt')
            check([m['sweets'] for m in report['recovery']]==['2 / 3','3 / 3','2 / 3'],'recovery inventory')
            report['recoveryComplete']={'id':i,'frames':t,'sweets':read('#sweets'),'seals':read('#orders'),'deaths':1}
        else:
            check('失误 0 次' in read('#sheetBody'),'practice death')
            report['practice'].append({'id':i,'frames':t,'sweets':read('#sweets'),'seals':read('#orders'),'deaths':0})
        click('#again')
        check(snapshot_lab()[0]==0 and read('#completed')=='1 / 12','practice leaked into official progress')
        emit()
    board('Trial.html');report['singleScene']=check_scene()
    click('#guide')
    check('OpenAI' in page.locator('#sheetBody details pre').text_content(),'embedded notices')
    click('#resume')
    course(1)
    right_check()
    page.evaluate("window.dispatchEvent(new Event('blur'))")
    check(page.locator('#sheet').get_attribute('data-kind')=='pause','blur handling')
    fixed=meter();wait(150);check(meter()==fixed,'blur moved')
    click('#resume');press('r')
    note('B07 J01 J10 J11 standalone HTML runtime, rights notice, keyboard and synthetic window blur')

    board('start/index.html')
    s=look()
    check(s['scene'] and s['layers']>0 and s['sprites']>5 and '3.12' in s['version'],'starter Cocos graph')
    report['starter']=s
    check('01' in read('#batch'),'starter 01')
    press('ArrowDown');check('02' in read('#batch'),'starter key')
    press('ArrowRight');check('320' in read('#meter'),'starter pan')
    page.touchscreen.tap(*center('#kitchen'))
    check('px' in read('#meter'),'starter touch')
    shot('bench')
    click('#previous');check('01' in read('#batch'),'starter click')
    note('B01 J01 J11 starter graph, key navigation, touch coordinate and previous button')

    board('play/index.html')
    report['scene']=check_scene()
    check(no_scroll() and read('#serial')=='01' and meter()==78 and read('#clock')=='00:00.00','fresh desktop')
    check_size('desktop')
    shot('morning')
    press('m');check(page.locator('#audio').get_attribute('aria-pressed')=='false','mute')
    page.keyboard.down('ArrowRight');wait_x(130);press('p');page.keyboard.up('ArrowRight')
    check(page.locator('#sheet').get_attribute('data-kind')=='pause','pause')
    frozen=[read('#clock'),meter()];wait(180);check(frozen==[read('#clock'),meter()],'paused movement')
    press('p');press('r');check(meter()==78 and read('#clock')=='00:00.00','retry')
    note('B02 J01 J03 J08 J10 runtime graph, muted, right run, pause, resume and restart')

    # Real-time run with feedback only from the visible distance meter.
    # Allow headless scheduling jitter within the generous launch windows.
    report['realtimeAttempts']=[]
    cleared=False
    for attempt in range(2):
        if attempt:click('#restart')
        current={'pressX':[]}
        report['realtimeAttempts'].append(current)
        try:
            page.keyboard.down('d')
            for x in [211,464,746,1074,1355]:
                wait_x(x)
                page.keyboard.down('Space')
                current['pressX'].append(meter())
                wait_x(x+120)
                page.keyboard.up('Space')
            wait_x(1725)
            wait_result()
            cleared=True
        except Exception as err:
            current['interruption']=sanitize(err)
        finally:
            page.keyboard.up('Space');page.keyboard.up('d')
        if cleared:break
    check(cleared and read('#orders')=='1 / 1' and '装盒' in read('#sheetTitle'),'real-time completion')
    report['firstReceipt']=read('#sheetBody').splitlines()[:5]
    shot('receipt')
    click('#next');check(read('#serial')=='02' and read('#completed')=='1 / 12','official transition')
    board('play/index.html')
    check(read('#serial')=='02' and read('#completed')=='1 / 12','official record after reload')
    check(page.locator('#audio').get_attribute('aria-pressed')=='false','mute after reload')
    note('B03 J02 J03 J07 J09 J10 real-time stage 01, five jumps, receipt, next, reload and persistent mute')

    click('#atlas');shot('schedule');click('[data-course="7"]')
    shot('cocoa')
    click('#training')
    page.keyboard.down('ArrowRight');press('k');press('Period');page.keyboard.up('ArrowRight')
    check(snapshot_lab()[0:2]==[6,96.375],'six-tick control')
    press('r')
    page.keyboard.down('Space');press('Period');page.keyboard.up('Space')
    for _ in range(2):click('#five')
    y=snapshot_lab()[2];check(snapshot_lab()[0]==11,'single tick then ten')
    press('r');page.keyboard.down('Space');press('k');press('k');press('Period');page.keyboard.up('Space')
    check(snapshot_lab()[2]<y,'different jump height')
    click('#leaveLab')
    check(meter()==78,'leaving training')
    note('B04 J03 J10 schedule, numbered courses, raw frame readout, short and held jump at tick 11')

    for row in witness:
        if args.quick and row['id'] not in [3,12]:continue
        do_lab(row)
        print('Practice clear',row['id'],row['frames'],flush=True)
    check(sum(x['frames'] for x in report['practice'])==(sum(w['frames'] for w in witness if w['id'] in (3,12)) if args.quick else 6622),'practice frame count')
    note('B05 J02 J04 J05 J06 J07 J09 '+str(len(report['practice']))+' practice clears by keypresses, perfect receipts, no progression leak')

    if not args.quick:
        retries=json.loads((ROOT/'assess'/'recovery.json').read_bytes())
        do_lab(retries[0],True)
        note('B05R J08 recovery by real keys in practice, fruit 2 to 3 to 2 and final 3 with one death')

    course(1)
    page.set_viewport_size({'width':390,'height':844})
    wait(190);check(no_scroll(),'portrait horizontal overflow')
    check_size('portrait')
    shot('pocket')
    channel=page.context.new_cdp_session(page)
    def touch(kind,buttons):
        points=[]
        for number,selector,fx in buttons:
            x,y=center(selector,fx)
            points.append({'x':x,'y':y,'id':number})
        channel.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':points})
    click('#training')
    touch('touchStart',[(1,'#goRight',.5),(2,'#leap',.5)])
    press('k')
    check(snapshot_lab()[:3]==[5,86.125,374],'two-finger action input')
    touch('touchEnd',[])
    page.touchscreen.tap(*center('#slam'));click('#one')
    check(snapshot_lab()[3]==22,'touch dive')
    press('r')
    touch('touchStart',[(1,'#viewport',.31),(2,'#viewport',.85)])
    press('k')
    report['touchSample']=snapshot_lab()
    touch('touchEnd',[])
    check(report['touchSample'][:3]==[5,86.125,374],'Cocos touch regions in cropped viewport')
    channel.detach()
    click('#leaveLab')
    page.locator('#goRight').tap()
    wait_x(79)
    page.locator('#pause').tap()
    check(page.locator('#sheet').get_attribute('data-kind')=='pause','touch pause')
    click('#resume');press('r')
    page.set_viewport_size({'width':844,'height':390})
    wait(130);check(no_scroll(),'landscape overflow')
    check_size('landscape')
    shot('wide')
    note('B06 J03 J04 J10 portrait, two emulated contacts on the pads and Cocos canvas, touch pause and landscape')

    page.set_viewport_size({'width':1366,'height':768});wait(140);check_size('laptop')
    page.set_viewport_size({'width':1440,'height':940})
    page.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw new DOMException('denied','SecurityError');}})""")
    board('Trial.html')
    check('内存' in read('#saveText'),'denied storage not reported')
    right_check()
    note('B08 J10 denied storage on fresh document, keyboard still advances')
    press('r')
    check(not report['errors'] and not report['outside'],'uncaught error or external request')
    report['complete']=True
mem();emit()
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True,timeout=35000,args=[
        '--disable-gpu','--disable-background-networking','--no-first-run','--disable-extensions',
        '--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows',
        '--disable-background-timer-throttling','--disable-component-update','--disable-sync','--disable-default-apps','--disable-breakpad'])
    own=own_browser_handle(browser)
    report['chrome']=browser.version
    try:
        ctx=browser.new_context(viewport={'width':1440,'height':940},device_scale_factor=1,
            locale='zh-CN',offline=True,has_touch=True,is_mobile=False,service_workers='block')
        ctx.route('**/*',guard)
        page=ctx.new_page();page.set_default_timeout(10000)
        page.on('pageerror',lambda err:report['errors'].append(sanitize(err)))
        try:run(page)
        except Exception as exc:
            report['failure']=sanitize(exc)
            print('FAIL',report['failure'],'page errors',report['errors'][:3],flush=True)
            try:
                page.screenshot(path=out/'diagnostic.png',timeout=4000)
                facts=page.evaluate("""()=>[document.title,document.body.dataset.engine,
                    ...['serial','clock','meter','batch','orders','sweets','inspector','sheetTitle'].map(id=>document.getElementById(id)?.innerText)]""")
                print(facts,flush=True)
            except Exception:pass
            raise
        finally:
            report['endUTC']=stamp();emit()
    finally:
        browser.close()
        report['disconnected']=not browser.is_connected()
        report['ownProcessEnded']=confirm_exit(own)
        emit()
        print('Browser disconnected',report['disconnected'],'own process ended',report['ownProcessEnded'],flush=True)
if report['complete']:print('PASS selected offline UI tests',flush=True)
