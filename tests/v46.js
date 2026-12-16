LANG='zh';AUTOJ=false;global.confirm=()=>true;
const team=st=>{for(const k in store)delete store[k];role='host';asPlayer=false;ui={pick:null,proxy:null,confirm:null};startHost(false);D({type:'cfgDone'});for(let i=0;i<3;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=st;S.si=S.order.indexOf(st);D({type:'draw'});S.q=S.pool[S.stage].findIndex(q=>!q.each&&!q.multi);S.teams.forEach((t,i)=>{t.score=[5,4,6][i];t.hand=[]});S.win=null;openWindow('pre')};
const allDone=()=>{for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i})};
team(1);S.teams[0].hand=['nullify','king'];S.teams[1].hand=['plus','king'];S.teams[2].hand=['king'];allDone();D({type:'startAnswer'});S.teams.forEach((t,i)=>D({type:'written',pid:t.pb,text:'a'},true));D({type:'endAnswer'});D({type:'setBase',team:0,v:0});D({type:'setBase',team:1,v:2});D({type:'setBase',team:2,v:2});D({type:'confirmScore'});
let H=view('pid0ax');console.log('wrong team title:',H.includes('答錯了…要用翻開覆蓋的卡嗎'),'| not 答對:',!H.includes('答對了！要用加分卡'));
H=view('pid1ax');console.log('right team title:',H.includes('答對了！要用加分卡嗎'));
render();console.log('projector phase name:',appEl.innerHTML.includes('算分前卡片時間'),!appEl.innerHTML.includes('➕ 加分卡時間'));
