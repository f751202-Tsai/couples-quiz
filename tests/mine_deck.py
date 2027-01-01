# 我的玩法存的卡片張數，建立遊戲時要照用（0.2_05 修：原本每次開房都被預設牌庫蓋掉）
import os,pathlib,sys
from playwright.sync_api import sync_playwright
H=os.environ.get('HTML') or str(pathlib.Path(__file__).resolve().parent.parent/'index_9.html');F=pathlib.Path(H).resolve().as_uri()
T="()=>[deckTotal(),S.cfg.cards.n.intel,S.cfg.cust]"
bad=0
def ok(t,c,x):
    global bad;bad+=not c;print(t,'✓' if c else '✗',x)
with sync_playwright() as p:
    b=p.chromium.launch()
    for hand in (1,0):
        c=b.new_context();pg=c.new_page();pg.route('**/*',lambda r:r.abort() if not r.request.url.startswith('file:') else r.continue_())
        def go():pg.goto(F);pg.wait_for_timeout(250)
        def room():go();pg.evaluate("()=>startHost(false)")
        go();pg.evaluate("""h=>{openMine();dispatch({type:'custNew',mode:'adv',v:'solo'});if(h){const M=DECKS.solo.adv;Object.keys(M).forEach(c=>dispatch({type:'cfgCardSet',card:c,v:M[c][5]}))}}""",hand)
        room();pg.evaluate("()=>{dispatch({type:'cfgMode',mode:'solo'});dispatch({type:'modeUse',mode:'c0'})}")
        full=43 if hand else 23;off=36 if hand else 20
        room();r=pg.evaluate(T);ok('手動張數：重新開房' if hand else '沒改過張數：重新開房',r[0]==full,r)
        for k in range(2):# 關困難、專家 → 存 → 開房；再打開 → 存 → 開房
            go();pg.evaluate("()=>{openMine();modeUse('c0');dispatch({type:'cfgStage',stage:1});dispatch({type:'cfgStage',stage:2})}")
            e=pg.evaluate(T);room();r=pg.evaluate(T);w=off if k==0 or hand else full;ok('  關困難、專家後' if k==0 else '  再打開後',e[0]==r[0]==w and r[2]==0,[e,r])
            pg.evaluate("()=>{dispatch({type:'modeUse',mode:'basic'});dispatch({type:'modeUse',mode:'c0'})}");r=pg.evaluate(T);ok('  切基本再切回',r[0]==w,r)
        pg.evaluate("()=>dispatch({type:'cfgSoloN',v:3})");r=pg.evaluate(T);ok('  改 3 人',r[0]==(36 if hand else 18),r)
        go();pg.evaluate("()=>{openMine();modeUse('c0');dispatch({type:'cfgDeal',v:-1})}");d=pg.evaluate("()=>S.cfg.cards.deal");room();r=pg.evaluate("()=>S.cfg.cards.deal");ok('  開局抽幾張照存的',d==r==3,[d,r]);c.close()
    # 手動調過：關一關不變、兩關都關變 0、其他卡不動、打開不回來；舊存檔還記著的也清掉（0.2_07）
    for m in ('solo','couple','friend'):
        c=b.new_context();pg=c.new_page();pg.route('**/*',lambda r:r.abort() if not r.request.url.startswith('file:') else r.continue_());pg.goto(F);pg.wait_for_timeout(250)
        r=pg.evaluate("""m=>{const o=[],N=()=>JSON.parse(JSON.stringify(S.cfg.cards.n)),t=s=>dispatch({type:'cfgStage',stage:s});openMine();dispatch({type:'custNew',mode:'adv',v:m});
          const L=Object.keys(CARDS).filter(x=>!otherPlay(x)&&cStages(x).join()==='1,2');L.forEach(x=>dispatch({type:'cfgCardSet',card:x,v:2}));dispatch({type:'cfgCardSet',card:'bonus',v:5});
          const rest=()=>JSON.stringify(Object.entries(N()).filter(e=>!L.includes(e[0])));const v=()=>L.map(x=>N()[x]).join();const r0=rest();
          o.push(L.join(),v());t(1);o.push(v());t(2);o.push(v(),rest()===r0);t(1);t(2);o.push(v(),rest()===r0);
          t(1);t(2);L.forEach(x=>S.cfg.cards.n[x]=2);S.cfg.cards.manual=true;deckZero();o.push(v());return o}""",m)
        n=len(r[0].split(','));two=','.join(['2']*n);z=','.join(['0']*n);ok('手動調過 '+m,r[1:]==[two,two,z,True,z,True,z],r);c.close()
    b.close()
print('有問題',bad);sys.exit(1 if bad else 0)
