LANG='zh';global.confirm=()=>true;for(const k in store)delete store[k];role='host';ui={pick:null,proxy:null,confirm:null};startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});
['solo1aaa','solo2bbb'].forEach((pid,k)=>D({type:'joinSolo',pid,name:'P'+k,av:'a1'},true));['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=1;S.si=S.order.indexOf(1);D({type:'draw'});
for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});const J=S.teams[S.judge].pa;
let H=view(J);console.log('writing phase: no 提早結束',!H.includes('提早結束'),'| 寫好了 shown',H.includes('judgeDoneBtn'));
D({type:'judgeDone',pid:J,text:'x'},true);H=view(J);console.log('after ready: 提早結束 with confirm',H.includes('data-act="endEarlyJ"'));
