# 分頁設定：實際點按鈕往裡走，再一路按「返回」，每次都要回到前一個畫面（比對標題）；手機上看內容有沒有被下面按鈕擋住
import os as _os,pathlib as _pl
HERE=_pl.Path(__file__).resolve().parent
HTMLF=_os.environ.get('HTML') or str(HERE.parent/'index.html')
HTMLU=_pl.Path(HTMLF).resolve().as_uri()
OUT=HERE/'out';OUT.mkdir(exist_ok=True)
import os
from playwright.sync_api import sync_playwright
F=HTMLF;probs=[]
T="()=>{const h=document.querySelector('.wtitle');return (h?h.innerText:'')+'|'+(ui.wzSub||'')+'|'+(ui.wz||1)}"
def click(pg,sel):
    el=pg.locator(sel).last
    if el.count()==0:probs.append('找不到 '+sel);return False
    el.click();pg.wait_for_timeout(120);return True
def walk(pg,label,fwd):
    hist=[pg.evaluate(T)]
    for sel in fwd:
        if not click(pg,sel):return
        hist.append(pg.evaluate(T))
    for k in range(len(fwd)):
        click(pg,'.ctrl [data-act="wzBack"]');now=pg.evaluate(T);want=hist[-2-k]
        if now!=want and not (fwd[-1-k].endswith('custNewGo"]') ):probs.append(f'{label}: 第{k+1}次返回到 {now}，應該是 {want}')
def cut(pg,label):
    r=pg.evaluate("""()=>{const f=document.querySelector('footer.ctrl');const m=document.querySelector('.wmain');if(!f||!m)return null;const items=[...m.querySelectorAll('button,.mrow,.wtile,h1,p')];const ft=f.getBoundingClientRect().top;const hid=items.filter(e=>{const r=e.getBoundingClientRect();return r.bottom>ft+2&&r.height>0}).length;return [hid,document.scrollingElement.scrollHeight,innerHeight]}""")
    if r and r[0]:probs.append(f'{label}: 有 {r[0]} 個東西被下面按鈕擋住或要往下捲（頁高 {r[1]}／畫面 {r[2]}）')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'])
    for w,h in [(390,760),(1280,800)]:
        pg=b.new_page(viewport={'width':w,'height':h})
        pg.route("**/*",lambda r: r.abort() if not r.request.url.startswith('file:') else r.continue_())
        pg.goto(_pl.Path(F).resolve().as_uri());pg.evaluate("()=>localStorage.clear()");pg.goto(_pl.Path(F).resolve().as_uri());pg.wait_for_timeout(300)
        pg.click('text=建立遊戲');pg.wait_for_timeout(300)
        if w<500:cut(pg,f'{w} 房間設置')
        main=pg.evaluate(T)
        for sub,tile in [('play','[data-act="cfgMode"][data-mode="friend"]'),('size','[data-act="cfgTeams"][data-v="3"]'),('mode','[data-act="modeUse"][data-mode="adv"]')]:
            click(pg,f'[data-act="wzSub"][data-mode="{sub}"]')
            if w<500:cut(pg,f'{w} {sub}')
            click(pg,tile);t=pg.evaluate(T)
            if t!=main.replace('||','||'):
                if '|'+sub+'|' in t or not t.startswith(main.split('|')[0]):probs.append(f'{w} 選好 {sub} 沒有回到房間設置：{t}')
        walk(pg,f'{w} 題目→題庫',['[data-mode="qs"]','[data-act="bankGo"]'])
        walk(pg,f'{w} 卡片',['[data-act="wzSub"][data-mode="cards"]']);walk(pg,f'{w} 場地',['[data-act="wzSub"][data-mode="fields"]'])
        walk(pg,f'{w} 遊戲模式',['[data-act="wzSub"][data-mode="mode"]'])
        click(pg,'[data-act="wzSub"][data-mode="mode"]');click(pg,'[data-mode="custom"]')
        if w<500:cut(pg,f'{w} 新增自訂')
        click(pg,'[data-act="custNewGo"]')
        if w<500:cut(pg,f'{w} 編輯自訂')
        walk(pg,f'{w} 編輯→題目→題庫',['[data-mode="qs"]','[data-act="bankGo"]'])
        walk(pg,f'{w} 編輯→秒數',['[data-mode="times"]'])
        walk(pg,f'{w} 編輯→卡片',['[data-act="wzSub"][data-mode="cards"]'])
        t=pg.evaluate(T)
        if 'custEdit' not in t:probs.append(f'{w} 編輯頁走完後不在編輯頁：{t}')
        click(pg,'.ctrl [data-act="wzBack"]');t=pg.evaluate(T)
        if '|custom|' not in t:probs.append(f'{w} 編輯頁返回應該到我的玩法：{t}')
        click(pg,'.ctrl [data-act="wzBack"]');t=pg.evaluate(T)
        if '|mode|' not in t:probs.append(f'{w} 我的玩法返回應該到遊戲模式：{t}')
        click(pg,'.ctrl [data-act="wzBack"]');t=pg.evaluate(T)
        if t.split('|')[1]!='':probs.append(f'{w} 遊戲模式返回應該到房間設置：{t}')
        pg.close()
    b.close()
print('\n'.join(probs) or 'OK');print(len(probs),'problems')
