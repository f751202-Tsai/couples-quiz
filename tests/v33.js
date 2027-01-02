LANG='zh';let asked=[];global.confirm=m=>{asked.push(m);return true};
const team=st=>{for(const k in store)delete store[k];role='host';asPlayer=false;ui={pick:null,proxy:null,confirm:null};startHost(false);D({type:'cfgDone'});for(let i=0;i<3;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=st;S.si=S.order.indexOf(st);D({type:'draw'});for(let i=0;i<3;i++)if(S.win&&!S.win.done[i])D({type:'done',team:i})};
team(1);D({type:'startAnswer'});['pid0bx','pid1bx','pid2bx'].forEach(p=>D({type:'written',pid:p,text:'貓'},true));
let H=view('pid0ax');console.log('guesser has 寫好了:',H.includes('ansDoneBtn'));
D({type:'ansDone',pid:'pid0ax',text:'貓'},true);D({type:'answer',pid:'pid0ax',text:'改'},true);console.log('locked:',S.answers.pid0ax,'| phone shows locked',view('pid0ax').includes('已送出，等其他人'));
D({type:'ansDone',pid:'pid1ax',text:'狗'},true);tickFor(1000);console.log('2/3 → still answering',S.phase);render();console.log('projector count',appEl.innerHTML.includes('寫好 2/3'));
D({type:'ansDone',pid:'pid2ax',text:''},true);tickFor(1000);console.log('all done → auto',S.phase);
D({type:'undo'});console.log('undo → answering, unlocked:',S.phase,JSON.stringify(S.done2));
// confirm reminder
D({type:'ansDone',pid:'pid0ax',text:'貓'},true);D({type:'ansDone',pid:'pid1ax',text:'狗'},true);D({type:'ansDone',pid:'pid2ax',text:''},true);tickFor(1000);
asked=[];handleLocal({type:'confirmScore'});console.log('reminder lists unjudged:',asked[0]&&asked[0].split('\n')[0]);
D({type:'setBase',team:1,v:0});D({type:'setBase',team:2,v:2});asked=[];const r=handleLocal({type:'confirmScore'});console.log('after judging all → no reminder:',asked.length===0,'(team0 auto)');
// projector end early confirm
team(1);D({type:'startAnswer'});asked=[];console.log('沒有提早結束（0.2_12）：還沒作答完按了沒用',handleLocal({type:'endAnswer'})===true&&asked.length===0&&S.phase==='answering'?'✓':'✗');
// solo: non-judge done → auto end
for(const k in store)delete store[k];startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});['solo1aaa','solo2bbb'].forEach((pid,k)=>D({type:'joinSolo',pid,name:'P'+k,av:'a1'},true));
['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=2;S.si=S.order.indexOf(2);D({type:'draw'});for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});
const J=S.teams[S.judge].pa,O=S.teams[1-S.judge].pa;D({type:'judgeDone',pid:J,text:'x'},true);D({type:'ansDone',pid:O,text:'x'},true);tickFor(1000);console.log('2p solo: guesser done → auto reveal',S.phase,'| auto score',S.teams[1-S.judge].base);
