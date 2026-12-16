LANG='zh';AUTOJ=false;global.confirm=()=>true;
for(const k in store)delete store[k];role='host';asPlayer=false;startHost(false);render();
console.log('stage names in order:',STAGES.map(sn).join(' → '));
console.log('config shows 4 stages in order:',(appEl.innerHTML.match(/簡單題|普通題|困難題|專家題/g)||[]).slice(0,4).join(','));
console.log('refill rows:',STAGES.slice(0,-1).map(s=>L('cfgRefill',{s:sn(s)})).join(' / '),'| in page:',appEl.innerHTML.includes(L('cfgRefill',{s:sn(3)})));
console.log('YN bank sizes',BANKS.couple[3].length,BANKS.friend[3].length,BANKS.solo[3].length,'| solo wording:',BANKS.solo[3][0].zh,'| opts',BANKS.couple[3][0].o.join('/'));
// old saved config (3 stages) still loads
const old=JSON.parse(JSON.stringify(S.cfg));old.st=old.st.slice(0,3);old.times=old.times.slice(0,3);old.cards.refill=old.cards.refill.slice(0,2);
localStorage.setItem(CFG_KEY,JSON.stringify(old));const nc=loadCfg();console.log('old cfg migrates:',!!nc&&nc.st.length===4&&nc.times.length===4&&nc.cards.refill.length===4);
// team game: YN first
D({type:'cfgDone'});for(let i=0;i<3;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));
console.log('first stage:',sn(S.stage),'| order',S.order.map(sn).join(','));
D({type:'draw'});S.teams.forEach(t=>t.hand=['yesno','intel','mime','king','link','double','plus','swapQ','friend','punish','steal']);
console.log('YN usable pre cards:',usable(0,'pre').join(','));
for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});
let H=view('pid0ax');console.log('phone YN buttons:',(H.match(/data-act="pick" data-mode="(y|n)"/g)||[]).length,'| q shown',/被猜者|我/.test(H));
H=view('pid0bx');console.log('guessed sees me-version:',H.includes('我'));
console.log('ans cards usable:',usable(0,'ans').join(',')||'(none)');
D({type:'pick',pid:'pid0ax',v:'a'},true);console.log('a/b rejected in YN:',!(S.picks||{}).pid0ax);
D({type:'pick',pid:'pid0ax',v:'y'},true);D({type:'pick',pid:'pid0bx',v:'y'},true);D({type:'pick',pid:'pid1ax',v:'y'},true);D({type:'pick',pid:'pid1bx',v:'n'},true);
D({type:'endAnswer'});render();console.log('projector shows labels:',appEl.innerHTML.includes(ynLab('y'))&&appEl.innerHTML.includes(ynLab('n')));
console.log('auto score: team0',S.teams[0].base,'team1',S.teams[1].base);
// solo YN
for(const k in store)delete store[k];startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});const P=['s1aaaaa','s2bbbbb','s3ccccc'];P.forEach((pid,k)=>D({type:'joinSolo',pid,name:'P'+k,av:'a1'},true));D({type:'start'});
S.teams.forEach(t=>D({type:'ack',pid:t.pa},true));D({type:'ackGo'},false,true);D({type:'deal',pid:S.teams[S.judge].pa},true);S.teams.forEach(t=>D({type:'ack',pid:t.pa},true));D({type:'ackGo'},false,true);
D({type:'draw',pid:S.teams[S.judge].pa},true);D({type:'jdraw',force:true});console.log('solo first stage',sn(S.stage),'| note:',qNote());
for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});const J=S.judge;
H=view(S.teams[J].pa);console.log('judge sees 我-version:',H.includes('我'));
S.teams.forEach((t,i)=>D({type:'pick',pid:t.pa,v:i===(J+2)%3?'n':'y'},true));D({type:'endAnswer'});D({type:'jShow'});
H=view(S.teams[(J+1)%3].pa);console.log('solo reveal shows labels:',H.includes(ynLab('y')));
D({type:'confirmScore'});for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});console.log('gains (judge,+1,+2):',[J,(J+1)%3,(J+2)%3].map(i=>S.teams[i].gained).join(','));
{const c=cleanState(JSON.parse(JSON.stringify(stateFor(S.teams[0].pa))));const q=c.pool[S.stage][S.q];console.log('client keeps options:',q&&q.o&&q.o.join('/'))}
{for(const k in store)delete store[k];startHost(false);D({type:'cfgDone'});for(let i=0;i<2;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));
 const out=[];for(const s of STAGES){S.stage=s;S.q=S.pool[s].findIndex(q=>!q.each);S.qOv=null;out.push(sn(s)+' '+fullPts());}console.log('points per stage:',out.join(' / '));
 S.stage=1;S.qOv={zh:'x',fr:'x',by:0};console.log('king pts in 困難:',fullPts());S.qOv=null;
 S.stage=3;S.q=0;S.teams[0].hand=['swapP','storm'];S.win=null;S.phase='pre';openWindow('pre');console.log('swapP/storm usable in 簡單:',usable(0,'pre').join(','));
 S.stage=2;S.q=S.pool[2].findIndex(q=>!q.each);S.teams.forEach(t=>{t.base=0;t.double=false;t.score=0});S.teams[0].base=4;S.teams[0].double=true;S.phase='post';applyScores();console.log('double in 專家 (4×2):',S.teams[0].gained);}
