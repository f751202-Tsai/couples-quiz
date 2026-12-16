LANG='zh';global.confirm=()=>true;
for(const k in store)delete store[k];role='host';ui={pick:null,proxy:null,confirm:null};startHost(false);render();console.log('team mode config: 主持人卡 greyed',/主持人卡<small>[\s\S]*?各自為營專用/.test(appEl.innerHTML));D({type:'cfgDone'});console.log('team deck judgeC',S.deckDef.judgeC);
const solo=(n,st)=>{for(const k in store)delete store[k];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});for(let k=0;k<n;k++)D({type:'joinSolo',pid:'solo'+k+'xyz',name:'P'+k,av:'a1'},true);['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=st;S.si=S.order.indexOf(st);D({type:'draw'})};
solo(5,1);console.log('solo deck judgeC',S.deckDef.judgeC);S.teams.forEach(t=>t.hand=['judgeC','swapP']);S.win=null;openWindow('pre');
console.log('judge can use',usable(S.judge,'pre').join(),'| others',usable((S.judge+2)%5,'pre').join(),'| reason on phone',view(S.teams[(S.judge+2)%5].pa).includes('只有本題主持人能用'));
D({type:'useCard',team:S.judge,card:'judgeC'});console.log('judge after use: swapP blocked',!usable(S.judge,'pre').includes('swapP'),evText(S.event));
for(let i=0;i<5;i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});const J=S.teams[S.judge].pa;D({type:'judgeDone',pid:J,text:'貓'},true);
S.teams.forEach((t,i)=>{if(i!==S.judge)D({type:'answer',pid:t.pa,text:i%2?'貓':'狗'},true)});D({type:'endAnswer'});
console.log('correct players',S.teams.filter((t,i)=>i!==S.judge&&t.base>0).length);
D({type:'confirmScore'});for(let i=0;i<5;i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});if(S.phase==='post')D({type:'apply'});
console.log('judge gained',S.teams[S.judge].gained,'| judge phone',view(J).includes('主持人卡：'));
// max 3 & nullify voids
solo(5,1);S.teams.forEach(t=>t.hand=['judgeC']);S.win=null;openWindow('pre');D({type:'useCard',team:S.judge,card:'judgeC'});for(let i=0;i<5;i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});
const J2=S.teams[S.judge].pa;D({type:'judgeDone',pid:J2,text:'貓'},true);S.teams.forEach((t,i)=>{if(i!==S.judge)D({type:'answer',pid:t.pa,text:'貓'},true)});D({type:'endAnswer'});D({type:'confirmScore'});
for(let i=0;i<5;i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});if(S.phase==='post')D({type:'apply'});console.log('4 correct → judge',S.teams[S.judge].gained,'(max 3)');
// skipped judge → void
solo(3,1);S.teams.forEach(t=>t.hand=['judgeC','swapP']);S.win=null;openWindow('pre');const j0=S.judge;D({type:'useCard',team:j0,card:'judgeC'});D({type:'useCard',team:(j0+2)%3,card:'swapP'});console.log('judge skipped by other → bonus no longer counts (by',S.judgeBonus.by,'judge',S.judge,')');
