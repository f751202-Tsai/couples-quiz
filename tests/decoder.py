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
    # d_58 修正：自己做一場假資料，答案用手算的
    Q=lambda i,d='N',fate='ok',**k:{'id':i,'d':d,'st':0,'fate':fate,**({'pts':[1,0,0,0],'ok':[0],'j':3,'qt':50} if fate=='ok' else {}),**k}
    F={'v':1,'gid':'fake-d58','app':'0.2_19','at':'2027-01-02T12:00:00Z','end':'done','dur':600,'tst':1,'cfg':{'m':'solo','np':4,'nq':{'E':0,'N':4,'H':0,'X':0},'on':{'cd':1,'fd':1,'jb':1},'lv':['','GFP','',''],'pre':'normal','ns':0},
     'qs':[Q('N-0001',fate='np'),Q('N-0002',fate='sw',pick='N-0001'),Q('N-0003',cards=[[1,'double'],[0,'double',0]],jobs=[[0,'doc',0],[1,'robber',0]],jn=[[1,'robber']],ce=[[-1,'bomb',2,-2]],db=[[0,'bomb',2]]),Q('N-0004',fate='sw'),Q('N-0005',jobs=[[2,'robber',1],[1,'gam',0,0]],jx=[[1,'gam',-1,0]]),Q('N-0006',jobs=[[1,'gam',1]],jx=[[1,'gam',2,0]]),Q('N-0007')],
     'pl':[{'s':4,'r':1,'by':{}},{'s':0,'r':2,'by':{}},{'s':0,'r':2,'by':{}},{'s':0,'r':2,'by':{}}],'tg':[[2,0,1,'steal',1,2],[5,1,0,'steal',2,1],[6,2,3,'steal',2,2]],
     'jb':{'doc':{'pick':1,'use':1,'ok':0,'pts':1,'hurt':0,'rk':[1]},'robber':{'pick':2,'use':2,'ok':1,'pts':1,'hurt':1,'rk':[2,2],'nx':1},'gam':{'pick':1,'use':2,'ok':1,'pts':1,'hurt':0,'rk':[2]}},'cd':{},'sys':{},'lead':0}
    x=dg.evaluate("""F=>{__dec.addRows([F],'human');const r=__dec.RECS.find(y=>y.gid==='fake-d58'),R=[r],Qm=calcQ(R).M,Jb=calcJobs(R),J=Jb.J||Jb,Fa=calcFair(R),L=calcLow(R).L,C=calcCards(R).C;
      const sum=k=>Object.values(Qm).reduce((a,y)=>a+y[k],0);const o={np:sum('np'),pick:sum('pick'),tg:[Fa.tg.n,Fa.tg.ret],dbl:[C.double.nuse,C.double.cor],rob:[J.robber.use,J.robber.nx,J.robber.okR],docOk:r.s.jb.doc.ok,docJ:r.s.qs[2].jobs[0][2],gam:[L.gam.no.v,L.gam.no.l,L.gam.no.w],robLow:L.robber.no.n,gap:Fa.gapRows?Fa.gapRows.map(g=>g.f):null};
      __dec.addRows([JSON.parse(JSON.stringify(r.s))],'human');o.doc2=__dec.RECS.find(y=>y.gid==='fake-d58').s.jb.doc.ok;o.est=[ESTQ('N',{cd:1,fd:1,jb:1},4),ESTQ('N',{},8),ESTQ('H',{},7),v85({app:'0.1_84'}),v85({app:'0.1_85'}),v85({app:'0.2_03'})];return o}""",F)
    want={'np':1,'pick':1,'tg':[3,1],'dbl':[1,0],'rob':[2,1,1],'docOk':1,'docJ':1,'gam':[2,1,1],'robLow':1,'gap':[''],'doc2':1,'est':[100,60,145,False,True,True]}
    for k in want:
        good=x.get(k)==want[k];print('d_58',k,'✓' if good else '✗',x.get(k))
        if not good:bad.append(f'd_58 {k}：{x.get(k)}，應該是 {want[k]}')
    dg.evaluate("()=>{PAGE='game';GAME='fake-d58';render()}");tx=dg.evaluate("()=>document.getElementById('main').innerText");no=dg.evaluate("()=>[...document.querySelectorAll('[data-tid=gq] tbody tr')].map(r=>r.cells[0].innerText.trim())")
    for n,c in(('題號只編真正玩的',no==['—','—','1','—','2','3','4']),('寫出炸彈爆炸','💣 爆炸 −2' in tx),('寫出醫生擋下炸彈','爆炸（醫生擋下）' in tx),('職業無效','（無效）' in tx),('測試場說明','自動算測試場' in tx)):
        print('單場明細',n,'✓' if c else '✗');c or bad.append('單場明細：'+n+(str(no) if '題號' in n else ''))
    sh=os.environ.get('SHOT');sh and dg.screenshot(path=sh+'/統計_單場明細.png',full_page=True)
    t2=dg.evaluate("()=>{testToggle('fake-d58');render();return document.getElementById('main').innerText}")
    if '已經取消標記' not in t2 or '自動算測試場' in t2:bad.append('取消測試標記後說明沒變')
    for t,w in(('job','無效 1 次不算'),('set','只記房主那台'),('time','最多少 20 秒'),('card','加分卡 0.2_10 起照樣有效'),('concl','')):
        v=dg.evaluate("t=>{PAGE=t;GAME=null;__dec.F.src='all';render();return document.getElementById('main').innerText}",t);c=w in v;print('頁面',t,'✓' if c else '✗');c or bad.append(f'{t} 沒有「{w}」');sh and dg.screenshot(path=f'{sh}/統計_{t}.png',full_page=True)
    bad+=['JS 錯誤 '+x for x in errs];b.close()
print('\n'.join(bad));print('問題',len(bad));sys.exit(1 if bad else 0)
