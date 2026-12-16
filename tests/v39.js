LANG='zh';AUTOJ=false;global.confirm=()=>true;testMode=true;
for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;ui={pick:null,proxy:null,confirm:null};startHost(false);D({type:'cfgMode',mode:'solo'});
[0,1,2].forEach(s=>{while(S.cfg.st[s].count>1)D({type:'cfgCount',stage:s,v:-1})});D({type:'cfgDone'});for(let k=0;k<3;k++)addBot();D({type:'start'});
let st=0;while(S.phase!=='final'&&st<3000){tickFor(400);st++}
console.log('log entries',S.log.length,'kinds',[...new Set(S.log.map(e=>e.k))].join(','));
ui.logOpen=true;const H=view(bots[0]);const i=H.indexOf('lglist');console.log(H.slice(i,i+1400).replace(/<[^>]+>/g,' ').replace(/\s+/g,' '));
render();console.log('host overlay',appEl.innerHTML.includes('lglist'));
// undo removes entries
const n=S.log.length;
// team mode with king race
for(const k in store)delete store[k];bots=[];startHost(false);D({type:'cfgMode',mode:'friend'});D({type:'cfgDone'});for(let k=0;k<6;k++)addBot();D({type:'start'});['oath','deal','stageIntro','draw'].forEach(t=>D({type:t}));
S.teams[0].hand=['king'];S.teams[1].hand=['swapQ'];S.win=null;openWindow('pre');D({type:'useCard',team:1,card:'swapQ'});D({type:'useCard',team:0,card:'king',text:'自訂題目'});
console.log('team log:',S.log.slice(-5).map(e=>e.k+':'+JSON.stringify(e.d)).join(' | '));
const L0=S.log.length;D({type:'undo'});console.log('undo removes last log entry:',S.log.length<L0);
