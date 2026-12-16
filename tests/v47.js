LANG='zh';AUTOJ=false;global.confirm=()=>true;testMode=true;
for(const k in store)delete store[k];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:'solo'});render();
const hp=hostPid();console.log('config: no 我也要玩 in header',!appEl.innerHTML.includes('data-act="playMe"'));
handleLocal({type:'playMe'});console.log('config: playMe ignored',!asPlayer);
D({type:'cfgDone'});addBot();addBot();render();console.log('lobby: bottom 我也要玩',appEl.innerHTML.includes('data-act="playMe"'));
handleLocal({type:'playMe'});console.log('lobby: became player view',asPlayer);D({type:'joinSolo',pid:hp,name:'我',av:'a1'},true);
handleLocal({type:'hostView'});render();console.log('lobby joined: header 我的畫面 to go back',appEl.innerHTML.includes(L('myView'))&&!appEl.innerHTML.includes(L('soloJoinHost')));
handleLocal({type:'playMe'});console.log('back to my view',asPlayer);handleLocal({type:'hostView'});
D({type:'backCfg'});render();console.log('back to config while joined: host screen, no playMe',!asPlayer&&!appEl.innerHTML.includes('data-act="playMe"'));
D({type:'cfgDone'});D({type:'start'});render();console.log('in game joined: 我的畫面',appEl.innerHTML.includes(L('myView')));
// not joined in game
for(const k in store)delete store[k];bots=[];asPlayer=false;startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});addBot();addBot();D({type:'start'});render();console.log('in game not joined: no button',!appEl.innerHTML.includes('data-act="playMe"'));handleLocal({type:'playMe'});console.log('  playMe ignored',!asPlayer);
// went to config while viewing as player → auto host view
for(const k in store)delete store[k];bots=[];asPlayer=true;startHost(false);render();console.log('asPlayer auto reset in config',!asPlayer);
