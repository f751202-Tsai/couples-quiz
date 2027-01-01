# 統計 App（mpp_stats_decoder.html）檢查（2027-01-02，d_49 每頁都「solo is not defined」的教訓）：
# 用遊戲的自動跑產生統計 → 餵進統計 App → 每一頁、每種篩選、單場明細都打開，不能有「算的時候出錯了」或 JS 錯誤。改了統計 App 就要跑。
import os,pathlib,sys,json
HERE=pathlib.Path(__file__).resolve().parent;G=pathlib.Path(os.environ.get('HTML') or HERE.parent/'index_9.html').resolve();D=pathlib.Path(os.environ.get('DEC') or HERE.parent/'mpp_stats_decoder.html').resolve()
from playwright.sync_api import sync_playwright
block=lambda pg:pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
bad=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader'])
    pg=b.new_page();block(pg);pg.goto(G.as_uri());pg.wait_for_timeout(300)
    st=pg.evaluate("()=>{LANG='zh';lrStats=[];lrStart({modes:['solo','friend','couple'],presets:['basic','normal','adv'],soloN:[4],teamN:[2],runs:1,small:true,sync:true});return lrStats}")
    print('自動跑的場數',len(st))
    if len(st)<9:bad.append('自動跑的統計不夠')
    # 各自為營主持人出加分卡、有人猜對 → 算答對；沒人猜對 → 不算
    s=json.loads(json.dumps(next(x for x in st if x['cfg'].get('m')=='solo')));qs=[q for q in s['qs'] if q.get('fate')=='ok' and isinstance(q.get('pts'),list)];
    for x in s['qs']:x['cards']=[]
    a,c=qs[0],qs[1];n=len(a['pts']);a['cards']=[[a['j'],'plus']];a['ok']=[i for i in range(n) if i!=a['j']][:1];c['cards']=[[c['j'],'plus']];c['ok']=[];s['gid']='judge-plus'
    dg=b.new_page(viewport={'width':1280,'height':900});block(dg);errs=[];dg.on('pageerror',lambda e:errs.append(str(e)));dg.goto(D.as_uri());dg.wait_for_timeout(300)
    dg.evaluate("s=>{__dec.addRows(s,'bot');__dec.F.src='all';__dec.render()}",st)
    tabs=dg.evaluate("()=>[...document.querySelectorAll('#tabs>*')].map(b=>b.dataset.p)")
    for t in tabs:
        for src in('all','bot','human'):
            dg.evaluate("([t,src])=>{__dec.F.src=src;document.querySelector('#tabs>[data-p=\"'+t+'\"]').click();__dec.render()}",[t,src])
            e=dg.evaluate("()=>[...document.querySelectorAll('#main .err')].map(x=>x.textContent)");m=dg.evaluate("()=>document.getElementById('main').innerText.length")
            if e or m<5:bad.append(f'{t}（{src}）：{e or "空白"}')
        print(t,'✓' if not any(x.startswith(t+'（') for x in bad) else '✗')
    dg.evaluate("()=>{__dec.F.src='all';__dec.render()}")
    k=dg.evaluate("s=>{const R=[{s,gid:s.gid}];const C=calcCards(R).C.plus;return C&&[C.nuse,C.cor]}",s);print('主持人加分卡：出 2 次、答對 1 次',k)
    if k!=[2,1]:bad.append(f'主持人加分卡答對率不對 {k}')
    g=dg.evaluate("()=>{document.querySelector('#tabs>[data-p]:last-child');const t=[...document.querySelectorAll('#tabs>*')].find(b=>/單場/.test(b.textContent));t.click();const r=document.querySelector('#main [data-gid],#main [data-g],#main tbody tr');if(r)r.click();return [!!r,document.querySelectorAll('#main .err').length]}");print('單場明細',g)
    if not g[0] or g[1]:bad.append('單場明細打不開')
    bad+=['JS 錯誤 '+x for x in errs];b.close()
print('\n'.join(bad));print('問題',len(bad));sys.exit(1 if bad else 0)
