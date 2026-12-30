# 同一個清單裡每一列一樣高（電腦、手機）
import os as _os,pathlib as _pl
HERE=_pl.Path(__file__).resolve().parent
HTMLF=_os.environ.get('HTML') or str(HERE.parent/'index.html')
HTMLU=_pl.Path(HTMLF).resolve().as_uri()
OUT=HERE/'out';OUT.mkdir(exist_ok=True)
from playwright.sync_api import sync_playwright
probs=[]
M="""()=>[...document.querySelectorAll('.morelist')].map(l=>[...l.querySelectorAll(':scope>.mrow')].map(r=>Math.round(r.getBoundingClientRect().height))).filter(a=>a.length>1&&Math.max(...a)-Math.min(...a)>2)"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for w,h in [(1280,800),(390,760)]:
        pg=b.new_page(viewport={'width':w,'height':h})
        pg.route("**/*",lambda r: r.abort() if not r.request.url.startswith('file:') else r.continue_())
        pg.goto(HTMLU+'');pg.evaluate("()=>localStorage.clear()");pg.goto(HTMLU+'');pg.wait_for_timeout(300)
        pg.click('text=建立遊戲');pg.wait_for_timeout(300)
        pg.evaluate("()=>{handleLocal({type:'cfgMode',mode:'solo'});dispatch({type:'modeUse',mode:'adv'});render()}")
        for mode in ['solo','friend']:
            pg.evaluate("(m)=>{dispatch({type:'cfgMode',mode:m});dispatch({type:'modeUse',mode:'adv'});render()}",mode)
            for sub in [None,'count','times','cards','fields']:
                pg.evaluate("(s)=>{ui.wzSub=s;render()}",sub)
                pg.wait_for_timeout(150);r=pg.evaluate(M)
                if r:probs.append(f'{w} {mode} {sub or "房間設置"}: {r}')
        # 12-16：內容在首頁「我的自訂」做
        pg.evaluate("()=>{ui.wzSub=null;role=null;S=null;openMine()}");pg.wait_for_timeout(150)
        pg.evaluate("()=>{dispatch({type:'custNew',mode:'adv',v:'solo'});ui.wzSub='custEdit';render()}")
        for sub in ['mine','custom','custEdit','qs','qst','cards','fields']:
            pg.evaluate("(s)=>{ui.qst=1;ui.wzSub=s;render()}",sub)
            pg.wait_for_timeout(150);r=pg.evaluate(M)
            if r:probs.append(f'{w} 我的自訂 {sub}: {r}')
        pg.close()
    b.close()
print('\n'.join(probs) or 'OK')
