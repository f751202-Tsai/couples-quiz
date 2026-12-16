for(const k in store)delete store[k];
LANG='zh';role='host';ui={pick:null,proxy:null,confirm:null};
const setup=()=>{startHost(false);D({type:'cfgDone'});for(let i=0;i<3;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl,av:i?'a3':'a4'},true);['start','oath','deal','stageIntro'].forEach(t=>D({type:t}))};
const allCards=()=>S.deck.length+S.teams.reduce((a,t)=>a+t.hand.length,0)+(S.steal&&S.steal.give?1:0);
setup();D({type:'draw'});
// easy picks
for(let i=0;i<3;i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});
D({type:'pick',pid:'pid0ax',v:'a'},true);D({type:'pick',pid:'pid0bx',v:'a'},true);D({type:'pick',pid:'pid1ax',v:'b'},true);D({type:'pick',pid:'pid1bx',v:'a'},true);
console.log('pick hidden from partner before reveal:',!('pid0ax' in stateFor('pid0bx').picks),'| phone has choice buttons:',view('pid0ax').includes('data-act="pick"'));
D({type:'endAnswer'});console.log('auto score team0 same→',S.teams[0].base,'team1 diff→',S.teams[1].base,'team2 none→',S.teams[2].base,'| shown to all after reveal:',('pid0ax' in stateFor('pid1bx').picks));
render();console.log('host pick panel:',appEl.innerHTML.includes('pickMatch')||appEl.innerHTML.includes('一樣'),'| phone result:',view('pid1ax').includes('不一樣'));
// role line
const ph=view('pid2ax');const mm=ph.match(/class="sinfo">([\s\S]*?)<\/span><\/div>/)||ph.match(/你是.*?<br>.*?<\/b>/);console.log('role line:',mm?mm[0].replace(/<[^>]+>/g,''):'?');
// redraw
setup();D({type:'draw'});const total=allCards();
// steal, not lowest -> target chooses
S.teams.forEach((t,i)=>t.score=[5,2,3][i]);S.teams[0].hand=['steal','plus'];S.teams[1].hand=['swapQ','intel'];openWindow('pre');
D({type:'useCard',team:0,card:'steal',target:1,give:'plus'});console.log('steal pending (not lowest):',JSON.stringify(stateFor('pid1ax').steal),'| target phone asked:',view('pid1ax').includes('對你們用了搶奪卡'));
D({type:'stealGive',pid:'pid2ax',team:1,card:'intel'},true);console.log('other team cannot answer for them:',!!S.steal);
D({type:'stealGive',pid:'pid1ax',team:1,card:'intel'},true);console.log('exchanged: team0',S.teams[0].hand.join(),'| team1',S.teams[1].hand.join(),'| anim',S.anim.k);
// steal when lowest -> stealer picks
S.teams[1].hand=['steal','yesno'];S.teams[2].hand=['king','double'];openWindow('pre');
D({type:'useCard',team:1,card:'steal',target:2,give:'yesno',take:'king'});console.log('lowest picks: team1',S.teams[1].hand.join(),'| team2',S.teams[2].hand.join());
// window countdown
openWindow('pre');S.teams.forEach(t=>t.hand=['double']);openWindow('pre');tickFor(16000);console.log('card countdown expired → all decided:',S.win.done.every(Boolean));
// pending steal resolved by timeout
S.teams[0].hand=['steal','plus'];S.teams[1].hand=['swapQ'];S.teams.forEach((t,i)=>t.score=[5,2,3][i]);openWindow('pre');D({type:'useCard',team:0,card:'steal',target:1});tickFor(16000);console.log('timeout resolves steal:',!S.steal,S.teams[0].hand.join());
// animations render
for(const k of['steal']){fxEl.innerHTML='';playAnim({k,team:0,target:1,cards:['plus','swapQ'],n:2});console.log(k,'anim ok',fxEl.innerHTML.includes('fx-ov'))}
// times config + stage text
startHost(false);D({type:'cfgTime',stage:1,v:1});D({type:'cfgCardTime',v:-1});console.log('normal time',S.cfg.times[1],'card time',S.cfg.cardTime,'| rule',sr(1));
D({type:'cfgDone'});['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=1;S.si=1;D({type:'draw'});for(let i=0;i<3;i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});console.log('answer timer ms',S.timer.left);
render();console.log('QR in header',appEl.innerHTML.includes('showQR'));ui.qr=true;render();console.log('QR overlay',appEl.innerHTML.includes('qr-ov'));ui.qr=false;
