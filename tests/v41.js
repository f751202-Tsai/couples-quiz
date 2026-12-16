LANG='zh';AUTOJ=false;global.confirm=()=>true;
const solo=(st)=>{for(const k in store)delete store[k];role='host';asPlayer=false;ui={pick:null,proxy:null,confirm:null};startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});
 const P=['solo1aaa','solo2bbb','solo3ccc'];P.forEach((pid,k)=>D({type:'joinSolo',pid,name:'P'+(k+1),av:'a1'},true));
 ['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=st;S.si=S.order.indexOf(st);D({type:'draw'});if(S.phase==='jintro')D({type:'jdraw',force:true});S.teams.forEach(t=>t.hand=['yesno','king']);return P};
let P=solo(1);for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});
const J=S.teams[S.judge].pa,g=(S.judge+1)%3,gp=S.teams[g].pa;D({type:'judgeDone',pid:J,text:'炸雞排'},true);tickFor(3000);
D({type:'ynStart',team:g,pid:gp},true);let l0=S.timer.left;tickFor(5000);console.log('solo yn typing: paused',S.timer.left===l0,'| banner',view(J).includes('正在輸入猜測'));
D({type:'useAns',team:g,card:'yesno',text:'雞排',pid:gp},true);tickFor(5000);console.log('waiting judge: paused',S.timer.left===l0,'| banner',view(P.find(p=>p!==J&&p!==gp)).includes('等本題主持人回答'));
D({type:'ynRes',pid:J,id:0,v:false},true);tickFor(3000);console.log('after judge answers: runs',S.timer.left<l0,'hold',S.ynHold,S.phase);
// cancel path
P=solo(1);for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});const J2=S.teams[S.judge].pa,g2=(S.judge+1)%3;D({type:'judgeDone',pid:J2,text:'x'},true);
D({type:'ynStart',team:g2,pid:S.teams[g2].pa},true);D({type:'ynEnd',team:g2,pid:S.teams[g2].pa},true);console.log('cancel clears',!S.ynHold,'| card still in hand',S.teams[g2].hand.includes('yesno'));
D({type:'ynStart',team:g2,pid:S.teams[g2].pa},true);l0=S.timer.left;tickFor(50000);console.log('safety 45s auto-resume',!S.ynHold);
// team mode yesno 10s
for(const k in store)delete store[k];startHost(false);D({type:'cfgDone'});for(let i=0;i<3;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=1;S.si=S.order.indexOf(1);D({type:'draw'});
S.teams.forEach(t=>t.hand=['yesno']);for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});S.teams.forEach((t,i)=>D({type:'written',pid:t.pb,text:'a'+i},true));tickFor(4000);
D({type:'useAns',team:0,card:'yesno'});tickFor(3000);l0=S.timer.left;tickFor(4000);console.log('team yn paused',S.timer.left===l0,'| banner',view('pid1ax').includes('點頭或搖頭'));tickFor(8000);console.log('team yn resumes after 10s',!S.ynHold&&S.timer.left<l0);
// king fixed points + multi not auto-judged
for(const st of[1,2]){P=solo(st);S.qOv={zh:'題',fr:'題',by:1};console.log('king stage',st,'pts',fullPts(),'note',qNote())}
P=solo(1);const pool=S.pool[1];const mi=pool.findIndex(q=>q.multi||q.each);
if(mi<0){pool.push({zh:'說出三種水果',fr:'x',me:'x',mefr:'x',each:true,max:3});S.q=pool.length-1}else S.q=mi;
for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});const J3=S.teams[S.judge].pa;D({type:'judgeDone',pid:J3,text:'蘋果'},true);
S.teams.forEach((t,i)=>{if(i!==S.judge)D({type:'answer',pid:t.pa,text:'蘋果'},true)});D({type:'endAnswer'});D({type:'jShow'});
console.log('multi/each q: auto judged?',S.teams.some((t,i)=>i!==S.judge&&autoScored().base(i)),'| base',S.teams.map(t=>t.base).join());
P=solo(1);S.q=S.pool[1].findIndex(q=>!q.multi&&!q.each);for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});const J4=S.teams[S.judge].pa;D({type:'judgeDone',pid:J4,text:'蘋果'},true);
S.teams.forEach((t,i)=>{if(i!==S.judge)D({type:'answer',pid:t.pa,text:'蘋果'},true)});D({type:'endAnswer'});D({type:'jShow'});console.log('single q auto judged',S.teams.filter((t,i)=>i!==S.judge).every((t,i)=>t.base>0),'pts',fullPts());
