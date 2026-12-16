LANG='zh';for(const k in store)delete store[k];role='host';ui={pick:null,proxy:null,confirm:null};startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});
['solo1aaa','solo2bbb','solo3ccc'].forEach((pid,k)=>D({type:'joinSolo',pid,name:'P'+k,av:'a1'},true));['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=1;S.si=S.order.indexOf(1);D({type:'draw'});
for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});const J=S.teams[S.judge].pa;
D({type:'judgeDone',pid:J,text:'Ｈello 世界！'},true);D({type:'answer',pid:S.teams[1].pa,text:'hello世界'},true);D({type:'answer',pid:S.teams[2].pa,text:'哈囉'},true);D({type:'endAnswer'});
console.log('bases',S.teams.map(t=>t.base).join(','),'(P1 same → full, P2 diff → 0)');
const H=view(J);console.log('judge: buttons only for different answer:',(H.match(/data-act="setBase" data-team="(\d)"/g)||[]).map(x=>x.slice(-2,-1)).filter((v,i,a)=>a.indexOf(v)===i).join(','),'| tag',H.includes('完全一樣，自動 +2'));
D({type:'setBase',pid:J,team:1,v:0},true);console.log('auto row locked:',S.teams[1].base);
// team mode
for(const k in store)delete store[k];startHost(false);D({type:'cfgDone'});for(let i=0;i<3;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);
['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=2;S.si=S.order.indexOf(2);D({type:'draw'});for(let i=0;i<3;i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});
D({type:'written',pid:'pid0bx',text:'台北 101'},true);D({type:'written',pid:'pid1bx',text:'貓'},true);D({type:'written',pid:'pid2bx'},true);
D({type:'answer',pid:'pid0ax',text:'台北101'},true);D({type:'answer',pid:'pid1ax',text:'狗'},true);D({type:'endAnswer'});
console.log('team bases',S.teams.map(t=>t.base).join(','),'(team0 same → full)');render();console.log('host fixed label',appEl.innerHTML.includes('手機自動判分'));
