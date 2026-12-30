# 關閉要回到打開前那一層：在每一層裡點「打開」再點「關閉」，畫面層級要一模一樣
import os as _os,pathlib as _pl
HERE=_pl.Path(__file__).resolve().parent
HTMLF=_os.environ.get('HTML') or str(HERE.parent/'index.html')
HTMLU=_pl.Path(HTMLF).resolve().as_uri()
OUT=HERE/'out';OUT.mkdir(exist_ok=True)
from playwright.sync_api import sync_playwright
import os
F=HTMLF
SIG="()=>JSON.stringify({m:!!ui.morePage,s:ui.sheet||null,r:!!ui.rules,q:!!ui.qr,l:!!ui.logOpen,c:ui.cview||null,p:ui.prof||null,f:ui.fview||null,h:!!ui.homeMore,ask:!!ui.ask})"
CLOSERS=['rulesClose','hideQR','toggleLog','moreClose','sheetClose','profClose','zoomClose','cardViewClose','fieldClose','imgClose','homeMoreClose','askNo','closeView']
def clickAct(pg,act):
    return pg.evaluate("(a)=>{const b=[...document.querySelectorAll('[data-act=\"'+a+'\"]')].filter(e=>e.getBoundingClientRect().width>0).pop();if(!b)return false;b.click();return true}",act)
def closeTop(pg):
    # 按最上面那一層的關閉
    return pg.evaluate("""(C)=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
     const layers=[...document.querySelectorAll('.modal,.bigov,.qr-ov,.fullpage,.sheetwrap,.sheet')].filter(vis);
     let top=null,z=-1;layers.forEach(l=>{const zz=+getComputedStyle(l.closest('.modal,.bigov,.qr-ov,.fullpage')||l).zIndex||0;if(zz>=z){z=zz;top=l}});
     const scope=top||document;const b=[...scope.querySelectorAll('[data-act]')].filter(e=>vis(e)&&C.includes(e.dataset.act)&&!(e.dataset.act==='toggleLog'&&!e.closest('.modal'))).pop()||(top&&top.dataset.act&&C.includes(top.dataset.act)?top:null);
     if(!b)return 'none';b.click();return b.dataset.act}""",CLOSERS)
probs=[]
def test(pg,label,path):
    # path: list of openers; after opening all, close one by one and compare signatures
    sigs=[pg.evaluate(SIG)]
    for a in path:
        if not clickAct(pg,a):probs.append(f'{label}: 找不到 {a}');return
        pg.wait_for_timeout(150);sigs.append(pg.evaluate(SIG))
    for k in range(len(path)):
        c=closeTop(pg);pg.wait_for_timeout(150);now=pg.evaluate(SIG);want=sigs[-2-k]
        if now!=want:probs.append(f'{label}: 關閉 {path[-1-k]}（按 {c}）後 {now}，應該回到 {want}')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for w,h,asp in [(1920,1000,False),(430,900,True)]:
        pg=b.new_page(viewport={'width':w,'height':h})
        pg.route("**/*",lambda r: r.abort() if not r.request.url.startswith('file:') else r.continue_())
        pg.goto(_pl.Path(F).resolve().as_uri());pg.wait_for_timeout(300);pg.evaluate("()=>{peerOk=true;code='TEST'}")  # 12-30：也要有房號，QR 才會出現（沒房號時 showQR 不顯示，後面的比對全錯）  # 測試環境連不上網：假裝已連上，QR 才會出現（2026-12-18 起沒連上不顯示 QR）
        test(pg,f'{w} 首頁',['homeMore','rulesOpen'])
        pg.evaluate("()=>{myName='我';role='host';S=newState();S.phase='config';dispatch({type:'cfgMode',mode:'solo'});dispatch({type:'cfgPreset',mode:'adv'});dispatch({type:'cfgDone'});handleLocal({type:'playMe'});handleLocal({type:'joinSoloBtn'});for(let i=0;i<3;i++)addBot();dispatch({type:'start'});dispatch({type:'ordDone'});dispatch({type:'oath'});S.log.push({k:'x',d:{}});asPlayer=%s;myPid=hostPid();render()}"%('true' if asp else 'false'))
        pg.wait_for_timeout(300)
        if not asp:
            for path in [['moreOpen','rulesOpen'],['moreOpen','showQR'],['moreOpen','toggleLog'],['moreOpen']]:test(pg,f'{w} 房主',path)
        else:
            pg.evaluate("()=>{ui.sheet='more';render()}");pg.wait_for_timeout(100)
            test(pg,f'{w} 手機更多',['rulesOpen'])
            test(pg,f'{w} 手機更多',['showQR'])
        pg.close()
    b.close()
print('\n'.join(probs) or 'OK');print(len(probs),'problems')
