AUTOACK=true;LANG='zh';AUTOJ=true;global.confirm=()=>true;testMode=true;
// 1. 每張變灰的卡都要有原因
const miss=new Map();let checks=0;
for(const [mode,n] of [['couple',3],['friend',2],['solo',2],['solo',4]])for(let g=0;g<3;g++){for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode});D({type:'cfgDone'});for(let k=0;k<(mode==='solo'?n:n*2);k++)addBot();D({type:'start'});
 let st=0;while(S.phase!=='final'&&st<3000){tickFor(400);st++;
  if(!S.solo){S.ack=ackNeed();const m={intro:'oath',oath:'deal',deal:'stageIntro',stageEnd:'nextStage',stageIntro:'draw',result:'next'}[S.phase];if(m&&st%3==0)D({type:m});if(S.phase==='pre'&&S.win&&S.win.done.every(Boolean))D({type:'startAnswer'});if(S.phase==='answering'&&(S.timeUp||answersIn()))D({type:'endAnswer'});if(S.phase==='reveal'&&st%3==0)D({type:'confirmScore'});if(S.phase==='post'&&S.win&&S.win.done.every(Boolean))D({type:'apply'})}
  if(S.phase==='pre'||S.phase==='post'||S.phase==='answering'){S.teams.forEach((t,i)=>{const kind=S.win&&!S.win.done[i]?S.win.kind:S.phase==='answering'?'ans':null;if(!kind)return;const u=usable(i,kind);t.hand.forEach(c=>{checks++;if(!u.includes(c)&&!guardWhy(i,c)){const k=mode+' '+sn(S.stage)+' '+S.phase+' '+c;miss.set(k,(miss.get(k)||0)+1)}})})}
 }}
console.log('card-state checks:',checks,'| greyed without reason:',miss.size);[...miss.entries()].slice(0,20).forEach(x=>console.log('  ',x[0],'×',x[1]));
// 2. 連線卡 2 人（獨家卡 12-16 拿掉）
for(const k in store)delete store[k];bots=[];startHost(false);D({type:'cfgMode',mode:'solo'});S.cfg.soloN=2;console.log('link greyed in config for 2 players:',cardOffWhy('link'));
// 3. 換人卡確認
AUTOJ=false;for(const k in store)delete store[k];startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});const P=['s1aaaaa','s2bbbbb','s3ccccc','s4ddddd'];P.forEach((pid,k)=>D({type:'joinSolo',pid,name:'P'+k,av:'a1'},true));D({type:'start'});
S.ack=ackNeed();D({type:'oath',pid:ctrlPid()},true);D({type:'deal',pid:ctrlPid()},true);S.ack=ackNeed();D({type:'stageIntro',pid:ctrlPid()},true);D({type:'draw',pid:ctrlPid()},true);D({type:'jdraw',force:true});
const u=S.teams.map((_,i)=>i).find(i=>i!==S.judge&&i!==nextJ(1));S.teams[u].hand=['swapP'];const exp=nextJ(1);D({type:'useCard',team:u,card:'swapP'});
console.log('new judge follows order:',S.judge===exp,'| confirm overlay active:',!!S.jSwap);
let H=view(ctrlPid());console.log('new judge sees disabled 繼續:',H.includes('disabled>▶ 繼續'),'| others see 我知道了:',view(P.find(p=>p!==ctrlPid())).includes('data-act="jsAck"'));
const w0=S.wleft;tickFor(3000);console.log('card timer paused:',S.wleft===w0);D({type:'startAnswer'});console.log('cannot start answering:',S.phase);
P.filter(p=>p!==ctrlPid()).forEach(p=>D({type:'jsAck',pid:p},true));H=view(ctrlPid());console.log('all acked → button enabled:',H.includes('data-act="jsGo"'));D({type:'jsGo',pid:ctrlPid()},true);console.log('continue → overlay gone:',!S.jSwap);
console.log('judge note (YN/pick):',(()=>{const H=view(ctrlPid());return H.includes('你就 +1 分')})());
