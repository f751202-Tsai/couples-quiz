LANG='zh';AUTOJ=false;global.confirm=()=>true;
const team=st=>{for(const k in store)delete store[k];role='host';asPlayer=false;ui={pick:null,proxy:null,confirm:null};startHost(false);render();
 console.log('config header: no pause/undo:',!appEl.innerHTML.includes('data-act="pause"')&&!appEl.innerHTML.includes('data-act="undo"'),'| home btn',appEl.innerHTML.includes('data-act="goHome"'),'| labels',appEl.innerHTML.includes('思考秒數')&&appEl.innerHTML.includes('題數')&&!appEl.innerHTML.includes('🎲'));
 D({type:'cfgDone'});for(let i=0;i<3;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=st;S.si=S.order.indexOf(st);D({type:'draw'})};
team(1);S.teams[0].hand=['king'];S.teams[1].hand=['swapQ','double'];S.win=null;openWindow('pre');tickFor(1000);
D({type:'kingStart',team:0,pid:'pid0ax'},true);const w0=S.wleft;tickFor(5000);console.log('king typing: timer paused',S.wleft===w0,'| swapQ blocked',!usable(1,'pre').includes('swapQ'),'| double still ok',usable(1,'pre').includes('double'));
let H=view('pid1ax');console.log('banner on other phones',H.includes('國王的新卡發動中'));render();console.log('host banner+cancel',appEl.innerHTML.includes('kingForceEnd'));
D({type:'startAnswer'});console.log('cannot start answering while typing:',S.phase);
D({type:'useCard',team:0,card:'king',text:'我的題目',pid:'pid0ax'},true);const wk=S.wleft;console.log('after submit: typing cleared',!S.kingTyping,'| timer runs',(tickFor(8000),S.wleft<wk||S.phase!=='pre'));
// cancel
team(1);S.teams[0].hand=['king'];S.win=null;openWindow('pre');D({type:'kingStart',team:0,pid:'pid0ax'},true);D({type:'kingEnd',team:0,pid:'pid0ax'},true);console.log('cancel clears',!S.kingTyping);
// steal pause + auto after 30s
team(1);S.teams.forEach((t,i)=>t.score=[5,3,1][i]);S.teams[0].hand=['steal'];S.teams[1].hand=['intel','mime'];S.win=null;openWindow('pre');D({type:'useCard',team:0,card:'steal',target:1});
const w1=S.wleft;tickFor(10000);console.log('steal pending: paused',S.wleft===w1,'| banner',view('pid2ax').includes('搶奪卡發動中'));tickFor(25000);console.log('auto resolved after 30s:',!S.steal,S.teams[0].hand.length);
// low badge
team(1);S.teams.forEach((t,i)=>t.score=[5,3,1][i]);S.teams[2].hand=['plus','steal','punish'];S.teams[0].hand=['plus'];
H=view('pid2ax');console.log('lowest team: badge',(H.match(/lowok/g)||[]).length,'| clause highlighted',H.includes('lowc on'));H=view('pid0ax');console.log('not lowest: grey clause',H.includes('lowc off'),'no badge',!H.includes('lowok'));
// solo wording
for(const k in store)delete store[k];startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});['solo1aaa','solo2bbb','solo3ccc'].forEach((pid,k)=>D({type:'joinSolo',pid,name:'P'+k,av:'a1'},true));
['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.phase='stageEnd';S.draws=[{team:1,card:'plus'}];H=view('solo2bbb');console.log('solo stageEnd wording:',H.includes('你抽到'),!H.includes('你們抽到'));
