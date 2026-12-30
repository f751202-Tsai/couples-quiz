# 畫面文字清單：各自為營每一關、每一步的房主畫面，列出所有看得到的字，抓重複
import os as _os,pathlib as _pl
HERE=_pl.Path(__file__).resolve().parent
HTMLF=_os.environ.get('HTML') or str(HERE.parent/'index.html')
HTMLU=_pl.Path(HTMLF).resolve().as_uri()
OUT=HERE/'out';OUT.mkdir(exist_ok=True)
import sys,json
exec(open(str(HERE/'p110.py'),encoding='utf8').read().split('with sync_playwright() as p:')[0])
O=str(OUT)+'/'
SETUP="""(n)=>{dispatch({type:'cfgMode',mode:'solo'});dispatch({type:'cfgPreset',mode:'adv'});dispatch({type:'cfgSoloN',v:n});dispatch({type:'cfgDone'});for(let i=0;i<n;i++)addBot();bots=[];dispatch({type:'start'});bots=[];dispatch({type:'ordDone'});dispatch({type:'oath'});dispatch({type:'deal'});dispatch({type:'mapNext'});S.ack=ackNeed();dispatch({type:'deal'});S.ack=ackNeed();if(S.phase==='field')dispatch({type:'fieldGo'});S.ack=ackNeed();if(S.phase==='deal')dispatch({type:'stageIntro'});S.anim=null;
 const names=['炸雞','珍奶','滷肉飯','蚵仔煎','臭豆腐','鹽酥雞','大腸包小腸','雞排','豆花','芒果冰'];S.teams.forEach((t,i)=>{const p=S.players.find(p=>p.id===t.pa);if(p)p.name=names[i]});render()}"""
STATE="""(o)=>{S.win=null;S.anim=null;S.stage=o.st;S.order[S.si]=o.st;S.q=0;S.qNum=0;S.judge=1%S.teams.length;S.teams.forEach(t=>perQ(t));S.picks={};S.answers={};S.ansFrom=[];S.revealed=[];S.judged={};S.jShown=false;S.picksShown=true;
 const pk=PK(o.st);S.teams.forEach((t,i)=>{if(pk){S.picks[t.pa]=i%2?'y':'n';if(!YNS(o.st))S.picks[t.pa]='t'+((i+1)%S.teams.length)}else{S.answers[t.pa]=['珍珠奶茶','滷肉飯','客戶','拉麵'][i%4];S.ansFrom.push(t.pa)}});
 S.phase=o.ph;if(o.ph==='reveal'&&o.shown)S.jShown=true;if(o.ph==='post'){S.jShown=true;S.teams.forEach((t,i)=>{if(i!==S.judge)t.base=i%2?fullPts():0});openWindow('post')}if(o.ph==='pre'){openWindow('pre')}
 if(o.ph==='answering'){S.tEnd=Date.now()+30000}render()}"""
TXT="""()=>{const m=document.querySelector('main')||document.body;return m.innerText.split('\\n').map(x=>x.trim()).filter(Boolean)}"""
out=[];issues=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for n in [4,8]:
        for st,stn in [(3,'簡單'),(0,'普通'),(1,'困難'),(2,'專家')]:
            for ph,shown in [('pre',0),('answering',0),('reveal',0),('reveal',1),('post',1)]:
                pg=new(b,1280,800);pg.on('pageerror',lambda e:errs.append(str(e)))
                pg.evaluate(SETUP,n);pg.evaluate(STATE,{'st':st,'ph':ph,'shown':shown});pg.wait_for_timeout(300)
                pg.evaluate("()=>{clearTimeout(animT);const f=document.getElementById('fx');if(f)f.innerHTML=''}")
                tag=f'{n}人_{stn}_{ph}{"_公布後" if ph=="reveal" and shown else ("_公布前" if ph=="reveal" else "")}'
                L=pg.evaluate(TXT);out.append('## '+tag);out+=L
                # 答案區、下方分數卡以外的字不能重複
                top=pg.evaluate("()=>{const m=document.querySelector('main')||document.body;const c=m.cloneNode(true);c.querySelectorAll('.anspanel,.scores,.scoring,.toppk').forEach(e=>e.remove());return c.innerText.split('\\n').map(x=>x.trim()).filter(x=>x.length>1)}")
                d=[x for x in set(top) if top.count(x)>1]
                if d:issues.append(tag+' 重複：'+'、'.join(d))
                if ph=='reveal' and not shown:
                    lk=pg.evaluate("()=>{const p=document.querySelector('.anspanel');return p?p.innerText.split('\\n').filter(x=>/答對|答錯|\\d 分/.test(x)):[]}")
                    if lk:issues.append(tag+' 主持人還沒公布就出現對錯：'+'、'.join(lk[:4]))
                jn=pg.evaluate("()=>tn(S.judge)");c=sum(x.count(jn) for x in top)
                if c>1:issues.append(f'{tag} 答案區以外，主持人名字出現 {c} 次')
                card=[x for x in top if '用了' in x]
                if card:issues.append(tag+' 出現用卡資訊（應該只在紀錄）：'+'、'.join(card))
                pg.screenshot(path=O+tag+'.png');pg.close()
open(O+'畫面文字清單.txt','w').write('\n'.join(['# 問題']+issues+['']+out))
print(len(issues),'issues');print('\n'.join(issues[:40]));print('ERR',errs[:3])
