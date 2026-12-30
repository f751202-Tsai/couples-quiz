# 分頁設定：實際點按鈕往裡走，再一路按左上「‹ 返回」，每次都要回到前一個畫面（比對標題）；手機上看內容有沒有被下面按鈕擋住
# 12-16 起：房間設置只負責選（個人／團體、人數、遊戲模式、題數、作答秒數；卡片、場地只能看）；
#           內容在首頁「我的自訂」做（我的題目、我的玩法 → 新增 → 編輯 → 題目與關卡 → 某一關）。返回一律在左上。
import os as _os,pathlib as _pl
HERE=_pl.Path(__file__).resolve().parent
HTMLF=_os.environ.get('HTML') or str(HERE.parent/'index.html')
OUT=HERE/'out';OUT.mkdir(exist_ok=True)
from playwright.sync_api import sync_playwright
F=HTMLF;probs=[]
T="()=>{const h=document.querySelector('.wtitle');return (h?h.innerText:(document.querySelector('.landing')?'首頁':''))+'|'+(typeof ui!=='undefined'&&ui.wzSub||'')}"
BACK='header [data-act="wzBack"],header [data-act="goHome"]'
def click(pg,sel):
    el=pg.locator(sel).last
    if el.count()==0:probs.append('找不到 '+sel);return False
    el.click();pg.wait_for_timeout(120);return True
def back(pg):return click(pg,BACK)
def walk(pg,label,fwd):
    hist=[pg.evaluate(T)]
    for sel in fwd:
        if not click(pg,sel):return
        hist.append(pg.evaluate(T))
    for k in range(len(fwd)):
        back(pg);now=pg.evaluate(T);want=hist[-2-k]
        if now!=want:probs.append(f'{label}: 第{k+1}次返回到 {now}，應該是 {want}')
def cut(pg,label):
    r=pg.evaluate("""()=>{const f=document.querySelector('footer.ctrl');const m=document.querySelector('.wmain');if(!f||!m)return null;const items=[...m.querySelectorAll('button,.mrow,.wtile,h1,p')];const ft=f.getBoundingClientRect().top;const hid=items.filter(e=>{const r=e.getBoundingClientRect();return r.bottom>ft+2&&r.height>0}).length;return [hid,document.scrollingElement.scrollHeight,innerHeight]}""")
    if r and r[0]:probs.append(f'{label}: 有 {r[0]} 個東西被下面按鈕擋住或要往下捲（頁高 {r[1]}／畫面 {r[2]}）')
def expect(pg,label,want):
    t=pg.evaluate(T)
    if want not in t:probs.append(f'{label}：現在是 {t}，應該是 {want}')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for w,h in [(390,760),(1280,800)]:
        pg=b.new_page(viewport={'width':w,'height':h})
        pg.route("**/*",lambda r: r.abort() if not r.request.url.startswith('file:') else r.continue_())
        pg.goto(_pl.Path(F).resolve().as_uri());pg.evaluate("()=>localStorage.clear()");pg.goto(_pl.Path(F).resolve().as_uri());pg.wait_for_timeout(300)
        # ── 首頁 → 我的自訂 ──
        click(pg,'[data-act="mineOpen"]');expect(pg,f'{w} 首頁→我的自訂','|mine')
        if w<500:cut(pg,f'{w} 我的自訂')
        walk(pg,f'{w} 我的自訂→我的題目',['[data-act="bankGo"]'])
        walk(pg,f'{w} 我的玩法→新增',['[data-act="wzSub"][data-mode="custom"]','[data-act="wzSub"][data-mode="custNew"]'])
        click(pg,'[data-act="wzSub"][data-mode="custom"]');click(pg,'[data-act="wzSub"][data-mode="custNew"]')
        if w<500:cut(pg,f'{w} 新增玩法')
        click(pg,'[data-act="custType"][data-mode="friend"]');click(pg,'[data-act="custNewGo"]');expect(pg,f'{w} 下一步','|custEdit')
        if w<500:cut(pg,f'{w} 編輯玩法')
        walk(pg,f'{w} 編輯→題目與關卡→困難題',['[data-act="wzSub"][data-mode="qs"]','[data-act="qStage"][data-stage="1"]'])
        walk(pg,f'{w} 編輯→題目與關卡→我的題目',['[data-act="wzSub"][data-mode="qs"]','[data-act="bankGo"]'])
        walk(pg,f'{w} 編輯→卡片',['[data-act="wzSub"][data-mode="cards"]'])
        walk(pg,f'{w} 編輯→場地',['[data-act="wzSub"][data-mode="fields"]'])
        expect(pg,f'{w} 編輯頁走完後','|custEdit')
        back(pg);expect(pg,f'{w} 編輯頁返回','|custom')
        click(pg,'[data-act="custEdit"]');click(pg,'[data-act="custSave"]');expect(pg,f'{w} 儲存後','|custom')
        back(pg);expect(pg,f'{w} 我的玩法返回','|mine')
        back(pg);expect(pg,f'{w} 我的自訂返回','首頁')
        # ── 首頁 → 建立遊戲（房間設置） ──
        pg.click('text=建立遊戲');pg.wait_for_timeout(300)
        if w<500:cut(pg,f'{w} 房間設置')
        main=pg.evaluate(T)
        for sub,tile in [('play','[data-act="cfgMode"][data-mode="friend"]'),('size','[data-act="cfgTeams"][data-v="3"]'),('mode','[data-act="modeUse"][data-mode="c0"]')]:
            click(pg,f'[data-act="wzSub"][data-mode="{sub}"]')
            if w<500:cut(pg,f'{w} {sub}')
            click(pg,tile);t=pg.evaluate(T)
            if t!=main:probs.append(f'{w} 選好 {sub} 沒有回到房間設置：{t}')
        for sub in ['count','times','cards','fields','mode']:
            walk(pg,f'{w} 房間設置→{sub}',[f'[data-act="wzSub"][data-mode="{sub}"]'])
        back(pg);expect(pg,f'{w} 房間設置返回','首頁')
        pg.close()
    b.close()
print('\n'.join(probs) or 'OK');print(len(probs),'problems')
