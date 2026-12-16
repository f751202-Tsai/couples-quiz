AUTOACK=true;LANG='zh';AUTOJ=true;global.confirm=()=>true;testMode=true;global.AUTOMAP=false;
const ok=(n,c,x)=>console.log(n,c?'✓':'✗',x===undefined?'':x);
function newGame(mode,nb,opts={}){globalThis.__NOFIELDS=false;for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);
 D({type:'cfgMode',mode});if(opts.only){FIELD_KEYS.forEach(k=>S.cfg.fields.sel[k]=opts.only.includes(k))}if(opts.teams)S.cfg.teams=opts.teams;
 D({type:'cfgDone'});if(S.phase!=='lobby')throw 'cfgDone '+S.phase;
 for(let k=0;k<nb;k++)addBot();D({type:'start'});bots=[];return S}
function toFirstQ(){D({type:S.solo?'ordDone':'oath'});if(S.phase==='intro')D({type:'oath'});D({type:'deal'});D({type:'mapNext'});S.ack=ackNeed().slice();D({type:'deal'});
 if(S.phase==='field'){S.ack=ackNeed().slice();D({type:'fieldGo'})}if(S.phase==='deal'){S.ack=ackNeed().slice();D({type:'stageIntro'})}if(S.win&&S.win.kind==='sushi')D({type:'winTimeout'});D({type:'draw'});if(S.phase==='jintro')D({type:'jdraw',force:true})}
const hview=()=>{role='host';asPlayer=false;render();return appEl.innerHTML};
const client=pid=>cleanState(JSON.parse(JSON.stringify(stateFor(pid))));
// 1. 連線卡：文字一模一樣自動加分（不管自己有沒有猜對），不會出現「還沒判」
// 1. 預設牌組（12-16 改成固定表）：桌遊、派對照人數查表，總數＝人數（隊伍）×5+3；起始手牌 各自為營 3～5 人 4 張、6～8 人 3 張，組隊 4 張
for(const [mode,ns] of [['solo',[3,4,5,6,7,8]],['friend',[2,3,4]],['couple',[2,3,4]]])for(const n of ns)for(const pre of ['normal','adv']){globalThis.__NOFIELDS=false;for(const k in store)delete store[k];bots=[];role='host';startHost(false);D({type:'cfgMode',mode});if(mode==='solo')D({type:'cfgSoloN',v:n});else D({type:'cfgTeams',v:n});D({type:'cfgPreset',mode:pre});
 const k=S.cfg.cards.n,T=DECKS[mode==='solo'?'solo':'team'][pre],i=mode==='solo'?n-3:n-2,tot=deckTotal(),need=deckNeed(n);
 const bad=Object.keys(CARDS).filter(c=>(k[c]|0)!==((T[c]||[])[i]|0));
 ok(mode+' '+n+' '+pre+'：照固定表',!bad.length,bad.map(c=>c+k[c]+'≠'+((T[c]||[])[i]|0)).join());
 ok(mode+' '+n+' '+pre+'：共 '+tot+' 張＝'+need,tot===need);
 ok(mode+' '+n+' '+pre+'：起始手牌',S.cfg.cards.deal===(mode==='solo'?(n<=5?4:3):4),S.cfg.cards.deal);
 ok(mode+' '+n+' '+pre+'：沒有獨家卡',!('excl' in CARDS))}
// 2. 一定要用手機玩：組隊空位不能開始；牌庫不夠不能開始
{globalThis.__ALLOWEMPTY=false;for(const k in store)delete store[k];bots=[];role='host';startHost(false);D({type:'cfgMode',mode:'friend'});D({type:'cfgDone'});
 D({type:'start'});ok('組隊有空位不能開始',S.phase==='lobby');
 for(let i=0;i<6;i++)addBot();D({type:'start'});ok('每個位置都坐好才能開始',S.phase!=='lobby',S.phase);
 for(const k in store)delete store[k];bots=[];startHost(false);D({type:'cfgMode',mode:'friend'});S.cfg.cards.n.swapQ=0;S.cfg.cards.n.swapP=0;D({type:'cfgDone'});for(let i=0;i<6;i++)addBot();
 D({type:'start'});ok('牌庫不夠不能開始',S.phase==='lobby'&&startBlock()&&startBlock()[0]==='needDeck');
 const v=lobbyStartHTML({team:0,slot:'a'});ok('開始鈕寫原因',/disabled/.test(v)&&/至少要/.test(v));
 ok('沒有「不等了，開始」',!/不等了，開始/.test(hview()));globalThis.__ALLOWEMPTY=true}
// 3. 白板相關都拿掉
{newGame('friend',6,{only:['rev','bid','market','bet']});toFirstQ();S.stage=1;S.order[S.si]=1;S.q=S.pool[1].findIndex(q=>!q.each);S.phase='answering';S.jready=false;
 const keep=S;role='client';myPid=S.teams[0].pb;const cs=client(myPid);S=cs;render();const v=appEl.innerHTML;S=keep;role='host';
 ok('被猜者只有一顆「寫好了」',!/白板/.test(v)&&(v.match(/data-act="gDoneBtn"/g)||[]).length===1&&!/data-act="written"/.test(v))}
// 4. 投票所：只剩主持人沒投 → 等房主投票
{newGame('friend',6,{only:['vote','rev','bid','market']});toFirstQ();S.stage=1;S.order[S.si]=1;S.q=S.pool[1].findIndex(q=>!q.each);S.fieldOf[S.si]='vote';S.fRev[S.si]=true;S.phase='reveal';S.picksShown=true;S.judged={};S.answers={};S.teams.forEach((t,i)=>{t.base=0;S.judged[i]=1;S.answers[t.pa]='a'+i});
 D({type:'confirmScore'});if(S.phase==='fstep'&&S.vote){voteElig().filter(k=>k!=='host').forEach(k=>{const own=voteOwn(k);if(S.vote.yn)D({type:'vote',team:+k.slice(1),mode:'y'});else D({type:'vote',team:+k.slice(1),v:S.vote.c.find(c=>c!==own)})});
  ok('只剩主持人沒投：寫等房主投票',fsLab()==='fVoteWaitHost'&&L('fVoteWaitHost').includes('房主'),fsLab())}else ok('投票所有步驟',false,S.phase)}
// 5. 各自為營：本題主持人自己的手機，按「公布我的答案」前也看不到自己的答案、不能判
{newGame('solo',4,{only:['rev','bid','market','bet']});toFirstQ();S.stage=1;S.order[S.si]=1;S.q=S.pool[1].findIndex(q=>!q.each);const J=S.teams[S.judge];S.answers={};S.answers[J.pa]='秘密答案';S.teams.forEach((t,i)=>{if(i!==S.judge)S.answers[t.pa]='x'+i});S.jready=true;S.phase='reveal';S.jShown=false;
 const keep=S;role='client';myPid=J.pa;let cs=client(myPid);S=cs;render();let v=appEl.innerHTML;S=keep;
 ok('公布前主持人自己的畫面也沒有答案',!v.includes('秘密答案'));ok('公布前不能判分',!/data-act="setBase"/.test(v));
 keep.jShown=true;cs=client(myPid);S=cs;render();v=appEl.innerHTML;S=keep;role='host';ok('公布後看得到、可以判',v.includes('秘密答案')&&/data-act="setBase"/.test(v))}
// 6. 翻開覆蓋：被作廢的懲罰卡也列成（無效）
{newGame('friend',6,{only:['rev','bid','market','bet']});toFirstQ();S.fieldOf[S.si]='market';S.teams.forEach(t=>t.score=5);S.teams[0].hand=['punish'];S.win=null;openWindow('pre');D({type:'useCard',team:0,card:'punish'});
 S.phase='reveal';S.picksShown=true;S.judged={};S.teams.forEach((t,i)=>{t.base=i===1?0:2;S.judged[i]=1});S.teams[1].hand=['nullify'];D({type:'confirmScore'});if(S.phase==='fstep')D({type:'fsGo'});
 D({type:'useCard',team:1,card:'nullify'});for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});if(S.phase==='post')D({type:'apply'});
 const it=settleItems(1).map(x=>x[0]).join(' ');ok('被作廢的懲罰卡列成（無效）',/懲罰卡（無效）/.test(it),it)}
// 7. 廟宇：搶到頭香後換掉廟宇，+1 還是算，而且寫成廟宇
// 8. 中途換成壽司店：原本沒有能用的卡、傳卡後拿到能用的 → 重新問
{newGame('friend',6,{only:['sushi','rev','bid','market','school']});toFirstQ();S.fieldOf[S.si]='rev';S.fieldUsed=[...new Set(S.fieldOf)];S.fieldPool=['rev','bid','market','school','sushi'];S.sushiDone=[];
 S.teams[0].hand=['trans'];S.teams[1].hand=[];S.teams[2].hand=['double'];S.win=null;openWindow('pre');ok('第二隊原本沒有卡、已決定',S.win.done[1]);
 for(let k=0;k<40;k++){D({type:'useCard',team:0,card:'trans'});if(curField()==='sushi')break;D({type:'undo'})}
 S.teams.forEach((t,i)=>{if(S.win&&S.win.kind==='sushi'&&!S.win.done[i])D({type:'sushiPick',team:i,card:t.hand.includes('double')?'double':t.hand[0]})});
 ok('回到出卡時間',S.win&&S.win.kind==='pre');ok('拿到能用的卡就重新問',S.teams[1].hand.some(c=>usable(1,'pre').includes(c))?S.win.done[1]===false:true,JSON.stringify(S.teams[1].hand))}
