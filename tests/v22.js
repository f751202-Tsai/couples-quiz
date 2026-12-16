LANG='zh';const setup=(stage,mode)=>{for(const k in store)delete store[k];role='host';ui={pick:null,proxy:null,confirm:null};startHost(false);if(mode)D({type:'cfgMode',mode});D({type:'cfgDone'});
for(let i=0;i<3;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);
['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=stage;S.si=S.order.indexOf(stage);D({type:'draw'});};
const go=()=>{for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});};
console.log('redraw removed:',!CARDS.redraw,'| punish card:',CARDS.punish&&CARDS.punish.zh.n);
// ---- 5. guessed first ----
setup(1);go();D({type:'startAnswer'});console.log('g-phase timer',S.timer.left/1000,'s (gtime)','| jready',jReady());
console.log('guesser phone waits:',view('pid0ax').includes('等被猜者寫好答案'),'| guessed phone textarea+寫好了:',view('pid0bx').includes('gDoneBtn'));
D({type:'answer',pid:'pid0ax',text:'偷跑'},true);console.log('guesser blocked:',!S.answers.pid0ax);
S.teams[0].hand=['mime','intel'];console.log('mime before guessed done:',usable(0,'ans').join()||'(none)');
D({type:'written',pid:'pid0bx',text:'老虎'},true);D({type:'written',pid:'pid1bx'},true);console.log('2/3 written → still g-phase',!jReady());
tickFor(45000);console.log('g-time over → guessers go:',jReady(),'| main timer',Math.round(S.timer.left/1000),'s | team2 draft auto-written?',S.written.includes('pid2bx'));
console.log('mime usable now:',usable(0,'ans').join());D({type:'answer',pid:'pid0bx',text:'改'},true);console.log('guessed locked:',S.answers.pid0bx);
render();console.log('host shows go message:',appEl.innerHTML.includes('換猜題者作答'));
// all written early → starts at once
setup(2);go();D({type:'startAnswer'});['pid0bx','pid1bx','pid2bx'].forEach(p=>D({type:'written',pid:p,text:'a'},true));console.log('all written → main timer',Math.round(S.timer.left/1000),'s',jReady());
// ---- 7. friend keeps through swapQ + second answer ----
setup(1);S.teams[1].hand=['friend'];S.teams[0].hand=['swapQ'];S.win=null;openWindow('pre');D({type:'useCard',team:1,card:'friend',target:2});D({type:'useCard',team:0,card:'swapQ'});console.log('friend kept after swapQ:',S.teams[1].friend);
go();D({type:'startAnswer'});['pid0bx','pid1bx','pid2bx'].forEach(p=>D({type:'written',pid:p,text:'x'},true));
let H=view('pid1ax');console.log('second box on team1 guesser:',H.includes('id="ansIn2"'),'| label',/也猜猜 第三隊/.test(H));
D({type:'fanswer',pid:'pid1ax',text:'貓'},true);console.log('fans',JSON.stringify(S.fans),'| hidden from others:',!JSON.stringify(stateFor('pid2ax').fans).includes('貓'));
D({type:'endAnswer'});D({type:'revealAns',pid:'pid1ax'});render();console.log('host tile shows friend guess:',appEl.innerHTML.includes('猜 第三隊：貓'));
// ---- 3/7/8 order of post cards ----
setup(0);S.teams[2].hand=['punish'];S.teams.forEach((t,i)=>t.score=[5,5,1][i]);S.win=null;openWindow('pre');D({type:'useCard',team:2,card:'punish'});console.log('punish (lowest → exempt):',JSON.stringify(S.punish),evText(S.event));
go();D({type:'startAnswer'});D({type:'endAnswer'});D({type:'setBase',team:0,v:1});D({type:'setBase',team:1,v:1});
S.teams[0].hand=['plus','plus'];S.teams[1].hand=['plus'];S.teams[2].hand=['nullify'];D({type:'confirmScore'});
D({type:'useCard',team:1,card:'plus'});console.log('B plus bonus',S.teams[1].bonus);
D({type:'useCard',team:2,card:'nullify'});console.log('C nullify → bonuses',S.teams.map(t=>t.bonus).join(','),'punish',S.punish.length);
D({type:'useCard',team:0,card:'plus'});console.log('A plus after nullify allowed, bonus',S.teams[0].bonus);
go();console.log('phase',S.phase,'gained',S.teams.map(t=>t.gained).join(','),'(expect 1,0,0)');
// punish applies when not nullified; lowest plus gets +2
setup(0);S.teams.forEach((t,i)=>t.score=[5,3,3][i]);S.teams[0].hand=['punish'];S.win=null;openWindow('pre');D({type:'useCard',team:0,card:'punish'});go();D({type:'startAnswer'});D({type:'endAnswer'});D({type:'setBase',team:1,v:1});
S.teams[1].hand=['plus'];D({type:'confirmScore'});D({type:'useCard',team:1,card:'plus'});console.log('lowest plus +2:',S.teams[1].bonus,evText(S.event));go();
console.log('gained',S.teams.map(t=>t.gained).join(','),'(team0 wrong -1, team1 1+2, team2 wrong -1) scores',S.teams.map(t=>t.score).join(','));
render();console.log('result chip shows −1 ⚡:',appEl.innerHTML.includes('−1 ⚡'),'| phone',view('pid0ax').includes('−1'));
// ---- 2. config ----
for(const k in store)delete store[k];startHost(false);render();H=appEl.innerHTML;
console.log('mode order:',[...H.matchAll(/data-mode="(solo|friend|couple)"/g)].map(m=>m[1]).join('>'),'| names',H.includes('各自為營')&&H.includes('朋友組隊')&&H.includes('情侶搭檔'),'| gtime row',H.includes('cfgGTime'),'| no 已勾',!H.includes('已勾'));
// ---- 4. solo QR overlay: no host view during game ----
for(const k in store)delete store[k];startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});D({type:'joinSolo',pid:'solo1aaa',name:'A',av:'a1'},true);handleLocal({type:'playMe'});myName='B';handleLocal({type:'joinSoloBtn'});
handleLocal({type:'showQR'});render();console.log('lobby overlay has 主持畫面:',appEl.innerHTML.includes('data-act="hostView"'));D({type:'start'});render();console.log('in game overlay hides it:',!appEl.innerHTML.includes('data-act="hostView"'));asPlayer=false;ui.qr=false;
// ---- 1. network: heartbeat + resync ----
for(const k in store)delete store[k];global.Peer=class{constructor(){this.h={}}on(e,f){this.h[e]=f}destroy(){}};startHost(false);hostNet();
const c={open:true,hs:{},sent:[],on(e,f){this.hs[e]=f},send(m){this.sent.push(m)}};peer.h.connection(c);c.hs.open();c.hs.data({t:'hello',pid:'pid0ax'});
const v0=c.sent.filter(m=>m.t==='state').pop().v;D({type:'cfgMode',mode:'friend'});const v1=c.sent.filter(m=>m.t==='state').pop().v;tickFor(2100);
console.log('state carries version',v0,'→',v1,'| heartbeat sent',c.sent.some(m=>m.t==='hb'&&m.v===v1));
c.sent.length=0;c.hs.data({t:'sync'});console.log('sync request → full state:',c.sent.some(m=>m.t==='state'));
