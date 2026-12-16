LANG='zh';for(const k in store)delete store[k];role='host';ui={pick:null,proxy:null,confirm:null};startHost(false);D({type:'cfgDone'});
for(let i=0;i<3;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);
['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));D({type:'draw'});for(let i=0;i<3;i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});
D({type:'pick',pid:'pid0ax',v:'a'},true);D({type:'pick',pid:'pid0bx',v:'a'},true);D({type:'pick',pid:'pid1ax',v:'a'},true);D({type:'pick',pid:'pid1bx',v:'b'},true);D({type:'pick',pid:'pid2ax',v:'a'},true);
D({type:'endAnswer'});console.log('auto base',S.teams.map(t=>t.base).join(','));
render();const H=appEl.innerHTML;console.log('host buttons only for team with missing pick:',(H.match(/data-act="setBase" data-team="(\d)"/g)||[]).map(x=>x.slice(-2,-1)).filter((v,i,a)=>a.indexOf(v)===i).join(','),'| auto label',H.includes('手機自動判分'));
D({type:'setBase',team:0,v:0});console.log('cannot override auto team0:',S.teams[0].base);D({type:'setBase',team:2,v:1});console.log('manual team2:',S.teams[2].base);
// solo
for(const k in store)delete store[k];startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});['solo1aaa','solo2bbb','solo3ccc'].forEach((pid,k)=>D({type:'joinSolo',pid,name:'P'+k,av:'a1'},true));
['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));D({type:'draw'});for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});
D({type:'pick',pid:S.teams[S.judge].pa,v:'t1'},true);D({type:'pick',pid:S.teams[1].pa,v:'t1'},true);D({type:'endAnswer'});
const JV=view(S.teams[S.judge].pa);console.log('solo judge buttons only for player w/o pick:',(JV.match(/data-act="setBase" data-team="(\d)"/g)||[]).map(x=>x.slice(-2,-1)).filter((v,i,a)=>a.indexOf(v)===i).join(','),'| confirm',JV.includes('confirmScore'));
