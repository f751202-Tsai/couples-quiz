LANG='zh';AUTOJ=false;global.confirm=()=>true;
const team=st=>{for(const k in store)delete store[k];role='host';asPlayer=false;ui={pick:null,proxy:null,confirm:null};startHost(false);D({type:'cfgDone'});for(let i=0;i<3;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=st;S.si=S.order.indexOf(st);D({type:'draw'});S.q=S.pool[S.stage].findIndex(q=>!q.each&&!q.multi);S.teams.forEach((t,i)=>{t.score=[5,4,6][i];t.hand=[]});S.win=null;openWindow('pre')};
const allDone=()=>{for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i})};
const playT=(ans,bases,post)=>{allDone();D({type:'startAnswer'});S.teams.forEach((t,i)=>D({type:'written',pid:t.pb,text:ans[i][1]},true));console.log('  timer uses stage time',S.timer.dur===stageTime(S.stage)*1000);S.teams.forEach((t,i)=>D({type:'answer',pid:t.pa,text:ans[i][0]},true));D({type:'endAnswer'});bases.forEach((b,i)=>{if(b!=null)D({type:'setBase',team:i,v:b})});D({type:'confirmScore'});if(post)post();allDone();return S.teams.map(t=>t.gained).join()};
const solo=(n,st=1)=>{for(const k in store)delete store[k];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});const P=['s1aaaaa','s2bbbbb','s3ccccc','s4ddddd','s5eeeee','s6fffff','s7ggggg'].slice(0,n);P.forEach((pid,k)=>D({type:'joinSolo',pid,name:'P'+k,av:'a1'},true));['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=st;S.si=S.order.indexOf(st);D({type:'draw'});if(S.phase==='jintro')D({type:'jdraw',force:true});S.q=S.pool[S.stage].findIndex(q=>!q.each&&!q.multi);S.teams.forEach(t=>{t.score=5;t.hand=[]});S.win=null;openWindow('pre');return P};
const playS=(ans,post)=>{allDone();D({type:'startAnswer'});const J=S.teams[S.judge].pa;D({type:'judgeDone',pid:J,text:ans[S.judge]},true);S.teams.forEach((t,i)=>{if(i!==S.judge)D({type:'answer',pid:t.pa,text:ans[i]},true)});if(S.phase==='answering')D({type:'endAnswer'});D({type:'jShow'});D({type:'confirmScore'});if(post)post();allDone();return S.teams.map(t=>t.gained).join()};
// 1. 組隊：不完全一樣 → 主持人判
team(1);S.teams[0].hand=['link'];D({type:'useCard',team:0,card:'link'});allDone();D({type:'startAnswer'});
S.teams.forEach((t,i)=>D({type:'written',pid:t.pb,text:['滷肉飯','炸雞排','壽司'][i]},true));S.teams.forEach((t,i)=>D({type:'answer',pid:t.pa,text:['炸雞','牛排','拉麵'][i]},true));D({type:'endAnswer'});
[0,1,2].forEach(i=>D({type:'setBase',team:i,v:0}));render();console.log('host sees link judge row:',appEl.innerHTML.includes('data-act="setLink"'),'| reminder:',unjudged().join());
D({type:'setLink',team:0,v:1});console.log('after host ⭕ reminder empty:',unjudged().length===0);D({type:'undo'});console.log('undo setLink:',S.teams[0].linkJ===null&&!(S.judged||{}).l0);
D({type:'setLink',team:0,v:1});D({type:'confirmScore'});allDone();console.log('team0 gained (link judged by host):',S.teams[0].gained,'expect',Math.min(3,fullPts()));
// 2. 組隊簡單題不能用
team(0);S.teams[0].hand=['link'];console.log('team easy blocked:',!usable(0,'pre').includes('link'),guardWhy(0,'link'));
// 3. 各自為營 簡單題：選的人跟任何人一樣
{const P=solo(4,0);const j=S.judge,me=(j+1)%4,o=(j+2)%4;S.teams[me].hand=['link'];D({type:'useCard',team:me,card:'link'});console.log('solo easy link usable/used:',S.teams[me].link);
 allDone();D({type:'startAnswer'});const pk=pid=>S.teams[pid].pa;D({type:'pick',pid:S.teams[j].pa,v:'t'+((j+3)%4)},true);
 D({type:'pick',pid:S.teams[me].pa,v:'t'+o},true);D({type:'pick',pid:S.teams[o].pa,v:'t'+o},true);D({type:'pick',pid:S.teams[(j+3)%4].pa,v:'t'+me},true);
 console.log('  picks',JSON.stringify(S.picks),'phase',S.phase,'linkHit',linkHit(me));
 if(S.phase==='answering')D({type:'endAnswer'});D({type:'jShow'});if(S.phase==='reveal')D({type:'confirmScore'});allDone();console.log('  solo easy link gained',S.teams[me].gained,'(expect 1)')}
// 4. 各自為營 普通題：主持人手機判連線
{const P=solo(4,1);const j=S.judge,me=(j+1)%4;S.teams[me].hand=['link'];D({type:'useCard',team:me,card:'link'});allDone();D({type:'startAnswer'});const J=S.teams[j].pa;D({type:'judgeDone',pid:J,text:'炸雞'},true);
 S.teams.forEach((t,i)=>{if(i!==j)D({type:'answer',pid:t.pa,text:i===me?'雞排':'炸雞排'},true)});if(S.phase==='answering')D({type:'endAnswer'});D({type:'jShow'},false);
 S.teams.forEach((t,i)=>{if(i!==j&&!autoScored().base(i))D({type:'setBase',team:i,v:0,pid:J},true)});
 const H=view(J);console.log('judge phone shows link buttons:',H.includes('data-act="setLink"'),'| other phone sees pending:',view(S.teams[(j+2)%4].pa).includes('🔗'));
 D({type:'setLink',team:me,v:1,pid:S.teams[(j+2)%4].pa},true);console.log('non-judge cannot judge link:',S.teams[me].linkJ===null);
 D({type:'setLink',team:me,v:1,pid:J},true);D({type:'confirmScore',pid:J},true);allDone();console.log('  solo link judged gained',S.teams[me].gained,'(expect 2)')}

