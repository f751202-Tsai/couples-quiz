AUTOACK=true;LANG='zh';AUTOJ=false;global.confirm=()=>true;
const team=()=>{for(const k in store)delete store[k];role='host';asPlayer=false;startHost(false);D({type:'cfgDone'});for(let i=0;i<2;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));D({type:'draw'});for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'})};
team();D({type:'pick',pid:'pid0ax',v:'y'},true);let H=view('pid0ax');console.log('picked, not sent: send button + hint:',H.includes('data-act="pickLock"')&&H.includes('還沒送出'));
D({type:'pick',pid:'pid0ax',v:'n'},true);console.log('can change before sending:',S.picks.pid0ax);
D({type:'pickLock',pid:'pid0ax'},true);D({type:'pick',pid:'pid0ax',v:'y'},true);console.log('after sending cannot change:',S.picks.pid0ax,'| shows 已送出',view('pid0ax').includes('已送出'));
['pid0bx','pid1ax','pid1bx'].forEach(p=>D({type:'pick',pid:p,v:'y'},true));console.log('all picked but not sent → not ready:',!answersIn());
H=view('pid1ax');console.log('waiting list still lists unsent:',H.includes('還沒作答'));
tickFor(stageTime(S.stage)*1000+3000);console.log('time up:',S.timeUp);D({type:'endAnswer'});console.log('unsent picks still count (auto-submitted):',S.teams.map(t=>t.base).join(','),'(team1 both y → match)');
H=view('pid9zz');
// nothing picked → disabled send
team();H=view('pid0ax');console.log('no choice yet → disabled 先選一個答案:',H.includes('disabled>先選一個答案'));
