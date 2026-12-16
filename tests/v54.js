AUTOACK=false;LANG='zh';AUTOJ=false;global.confirm=()=>true;
const team=()=>{for(const k in store)delete store[k];role='host';asPlayer=false;ui={pick:null,proxy:null,confirm:null};startHost(false);D({type:'cfgDone'});for(let i=0;i<3;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);['start','oath','deal'].forEach(t=>D({type:t}))};
team();console.log('team deal phase waits acks:',S.phase,'| phone shows cards + 看懂了:',view('pid0ax').includes('看懂了'));
render();console.log('projector lists who has not acked:',appEl.innerHTML.includes('還沒按確認'));
['pid0ax','pid0bx','pid1ax','pid1bx','pid2ax'].forEach(p=>D({type:'ack',pid:p},true));tickFor(600);console.log('one left → still deal',S.phase,'| phone chip shows only N2b:',(()=>{const H=view('pid0ax');return H.includes('N2b')&&!H.includes('N0b …')})());
D({type:'ack',pid:'pid2bx'},true);D({type:'stageIntro'});console.log('all acked → host presses → stageIntro:',S.phase);
D({type:'draw'});console.log('pre phone wait chips:',view('pid0ax').includes('還在決定要不要用卡')||view('pid0ax').includes('目前在等'));
for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});render();
console.log('answering: reveal button disabled:',appEl.innerHTML.includes('disabled>📝 公布答案'));
console.log('click guard:',handleLocal({type:'endAnswer'})===true&&S.phase==='answering');
const P=S.picks;
S.teams.forEach(t=>{D({type:'pick',pid:t.pa,v:YNS(S.stage)?'y':'a'},true);D({type:'pick',pid:t.pb,v:YNS(S.stage)?'n':'a'},true);D({type:'pickLock',pid:t.pa},true);D({type:'pickLock',pid:t.pb},true)});tickFor(800);console.log('all picked: still answering (host decides):',S.phase,'| answersIn',answersIn());render();console.log('button enabled:',appEl.innerHTML.includes('data-act="endAnswer"'));
console.log('phone says wait host reveal:',view('pid0ax').includes('公布答案'));
D({type:'endAnswer'});console.log('reveal:',S.phase);
// time up path
team();['pid0ax','pid0bx','pid1ax','pid1bx','pid2ax','pid2bx'].forEach(p=>D({type:'ack',pid:p},true));D({type:'stageIntro'});D({type:'draw'});for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});console.log('timer',JSON.stringify(S.timer),jReady());tickFor(stageTime(S.stage)*1000+6000);console.log('timer end → timeUp, stays answering:',S.timeUp,S.phase);render();console.log('projector hint time up:',appEl.innerHTML.includes('時間到'));
// solo pick auto-end when all picked
for(const k in store)delete store[k];startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});['s1aaaaa','s2bbbbb','s3ccccc'].forEach((pid,k)=>D({type:'joinSolo',pid,name:'P'+k,av:'a1'},true));D({type:'start'});
S.teams.forEach(t=>D({type:'ack',pid:t.pa},true));D({type:'oath',pid:S.teams[S.judge].pa},true);D({type:'deal',pid:S.teams[S.judge].pa},true);S.teams.forEach(t=>D({type:'ack',pid:t.pa},true));D({type:'stageIntro',pid:S.teams[S.judge].pa},true);D({type:'draw',pid:S.teams[S.judge].pa},true);
let H=view(S.teams[S.judge].pa);console.log('jintro judge text:',H.includes('等待')&&H.includes('按確認'));
S.teams.forEach((t,i)=>{if(i!==S.judge)D({type:'jok',pid:t.pa},true)});H=view(S.teams[S.judge].pa);console.log('judge sees all ready:',H.includes('大家都準備好了'));H=view(S.teams[(S.judge+1)%3].pa);console.log('player sees wait judge draw:',H.includes('抽題目'));
D({type:'jdraw',force:true});for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});S.teams.forEach(t=>{D({type:'pick',pid:t.pa,v:'y'},true);D({type:'pickLock',pid:t.pa},true)});tickFor(800);console.log('solo: all picked → auto reveal:',S.phase);
console.log('new YN questions:',BANKS.couple[3].some(q=>q.zh.includes('盲人')),BANKS.solo[3].some(q=>q.zh.includes('烏龜')));
