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
