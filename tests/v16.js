for(const k in store)delete store[k];
global.Peer=class{constructor(){this.h={}}on(e,f){this.h[e]=f}destroy(){}};
LANG='zh';role='host';ui={pick:null,proxy:null,confirm:null};startHost(false);
D({type:'cfgMode',mode:'solo'});render();let H=appEl.innerHTML;
console.log('cfg hides 比手畫腳/大風吹/好友:',!H.includes('比手劃腳卡')&&!H.includes('大風吹卡')&&!H.includes('好友卡'),'| soloN stepper',H.includes('cfgSoloN'),'| dealPlan N',dealPlan().N);
D({type:'cfgSoloN',v:1});console.log('soloN →',S.cfg.soloN,dealPlan().N);
console.log('solo desc intel:',cd('intel').slice(0,14),'| swapP:',cd('swapP').slice(0,12));
D({type:'cfgMode',mode:'friend'});console.log('team desc intel:',cd('intel').slice(0,14),'| cards back',(appEl.innerHTML,render(),appEl.innerHTML.includes('比手劃腳卡')));
D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});
// network
hostNet();const mk=pid=>{const c={open:true,on(e,f){this[e]=f},send(m){this.last=m}};peer.h.connection(c);c.open_&&0;c['open']=true;return c};
const conns2={};
['solo1aaa','solo2bbb'].forEach(pid=>{const c={open:true,hs:{},on(e,f){this.hs[e]=f},send(m){this.last=m}};peer.h.connection(c);c.hs.open();c.hs.data({t:'hello',pid});conns2[pid]=c});
const act=(pid,a)=>conns2[pid].hs.data({t:'act',a:{...a,pid}});
act('solo1aaa',{type:'joinSolo',name:'阿明',av:'a2'});act('solo2bbb',{type:'joinSolo',name:'小美',av:'a3'});
// host joins as player
handleLocal({type:'playMe'});console.log('host pid',myPid,'asPlayer',asPlayer);myName='主持機';render();console.log('host shows player join:',appEl.innerHTML.includes('joinSoloBtn'));
handleLocal({type:'joinSoloBtn'});console.log('players',S.teams.map((t,i)=>tn(i)).join(','));
// remote action while asPlayer keeps its own pid
act('solo2bbb',{type:'rename',name:'小美美',av:'a3'});console.log('remote rename kept pid:',tn(1));
// lobby: any player starts
act('solo2bbb',{type:'start'});console.log('phase after phone start:',S.phase,'judge',tn(S.judge));
H=view('solo1aaa');console.log('judge phone has ctrl:',H.includes('jctrl'),'| other phone ctrl:',view('solo2bbb').includes('jctrl'));
act('solo2bbb',{type:'oath'});console.log('non-judge oath rejected:',S.phase);
act('solo1aaa',{type:'oath'});act('solo1aaa',{type:'deal'});act('solo1aaa',{type:'stageIntro'});console.log('judge drove to',S.phase);
S.stage=1;S.si=S.order.indexOf(1);act('solo1aaa',{type:'draw'});console.log('drawn',S.phase,'stage',S.stage);
S.teams.forEach(t=>t.hand=['double','swapQ','swapP','plus','yesno','intel','king']);S.win=null;openWindow('pre');
console.log('judge usable:',usable(S.judge,'pre').join(),'| player usable:',usable(1,'pre').join());
act('solo1aaa',{type:'startAnswer'});console.log('judge started answering:',S.phase);
act('solo1aaa',{type:'judgeDone',text:'牛肉麵'});act('solo2bbb',{type:'useAns',team:1,card:'yesno',text:'牛肉麵'});
act('solo1aaa',{type:'ynRes',id:0,v:true});console.log('yn via network:',JSON.stringify(S.yn));
act('solo2bbb',{type:'away',sec:7});console.log('away recorded',JSON.stringify(S.away),'anim',S.anim&&S.anim.k);
lastAnimId=null;checkFx();console.log('big warning overlay:',fxEl.innerHTML.includes('離開畫面警報')&&fxEl.innerHTML.includes('小美美 剛剛離開遊戲畫面 7 秒'));
act('solo2bbb',{type:'answer',text:'拉麵'});
// host (as player) answers via its own UI dispatch
dispatch({type:'answer',text:'滷肉飯'});console.log('host-player answer stored under host pid:',S.answers[myPid]);
act('solo1aaa',{type:'endAnswer'});console.log('phase',S.phase);
H=view('solo1aaa');console.log('judge phone scoring rows:',(H.match(/data-act="setBase"/g)||[]).length>0,'| revealNext btn',H.includes('data-act="revealNext"'));
act('solo1aaa',{type:'revealNext'});act('solo1aaa',{type:'revealNext'});render();
asPlayer=false;render();H=appEl.innerHTML;asPlayer=true;console.log('projector tag ⚠️ on 小美美:',H.includes('awaytag'));
act('solo1aaa',{type:'setBase',team:1,v:2});console.log('judge scored 小美美:',S.teams[1].base);
act('solo1aaa',{type:'undo'});console.log('judge undo:',S.teams[1].base);
act('solo1aaa',{type:'confirmScore'});act('solo1aaa',{type:'apply'});console.log('after confirm/apply',S.phase);
act('solo1aaa',{type:'next'});console.log('next →',S.phase,'new judge',tn(S.judge));
// now host-player is judge? judge index 1 = 小美美
render();console.log('host player view renders:',appEl.innerHTML.includes('class="client"'));
handleLocal({type:'hostView'});render();console.log('back to projector:',appEl.innerHTML.includes('class="host"'));
