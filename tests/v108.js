// v108：12-25 小修正：大家從 3 分開始、主持人被扣分顯示 −1、壽司店／丟牌選牌視窗沒有關閉、紀錄職業一人一行、我的題目不受玩法關掉的關卡影響、選職業綠框、改名讀心派對、首頁更多、題數頁必出題
AUTOACK=true;LANG='zh';AUTOJ=true;testMode=true;global.AUTOMAP=false;
const ok=(n,c,x)=>console.log(n,c?'✓':'✗',x===undefined?'':JSON.stringify(x));
function fresh(mode){for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode})}
const hview=()=>{role='host';asPlayer=false;botView=null;myPid=hostPid();render();return appEl.innerHTML};
const pview=pid=>{role='host';asPlayer=true;myPid=pid;botView=pid;render();const h=appEl.innerHTML;asPlayer=false;botView=null;myPid=hostPid();return h};
/* 開一局（有開職業），停在選職業 */
function toPick(mode,n,o={}){globalThis.__NOJOBS=false;fresh(mode);if(mode==='solo')D({type:'cfgSoloN',v:n});else D({type:'cfgTeams',v:n});if(o.noCards)S.cfg.cards.on=false;S.cfg.jobs={on:true};D({type:'cfgDone'});
 const k=mode==='solo'?n:n*2;for(let i=0;i<k;i++)addBot();D({type:'start'});bots=[];
 D({type:S.solo?'ordDone':'oath'});if(S.phase==='intro')D({type:'oath'});D({type:'deal'});D({type:'mapNext'});S.ack=ackNeed().slice();D({type:'deal'});globalThis.__NOJOBS=true}
/* 選好職業 → 抽第一題（stage：0 普通、1 困難、2 專家、3 簡單） */
function toQ(mode,n,stage,jobs,o={}){toPick(mode,n,o);jobs.forEach((j,i)=>{if(j&&S.phase==='jobPick')D({type:'jobPick',team:i,mode:j})});if(S.phase==='jobPick')D({type:'jobEnd'});D({type:'jobGo'});
 if(stage!=null){S.order[0]=stage;S.stage=stage}if(S.phase==='deal'){S.ack=ackNeed().slice();D({type:'stageIntro'})}D({type:'draw'});if(S.phase==='jintro')D({type:'jdraw',force:true})}
/* 出卡時間：sel[i] 是要蓋的牌（'job'＝職業卡），其他不出；翻牌時要選對象就選 tgt */
function play(sel,tgt){if(S.win&&!S.rev)S.teams.forEach((_,i)=>{if(!S.win||S.rev||!S.win.can[i]||S.win.sel[i]!=null)return;D(sel[i]?{type:'bPick',team:i,card:sel[i]}:{type:'bPick',team:i,mode:'no'})});
 let g=0;while(S.rev&&g++<40){if(S.rev.ask){D({type:'rTarget',team:S.rev.ask.t,target:tgt});continue}D({type:'rStep'})}if(S.win&&S.win.none)D({type:'winTimeout'});if(S.phase==='qconf')D({type:'qcGo'})}
const tick=ms=>{lastT=performance.now()-ms;mainTick()};
const has=(h,s)=>h.includes(s),zh=I18N.zh,fr=I18N.fr;
// 1 大家從 3 分開始；規則頁寫 3 分
{toPick('friend',3);ok('開局每隊 3 分',S.teams.every(t=>t.score===3),S.teams.map(t=>t.score));ok('規則頁寫從 3 分開始',zh.rMore6.includes('3 分')&&fr.rMore6.includes('3 pts'))}
// 2 各自為營主持人這題被扣分：手機寫 −1，不是 +-1
{toQ('solo',4,1,[]);const J=S.judge;S.teams.forEach(t=>{t.base=0;t.pen=0});S.teams[J].pen=1;S.punish=[{by:(J+1)%4}];S.revealed=Object.keys(S.answers||{});applyScores();fxUntil=0;
 const P=pview(S.teams[J].pa);ok('主持人被懲罰卡扣分：寫 −1',S.phase==='result'&&/class="gv"[^>]*>−1</.test(P)&&!P.includes('+-'),(P.match(/class="gv"[^>]*>[^<]*/)||[''])[0])}
// 3 迴轉壽司店選牌：還沒選之前視窗沒有「關閉」；選好之後才有
{toQ('friend',3,1,[]);S.teams.forEach(t=>{if(!t.hand.length)t.hand=['plus']});S.win={kind:'sushi',done:S.teams.map(()=>false),used:S.teams.map(()=>false)};S.wleft=15000;
 const pa=S.teams[0].pa;let P=pview(pa);ok('壽司店選牌視窗自動打開',has(P,'data-act="sushiPick"'));ok('還沒選：沒有關閉',!has(P,'data-act="sheetClose"'));
 S.win.done[0]=true;P=pview(pa);ok('選好了：選牌視窗不再擋',!has(P,'data-act="sushiPick"'))}
// 4 紀錄：職業一人一行
{toQ('solo',4,1,['gam','doc','robber','exp']);const H=logHTML(true);const m=H.match(/🎭 職業<ul>([\s\S]*?)<\/ul>/);ok('紀錄：職業標題下一人一行',!!m&&(m[1].match(/<li>/g)||[]).length===4,m&&m[0].slice(0,200))}
// 5 我的題目：玩法把簡單、普通關掉，我的題目照樣能新增這兩關的題目
{fresh('solo');S.cfg.st[3].on=false;S.cfg.st[0].on=false;role='bank';ui.wzSub='bank';let H='';for(const x of [3,0]){ui.mqs=x;render();H+=appEl.innerHTML}role='host';ui.wzSub=null;
 ok('我的題目：關掉的關卡沒有變灰',!/cfgstage off/.test(H));ok('簡單、普通都有新增題目的框',has(H,'id="cust-3"')&&has(H,'id="cust-0"'))}
// 6 選職業：選了是綠框
{toPick('solo',4);D({type:'jobPick',team:0,mode:'gam'});const P=pview(S.teams[0].pa);ok('選了的職業是綠框、卡片不能再按',/style="outline:4px solid #7dffb0;outline-offset:3px">/.test(P)&&!P.includes('data-act="jobPick"'))}
// 7 改名、派對說明
{ok('名稱：讀心派對',zh.title==='讀心派對'&&zh.lnTag==='你們有多懂彼此？'&&fr.title&&fr.lnTag);ok('派對：場地職業全開',zh.wmd_adv==='場地職業全開')}
// 8 題數頁：我的玩法每關寫必出題幾題
{fresh('solo');D({type:'custNew',mode:'normal',v:'solo'});S.cfg.st[3].star=[0];
 ui.wzSub='count';render();const H=appEl.innerHTML;ui.wzSub=null;ok('題數頁：每關有「必出題 n 題」',S.cfg.cust!=null&&(H.match(/必出題 \d+ 題/g)||[]).length===STAGES.filter(s=>S.cfg.st[s].on).length,S.cfg.cust)}
{fresh('solo');ui.wzSub='count';render();const H=appEl.innerHTML;ui.wzSub=null;ok('基本／桌遊／派對沒有必出題，不寫',!H.includes('必出題'))}
// 9 炸彈全場只有 1 張：各自為營派對 3～8 人預設牌庫都只有 1 張，牌庫張數照樣夠
{[3,4,5,6,7,8].forEach(n=>{fresh('solo');D({type:'cfgSoloN',v:n});modeUse('adv');const k=S.cfg.cards.n;ok(`派對 ${n} 人：炸彈 1 張、牌庫夠（${deckTotal()}≥${deckNeed(n)}）`,(k.bomb|0)===1&&deckTotal()>=deckNeed(n),[k.bomb,deckTotal()])});
 [2,3,4].forEach(n=>{fresh('friend');D({type:'cfgTeams',v:n});modeUse('adv');ok(`組隊派對 ${n} 隊：炸彈 1 張`,(S.cfg.cards.n.bomb|0)===1)})}
// 10 分數走勢從 3 分畫起
{ok('起始分數常數＝3',START_SC===3);ok('分數走勢第一點用起始分數',/s:\[START_SC,/.test(playRace.toString()))}
// 11 規則頁（12-29 改版）：不寫流程優化（3 秒自動、全部送出就公布、蓋了還能重選）；各自為營法文寫 juge；職業段只寫這場的模式
{ok('規則字串拿掉「確認題目」',zh.rF3d===undefined&&fr.rF3d===undefined&&zh.rRevS===undefined);ok('各自為營作答：法文寫 juge',/juge/.test(fr.rF4d_S)&&!/animateur/.test(fr.rF4d_S));
 toQ('solo',4,1,['gam','gam','gam','gam']);let R=rulesHTML();ok('各自為營規則頁職業段寫「每人」不寫「每隊」',R.includes('每人選一個職業')&&!R.includes('（各自為營'));
 ok('規則頁不寫流程優化',!/3 秒自動|全部人都送出|蓋了還能重選|大家都決定好/.test(R));ok('遊戲中沒有分頁',!R.includes('data-act="rTab"'));
 toQ('friend',3,1,['gam','gam','gam']);R=rulesHTML();ok('組隊規則頁職業段寫「每隊」',R.includes('每隊選一個職業'))}
// 12 組隊手機公布選擇題：不加 ○／×
{toQ('friend',2,0,[]);const t=S.teams[0];S.picks={};S.picks[t.pa]='a';S.picks[t.pb]='a';S.picksShown=true;S.phase='reveal';const P=pview(t.pa);ok('組隊手機公布：沒有 ○／×',!/[○×]<\/span>/.test(P)&&!P.includes('bigmark'))}
// 14 手機改名字頁：「✅ 儲存」＋左上角「‹ 返回」，下面沒有「↩ 返回」
{fresh('solo');role='client';myName='小明';ui.nameEdit=true;ui.nameBak={n:'小明'};render();const H=appEl.innerHTML;role='host';ui.nameEdit=false;
 ok('改名字頁：左上角 ‹ 返回（跟我的自訂同一條標題列，12-25）、下面沒有 ↩ 返回',/<div class="host"><header class="bar"><button class="ghost tslot" data-act="nameCancel">‹ 返回/.test(H)&&!H.includes('↩ 返回')&&H.includes('data-act="saveName"'))}
// 15 作答畫面：手機和房主畫面都沒有「已作答 n/m」；困難題手機寫一行自己的身分；「還沒作答」自己送出後才出現
{toQ('friend',4,3,[]);if(S.phase!=='answering')D({type:'startAnswer'});const t=S.teams[0];
 let P=pview(t.pa),H=hview();ok('房主畫面、手機都沒有「已作答」',!H.includes('已作答')&&!P.includes('已作答'));
 ok('簡單題：自己還沒送出，手機沒有「還沒作答」',!P.includes('waitbox'));ok('房主畫面照樣列出還沒作答的人（⏳）',H.includes('⏳'));
 S.pickLock=[t.pa];S.picks={[t.pa]:'a'};P=pview(t.pa);ok('送出後手機出現「還沒作答」',P.includes(zh.waitAns))}
{toQ('friend',2,1,[]);if(S.phase!=='answering')D({type:'startAnswer'});const t=S.teams[0];let P=pview(t.pb);
 ok('組隊困難題被猜者：寫「你是被猜者」，沒有角色兩行和輸入框說明',P.includes('你是被猜者')&&!P.includes('rolemini')&&!P.includes('先寫下你自己的答案'));
 S.jready=true;P=pview(t.pa);ok('猜題者：寫「猜 搭檔 的答案」',P.includes('你是猜題者')&&P.includes(esc(t.b||pname(t.pb))))}
{toQ('solo',4,1,[]);if(S.phase!=='answering')D({type:'startAnswer'});const J=S.teams[S.judge];let P=pview(J.pa);ok('各自為營困難題主持人：寫「你是主持人」',P.includes('你是主持人'));
 S.jready=true;const o=S.teams[(S.judge+1)%S.teams.length];P=pview(o.pa);ok('其他人：寫「猜 👑 主持人 的答案」',P.includes('猜 👑 '+esc(tn(S.judge))));
 ok('法文身分文字都有',['roleMeA','roleMeB','roleMeJ','roleMeS'].every(k=>fr[k]))}
// 16 修改資料頁：沒有自我介紹；性別第三個寫「中性」；別人點頭像也不顯示自我介紹
{fresh('solo');role='client';myName='小明';ui.nameEdit=true;ui.nameBak={n:'小明'};render();const H=appEl.innerHTML;role='host';ui.nameEdit=false;
 ok('修改資料頁沒有自我介紹',!H.includes('自我介紹')&&!H.includes('pickPQ'));ok('性別第三個寫「中性」',H.includes('>中性<')&&fr.gX==='Neutre')}
// 17 題號下面只寫自己的角色，不寫搭檔；「個人／團體」改名「組隊方式」
{toQ('friend',2,1,[]);const t=S.teams[0];const P=pview(t.pb);ok('題號下面沒有「搭檔：」',!P.includes('搭檔：')&&P.includes('💭 '+zh.guessed));
 ok('組隊方式改名（房間設置、編輯玩法、提示）',zh.wzPlay==='組隊方式'&&zh.wmType==='組隊方式'&&zh.modeOther.includes('組隊方式')&&!JSON.stringify(zh).includes('個人／團體'))}
// 18 情報卡：出了情報卡後被換人卡換成主持人 → 情報卡無效，也收不到自己答案的提示
{toQ('solo',4,1,[]);const J0=S.judge,ord=blOrder(),Y=ord[ord.length-1];S.teams.forEach((t,i)=>{t.hand=i===Y?['swapP']:i===J0?[]:['intel']});openWindow('pre');
 const sel=S.teams.map((_,i)=>i===Y?'swapP':i===J0?null:'intel');play(sel);const J=S.judge,TJ=S.teams[J];
 ok('換人卡後主持人換人',J!==J0,[J0,J]);ok('新主持人的情報卡無效',!TJ.intelUsed&&S.log.some(e=>e.k==='cardNoEff'&&e.d.c==='intel'));
 S.answers={[TJ.pa]:'蘋果'};S.jready=true;intelSend();ok('新主持人收不到提示',!((S.priv||{})[TJ.pa]||[]).some(x=>x.k==='intel'));
 const o=S.teams.findIndex((t,i)=>i!==J&&i!==Y&&t.intelUsed);ok('其他人照樣收到第一個字',o>=0&&((S.priv||{})[S.teams[o].pa]||[]).some(x=>x.k==='intel'&&x.ch==='蘋'))}
// 19 黃色提示：雙倍卡不寫「最多 +4」；占卜師用了大家都看到黃色提示（不寫是哪個字）
{ok('雙倍卡黃色提示不寫最多 +4',!zh.ev_double.includes('4')&&!fr.ev_double.includes('4'));
 toQ('solo',4,1,['seer','seer','seer','seer']);if(S.phase!=='answering')D({type:'startAnswer'});const J=S.judge,i=(J+1)%S.teams.length;S.teams[i].job='seer';S.teams[i].jobN=2;S.answers={[S.teams[J].pa]:'香蕉'};S.jready=true;
 D({type:'seerUse',team:i});ok('占卜師：跳黃色提示',S.event&&S.event.k==='job'&&S.event.j==='seer'&&evText(S.event).includes('占卜師')&&!evText(S.event).includes('蕉'),S.event&&evText(S.event))}
// 20 主持人順序：還沒編號時不標「先開始」，點了 1 號才標
{fresh('solo');D({type:'cfgSoloN',v:4});D({type:'cfgDone'});for(let i=0;i<4;i++)addBot();D({type:'start'});bots=[];S.ordN=0;
 let H=orderHTML(true);ok('還沒編號：沒有「先開始」',!H.includes(zh.ordFirst));S.ordN=1;H=orderHTML(true);ok('點了 1 號：標「先開始」',H.includes(zh.ordFirst));
 ok('不能操作的手機：座位確認前沒有「先開始」',!orderHTML(false).includes(zh.ordFirst))}
// 21 得分說明只在房主畫面；手機不寫
{toQ('friend',2,3,[]);if(S.phase!=='answering')D({type:'startAnswer'});const H=hview(),P=pview(S.teams[0].pa),n=qNote();ok('房主畫面有得分說明',H.includes(n));ok('手機沒有得分說明',!P.includes(n))}
// 22 職訓局不換：次數 +1；選職業按了先確認
{toPick('solo',4);ok('選職業寫「選了就不能改」',zh.jobPickQ.includes('不能改'));ok('大卡、不換的文字',zh.jobPickEnd.includes('不能改')&&fr.jobPickEnd&&zh.jobKeepOk.includes('+1'))}
// 23 音樂：房主切到玩家視角，照自己有沒有猜對
{toQ('friend',2,3,[]);if(S.phase!=='answering')D({type:'startAnswer'});S.teams[0].base=1;S.teams[1].base=0;musAns();ok('答對音樂：記每隊對錯',S.mus.k==='ok'&&S.mus.r[0]===true&&S.mus.r[1]===false)}
// 24 選對象：跟分數頁一樣的排名列（照名次排、沒手牌的變灰不隱藏）
{toQ('solo',4,1,[]);const me=0;S.cardsOn=true;S.teams.forEach((t,i)=>{t.score=[1,6,3,0][i];t.hand=i===2?[]:['plus']});
 const H=targetChooser(me,'steal',false,'rTarget'),rows=[...H.matchAll(/data-target="(\d)"/g)].map(m=>+m[1]);
 ok('搶奪卡：照分數排（6、3、0 分）',JSON.stringify(rows)===JSON.stringify([1,2,3]),rows);
 ok('搶奪卡：沒手牌的列出來但不能按',/data-target="2"[^>]*disabled/.test(H)&&!/data-target="1"[^>]*disabled/.test(H));
 ok('選對象用分數頁的排名列',H.includes('class="rkrow"')&&H.includes(zh.tabScore)&&!H.includes('pickbtn tgt'));
 const B=tgtRank(me,()=>true,j=>`data-act="bombPass" data-target="${j}"`);ok('炸彈：其他人都能選、不列自己',!B.includes('data-target="0"')&&(B.match(/data-act="bombPass"/g)||[]).length===3&&!B.includes('disabled'))}
// 25 房主不能代按（12-25 拿掉）：選對象時房主畫面沒有代按、沒有選對象視窗；時間到隨機選
{toQ('solo',4,0,['robber','gam','gam','gam']);const J=S.judge,me=(J+1)%NT();S.teams.forEach((t,i)=>{t.score=5;t.hand=['plus']});S.teams[me].job='robber';S.teams[me].jobN=3;
 let H0=hview();ok('出卡時間：房主畫面沒有代按',!H0.includes('代按')&&!H0.includes('data-act="proxyOpen"'));
 S.teams.forEach((_,i)=>{if(!S.win||S.rev||!S.win.can[i]||S.win.sel[i]!=null)return;D(i===me?{type:'bPick',team:i,card:'job'}:{type:'bPick',team:i,mode:'no'})});
 let g=0;while(S.rev&&!(S.rev.ask&&S.rev.ask.t===me)&&g++<30)D({type:'rStep'});ok('翻到強盜要選對象',!!(S.rev&&S.rev.ask&&S.rev.ask.t===me));
 const H=hview();ok('選對象：房主畫面沒有代按、沒有選對象按鈕',!H.includes('代按')&&!H.includes('data-act="rTarget"'));
 ok('選對象：手機有選對象視窗',pview(S.teams[me].pa).includes('data-act="rTarget"'));
 hview();dispatch({type:'rAuto'},false,true)/* 計時器到 0 時送的動作 */;ok('選對象：時間到自動隨機選',!(S.rev&&S.rev.ask&&S.rev.ask.t===me)&&S.teams[me].jobT!=null&&S.teams[me].jobT!==me,S.teams[me].jobT)}
// 26 挑戰清單普通題分數：各自為營照人數寫範圍；學校選人在題目正下方
{fresh('solo');D({type:'cfgSoloN',v:8});D({type:'cfgDone'});for(let i=0;i<8;i++)addBot();D({type:'start'});bots=[];ok('8 人：普通題寫 1～3 分',mapHTML(null).includes('每題 1～3 分'));ok('8 人：簡單題照舊',mapPtsV(3)===1)}
{fresh('solo');D({type:'cfgSoloN',v:5});D({type:'cfgDone'});for(let i=0;i<5;i++)addBot();D({type:'start'});bots=[];ok('5 人：普通題寫 1～2 分',mapPtsV(0)==='1～2')}
{fresh('solo');D({type:'cfgSoloN',v:4});D({type:'cfgDone'});for(let i=0;i<4;i++)addBot();D({type:'start'});bots=[];ok('4 人：普通題寫 2 分',mapPtsV(0)===2)}
{fresh('friend');D({type:'cfgTeams',v:3});D({type:'cfgDone'});for(let i=0;i<6;i++)addBot();D({type:'start'});bots=[];ok('組隊：普通題 2 分',mapPtsV(0)===2)}
// 27 編輯玩法可以改組隊方式：題目重設（照預設勾、⭐ 清掉），名稱卡片照舊
{for(const k in store)delete store[k];openMine();handleLocal({type:'custType',mode:'solo'});ui.custBase='normal';handleLocal({type:'custNewGo'});
 ok('建好一組各自為營玩法',modeStore().c.length===1&&modeStore().c[0].mode==='solo'&&S.cfg.cust===0);
 S.cfg.st[0].sel[0]=false;S.cfg.st[0].star=[1];S.cfg.cards.n=S.cfg.cards.n;const deck0=JSON.stringify(S.cfg.cards);modeStash();
 ok('編輯頁組隊方式可以點',custEditHTML().includes('data-mode="custMode"'));
 handleLocal({type:'custModeSet',mode:'friend'});ok('選不一樣的先跳確認框',!!ui.ask&&ui.ask.msg.includes('朋友組隊')&&modeStore().c[0].mode==='solo');
 handleLocal({type:'askNo'});ok('取消：不變',modeStore().c[0].mode==='solo'&&!ui.ask);
 handleLocal({type:'custModeSet',mode:'friend'});handleLocal({type:'askYes'});
 const sl=modeStore().c[0],B=BANKS.friend[0];ok('確定：改成朋友組隊',sl.mode==='friend'&&S.cfg.mode==='friend'&&!S.solo);
 ok('題目照預設全部勾（歡樂題照複製來源）、⭐ 清掉',S.cfg.st[0].sel.every((v,i)=>v===!(B[i].adv||B[i].gone)||B[i].gone)&&S.cfg.st[0].star.length===0);
 ok('卡片沒手動調過：換成組隊的固定牌庫（沒有換人卡）',!S.cfg.cards.manual&&(S.cfg.cards.n.swapP|0)===0);
 S.cfg.cards.manual=true;S.cfg.cards.n.plus=7;modeStash();const d1=JSON.stringify(S.cfg.cards.n);handleLocal({type:'custModeSet',mode:'couple'});handleLocal({type:'askYes'});ok('卡片手動調過：照舊',S.cfg.mode==='couple'&&JSON.stringify(S.cfg.cards.n)===d1);
 ok('名稱照舊',sl.name===L('custDefName',{n:1}));
 ok('確認框的法文',!!fr.wmTypeChgOk)}
// 28 我的題目：每關新增題目輸入框有範例字
{for(const k in store)delete store[k];openMine();handleLocal({type:'bankGo'});let H='';for(const x of STAGES){handleLocal({type:'mineTab',stage:x});H+=appEl.innerHTML}
 ok('四關的範例字',[['3','例：喜歡吃辣嗎？'],['0','例：誰最會唱歌？'],['1','例：最喜歡的食物是什麼？'],['2','例：最想去的 3 個國家']].every(([s,t])=>new RegExp('id="cust-'+s+'"[^>]*placeholder="'+t).test(H)));
 // 0.1_99 A 版：分頁、共用輸入框、兩顆按鈕同一格
 handleLocal({type:'mineTab',stage:0});let P=appEl.innerHTML;
 ok('我的題目：四顆難度按鈕、只選一顆',(P.match(/data-act="mineTab"/g)||[]).length===4&&(P.match(/data-act="mineTab"[^>]*aria-pressed="true"/g)||[]).length===1);
 ok('我的題目：一次只有一個輸入框，放在玩家名稱那套 namebox 裡',(P.match(/id="cust-/g)||[]).length===1&&/class="namebox"><input id="cust-0"/.test(P));
 ok('我的題目：加圖片和新增放同一格',/class="mqbtns"><button[^>]*data-act="upQImg"[^>]*>[^<]*<\/button><button data-act="cfgAdd"/.test(P));
 ok('我的題目：沒有題目寫「尚未新增題目」',P.includes('尚未新增題目')&&!P.includes('收起題目'));
 D({type:'cfgAdd',stage:1,text:'測試困難題',ctype:'pts'});ok('新增困難題不會跑到普通題',!appEl.innerHTML.includes('測試困難題'));
 handleLocal({type:'mineTab',stage:1});render();P=appEl.innerHTML;ok('困難題：清單、計分選單、刪除',P.includes('已新增的題目')&&P.includes('測試困難題')&&P.includes('id="ctype-1"')&&P.includes('data-act="cfgDel" data-stage="1" data-qi="0"')&&/困難題<small>1 題/.test(P));
 ok('我的題目新文字都有法文',['mineAdd','mineList','mineNone','mineN'].every(k=>fr[k]));
 ok('範例字的法文',[0,1,2,3].every(s=>fr['cfgCustomPh'+s]&&fr['cfgCustomPh'+s].startsWith('Ex.')))}
// 29 職業改名（12-25）：拿牌的叫政客 🎩、拿分的叫強盜 🗡️、酸民改成獵人 🪤；新動畫；押人提示；遊戲紀錄返回在左上
{ok('政客＝要牌、強盜＝拿分、獵人',zh.job_pol==='政客'&&zh.job_robber==='強盜'&&zh.job_hunter==='獵人'&&JOBS.pol.icon==='🎩'&&JOBS.robber.icon==='🗡️'&&JOBS.hunter.icon===''&&jl('hunter').includes('trapsvg'));
 ok('法文名稱跟著換',fr.job_pol==='Politicien'&&fr.job_robber==='Bandit'&&fr.job_hunter==='Chasseur');
 ok('動畫文字中法都有',['an_jobPolSub','an_jobHunter','an_jobHunterSub','an_jobDoc','an_jobDocSub'].every(k=>zh[k]&&fr[k]));
 const bh=n=>{fresh('solo');D({type:'cfgSoloN',v:n});D({type:'cfgDone'});for(let i=0;i<n;i++)addBot();D({type:'start'});bots=[];S.stage=0;return betHint()};
 ok('8 人：押 1 人 +3｜2 人 +2｜3 人 +1',bh(8)==='👉 押 1 人 +3｜2 人 +2｜3 人 +1',bh(8));
 ok('5～7 人：押 1 人 +2｜2 人 +1',bh(6)==='👉 押 1 人 +2｜2 人 +1',bh(6));
 ok('4 人以下：選 1 人 +滿分',bh(4)==='👉 選 1 人 +2',bh(4));
 ok('不再有「還沒送出，可以再改」',!zh.pickNotSent&&!fr.pickNotSent);
 for(const k in store)delete store[k];ui.hist=-1;const H=histHTML();ui.hist=null;ok('遊戲紀錄：返回在左上角的標題列',/^<div class="host"><header class="bar"><button class="ghost tslot" data-act="histClose">‹ 返回<\/button>/.test(H),H.slice(0,120))}
// 30 檢查報告（12-26）：壽司店／丟牌等待框不再有代按提示；⋯ 更多整頁「✕ 關閉」在左上角（標題前面）；刪掉的字串不在
{ok('等待框沒有代按提示（不會出現 proxyBtn）',!/suProxy|proxyBtn/.test(spHostHTML.toString())&&!zh.suProxy&&!fr.suProxy);
 const sv=ui.morePage;ui.morePage=true;const M=moreFullHTML();ui.morePage=sv;ok('更多：關閉在標題前面（左上角）',/^<div class="fullpage"><header class="bar"><button class="ghost tslot" data-act="moreClose">/.test(M),M.slice(0,140));
 ok('沒用到的字串已刪（suSkip、trimSkip、gPlus、pointNow）',['suSkip','trimSkip','gPlus','pointNow'].every(k=>!zh[k]&&!fr[k]));}
// 31 職業代號跟名稱一致（12-26）：pol＝政客、robber＝強盜、hunter＝獵人；舊存檔轉換
{ok('代號對上名稱',zh.job_pol==='政客'&&zh.job_robber==='強盜'&&zh.job_hunter==='獵人'&&JOBS.pol.cards===1&&!JOBS.troll);
 const old=JSON.stringify({teams:[{job:'robber',name:'pol'},{job:'pol'},{job:'troll'}],robQ:[[0,1]],log:[{k:'jobRob'},{k:'jobPol'},{k:'jobTroll'}],u:[JSON.stringify({job:'robber'})]});
 const n=JSON.parse(jobMigText(old));ok('舊存檔轉成新代號（名字不動、包在字串裡的上一步也轉）',n.teams.map(t=>t.job).join()==='pol,robber,hunter'&&n.teams[0].name==='robber'&&n.polQ&&!n.robQ&&n.log.map(e=>e.k).join()==='jobPol,jobRob,jobHunter'&&JSON.parse(n.u[0]).job==='pol',JSON.stringify(n));}
// 32 調查局（12-26）：游標還在答案框也要重畫——已送出或調查局視窗打開時不擋；「寫好了」先讓答案框失去焦點
{const rc=renderClient.toString();ok('答案框的不重畫保護排除已送出和調查局',rc.includes("ae.id==='ansIn'&&S.phase==='answering'&&!S.inv&&!ansSent()"));
 const hl=handleLocal.toString();ok('兩個「寫好了」都先 blur',/case'ansDoneBtn':\{const el=\$\('#ansIn'\);if\(el\)el\.blur\(\)/.test(hl)&&/case'judgeDoneBtn':\{const el=\$\('#ansIn'\);if\(el\)el\.blur\(\)/.test(hl));}
// 33 調查局視窗主詞（12-26）：主持人手機寫「其他玩家會問你一個問題」，其他人照舊
{ok('主持人手機的調查局說明用「你」',zh.invTJ==='其他玩家會問你一個問題<br>你只能點頭或搖頭'&&!!fr.invTJ&&invHTML.toString().includes("L(can?'invTJ':'invT')"));}
// 34 雲端藍字新題 29 題（12-26）：簡單題三種模式、困難題朋友＋各自為營；有 ID、標籤、法文，各自為營沒有「被猜者」
{const all=[];for(const m in BANKS)BANKS[m].forEach((b,s)=>b.forEach(q=>all.push([m,s,q])));const f=(id)=>all.filter(([m,s,q])=>q.id===id);
 ok('E-0088～E-0104 在情侶、朋友、各自為營簡單題',Array.from({length:17},(_,i)=>'E-'+String(88+i).padStart(4,'0')).every(id=>f(id).map(([m,s])=>m+s).sort().join()==='couple3,friend3,solo3'));
 ok('H-2067～H-2076、H-3024、H-3025 在朋友、各自為營困難題',[...Array.from({length:10},(_,i)=>'H-'+(2067+i)),'H-3024','H-3025'].every(id=>f(id).map(([m,s])=>m+s).sort().join()==='friend1,solo1'));
 const nw=all.filter(([m,s,q])=>/^(E-00(8[89]|9\d)|E-010[0-4]|H-20(6[7-9]|7[0-6])|H-302[45])$/.test(q.id));
 ok('新題都有法文和「我」的版本',nw.length===75&&nw.every(([m,s,q])=>q.fr&&q.me&&q.mefr&&!/je [aeéiou]/.test(q.mefr)));
 ok('各自為營沒有「被猜者」、法文沒有 personne devinée',nw.filter(([m])=>m==='solo').every(([m,s,q])=>!/被猜者/.test(q.zh)&&!/personne devinée/.test(q.fr)));
 ok('標籤照試算表',f('E-0088')[0][2].tag==='私密'&&f('E-0094')[0][2].tag==='熟人'&&f('H-2069')[0][2].tag==='熟人'&&f('H-2067')[0][2].tag==='一般'&&f('H-3024')[0][2].adv);}
// 35 兩行版玩家框（12-26）：第一行名字＋👑主持人（組隊：🎯猜題者 💭被猜者）＋分數，第二行目前狀態用「・」接成一行
{const kids=h=>{const m=h.trim().match(/^<div class="team"[^>]*>([\s\S]*)<\/div>$/);return m?(m[1].match(/^\s*<div class="(trow|small)"/gm)||[]).length:0};
 fresh('solo');D({type:'cfgSoloN',v:6});D({type:'cfgDone'});for(let i=0;i<6;i++)addBot();D({type:'start'});bots=[];S.phase='answering';S.cardsOn=true;S.teams[0].hand=['plus','swapQ'];S.qCards=[{t:0,c:'swapQ'}];
 const j=S.judge,hj=teamCardHTML(j),h0=teamCardHTML(0);
 ok('各自為營：玩家框只有兩行',kids(h0)===2&&kids(hj)===2,h0);
 ok('主持人標籤在第一行（名字旁邊）',/<div class="trow"><div class="tname">[\s\S]*👑[\s\S]*<\/div><div class="score">/.test(hj));
 ok('各自為營第二行不寫本題已用、手牌張數、炸彈（0.2_12）',S.teams.every((t,i)=>{t.hand=['plus','bomb'];return !/本題已用|手牌|💣/.test(teamCardHTML(i))}));
 {const T=n=>{fresh(n);if(n==='solo')D({type:'cfgSoloN',v:4});else D({type:'cfgTeams',v:2});D({type:'cfgDone'});for(let i=0;i<4;i++)addBot();D({type:'start'});bots=[];S.cardsOn=true;S.stage=0;S.phase='answering';S.timeUp=false;S.inv=null;S.picks={};S.qCards=[{t:0,c:'double'}];S.teams.forEach(t=>{t.hand=['plus','bomb'];t.double=true})};
  for(const n of['solo','friend']){T(n);const a=S.teams[0].pa,b=S.teams[0].pb;S.pickedBy=null;S.pickLock=[];ok(n+'：第二行不寫已用、手牌、炸彈、×2',!/本題已用|手牌|💣|×2/.test(teamCardHTML(0)));ok(n+'：還沒選寫思考中',teamCardHTML(0).includes('⏳ 思考中'));S.pickLock=[a];ok(n+'：一個人選好',teamCardHTML(0).includes(n==='solo'?'✅ 作答好了':'⏳ 思考中'));S.pickLock=[a,b];ok(n+'：都選好寫作答好了',teamCardHTML(0).includes('✅ 作答好了')&&!teamCardHTML(0).includes('思考中'));S.pickLock=[];S.timeUp=true;ok(n+'：時間到不再寫思考中',!teamCardHTML(0).includes('思考中'));S.timeUp=false;S.stage=1;
   if(n==='friend'){const g=()=>(/思考中|作答好了/.exec(teamCardHTML(0))||[''])[0];S.written=[];S.done2=[];S.jready=false;const r=[g()];S.written=[S.teams[0].pb];r.push(g());S.jready=true;r.push(g());S.done2=[S.teams[0].pa];r.push(g());ok('friend 困難題：被猜者寫 → 猜題者作答',r.join()==='思考中,作答好了,思考中,作答好了',r);ok('friend 困難題：倒數下面沒有那排名字',!gProgHTML().includes('gchip')&&gProgHTML().includes('hint'))}else{const J=S.judge,o=(J+1)%4,T2=i=>/思考中|作答好了/.exec(teamCardHTML(i)),g=i=>(T2(i)||[''])[0];S.done2=[];S.jready=false;ok('solo 困難題：主持人在寫，只有主持人寫思考中',g(J)==='思考中'&&g(o)==='');S.jready=true;ok('solo 困難題：換大家猜',g(J)==='作答好了'&&g(o)==='思考中');S.done2=[S.teams[o].pa];ok('solo 困難題：送出後',g(o)==='作答好了');ok('solo 困難題：倒數下面沒有那排名字',!soloProgHTML().includes('gchip')&&soloProgHTML().includes('hint'))}}}
 ok('高度固定兩行',teamLines()===2);
 fresh('friend');D({type:'cfgTeams',v:3});D({type:'cfgDone'});for(let i=0;i<6;i++)addBot();D({type:'start'});bots=[];S.phase='answering';const ht=teamCardHTML(0);
 ok('組隊：猜題者／被猜者在第一行，也只有兩行',kids(ht)===2&&/<div class="tname">[\s\S]*🎯[\s\S]*💭[\s\S]*<\/div><div class="score">/.test(ht),ht);}
// 36 12-26：醫生寫擋下幾分（照規則本來要扣的分）；手機待判超過 3 人只寫人數；X-2061 答對 1 個 2 分最多 6 分
{fresh('friend');D({type:'cfgTeams',v:3});D({type:'cfgDone'});for(let i=0;i<6;i++)addBot();D({type:'start'});bots=[];
 S.teams.forEach(t=>{t.score=0;t.base=0;t.jobOn=false;t.pen=0});S.punish=[{by:0}];S.teams[1].job='doc';S.teams[1].jobOn=true;S.teams[1].pen=1;
 const r=scorePass();ok('0 分也照規則算：醫生擋下懲罰卡 1 分',r.dh[1]===1,r.dh);
 S.teams[1].docHit=3;S.settle={it:S.teams.map(()=>[])};S.hist=[];docBonus();const it=settleItems(1);
 ok('本題得分寫「🩺 醫生擋下 3 分，再 +1」',it.length===1&&it[0][0]==='🩺 醫生擋下 3 分，再'&&it[0][1]===1,it);
 ok('遊戲紀錄有擋下幾分',zh.lgJobDocN&&fr.lgJobDocN&&fr.docBlk&&fr.wLeft);
 {const c=cleanState(JSON.parse(JSON.stringify(S)));ok('存檔（重新整理）保留擋下分數',c&&c.settle&&c.settle.it[1][0].b===3&&c.teams[1].docHit===3,c&&c.settle&&c.settle.it[1]);}}
{fresh('solo');D({type:'cfgSoloN',v:8});D({type:'cfgDone'});for(let i=0;i<8;i++)addBot();D({type:'start'});bots=[];
 S.phase='reveal';S.jShown=true;S.judged={};const J=S.judge;
 const sv=[asPlayer,myPid],O=S.teams[(J+1)%S.teams.length].pa;asPlayer=true;myPid=S.teams[J].pa;const pj=soloWaitHTML();myPid=O;const ph=soloWaitHTML();asPlayer=sv[0];myPid=sv[1];
 ok('主持人自己的手機不寫等自己判分（12-27）',pj==='',pj);
 ok('其他玩家手機：待判超過 3 人只寫「還有 n 人」',/還有 \d 人/.test(ph)&&!/待判/.test(ph),ph);
 ok('待判名單只在手機（房主畫面不用）',!render.toString().includes('soloWaitHTML()')&&renderClient.toString().includes('soloWaitHTML()'));
 S.judged={};S.teams.forEach((t,i)=>{if(i!==J&&i>2)S.judged[i]=1});asPlayer=true;myPid=O;const p3=soloWaitHTML();asPlayer=sv[0];myPid=sv[1];
 ok('3 人以內照舊列名字',/待判/.test(p3),p3);}
{const xs=[];for(const m in BANKS)BANKS[m].forEach(b=>b.forEach(q=>{if(q.id==='X-2061')xs.push(q)}));
 ok('X-2061 答對 1 個 2 分，最多 6 分',xs.length===2&&xs.every(q=>q.each&&q.unit===2&&q.max===6&&!q.multi&&q.fr&&q.me),xs.length);}
{const h=logListHTML([{k:'q',q:0,d:{}},{k:'jobDoc',q:0,s:1,d:{t:'阿哲',s:4,n:2}},{k:'jobDoc',q:0,s:1,d:{t:'小美',s:3}}]);
 ok('遊戲紀錄：寫擋下幾分（舊紀錄照舊）',h.includes('🩺 阿哲 擋下 2 分，再 +1')&&h.includes('🩺 小美 擋下扣分 +1'),h.slice(0,400));}
// 37 12-26：我的玩法有開職業就寫「n 個職業」；職業公布後的按鈕跟沒職業時同一個字；分數走勢記職業發動成功；預設秒數
{const x={mode:'solo',cfg:{cards:{on:true,n:{plus:2},advOn:true},fields:{on:false},st:[{on:true}],jobs:{on:true}}};
 ok('我的玩法：只寫有開的「卡片・職業」，不寫個數（12-29）',noTag(custSub(x)).replace(/\s/g,'')==='卡片・職業',custSub(x));
 x.cfg.jobs.on=false;ok('沒開職業不寫',!custSub(x).includes('職業'));
 x.cfg.jobs.on=true;x.cfg.cards.on=false;ok('沒卡片：只寫職業（12-29）',noTag(custSub(x)).replace(/\s/g,'')==='職業',custSub(x));
 x.cfg.jobs.on=false;ok('三樣都沒開：空的',noTag(custSub(x)).trim()==='',custSub(x));}
{fresh('solo');D({type:'cfgSoloN',v:4});D({type:'cfgDone'});for(let i=0;i<4;i++)addBot();D({type:'start'});bots=[];
 S.jpick={back:'map'};ok('職業公布後：按鈕字跟沒開職業時一樣',jobGoLab()===(fieldPending(0)?zh.mapFieldBtn:S.cardsOn?zh.mapDealBtn:L('startStage',{s:sn(S.order[0])})),jobGoLab());
 ok('房主按鈕和手機「目前在等」都用 jobGoLab',renderStage.toString().includes("btn(jobGoLab(),'jobGo')")&&judgeCtrlHTML.toString().includes("case'jobIntro':x=b(jobGoLab()")&&nextBtnLab.toString().includes("case'jobIntro':s=jobGoLab()"));
 ok('分數走勢記職業（hist.j）',applyScores.toString().includes('j:jok')&&playRace.toString().includes("x.j||[]"));
 ok('預設秒數 20／20／60／60',defaultCfg().times.join()==='20,60,60,20');}
// 38 12-27：搶奪卡／政客同一個動畫（翻卡卡背、沒有名字框、句子名字有顏色、政客沒有 ±1）；賭徒沒有 999；獵人只顯示被夾的人、捕獸夾會動；音樂收成一列
{const P=playAnim.toString();
 ok('政客跟搶奪卡同一段動畫，小偷換成 🤵',P.includes("a.k==='steal'||a.k==='jobPol'")&&P.includes("pol?'🤵':'🦹'")&&!P.includes("}else if(a.k==='jobPol'){"));
 ok('搶的牌用翻卡卡背（logo）、沒有名字框',P.includes('${LOGO(40)}')&&P.includes('lootc')&&!P.includes('stside'));
 ok('句子裡的名字用隊伍顏色、政客不寫 +1／−1',P.includes('<b style="color:${TC[i]}">${esc(tn(i))}</b>')&&!P.includes('🃏 +1')&&zh.an_jobPolSub==='{t} 搶走 {o} 1 張牌'&&fr.an_jobPolSub&&!zh.an_jobPolPls);
 ok('賭徒：沒有 999，名字 +2 用 plnum',!P.includes('>999<')&&P.includes(`<div class="plnum" style="animation-delay:1.6s">\${L('an_jobGamSub'`));
 ok('獵人：只顯示被夾的那隊、捕獸夾（SVG）會合起來',P.includes('class="trapbox">${trapSVG(1)}')&&trapSVG(1).includes('class="tjb"')&&trapSVG(1).includes('class="tjf"')&&!/jobHunter[\s\S]{0,400}teamAvs\(a\.team/.test(P)&&zh.an_trapSnap&&fr.an_trapSnap);
 ok('政客動畫有牌數（牌堆張數）',resolveSteal.toString().includes("k:'jobPol',team:st.by,target:st.to,n:n0"));}
{fresh('solo');D({type:'custNew',mode:'adv',v:'solo'});ui.wzSub='custEdit';const m=modeStore(),k=S.cfg.cust;
 let h=custEditHTML();ok('編輯玩法：音樂只有一列「都不放」',(h.match(/data-mode="mus/g)||[]).length===1&&h.includes('data-mode="mus"')&&h.includes('都不放'),h.length);
 m.c[k].mus={end:{id:'a',nm:'x.mp3'},ok:{id:'b',nm:'y.mp3'}};modeSave(m);h=custEditHTML();ok('有設寫「已設 2 首」',h.includes('已設 2 首'));
 ui.wzSub='mus';const L2=wizHTML();ok('點進去三列，寫檔名或不放',['mus_end','mus_ok','mus_no'].every(x=>L2.includes(`data-mode="${x}"`))&&L2.includes('x.mp3')&&L2.includes('不放'));
 ok('音樂文字中法都有',zh.musT&&fr.musT&&zh.musSetN&&fr.musSetN&&zh.musNoneAll&&fr.musNoneAll);}
// 39 12-27：排序題（題目寫「每個位置對 n 分」）手機點選排順序、程式自動判分
{const all=[];for(const m in BANKS)BANKS[m].forEach(b=>b.forEach(q=>{if(/每個位置對/.test(q.zh||'')&&q.id!=='X-0002'/* 洗澡順序只舉例、沒有固定選項，自己寫 */)all.push(q)}));
 ok('題庫裡的排序題都認得出選項',all.length>=20&&all.every(q=>{const r=rankOf(q);return r&&r.zh.length>=3&&r.per===1}),all.filter(q=>!rankOf(q)).map(q=>q.zh));
 ok('法文選項也認得（數量一樣）',all.filter(q=>q.fr).every(q=>{const r=rankOf(q);return !r.fr||r.fr.length===r.zh.length}));
 const r=rankOf({each:true,max:3,zh:'把「火鍋、燒肉、拉麵」照被猜者喜歡的程度排好（每個位置對 1 分）'});
 ok('答案寫成「① 火鍋 ② 拉麵 ③ 燒肉」',rankTxt(r,[0,2,1])==='① 火鍋 ② 拉麵 ③ 燒肉');
 ok('比對每個位置',rankHit(r,'① 火鍋 ② 拉麵 ③ 燒肉','① 火鍋 ② 燒肉 ③ 拉麵')===1&&rankHit(r,'① 火鍋 ② 拉麵 ③ 燒肉','① 火鍋 ② 拉麵 ③ 燒肉')===3&&rankHit(r,'亂寫','① 火鍋 ② 拉麵 ③ 燒肉')===0);
 ok('自己寫的題目照格式也算排序題',!!rankOf({each:true,max:4,zh:'請依「A、B、C、D」排序（每個位置對 1 分）'})&&!rankOf({each:true,max:3,zh:'被猜者喜歡什麼？'}));}
{fresh('solo');D({type:'cfgSoloN',v:4});D({type:'cfgDone'});for(let i=0;i<4;i++)addBot();D({type:'start'});bots=[];
 S.stage=1;S.q=0;S.phase='answering';let Q=null;for(const q of BANKS.solo[1])if(rankOf(q))Q=q;S.pool[1][S.q]=Q;const J=S.teams[S.judge];const o=S.teams.map((_,i)=>i).filter(i=>i!==S.judge);
 const r=rankOf(Q);S.answers={};S.answers[J.pa]=rankTxt(r,[0,1,2]);S.answers[S.teams[o[0]].pa]=rankTxt(r,[0,1,2]);S.answers[S.teams[o[1]].pa]=rankTxt(r,[0,2,1]);S.answers[S.teams[o[2]].pa]=rankTxt(r,[2,0,1]);S.jready=true;
 const sv=[asPlayer,myPid];asPlayer=true;myPid=S.teams[o[0]].pa;ui.rkKey=null;const ph=answerHTML();
 ok('手機作答：橫排點選、沒有打字框',ph.includes('rkpick')&&!ph.includes('ansIn')&&(ph.match(/data-act="rankTap"/g)||[]).length===3,ph.slice(0,300));
 ok('已經答過的順序會留著',ui.rk.join()==='0,1,2');asPlayer=sv[0];myPid=sv[1];
 S.phase='reveal';const az=autoScored();
 ok('自動判分：全對 3、對 1 個 1、全錯 0',az.rank&&az.base(o[0])&&az.pts(o[0])===3&&az.pts(o[1])===1&&az.pts(o[2])===0,[az.pts(o[0]),az.pts(o[1]),az.pts(o[2])]);
 ok('主持人不算',!az.base(S.judge));
 ok('不用主持人判（沒有待判）',unjudged().length===0,unjudged());
 delete S.answers[S.teams[o[2]].pa];ok('沒作答的自動 0 分',autoScored().base(o[2])&&autoScored().pts(o[2])===0);
 ok('判分文字中法都有',zh.rankAuto&&fr.rankAuto&&zh.rankHint&&fr.rankHint&&zh.rankAll&&fr.rankAll);
 ok('沒排完不能送出（三個「寫好了」都有擋）',['ansDoneBtn','gDoneBtn','judgeDoneBtn'].every(c=>new RegExp("case'"+c+"'[^\\n]*rankAll").test(handleLocal.toString())));
 ok('機器人排序題也照格式答',(()=>{const t=botWord();return !!rankParse(r,t)})());}
// 40 12-27：獵人職業卡用畫的捕獸夾（文字照舊 🪤）；探險家敲兩下後卡背從土裡冒出來（沒有鑽石）
{ok('獵人職業卡：大圖和角落是捕獸夾 SVG',(jobFace('hunter').match(/class="trapsvg"/g)||[]).length===3&&!jobFace('hunter').includes('🪤'));
 ok('其他職業照舊用圖示',jobFace('doc').includes('🩺')&&!jobFace('doc').includes('trapsvg'));
 ok('文字裡也用捕獸夾圖（12-27 拿掉 🪤）',jl('hunter').includes('trapsvg')&&!jl('hunter').includes('🪤'));
 const P=playAnim.toString();ok('探險家：鑿子、土堆、卡背，沒有鑽石',P.includes('class="digbox"')&&P.includes('class="digcard">${LOGO(80)}')&&!P.includes('💎'));}
// 41 12-27：排座位黃色號碼存在 S（房主、主持人手機一樣）；占卜師能用時其他牌灰掉；獵人／懲罰卡小圖全面用畫的
{fresh('solo');D({type:'cfgSoloN',v:4});D({type:'cfgDone'});for(let i=0;i<4;i++)addBot();D({type:'start'});bots=[];
 const t2=S.jorder[2];handleLocal({type:'ordPick',qi:2});ok('房主點 1 號：S 記住已編號 1 位',S.ordN===1&&S.jorder[0]===t2,[S.ordN,S.jorder]);
 const cp=ctrlPid(),others=S.teams.map(t=>t.pa).filter(x=>x&&x!==cp);
 ok('能排座位的手機（主持人）也看到黃色 1 號',/class="jk set">1</.test(pview(cp)));
 ok('其他玩家手機照順序',pview(others[0]).includes(esc(tn(t2))));
 handleLocal({type:'ordPick',qi:0});ok('取消：號碼清掉、回原位',S.ordN===0&&!/class="jk set"/.test(pview(cp))&&S.jorder[2]===t2,S.jorder);
 ok('手機送來的編號數不會被丟掉',cleanAct({type:'ordTo',qi:1,v:0,n:2}).n===2);
 ok('占卜師能用時：其他牌灰掉',handHTML.toString().includes("lv||sc?' dim'"));
 ok('懲罰卡小圖用畫的（跟卡面一樣）',lcl('punish').includes('<svg')&&!lcl('punish').includes('🪢'));
 ok('動畫標題沒有舊圖示',!zh.an_jobHunter.includes('🪤')&&!fr.an_jobHunter.includes('🪤')&&!zh.an_punish.includes('🪢')&&!fr.an_punish.includes('🪢'));
 ok('跳出的文字提示不放圖（沒有 🪤、沒有 svg）',evText({k:'job',j:'hunter',team:0,target:1}).indexOf('<')<0&&!evText({k:'job',j:'hunter',team:0,target:1}).includes('🪤')&&evText({k:'card',c:'punish',team:0}).indexOf('<')<0);
 ok('捕獸夾漸層只有一份、放在頁面上',trapSVG(0).includes('url(#trapG)')&&!trapSVG(0).includes('<defs'));}
// 42 12-27：手機關卡開場跟房主一樣大字；動畫播完才能按下一步（抽題動畫不擋、全部播完才恢復、機器人也等）
{toQ('solo',4,1,[]);fresh('solo');D({type:'cfgSoloN',v:4});D({type:'cfgDone'});for(let i=0;i<4;i++)addBot();D({type:'start'});
 const P=renderClient.toString();ok('手機開場：大字關卡名、規則、共幾題',/case'stageIntro':[^\n]*title huge[^\n]*sr\(st\)[^\n]*L\('total'/.test(P));
 ok('動畫中文字中法都有',!!zh.fxWait&&!!fr.fxWait);
 fxGateEnd=0;fxGateOn({k:'draw'},3);ok('抽題動畫不擋',!fxBusy());
 fxGateOn({k:'jobGam'},3);ok('職業動畫播放中擋下一步',fxBusy()&&FX_STEP.includes('next')&&FX_STEP.includes('draw'));
 ok('機器人也等（按下一步沒作用）',bd({type:'next'},S.teams[0].pa)===false);
 {const dn=Date.now;let t=dn();Date.now=()=>t;let all=true;for(let k=0;k<10;k++){fxGateOn({k:'jobGam'},3);t+=3000;if(!fxBusy())all=false;t+=120;if(!fxBusy())all=false}ok('連播 10 個（超過 30 秒）一路都擋',all);t+=100;ok('全部播完就恢復',!fxBusy());Date.now=dn}
 /* 0.2_03 動畫排同一條隊伍：不漏播、不互相蓋掉；抽題只能蓋掉離開警報；上一步清掉 */
 {const dn=Date.now,st=setTimeout,ct=clearTimeout,pa=playAnim;let t=dn(),Q=[],id=1;Date.now=()=>t;setTimeout=(f,ms)=>{Q.push({i:id,t:t+(ms||0),f});return id++};clearTimeout=i=>{Q=Q.filter(x=>x.i!==i)};
  const run=ms=>{const e=t+ms;for(;;){const n=Q.filter(x=>x.t<=e).sort((a,b)=>a.t-b.t||a.i-b.i)[0];if(!n)break;Q=Q.filter(x=>x!==n);t=Math.max(t,n.t);n.f()}t=e};
  let L=[];playAnim=a=>{L.push(a.k+(fxEnd>t?'!':''));fxK=a.k;fxEnd=t+3000};fxQ=[];fxEnd=0;
  let c=null;for(let k=9;k>=0;k--)c={id:'c'+k,k:'plus',then:c};fxAdd(c);run(500);fxAdd({id:'d',k:'draw'});fxAdd({id:'e',k:'boom'});run(60000);
  ok('連播 10 個＋後面加的，全部照順序播完、沒有互相蓋掉',L.join()===Array(10).fill('plus').concat('draw','boom').join(),L);
  L=[];fxAdd({id:'f',k:'away'});run(500);fxAdd({id:'g',k:'draw'});run(5000);ok('抽題可以蓋掉離開警報',L.join()==='away,draw!',L);
  L=[];fxAdd({id:'h',k:'boom',then:{id:'i',k:'jobDoc'}});run(500);S.anim=null;fxUndo=S.undoN|0;S.undoN=(S.undoN|0)+1;checkFx();run(9000);ok('上一步：還沒播的不播',L.join()==='boom'&&!fxQ.length,L);
  Date.now=dn;setTimeout=st;clearTimeout=ct;playAnim=pa;fxEnd=0}
 fxGateEnd=0;}
const SRC=require('fs').readFileSync(process.argv[2]||require('path').join(__dirname,'..','..','index_9.html'),'utf8');
// 43 12-27：各自為營大廳改版（lobby_spec）、沒坐下自動當觀眾、我是○○；醫生動畫照分鏡；獵人說明寫主持人不能用
{globalThis.__ALLOWEMPTY=false;fresh('solo');D({type:'cfgSoloN',v:5});D({type:'cfgDone'});role='host';render();let v=appEl.innerHTML;
 ok('大廳是新版面（8 座位、3 個鎖住）',v.includes('class="slob')&&(v.match(/slseat lock/g)||[]).length===3);
 ok('大廳不顯示黃色視角徽章',!/class="vbadge"/.test(v));
 ok('大廳底下有回到設定、加入遊戲、開始遊戲',/data-act="backCfg"/.test(v)&&/data-act="slJoin"/.test(v));
 myName='房主';handleLocal({type:'slJoin'});render();v=appEl.innerHTML;
 ok('房主按加入遊戲就坐下、房主畫面不切走、鈕變離開位置',!!slotOf(hostPid())&&!asPlayer&&/data-act="slLeave"/.test(v));
 handleLocal({type:'slLeave'});ok('離開位置',!slotOf(hostPid()));
 for(let i=0;i<4;i++)addBot();const st=stateFor(S.teams[0].pa);
 ok('手機收到大廳資訊（人數、關卡）',st.lsum&&Array.isArray(st.lsum.st)&&st.lsum.st.some(x=>x>0));
 ok('cleanState 留著 lsum',!!cleanState(JSON.parse(JSON.stringify(st))).lsum);
 ok('同一支手機重新整理回到原座位（用房號記 pid）',SRC.includes("localStorage.getItem('cplq-pid-'+code)"));
 handleLocal({type:'slJoin'});D({type:'start'});bots=[];asPlayer=true;myPid='pnobody9';refreshMe();
 ok('沒坐下的人開始遊戲後自動變觀眾',me==='spec');
 ok('觀眾可以認回座位（我是○○）',reclaimList().length===5);
 role='host';asPlayer=false;refreshMe();globalThis.__ALLOWEMPTY=true}
{fresh('friend');D({type:'cfgDone'});render();ok('組隊大廳沒有當觀眾',!appEl.innerHTML.includes('pickSpec'))}
{fresh('solo');D({type:'cfgSoloN',v:4});D({type:'cfgDone'});for(let i=0;i<4;i++)addBot();D({type:'start'});bots=[];
 ok('獵人大卡：各自為營標「不能指定主持人」（0.2_09）',jobFace('hunter',0,1).includes('不能指定主持人')&&!jdTxt('doc').includes('主持人時不能用'));
 const src=playAnim.toString().slice(playAnim.toString().indexOf("a.k==='jobDoc'"),playAnim.toString().indexOf("a.k==='plus'"));
 ok('醫生動畫：−1 從左飛、針筒從右飛、拖速度線、碎片、打一針字',src.includes('dcm1')&&src.includes('dcsy')&&src.includes('dcln r')&&src.includes('dcln g')&&src.includes('dcsh')&&src.includes("an_jobDocShot"));
 ok('醫生動畫沒有 OK 繃',!src.includes('🩹')&&!src.includes('dcband'));ok('打一針文字中法都有',I18N.zh.an_jobDocShot&&I18N.fr.an_jobDocShot)}
// 44 12-27：離開房間要真的讓出座位（房主自己在玩、測試切到機器人畫面）
{fresh('solo');D({type:'cfgSoloN',v:5});D({type:'cfgDone'});role='host';myName='房主';handleLocal({type:'slJoin'});
 asPlayer=true;myPid=hostPid();handleLocal({type:'leaveRoom'});
 ok('房主在玩按離開房間：座位讓出、回房主畫面',!slotOf(hostPid())&&!asPlayer&&S.phase==='lobby');
 addBot();const b=bots[0];asPlayer=true;myPid=b;botView=b;handleLocal({type:'leaveRoom'});
 ok('機器人畫面按離開房間：機器人離開座位、從清單移除',!slotOf(b)&&!bots.includes(b)&&!asPlayer&&myPid===hostPid());
 ok('真人手機：離開房間先送 leaveSlot 再回首頁',/if\(S&&slotOf\(myPid\)\)dispatch\(\{type:'leaveSlot'\}\);setTimeout\(\(\)=>handleLocal\(\{type:'goHome'\}\),150\)/.test(handleLocal.toString()))}
// 45 12-27：本題得分的懲罰卡（畫的圖）不能變亂碼；紀錄是純文字；排名名字不再逐字斷行
{fresh('solo');D({type:'cfgSoloN',v:4});D({type:'cfgDone'});for(let i=0;i<4;i++)addBot();D({type:'start'});bots=[];
 S.settle={it:S.teams.map(()=>[{c:'punish',d:-1},{j:'hunter',d:-1}])};const h=settleHTML();
 ok('本題得分：懲罰卡、獵人圖示是圖不是文字',!/&lt;(svg|span)/.test(h)&&/<svg/.test(h),h.slice(0,80));
 ok('手機本題得分也一樣',!/&lt;(svg|span)/.test(settleHTML(0)));
 const t=settleTag(0);ok('紀錄的分數說明是純文字（沒有標籤）',!/[<>]/.test(t)&&t.includes(cn('punish')),t);
 ok('舊紀錄有標籤也清掉',!/&lt;/.test(logListHTML([{k:'score',d:{l:[['a',1,2,'（<svg class="ico"><path/></svg>懲罰卡 −1）']]}}])));
 ok('排名名字不逐字斷行（拿掉 overflow-wrap:anywhere，名字用 …）',/\.rnn\{[^}]*text-overflow:ellipsis/.test(SRC)&&!/\.rn\{[^}]*overflow-wrap:anywhere/.test(SRC));
 ok('自動跑有亂碼檢查',typeof lrEscChk==='function'&&LR_ESC.test('&lt;svg class'))}
// 46 12-27：小手機多看一點：主持人手機不寫「等自己判分」、矮畫面底部壓扁、底部不透明
{ok('主持人手機判分時不寫等自己',/if\(S\.teams\[J\]&&S\.teams\[J\]\.pa===myPid\)return'';/.test(soloWaitHTML.toString()));
 ok('矮畫面（700 以下）底部分頁、按鈕壓扁',/@media \(max-height:700px\)\{\/\*[^*]*\*\/\s*\.stabs\{/.test(SRC));
 ok('底部不透明',/\.foot\{position:sticky;bottom:0;z-index:6;margin-top:auto;background:#1a0e26;/.test(SRC));
 ok('題號列沒有空的欄位',!/<span class="sinfo">\$\{!PK/.test(SRC))}
// 47 12-28：遊戲紀錄分數列補上職業、名字只寫一次（跟排名一樣一行）
{for(const k in store)delete store[k];
 const rec=(solo,j)=>({gid:'g'+solo,at:1,kind:solo?'solo':'friend',solo,teams:[{n:'小明',a:'小明',b:solo?'':'小華',av:['a1','a1'],sc:5,c:0,j},{n:'阿美',a:'阿美',b:solo?'':'阿強',av:['a1','a1'],sc:3,c:1}],log:[]});
 store[HIST_KEY]=JSON.stringify([rec(true,'doc'),rec(false,'doc')]);
 ui.hist=0;const H=histHTML();ui.hist=1;const T=histHTML();ui.hist=null;
 ok('各自為營：名字只出現一次',(H.match(/小明/g)||[]).length===1,H.slice(0,300));
 ok('各自為營：職業圖示和分數在同一列',/<div class="hrow">[^]*?小明[^]*?<span class="rg">[^]*?<span class="hsc">5/.test(H));
 ok('組隊：隊名列有職業圖示',/<div class="hrow"><b[^>]*>🏆 小明<\/b><span class="rg">/.test(T));
 ok('以前的紀錄沒有職業：不顯示圖示',(H.match(/class="rg"/g)||[]).length===1);
 ok('存紀錄時記職業',histRec.toString().includes("j:S.jobsOn&&JOBS[t.job]?t.job:''")&&saveHist.toString().includes('histRec()'))}
// 48 12-28：雲端藍字：節日題拿掉、誰會贏組隊不出、大學專題、七龍珠和大學專題選人不列主持人
{const at=(m,id)=>BANKS[m][0].find(q=>q.id===id);
 ok('情人節、清明節朋友組隊不出（12-28 第二批：聖誕、情人節回到各自為營，見 50）',at('friend','N-3035').gone&&at('friend','N-3034').gone);
 ok('誰會贏這場遊戲：組隊問哪一隊（01-03）、各自為營照舊選人',!at('friend','N-3031').gone&&at('friend','N-3031').tm&&/^哪一隊/.test(at('friend','N-3031').zh)&&!at('solo','N-3031').gone&&!at('solo','N-3031').tm);
 const q4=at('solo','N-3034');ok('N-3034 換成大學專題（中法）、不列主持人',q4.zh.includes('大學專題')&&/projet universitaire/.test(q4.fr)&&q4.noJ&&!q4.gone);
 ok('七龍珠合體不列主持人；其他題照舊',at('solo','N-3025').noJ&&!at('solo','N-3019').noJ);
 ok('手機收到的題目保留 noJ',cleanQ(q4).noJ===1&&!cleanQ(at('solo','N-3019')).noJ);
 fresh('solo');D({type:'cfgSoloN',v:5});D({type:'cfgDone'});for(let i=0;i<5;i++)addBot();D({type:'start'});bots=[];
 S.stage=0;S.pool[0]=[cleanQ(at('solo','N-3025')),cleanQ(at('solo','N-3019'))];S.q=0;S.phase='answering';S.picks={};S.pickLock=[];S.inv=null;
 const J='t'+S.judge,other=S.teams.find((_,i)=>i!==S.judge),me=other.pa;
 ok('七龍珠：選項沒有主持人、其他人都在',!pickOptions().some(o=>o.v===J)&&pickOptions().length===4);
 dispatch({type:'pick',v:J,pid:me},true);ok('手機送「選主持人」被擋下',!(S.picks||{})[me]);
 const ot='t'+S.teams.findIndex((t,i)=>i!==S.judge&&t.pa!==me);dispatch({type:'pick',v:ot,pid:me},true);ok('選別人照常可以',(S.picks||{})[me]===ot,JSON.stringify(S.picks));
 ok('機器人隨便選也不會選到主持人',Array.from({length:60},ptRand).every(v=>v!==J));
 S.q=1;ok('一般題（月光族）照舊可以選主持人',pickOptions().some(o=>o.v===J)&&pickOptions().length===5)}
// 49 12-28：簡單題 9 題（原本寫主持人只放各自為營）團體戰也能出
{const E9=['E-0056','E-0057','E-0067','E-0068','E-0073','E-0074','E-0080','E-0081','E-0082'];
 const f=(m,id)=>BANKS[m][3].filter(q=>q.id===id&&!q.gone);
 ok('情侶、朋友組隊都有這 9 題（各一題、ID 一樣）',['couple','friend'].every(m=>E9.every(id=>f(m,id).length===1)));
 ok('團體戰寫被猜者、各自為營照舊寫主持人',E9.every(id=>/被猜者/.test(f('friend',id)[0].zh)&&!/主持人/.test(f('friend',id)[0].zh)&&/主持人/.test(f('solo',id)[0].zh)));
 ok('被猜者自己的手機看「我」版本',E9.every(id=>/^我|我/.test(f('couple',id)[0].me||'')));
 ok('法文寫 la personne devinée、選項有法文',E9.every(id=>{const q=f('friend',id)[0];return /personne devinée/.test(q.fr)&&!/juge/.test(q.fr)&&(!q.o||q.ofr)}));
 ok('各自為營法文照舊寫 le juge',E9.every(id=>/juge/.test(f('solo',id)[0].fr)));
 ok('標籤跟各自為營一樣',E9.every(id=>f('friend',id)[0].tag===f('solo',id)[0].tag))}
// 50 12-28 第二批：E-0052、E-1025 三種都出；個人戰選人題（不列主持人）；旅伴題改普通題；H-2008 情侶不出
{const f=(m,s,id)=>BANKS[m][s].filter(q=>q.id===id&&!q.gone);
 ok('E-0052 扶手題：情侶、朋友、各自為營各一題',['couple','friend','solo'].every(m=>f(m,3,'E-0052').length===1));
 const e2=f('couple',3,'E-0052')[0],e3=f('solo',3,'E-0052')[0];
 ok('E-0052 主詞：團體戰被猜者、各自為營主持人；中法、我版本、選項法文',/^被猜者/.test(e2.zh)&&/^主持人/.test(e3.zh)&&/personne devinée/.test(e2.fr)&&/juge/.test(e3.fr)&&/^我/.test(e2.me)&&e2.mefr&&e2.ofr&&e2.ofr.length===2&&e2.tag==='一般');
 ok('E-1025 斑馬線：情侶也有（ID 一樣）',['couple','friend','solo'].every(m=>f(m,3,'E-1025').length===1)&&/被猜者/.test(f('couple',3,'E-1025')[0].zh));
 const N=['N-2064','N-3035','N-3052','N-3053','N-3054','N-3055'];
 ok('聖誕、情人節、清明、旅伴、Netflix、唱歌：只有各自為營、不列主持人',N.every(id=>f('solo',0,id).length===1&&f('solo',0,id)[0].noJ&&!f('friend',0,id).length&&!f('couple',0,id).length));
 ok('這 6 題有法文、主詞是主持人',N.every(id=>{const q=f('solo',0,id)[0];return q.fr&&/juge/.test(q.fr)&&/主持人/.test(q.zh)}));
 ok('標籤：旅伴私密、情人節／Netflix／唱歌熟人、聖誕／清明一般',f('solo',0,'N-3053')[0].tag==='私密'&&['N-3035','N-3054','N-3055'].every(id=>f('solo',0,id)[0].tag==='熟人')&&['N-2064','N-3052'].every(id=>f('solo',0,id)[0].tag==='一般')&&f('solo',0,'N-3034')[0].tag==='熟人');
 ok('專家題 X-3022 旅伴不出（0.2_23 換成「醒來變成異性」）',['friend','solo'].every(m=>{const a=f(m,2,'X-3022');return a.length===1&&/醒來變成異性/.test(a[0].zh)}));
 ok('H-2008 運動題：情侶不出、朋友和各自為營照出',!f('couple',1,'H-2008').length&&f('friend',1,'H-2008').length===1&&f('solo',1,'H-2008').length===1);
 fresh('solo');D({type:'cfgSoloN',v:5});D({type:'cfgDone'});for(let i=0;i<5;i++)addBot();D({type:'start'});bots=[];
 S.stage=0;S.pool[0]=[cleanQ(f('solo',0,'N-3054')[0])];S.q=0;S.phase='answering';S.picks={};S.pickLock=[];S.inv=null;
 ok('Netflix 題：選項沒有主持人',!pickOptions().some(o=>o.v==='t'+S.judge)&&pickOptions().length===4)}
// 51 12-28：N-3051 誰比較常大便：朋友組隊新增；各自為營那題 ID 從 N-1003 改成 N-3051；情侶照舊 N-1003
{const f=(m,id)=>BANKS[m][0].filter(q=>q.id===id&&!q.gone);
 ok('朋友、各自為營各一題 N-3051（私密、歡樂、有法文）',['friend','solo'].every(m=>f(m,'N-3051').length===1&&f(m,'N-3051')[0].tag==='私密'&&f(m,'N-3051')[0].adv&&f(m,'N-3051')[0].fr));
 ok('各自為營不會有兩題大便題、N-1003 只剩情侶',BANKS.solo[0].filter(q=>!q.gone&&/大便/.test(q.zh)).length===1&&!f('solo','N-1003').length&&f('couple','N-1003').length===1)}
// 52 12-28：情侶＋各自為營的 4 題朋友也出：朋友、各自為營用新 ID，舊 ID 只剩情侶
{const f=(m,id)=>BANKS[m][0].filter(q=>q.id===id&&!q.gone),MV=[['N-0001','N-2092'],['N-0003','N-2093'],['N-0006','N-2094'],['N-1004','N-3056']];
 ok('朋友、各自為營各一題新 ID（有法文）',MV.every(([o,n])=>['friend','solo'].every(m=>f(m,n).length===1&&f(m,n)[0].fr)));
 ok('舊 ID 只剩情侶',MV.every(([o,n])=>f('couple',o).length===1&&!f('solo',o).length&&!f('friend',o).length));
 ok('題目一樣、標籤一樣（睡姿題照雲端：情侶熟人、朋友私密）、睡姿是歡樂題',MV.every(([o,n])=>{const t=n==='N-3056'?'私密':f('couple',o)[0].tag;return f('friend',n)[0].zh===f('couple',o)[0].zh&&f('friend',n)[0].tag===t&&f('solo',n)[0].tag===t})&&f('couple','N-1004')[0].tag==='熟人'&&f('friend','N-3056')[0].adv&&f('solo','N-3056')[0].adv)}
// 53 12-28：N-2059 朋友也出；各自為營改過 ID 的題目，舊玩法的勾選和 ⭐ 照舊
{const f=(m,id)=>BANKS[m][0].filter(q=>q.id===id&&!q.gone);
 ok('N-2059：朋友、各自為營各一題，情侶沒有',f('friend','N-2059').length===1&&f('solo','N-2059').length===1&&!f('couple','N-2059').length&&f('friend','N-2059')[0].fr);
 const B=BANKS.solo[0],ix=id=>B.findIndex(q=>q.id===id),u=stUnpack('solo',0,{off:['N-0001','N-1004'],star:['N-1003']},()=>true);
 ok('舊 ID 取消的題：換成新 ID 還是沒勾',!u.sel[ix('N-2092')]&&!u.sel[ix('N-3056')]&&u.sel[ix('N-2093')]);
 ok('舊 ID 的 ⭐：換成新 ID 還在',u.star.includes(ix('N-3051')));
 const v=stUnpack('couple',0,{off:['N-0001'],star:[]},()=>true);ok('情侶的 N-0001 不受影響',!v.sel[BANKS.couple[0].findIndex(q=>q.id==='N-0001')])}
// 54 12-28：各自為營法文主詞是 le juge（陽性）：不能有 -t-elle、de le juge 等陰性／錯誤寫法（X-3013 的 elle 是牛）
{const bad=[];BANKS.solo.forEach(b=>b.forEach(q=>{const t=q.fr||'';if(q.id!=='X-3013'&&/juge/.test(t)&&/-elle\b|\belle\b|\bde le juge|(^|\s)[àÀ] le juge/.test(t))bad.push(q.id)}));
 ok('各自為營法文沒有陰性代名詞',!bad.length,bad.slice(0,5));
 const g=(s,id)=>BANKS.solo[s].find(q=>q.id===id).fr;
 ok('抽查：H-2030 -t-il、X-3017 du juge／selon lui、E-0072 nu、E-0085 S\'il',/lave-t-il/.test(g(1,'H-2030'))&&/vie du juge.*selon lui/.test(g(2,'X-3017'))&&/dort-il nu/.test(g(3,'E-0072'))&&/^S'il trouvait/.test(g(3,'E-0085')));
 ok('牛那題不改、組隊版照舊陰性',/que dit-elle/.test(g(2,'X-3013'))&&/lave-t-elle/.test(BANKS.friend[1].find(q=>q.id==='H-2030').fr))}
// 55 12-28：📸 存成圖片：紀錄整理成每題（題目、答案、得分和原因、卡片／場地結果）；名字寫遊戲暱稱；遊戲結束時紀錄頁有按鈕
{fresh('solo');D({type:'cfgSoloN',v:4});D({type:'cfgDone'});for(let i=0;i<4;i++)addBot();D({type:'start'});bots=[];
 S.teams.forEach((t,i)=>{const p=S.players.find(x=>x.id===t.pa);if(p)p.name=['炸雞','小美','阿華','大頭'][i]});
 S.log=[{k:'stage',q:1,s:3,d:{x:'簡單題'}},{k:'field',q:1,s:3,d:{ic:'⛩️',x:'月老廟'}},{k:'q',q:1,s:3,d:{x:'舊題目'}},{k:'swap',q:1,s:3,d:{o:'舊題目',x:'炸雞喜歡貓嗎？'}},
  {k:'card',q:1,s:3,d:{t:'小美',c:'double'}},{k:'ans',q:1,s:3,d:{l:[['小美','喜歡'],[L('judgeShort2')+' 炸雞','喜歡']]}},
  {k:'score',q:1,s:3,d:{l:[['小美',2,5,'（答案得分 +1、✨ 雙倍卡 +1）'],['炸雞',1,4,'（有玩家猜對 +1）']]}},{k:'rev',q:1,s:3,d:{f:'yue',l:[['小美',1]]}}];
 const r=histRec(),it=himgParse(r),q=it.find(x=>x.ans);
 ok('紀錄存的是遊戲暱稱',r.teams.map(t=>t.a).join(',')==='炸雞,小美,阿華,大頭');
 ok('關卡開頭的場地寫在關卡下面',it[0].notes&&it[0].notes.some(x=>/月老廟/.test(x)));
 ok('換題後照換過的題目',q&&q.x==='炸雞喜歡貓嗎？');
 ok('得分和原因對到人（主持人那列去掉前綴也對得到）',q.sc['小美'][0]===2&&/雙倍卡/.test(q.sc['小美'][1])&&q.sc['炸雞'][0]===1);
 ok('卡片和場地結果寫在題目下面',q.ev.some(x=>/小美/.test(x)&&/雙倍卡/.test(x))&&q.ev.some(x=>/月老廟/.test(x)&&/\+1/.test(x)));
 ok('圖片裡不用「我／你」代稱',!JSON.stringify(it).includes(L('youTag')));
 S.phase='final';ok('遊戲結束：紀錄頁有存成圖片',logHTML(true).includes('data-act="histImg"'));
 S.phase='answering';ok('遊戲中：沒有存成圖片',!logHTML(true).includes('data-act="histImg"'))}
// 56 12-28：暫停中可以作答：打字、選人先留在手機上，按繼續後自動送出；暫停中下面那排「⏸ 暫停中」＋「▶ 繼續」，已經送出的人只有「▶ 繼續」
{const now=f=>{const st=global.setTimeout;global.setTimeout=g=>{g();return 0};try{f()}finally{global.setTimeout=st}};
 const as=pid=>{role='host';asPlayer=true;myPid=pid;botView=pid};const back=()=>{asPlayer=false;botView=null;myPid=hostPid()};
 toQ('friend',2,1,[]);while(S.phase!=='answering'&&S.phase!=='final'){if(S.win&&!S.rev)play([]);else if(S.phase==='qconf')D({type:'qcGo'});else break}
 const pb=S.teams[0].pb;S.written=[];S.answers={};
 if(S.phase==='answering'){D({type:'pause'});as(pb);dispatch({type:'answer',text:'義大利麵'});
  ok('組隊困難題：暫停中打字，房主還沒收到',!S.answers[pb]&&(ui.pzq||[]).length===1);
  let P=pview(pb);ok('暫停中：下面那排是 暫停中（不能按）＋繼續，沒有寫好了',/<button class="big full ghost"[^>]*disabled>⏸ 暫停中<\/button><button[^>]*data-act="resume"/.test(P)&&!has(P,'data-act="gDoneBtn"'));
  ok('手機不再有浮著的暫停條',!has(P,'class="pausebar"'));
  as(pb);now(()=>{dispatch({type:'resume'})});back();
  ok('按繼續後自動送出剛才打的',S.answers[pb]==='義大利麵'&&!(ui.pzq||[]).length);
  P=pview(pb);ok('繼續後變回一顆寫好了',has(P,'data-act="gDoneBtn"')&&!has(P,'data-act="resume"'));
  ok('房主畫面暫停時照舊（暫停條）',(D({type:'pause'}),has(hview(),'class="pausebar"')));D({type:'resume'})}
 else ok('組隊困難題：到作答',false,S.phase);
 toQ('solo',4,0,[]);while(S.phase!=='answering'&&S.phase!=='final'){if(S.win&&!S.rev)play([]);else if(S.phase==='qconf')D({type:'qcGo'});else break}
 const pid=S.teams[(S.judge+1)%4].pa,v='t'+((S.judge+2)%4);S.picks={};S.pickLock=[];
 if(S.phase==='answering'){D({type:'pause'});as(pid);dispatch({type:'pick',v});back();
  ok('各自為營普通題：暫停中選人，房主還沒收到',!(S.picks||{})[pid]);
  const P=pview(pid);ok('暫停中：自己手機上看得到選了誰',/data-act="pick"[^>]*>/.test(P)&&(ui.pzq||[]).length===1);
  as(pid);now(()=>{dispatch({type:'resume'})});back();ok('按繼續後自動送出選的人',(S.picks||{})[pid]===v);
  as(pid);dispatch({type:'pickLock'});back();D({type:'pause'});const Q=pview(pid);
  ok('已經送出的人：暫停中只有一顆繼續',has(Q,'data-act="resume"')&&!has(Q,'⏸ 暫停中</button>'));D({type:'resume'});
  ok('繼續後已經送出的人沒有按鈕',!has(pview(pid),'data-act="resume"'))}
 else ok('各自為營普通題：到作答',false,S.phase);
 D({type:'pause'});ui.pzq=[{type:'answer',text:'舊的'}];ui.pzK='別題';now(()=>D({type:'resume'}));ok('換到別題（例如上一步）就不送舊的',!(ui.pzq||[]).length)}
// 57 12-28：📸 圖片裡的自製圖示：競標場的木槌（GavelIco 字型）、獵人的捕獸夾（畫的）不能變成方框或不見
{const r={log:[{k:'stage',q:1,s:3,d:{x:'簡單題'}},{k:'q',q:1,s:3,d:{x:'題目'}},{k:'job',q:1,s:3,d:{t:'小美',j:'hunter',to:'炸雞'}},{k:'bid',q:1,s:3,d:{l:[['炸雞',25]]}},{k:'score',q:1,s:3,d:{l:[['小美',-1,2,'（'+jobPic('hunter')+' 獵人 −1）']]}}],teams:[]};
 const it=himgParse(r).find(x=>x.ans);
 ok('獵人的捕獸夾換成記號（畫圖時換成圖）',it.ev.some(x=>x.includes('\uE0FE'))&&it.sc['小美'][1].includes('\uE0FE'));
 ok('競標場的木槌字在',it.ev.some(x=>x.includes('\uE0B1')));
 ok('畫圖的字型有木槌字型',himgDraw.toString().includes("F='GavelIco,")&&histImgSave.toString().includes("fonts.load('26px GavelIco'"))}
// 58 12-28：遊戲紀錄最下面兩顆一樣寬：左 📄 存成文字檔（灰）、右 📸 存成圖片（粉紅）；上面不再有 📸
{const B=histBtns('cur');
 ok('兩顆在同一排（wzbar 一樣寬）：左文字檔灰、右圖片粉紅',/^<div class="wzbar"[^>]*><button class="big ghost"[^>]*data-act="histTxt"[^>]*>📄 存成文字檔<\/button><button class="big"[^>]*data-act="histImg"[^>]*>📸 存成圖片<\/button><\/div>$/.test(B));
 ok('法文也有',I18N.fr.htxtBtn&&I18N.fr.htxtDone&&I18N.fr.htxtFail);
 const lg=logHTML.toString();ok('遊戲中的紀錄：按鈕在紀錄下面',lg.includes('${list}${ib}')&&lg.includes('list+ib'));
 const hh=histHTML.toString();ok('首頁紀錄：按鈕在紀錄框下面，上面沒有',hh.includes('</section>${histBtns(ui.hist)}')&&!hh.includes('</h2><button'));
 ok('文字檔：UTF-8（BOM）、檔名跟圖片一樣、手機分享電腦下載',histTxtSave.toString().includes("'\\uFEFF'+histTxt(r)")&&histTxtSave.toString().includes("histBase(r)+'.txt'")&&fileOut.toString().includes('isTouch()&&navigator.canShare'));
 ok('文字檔：不執行、不載入紀錄裡的東西（DOMParser）',histTxt.toString().includes('new DOMParser()'))}
// 59 12-29：📊 分享匿名遊玩數據：開關、只有房主記、上一步一起退回、不送名字、自動跑不送
{const keepShare=shareOn;
 delete globalThis.__STT;toQ('solo',4,0,[]);ok('測試模式（沒開測試開關）：不記',!S.stat);
 globalThis.__STT={on:true};shareOn=false;toQ('solo',4,0,[]);ok('開關關掉：不記',!S.stat);shareOn=true;
 toQ('solo',4,0,[]);ok('開關開：記這場，第一題有編號',!!S.stat&&S.stat.qs.length>=1&&/^[ENHX]-\d{4}$|^custom$/.test(S.stat.qs[S.stat.qs.length-1].id));
 ok('手機收不到統計',stateFor(S.teams[1].pa).stat===undefined);
 const n0=S.stat.qs.length;D({type:'undo'});ok('上一步：統計一起退回',!S.stat||S.stat.qs.length<=n0);
 toQ('friend',2,0,[]);const o=stBuild('quit'),js=JSON.stringify(o),nm=S.teams.flatMap((t,i)=>[tn(i),pname(t.pa),pname(t.pb)]).filter(x=>x&&x.length>1);
 ok('整理出來的一筆：沒有名字',o&&!nm.some(x=>js.includes(x)),nm.filter(x=>js.includes(x)));
 ok('組隊：一隊一個座位、有隊數、沒有主持人座位',o.pl.length===2&&o.cfg.nt===2&&o.cfg.m==='friend'&&o.qs.every(q=>q.j===undefined));
 ok('格式：版本、遊戲編號、app、結束方式',o.v===1&&o.gid===S.gid&&o.app===APP_VER&&o.end==='quit');
 stQ(()=>Array.from({length:25},(_,i)=>({gid:'g'+i})));ok('待送最多存 20 筆',stQ().length===20);stQ(()=>[]);
 ok('自動跑的那筆標 bot、不送（後台也拒收）',stFinish.toString().includes('if(T.bot){lrStats.push(o);return}'));
 ok('只放公開金鑰',/ST_KEY='sb_publishable_/.test(stPost.toString()+'ST_KEY=\''+ST_KEY+'\'')&&!/service_role/.test(String(ST_KEY)));
 ok('說明視窗中文、法文都有（12-29 拿掉關閉上面的小字 shareFoot）',['mShare','shareWhy','shareYesL','shareNoL'].every(k=>I18N.zh[k]&&I18N.fr[k])&&!I18N.zh.shareFoot&&!shareModal.toString().includes('shareFoot'));
 delete globalThis.__STT;shareOn=keepShare}
// 60 12-29：統計記錄修正（占卜師成功、無效的卡、搶奪卡最低分自己挑、暫停、觀眾、排序題分數）＋超過 5 人得分頁不放玩家框
{const keepShare=shareOn,keepNow=Date.now;globalThis.__STT={on:true};shareOn=true;
 toQ('solo',4,0,[]);const r=stCur();
 stLog('cardNoEff',{t:tn(1),c:'intel'});ok('翻開但做不到的卡：算出掉，也記無效',S.stat.cd.intel.use===1&&S.stat.cd.intel.nx===1&&r.cards.some(x=>x[0]===1&&x[1]==='intel'&&x[2]===0));
 stLog('card',{t:tn(2),c:'double'});stLog('cardNoEff',{t:tn(2),c:'double'});ok('已發動後被改變：只加無效，不重算出掉',S.stat.cd.double.use===1&&S.stat.cd.double.nx===1);
 const j=S.judge,g=(j+1)%4;r.jobs.push([g,'seer',0]);S.teams.forEach((t,i)=>{t.base=i===g?1:0;t.gained=t.base});S.settle={it:[]};stScore([],[]);
 ok('占卜師用了而且猜對：算成功',S.stat.jb.seer&&S.stat.jb.seer.ok===1&&r.jobs.find(x=>x[1]==='seer')[2]===1);
 ok('每題記答案分和滿分',r.fp===fullPts()&&Array.isArray(r.bs)&&r.bs[j]===null&&r.bs[g]===1);
 S.teams[2].hand=['plus'];S.steal={by:1,to:2,pick:true,free:['plus']};const e0=(S.stat.cd.steal||{}).eff|0;resolveSteal('plus');ok('搶奪卡最低分自己挑：記特殊效果',S.stat.cd.steal.eff===e0+1);
 let t=keepNow();Date.now=()=>t;stTick();const ph0=SX.phK;S.paused=true;stTick();t+=60000;stTick();S.paused=false;stTick();t+=1000;
 const o=stBuild('quit');ok('暫停的 60 秒不算進總時間和階段時間，另記暫停秒數',o.sys.pzs===60&&o.dur<60&&(o.ph[ph0]||0)<60,[o.sys.pzs,o.dur,o.ph[ph0]]);
 Date.now=keepNow;
 ok('觀眾只在開始遊戲後算',/if\(!\['config','lobby'\]\.includes\(S\.phase\)\)try\{const sp=X\.sp=/.test(stTick.toString()));
 toQ('solo',8,0,[]);S.phase='result';S.settle={it:S.teams.map(()=>[])};let H=hview();ok('8 人：得分頁不放玩家框',!H.includes('class="scores"'));
 toQ('solo',4,0,[]);S.phase='result';S.settle={it:S.teams.map(()=>[])};H=hview();ok('4 人：得分頁照舊有玩家框',H.includes('class="scores"'));
 delete globalThis.__STT;shareOn=keepShare}
// 61 12-29：統計再多記（動畫秒數、選牌／翻牌、每張卡實際加扣分、醫生擋下幾分、換題換人打斷了什麼、每關結束分數）
{const keepShare=shareOn,keepNow=Date.now;globalThis.__STT={on:true};shareOn=true;
 toQ('solo',4,0,[]);let t=keepNow();Date.now=()=>t;S.phase='answering';stTick();stAnim(3);t+=5000;S.phase='reveal';stTick();
 ok('階段時間另記播動畫的秒數',SX.ph.answering===5&&SX.pa.answering===3,[SX.ph.answering,SX.pa.answering]);
 S.phase='pre';S.rev=null;const k1=stPK();S.rev={list:[],k:0};const k2=stPK();S.rev=null;ok('出卡前分成選牌和翻牌',k1==='pre'&&k2==='preF');
 S.phase='stageEnd';stTick();ok('每關結束記分數',S.stat.se&&S.stat.se.length===1&&S.stat.se[0].d===ST_DL[S.stage]&&S.stat.se[0].s.length===4);
 const o1=stBuild('quit');ok('送出的一筆有動畫秒數和每關分數',o1.pa&&o1.pa.answering===3&&o1.se&&o1.se.length===1);
 Date.now=keepNow;
 toQ('solo',4,0,[]);let r=stCur();const j=S.judge,a=(j+1)%4,b=(j+2)%4,c=(j+3)%4;S.punish=[{by:b}];S.teams.forEach(x=>{x.base=0;x.gained=0;x.pen=0});S.teams[c].pen=1;S.teams[j].pen=1;
 S.settle={it:S.teams.map((_,i)=>i===a?[{c:'double',d:2}]:i===c?[{c:'punish',d:-1}]:[])};stScore([],[[j,'punish']]);
 ok('每張卡實際加扣分：雙倍、懲罰照出牌的人',r.ce&&r.ce.some(x=>x[0]===a&&x[1]==='double'&&x[2]===a&&x[3]===2)&&r.ce.some(x=>x[0]===b&&x[1]==='punish'&&x[2]===c&&x[3]===-1),r.ce);
 ok('醫生擋下幾分',r.db&&r.db.some(x=>x[0]===j&&x[1]==='punish'&&x[2]===1),r.db);
 toQ('solo',4,0,[]);r=stCur();stLog('card',{t:tn(S.judge),c:'swapQ'});stLog('swap',{});ok('換題卡：記是主持人出的',r.fate==='sw'&&r.sb&&r.sb[0]===S.judge&&r.sb[1]===1,r.sb);
 toQ('solo',4,0,[]);r=stCur();stSPby=a;stLog('cardNoEff',{t:tn(b),c:'double'});stSPby=-1;ok('換人卡害掉的卡：記誰的換人卡、害到誰的哪張',r.spk&&r.spk[0][0]===a&&r.spk[0][1]===b&&r.spk[0][2]==='double');
 ok('翻到換人卡時才記',/stSPby=it\.t/.test(blOk.toString())&&/stSPby=-1/.test(blOk.toString()));
 delete globalThis.__STT;shareOn=keepShare}
// 62 12-29：各自為營房主畫面主持人判之前不亮「答錯」；統計記遊戲節奏（翻牌的移動、翻牌和停頓）
{const keepShare=shareOn;globalThis.__STT={on:true};shareOn=true;
 toQ('solo',4,1,[]);S.phase='reveal';S.jShown=true;S.judged={};S.teams.forEach(t=>{t.base=0});const g=(S.judge+1)%4;
 let H=soloPanelHTML(true);ok('主持人還沒判：房主畫面不亮答錯',!/opt vn on/.test(H));
 S.judged[g]=true;H=soloPanelHTML(true);ok('判了答錯：亮紅色',(H.match(/opt vn on/g)||[]).length===1);
 fxEnd=0;S.rev={kind:'pre',list:[{t:0,c:'plus',r:null}],k:0,wl:800,ask:null};S.phase='pre';SX.pc={};revTick(500);ok('翻牌倒數算遊戲節奏',SX.pc.preF===500,SX.pc);
 S.rev.ask={left:15000};revTick(500);ok('等人選目標不算遊戲節奏',SX.pc.preF===500);S.rev=null;
 const o=stBuild('quit');ok('送出的一筆有遊戲節奏秒數',o.pc&&o.pc.preF===0.5,o.pc);
 delete globalThis.__STT;shareOn=keepShare}
// 63 12-29：遊戲節奏也算自動倒數（確認題目、各自為營公布場地／抽到的卡／關卡結束；關卡開頭不算）；記逐項給分的題目
{const keepShare=shareOn,keepPN=performance.now;globalThis.__STT={on:true};shareOn=true;
 toQ('solo',4,1,[]);fxEnd=0;SX.pc={};S.phase='qconf';S.wleft=3000;let t=1e6;performance.now=()=>t;lastT=t;t+=500;mainTick();ok('確認題目倒數算遊戲節奏',SX.pc.qconf===500,SX.pc);
 S.phase='stageIntro';S.autoK=null;t+=500;mainTick();ok('關卡開頭不算遊戲節奏',!SX.pc.stageIntro,SX.pc);
 S.phase='field';S.autoK=null;t+=500;mainTick();ok('公布場地倒數算遊戲節奏',SX.pc.field>0,SX.pc);
 performance.now=keepPN;
 const cq=curQ();const e0=cq.each;cq.each=true;const nr=stNewQ();ok('逐項給分的題目記 ea',nr.ea===1);cq.each=e0;
 delete globalThis.__STT;shareOn=keepShare}
// 64 12-29：選職業兩欄小卡（使用者選方案 A）
{ok('選職業卡片用 jobgrid（兩欄小卡）',/deckgrid jobgrid/.test(jobPickHTML.toString())&&/\.deckgrid\.jobgrid \.pcard \.cc\{display:none\}/.test(SRC))}
// 65 12-29：測試場標記（?mpptest=1 或 __MPPTEST）：統計多送 tst:1；平常不送；不送玩家名字
{const keepShare=shareOn;globalThis.__STT={on:true};shareOn=true;
 toQ('solo',4,0,[]);let o=stBuild('quit');ok('平常不帶測試標記',!o.tst,o.tst);
 globalThis.__MPPTEST=true;toQ('solo',4,0,[]);o=stBuild('quit');ok('測試模式帶 tst:1',o.tst===1,o.tst);
 const js=JSON.stringify(o),nm=S.teams.map(t=>pname(t.pa)).filter(x=>x&&x.length>1);ok('測試標記也不送玩家名字',!nm.some(n=>js.includes(n)),nm);
 delete globalThis.__MPPTEST;delete globalThis.__STT;shareOn=keepShare}
// 66 12-29：人數和題數不是倍數的提醒：這場有換人卡就不顯示；沒開卡片、或換人卡 0 張才顯示
{fresh('solo');const NN=[3,4,5,6,7].find(n=>{S.cfg.soloN=n;return fairFix(n)});const C=S.cfg.cards;
 C.on=false;ok('沒開卡片：有提醒',fairHTML(NN)!=='');
 C.on=true;C.n.swapP=3;ok('有換人卡：沒有提醒',fairHTML(NN)==='');
 C.n.swapP=0;ok('卡片開著但換人卡 0 張：有提醒',fairHTML(NN)!=='')}
// 67 12-29：首頁規則頁分成各自為營／組隊兩頁，卡片、場地、職業全部列出，不受這場模式影響
{role=null;S=null;ui.rTab='solo';let R=rulesHTML();ok('首頁：有兩個分頁、S 還原',R.includes('data-act="rTab"')&&S===null);
 ok('各自為營頁：換人卡、調查局、職業、主持人輪流，沒有大風吹卡',R.includes('換人卡')&&R.includes('調查局')&&R.includes('醫生')&&R.includes('主持人照座位輪流')&&!R.includes('大風吹卡')&&!R.includes('比手畫腳卡'));
 ok('場地寫難度限制、職訓局沒有「；，」、標題寫（選用）',R.includes('只在困難、專家題出現')&&!R.includes('；，')&&R.includes('卡片效果（選用）'));
 ok('結算 ② 有國稅局、主持人得分寫清楚',R.includes('脫口秀、國稅局')&&R.includes('固定是簡單 1、普通 2、困難 3、專家 4 分'));
 ui.rTab='team';R=rulesHTML();ok('組隊頁：大風吹卡、比手畫腳卡、被猜者／猜題者，沒有換人卡、調查局',R.includes('大風吹卡')&&R.includes('比手畫腳卡')&&R.includes('一人是被猜者')&&!R.includes('換人卡')&&!R.includes('調查局')&&S===null);
 ok('組隊頁困難題由房主判斷、抽題目寫房主',R.includes('由房主判斷')&&R.includes('房主抽題目'));
 fresh('solo');S.cfg.cards.on=false;ui.rTab=null;R=rulesHTML();ok('房間設置沒開卡片：照樣列出所有卡片、預設各自為營頁',R.includes('換人卡')&&R.includes('搶奪卡')&&R.includes('seg on" style="flex:1" data-act="rTab" data-mode="solo"')&&S.cfg.cards.on===false);
 ok('首頁分頁法文沒有中文',(()=>{LANG='fr';ui.rTab='team';const h=rulesHTML();LANG='zh';return !/[\u4e00-\u9fff]/.test(h.replace(/<[^>]*>/g,''))})())}
// 68 離開畫面：回來才顯示（0.2_15 拿掉即時顯示）
{const PD=(pid,a)=>dispatch({...a,pid},true);toQ('solo',4,3,[]);if(S.phase!=='answering')D({type:'startAnswer'});const a=S.teams[(S.judge+1)%4].pa;
 const b4=JSON.stringify(S);PD(a,{type:'awayOn'});ok('舊版手機送「離開了」：不理',JSON.stringify(S)===b4);tick(5000);ok('離開的當下什麼都不顯示',!hview().includes('離開畫面')&&!hview().includes('awaytag'));
 PD(a,{type:'away',sec:6});ok('回來：跳警報、寫離開 6 秒',S.away[a]===6&&S.anim&&S.anim.k==='away'&&S.anim.sec===6);
 ok('即時顯示的程式和文字都拿掉',!SRC.includes('awayNow')&&!SRC.includes('awayOn')&&!zh.awayNow&&!fr.awayNow)}
// 68b 翻卡時看題目、抽題動畫照字數（0.2_16）
{toQ('solo',4,1,[]);const a=S.teams[(S.judge+1)%4],b=S.teams[(S.judge+2)%4],ia=S.teams.indexOf(a),ib=S.teams.indexOf(b);
 S.phase='pre';S.anim=null;S.cardsOn=true;ok('還沒翻卡：沒有看題目',!pview(a.pa).includes('data-act="qvOpen"'));
 openWindow('pre');S.win.sel=S.teams.map(()=>'no');S.win.done=S.teams.map(()=>true);S.rev={kind:'pre',list:[{t:ia,c:'plus',r:null,why:''},{t:ib,c:'steal',r:null,why:''}],k:0,wl:800,ask:null,note:null};
 ok('翻卡中：手機有看題目',pview(a.pa).includes('data-act="qvOpen"'));ok('房主畫面沒有',!hview().includes('data-act="qvOpen"'));
 S.steal={by:ib,to:ia,pick:false};ok('被搶要選牌的人：沒有看題目',!pview(a.pa).includes('data-act="qvOpen"'));S.steal=null;
 ok('抽題動畫：12 字不加、13 字加 1 秒、23 字加 2 秒',[12,13,22,23].map(n=>drawMore({zh:'字'.repeat(n)})).join()==='0,1,1,2');S.rev=S.win=null}
// 68c 國稅局紀錄：沒扣到分時不能寫「沒有人加分」；真的走一次記錄（0.2_17）
{toQ('solo',4,0,[]);const T=S.teams,rec=(tx,its)=>{S.log=[];S.taxT=tx;S.settle={it:T.map((_,i)=>its[i]||[])};fieldLogs('tax');return noTag(logListHTML(S.log))};
 const a=rec(-1,{}),b=rec(1,{}),c=rec(1,{1:[{f:'tax',d:-1}]});
 ok('沒人領先 2 分：沒有人被查稅',a.includes('這題沒有人被查稅')&&!a.includes('加分'),a);ok('查了但猜對或被醫生擋下：查誰，沒有扣分',b.includes('查 '+tn(1)+'，沒有扣分')&&!b.includes('沒有人加分'),b);ok('扣到分：−1',c.includes(tn(1)+' −1'),c);
 S.settle={it:T.map(()=>[])};S.log=[];fieldLogs('rev');ok('逆轉山丘照舊寫沒有人加分',noTag(logListHTML(S.log)).includes('沒有人加分'));S.log=[];S.settle=null}
// 69 12-29：房間設置的預計遊玩時間、統計多記每題時間 qt 和預計時間 cfg.est
{fresh('solo');D({type:'cfgSoloN',v:8});[0,1,2,3].forEach(s=>{S.cfg.st[s].on=true;S.cfg.st[s].count=3;S.cfg.st[s].countAuto=false});S.cfg.cards.on=false;S.cfg.fields.on=false;S.cfg.jobs={on:false};
 ok('各難度 3 題、都不開：21 分鐘',estSec()===1260&&estHTML().includes('約 21 分鐘'),estSec());ok('房主畫面在設定完成上面',(()=>{ui.wzSub=null;const h=hview(),i=h.indexOf('預計遊玩時間');return i>0&&i<h.indexOf('data-act="cfgDone"')})());
 S.cfg.cards.on=true;S.cfg.fields.on=true;S.cfg.jobs={on:true};ok('卡片＋場地＋職業都開：33 分鐘',fieldSel().length>0&&estSec()===1980&&estHTML().includes('約 33 分鐘'),estSec());
 S.cfg.st[2].on=false;ok('關掉一關會重算',estSec()===1980-3*(150+60));ok('法文有預計時間',!!fr.estT&&!/[\u4e00-\u9fff]/.test(fr.estT));
 S.cfg.st[2].on=true;
 // 12-31：總人數比 8 人每少 1 人，每題 -5 秒，最多 -20 秒（卡片、場地、職業加的不扣）
 D({type:'cfgSoloN',v:6});[0,1,2,3].forEach(s=>S.cfg.st[s].count=3);ok('6 人：每題 -10 秒',estSec()===1980-12*10,estSec());
 D({type:'cfgSoloN',v:4});[0,1,2,3].forEach(s=>S.cfg.st[s].count=5);ok('4 人 20 題全開：約 48 分鐘（最多 -20 秒）',estSec()===2900&&estHTML().includes('約 48 分鐘'),estSec());
 D({type:'cfgSoloN',v:3});[0,1,2,3].forEach(s=>S.cfg.st[s].count=5);ok('3 人也最多 -20 秒',estSec()===2900,estSec());
 D({type:'cfgMode',mode:'friend'});S.cfg.cards.on=true;S.cfg.fields.on=true;S.cfg.jobs={on:true};D({type:'cfgTeams',v:3});[0,1,2,3].forEach(s=>S.cfg.st[s].count=3);ok('組隊 3 隊＝6 人：每題 -10 秒',cfgHeads()===6&&estSec()===1980-12*10,[cfgHeads(),estSec()]);
 D({type:'cfgTeams',v:4});[0,1,2,3].forEach(s=>S.cfg.st[s].count=3);ok('組隊 4 隊＝8 人：不扣',estSec()===1980,estSec())}
{const keepShare=shareOn,keepNow=Date.now;globalThis.__STT={on:true};shareOn=true;let t=keepNow();Date.now=()=>t;
 toQ('solo',4,0,[]);ok('開始遊戲時記下預計時間',S.stat.est>0&&S.stat.est===estSec(),[S.stat.est]);const r=stCur();stTick();
 t+=20000;S.paused=true;stTick();t+=10000;S.paused=false;stTick();t+=10000;stLog('swap',{});const n=stCur();ok('換題：新的一題接著算',n!==r&&n._q0===r._q0);
 t+=5000;stLog('q',{});ok('下一題抽出：前一題時間扣掉暫停',n.qt===35&&r.qt==null,[n.qt,r.qt]);const m=stCur();t+=7000;stSE();ok('這關結束：最後一題算到這裡',m.qt===7,[m.qt]);t+=9000;
 const o=stBuild('quit');ok('送出的資料有 qt 和 cfg.est、沒有暫存欄位',o.qs.some(q=>q.qt===35)&&o.qs.every(q=>q.fate==='ok'||q.qt==null)&&o.cfg.est===S.stat.est&&!JSON.stringify(o).includes('_q0'));
 Date.now=keepNow;delete globalThis.__STT;shareOn=keepShare}
// 70 12-30：挑戰清單不列場地；桌遊、派對進專家題前最低分再多抽 1 張；手機收得到超過 12 筆抽牌紀錄
{fresh('solo');D({type:'cfgSoloN',v:8});D({type:'modeUse',mode:'adv'});S.cfg.fields.on=true;D({type:'cfgDone'});for(let i=0;i<8;i++)addBot();D({type:'start'});bots=[];
 const m=mapHTML(null).replace(/<[^>]+>/g,' ');ok('挑戰清單沒有場地行',S.fieldsOn&&!m.includes('場地：'));ok('專家題前寫最低分再多抽',m.includes('每人抽 1 張，最低分再多抽 1 張')&&m.indexOf('最低分再多抽')<m.indexOf('專家題'));
 S.stage=1;S.teams.forEach(t=>{t.score=0;t.hand=[]});stageEndDraws();ok('8 人同分：每人 1 張＋最低分 1 張＝16 筆',S.draws.length===16,S.draws.length);
 ok('手機收到全部 16 筆',cleanState(JSON.parse(JSON.stringify(S))).draws.length===16)}
// 71 12-30：首頁 logo 會動；更多打開的每一層在提早 return 的畫法也要畫出來
{ok('首頁 logo 會動、其他不動',LOGO(100,1).includes('lgan-p')&&!LOGO(40).includes('lgan')&&LOGO(40).includes('<polyline'));
 fresh('solo');D({type:'cfgSoloN',v:4});D({type:'cfgDone'});ui.morePage=true;ui.rules=true;let h=moreOv();ok('更多＋規則一起畫',h.includes('data-act="rulesClose"')||h.includes('rulesClose'));ui.rules=false;ui.shareInfo=true;h=moreOv();ok('更多＋分享說明一起畫',h.includes('shareInfoClose'));ui.shareInfo=false;ui.morePage=false;
 const src=renderStage.toString()+renderClient.toString();ok('提早 return 的畫法都用 moreOv',!/moreFullHTML\(\)\+profModal/.test(src)&&(src.match(/moreOv\(\)/g)||[]).length>=2)}
// 72 12-30：醫生動畫痊癒提早到 1.6 秒（多停 0.5 秒）；防連點只擋新畫面出現 0.4 秒內；房主手機宣誓跟玩家手機一樣
{ok('醫生：痊癒 1.6 秒出現、−1 碎掉 1.45 秒',SRC.includes('.dcok{color:#3ddc84;font-size:clamp(22px,3.8vw,34px);font-weight:900;opacity:0;animation:pop2 .4s 1.6s both}')&&SRC.includes('(1.45+k*.02)')&&SRC.includes('animation:dcL .7s'));
 ok('醫生：前段沒有超過 1.6 秒的舊時間',!/dcsy\{[^}]*1\.95s/.test(SRC)&&!/dcshot\{[^}]*2\.05s/.test(SRC)&&!SRC.includes('setTimeout(()=>beep(300,.08),T(1950))'));
 ok('防連點只擋新畫面出現 0.4 秒內',SRC.includes('now-lastCtrlAt<700&&lastPhaseAt>=lastCtrlAt&&now-lastPhaseAt<400'));
 ok('放開後不是馬上重畫（等點擊）',!SRC.includes("addEventListener('pointerup',()=>setTimeout(ptrUp,0)")&&SRC.includes('ptrUp();/* 點擊已經收到'));
 for(const m of ['solo','friend']){fresh(m);if(m==='solo')D({type:'cfgSoloN',v:4});D({type:'cfgDone'});for(let i=0;i<(m==='solo'?4:4);i++)addBot();D({type:'start'});bots=[];if(S.phase==='intro')D({type:S.solo?'ordDone':'oath'});if(S.phase==='intro')D({type:'oath'});
  const ph=S.phase;global.innerWidth=390;let h=hview();ok(m+' 房主手機宣誓：上面一條＋大字框',ph==='oath'&&h.includes('sstrip')&&h.includes('oath phone')&&!h.includes('<h1 class="title">'),ph);
  global.innerWidth=1280;h=hview();ok(m+' 房主電腦宣誓照舊',h.includes('<h1 class="title">')&&!h.includes('oath phone'));delete global.innerWidth}}
// 73 12-30：出卡 20 秒、開局選職業 60 秒、職訓局重選照舊 30 秒；解碼 App 有自己的版本號
{ok('出卡時間 25 秒',CARD_MS===25000);ok('選職業 60 秒、職訓局 60 秒（分開設）',JOB_MS===60000&&JOB_RE_MS===60000&&SRC.includes('JOB_MS=60000,JOB_RE_MS=60000'));
 S.teams=S.teams||[];jobPickStart(false,'map');ok('開局選職業倒數 60 秒',S.wleft===60000);jobPickStart(true,'field');ok('職訓局重選倒數 60 秒',S.wleft===60000);
 ok('規則頁寫 25 秒（中法）',I18N.zh.rF2d.startsWith('25 秒')&&I18N.zh.rF2d_S.startsWith('25 秒')&&I18N.fr.rF2d.startsWith('En 25 s')&&I18N.fr.rF2d_S.startsWith('En 25 s'));
 const DEC=(()=>{const P=require('path'),F=require('fs');for(const d of [P.join(__dirname,'..','..'),P.join(__dirname,'..'),process.cwd(),P.join(process.cwd(),'..')]){const f=P.join(d,'mpp_stats_decoder.html');if(F.existsSync(f))return F.readFileSync(f,'utf8')}return ''})();
 const dv=(DEC.match(/const DEC_VER='(d_\d+)'/)||[])[1];ok('解碼 App 有版本號、清單最後一筆就是它',!!dv&&DEC.includes(`["${dv}","`)&&DEC.lastIndexOf(`["${dv}","`)>DEC.lastIndexOf('["d_1","'),dv);
 ok('解碼 App 版本清單有遊戲目前版本',DEC.includes(`["${APP_VER}",`))}
// 74 12-30：手機職業介紹顯示其他人的職業小卡；選職業、職業介紹寫「共 n 次」，用卡的地方寫「剩 n 次」
{for(const [m,n] of [['solo',8],['friend',4]]){toPick(m,n);S.jpick.sel=S.jpick.sel.map((v,i)=>JOB_KEYS[i%7]);D({type:'jobEnd'});
  ok(m+' 到職業介紹',S.phase==='jobIntro',S.phase);const pid=S.teams[0].pa,h=pview(pid),cards=(h.match(/class="pcard tapview"/g)||[]).length;
  ok(m+' 手機：自己＋其他人全部小卡',cards===S.teams.length&&h.includes(L(S.solo?'jobOthers':'jobOthersT'))&&h.includes('deckgrid jobgrid'),cards);
  ok(m+' 手機：其他人的名字都有',S.teams.every((t,i)=>i===0||h.includes(esc(tn(i)))));
  ok(m+' 手機、房主寫共 n 次不寫剩',h.includes('共 ')&&!h.includes('剩 ')&&hview().includes('共 ')&&!hview().includes('剩 '))}
 toPick('solo',4);let h=pview(S.teams[0].pa);ok('選職業寫共 n 次',h.includes('共 ')&&!h.includes('剩 '));
 ok('用卡的地方寫剩 n 次',cardFace('job',0).includes('剩 ')||!JOBS[S.teams[0].job]);S.teams[0].job='gam';S.teams[0].jobN=2;ok('手牌職業卡：剩 2 次',cardFace('job',0).includes('剩 2 次'));
 ok('共 n 次中法都有',I18N.zh.jobTot&&I18N.fr.jobTot&&I18N.zh.jobOthers&&I18N.fr.jobOthers&&I18N.zh.jobOthersT&&I18N.fr.jobOthersT)}
// §75 逆轉山丘（12-30 雲端藍字）：改名、看這題開始時的最低分、說明照模式；占卜師說明；職業介紹卡片一樣高
{fresh('friend');ok('逆轉山丘改名',fnm('rev')==='逆轉山丘'&&!SRC.includes("'逆轉之丘'"));ok('組隊說明寫你們、這題開始時',fds('rev').includes('這題開始時最低分')&&fds('rev').includes('只有你們最低'));
 fresh('solo');ok('各自為營說明寫你',fds('rev').includes('只有你最低')&&!fds('rev').includes('你們'));LANG='fr';ok('法文說明改成開始時',fds('rev').includes('au début de la question'));LANG='zh';
 ok('計分用這題開始時的分數',SRC.includes('Math.min(...s0)'));ok('規則頁最低分改寫：逆轉山丘看答題前（0.2_09）',zh.rLowF.includes('答題前')&&fr.rLowF.includes('avant de répondre'));
 ok('占卜師標籤：作答時用、不佔出牌（中法，0.2_09）',zh.jtSeer.includes('不佔出牌')&&fr.jtSeer.includes('en plus'));
 toQ('solo',6,0,[]);S.phase='jobIntro';const h=pview(S.teams[0].pa),hh=hview();ok('職業介紹卡片一樣高（手機、房主）',h.includes('grid-auto-rows:1fr')&&hh.includes('grid-auto-rows:1fr'))}
// §76 我的玩法音樂：🎤 錄音、📚 我存過的音樂（同一首只存一份）、新玩法帶入最近修改的玩法的音樂（12-30）
{fresh('friend');D({type:'custNew',mode:'normal',v:'friend'});const ci=S.cfg.cust;mlibSave({v:1,a:[{id:'mA',nm:'生日快樂.mp3',sz:100,t:1},{id:'mB',nm:'拍手.m4a',sz:200,t:2}]});
 musSetSlot(ci,'ok','mA','生日快樂.mp3');ui.wzSub='mus_ok';let h=hview();ok('音樂頁第一層：什麼時候播、目前、試聽、換一首、不放',has(h,zh.musWhen_ok)&&has(h,'生日快樂.mp3')&&has(h,'data-act="musTry"')&&has(h,'data-mode="muschg_ok"')&&has(h,'data-act="musOff"')&&!has(h,'data-act="musRec"')&&!has(h,'data-act="musUse"'));
 ui.wzSub='muschg_ok';h=hview();ok('換一首：選新的一首、錄音、我存過的音樂 2 首',has(h,'data-act="musPick"')&&has(h,'data-act="musRec"')&&has(h,'data-mode="muslst_ok"')&&has(h,'2 首'));
 ui.wzStack=['mus','mus_ok','muschg_ok'];ui.wzSub='muslst_ok';h=hview();ok('我存過的音樂：有整理',has(h,'data-mode="muslib"'));
 ok('目前那首寫 ✓ 目前，別首可以用這首',has(h,'✓ '+zh.musCur)&&has(h,'data-act="musUse" data-mode="ok" data-pid="mB"'));
 handleLocal({type:'musUse',mode:'ok',pid:'mB'});ok('點用這首就換，回到第一層、返回是音樂',musOf(modeStore().c[ci],'ok').id==='mB'&&ui.wzSub==='mus_ok'&&ui.wzStack.join()==='mus',ui.wzSub+ui.wzStack);
 handleLocal({type:'musOff',mode:'ok'});ok('不放音樂：檔案還在清單',!musOf(modeStore().c[ci],'ok')&&mlib().a.length===2);
 musSetSlot(ci,'no','mB','拍手.m4a');D({type:'custNew',mode:'normal',v:'friend'});const c2=S.cfg.cust;ok('新玩法帶入最近修改的玩法的音樂',c2!==ci&&musOf(modeStore().c[c2],'no')&&musOf(modeStore().c[c2],'no').id==='mB');
 ok('同一首兩個玩法用，只存一份',mlib().a.filter(e=>e.id==='mB').length===1&&mlibUsed('mB')===2);
 ui.wzSub='muslib';h=hview();ok('整理頁寫幾個玩法在用',has(h,zh.musInUse.replace('{n}','2')));
 handleLocal({type:'musLibDelAsk',pid:'mB'});ok('刪除先跳確認框、寫有幾個玩法在用',ui.ask&&ui.ask.msg.includes(zh.musDelUsed.replace('{n}','2')));ui.ask=null;
 handleLocal({type:'musLibDel',pid:'mB',__ok:true});ok('刪掉後清單和玩法都沒有這首',!mlib().a.some(e=>e.id==='mB')&&!musOf(modeStore().c[c2],'no')&&!musOf(modeStore().c[ci],'no'));
 ok('刪玩法不刪音樂（程式不再呼叫 musDel）',!/case'custDel':if\(a\.__ok\)\{\{const sl/.test(SRC));
 ok('錄音最多 10 秒、離開頁面不存',REC_MS===10000&&SRC.includes("recMR&&!document.querySelector('[data-act=\"musRecStop\"]'))recStop(true)"));
 ok('錄音和音樂庫字串中法都有',['musPickNew','musRec','musRecing','musRecStop','musRecNm','musLib','musUse','musLibNone','musLibMng','musDelBtn','musInUse','musDelQ','musDelUsed','musMicNo','musRecNo'].every(k=>zh[k]&&fr[k]));ui.wzSub=null}
// §77 試聽播完按鈕變回「▶ 試聽」：播放器只在 musNewEl 建，建的時候就掛 ended（12-30：第一次點畫面解鎖時建的沒掛）
{ok('播放器只有一個地方建、都掛播完',(SRC.match(/new Audio\(\)/g)||[]).length===1&&SRC.includes("function musNewEl(){const el=new Audio();el.addEventListener('ended'")&&SRC.includes('musEl=musNewEl();musEl.src=')&&SRC.includes('if(!musEl)musEl=musNewEl();'))}
// §78 等候室難度格子：lobbySum().st 照 STAGES 順序，slInfo 要換成第幾個讀（12-30：基本模式原本顯示普通／困難／專家）
{for(const [p,ex] of [['basic',[3,0,1]],['normal',[3,0,1,2]],['adv',[3,0,1,2]]]){fresh('friend');D({type:'cfgPreset',mode:p});const ls=lobbySum(),h=slInfo(),shown=STAGES.filter(k=>h.includes('<b>'+sn(k)+'</b>'));
 ok(p+' 等候室顯示的難度跟實際出的一樣',JSON.stringify(shown)===JSON.stringify(STAGES.filter(k=>S.cfg.st[k].on&&ls.st[STAGES.indexOf(k)]>0))&&ex.every(k=>shown.includes(k))&&(p!=='basic'||!shown.includes(2)),shown.map(sn));
 ok(p+' 每關題數對得上',STAGES.every(k=>!S.cfg.st[k].on||h.includes('<b>'+sn(k)+'</b><span>×'+Math.min(S.cfg.st[k].count,cfgAvail(k))+'</span>')))}}
// §79 翻牌只轉一次：等待中用正的延遲（原本寫成 --500ms 被忽略，先翻一次、重畫又翻一次）；電腦上手牌滾輪、拖曳；重畫保留手牌位置（12-30）
{for(const k in flipT)delete flipT[k];const h1=flipFace('kk','plus',null,0);ok('還沒輪到的牌：延遲是正的、不會寫成 --',/animation-delay:(4\d\d|500)ms/.test(h1)&&!h1.includes('animation-delay:--'),h1.match(/animation-delay:[^;"]*/)[0]);
 flipT.kk=Date.now()-300;ok('翻到一半重畫：延遲是負的（接著播）',/animation-delay:-3\d\dms/.test(flipFace('kk','plus',null,0)));
 ok('手牌滾輪、拖曳、拖過不算點、重畫保留位置',SRC.includes("document.addEventListener('wheel',e=>{const h=e.target&&e.target.closest&&e.target.closest('.hand')")&&SRC.includes('hDragged&&Date.now()-hDragged<400')&&SRC.includes('hSL=hOld.map(h=>h.scrollLeft)')&&SRC.includes('if(hSL[i])h.scrollLeft=hSL[i]'))}
// §80 立體 emoji（12-31）：畫面寫好後換成 emo/ 的圖；說好用字的不換；圖片載不到換回字；更多頁有授權說明
{const EL=EMO_LIST.split(' ');ok('emoji 清單沒有說好用字的符號',!['☑','✖','↩','↔','♂','♀'].some(c=>EL.includes(c)));
 ok('有跑步女生這種組合字（要整個換）',EL.includes('🏃\u200D♀'));
 ok('cjkWrap 第一步換圖、比賽動畫和測試列也換',SRC.includes('function cjkWrap(root){emoImg(root);')&&SRC.includes("</svg></div>`;emoImg($('#fx'));")&&SRC.includes('el.innerHTML=tb;el._h=tb;emoImg(el)}'));
 ok('下拉選單、輸入框、svg 不換',SRC.includes("/^(TEXTAREA|INPUT|SCRIPT|STYLE|OPTION|SELECT|TITLE)$/.test(p.tagName)||p.closest('svg,[contenteditable]'))return NodeFilter.FILTER_REJECT;emoRe.lastIndex=0"));
 ok('圖片載不到換回原本的字',SRC.includes("t.classList.contains('emo'))try{t.replaceWith(document.createTextNode(t.alt))"));
 ok('沒有真的網頁時不會出錯',(()=>{try{emoImg({});return true}catch(e){return false}})());
 ok('更多頁有授權說明',verHTML().includes(L('emoCredit')))}
// §81 12-31：排序題情報卡、占卜師取字拿掉 ①②③；首頁縮小；題目文字
{ok('排序題：情報卡第一個字是「火」',Array.from(ansCore('① 火鍋 ② 拉麵 ③ 燒肉'))[0]==='火');ok('排序題：占卜師最後一個字是「肉」',Array.from(ansCore('① 火鍋 ② 拉麵 ③ 燒肉')).pop()==='肉');
 ok('一般答案照舊、頭尾標點不算',Array.from(ansCore('「珍珠奶茶」！'))[0]==='珍'&&Array.from(ansCore('「珍珠奶茶」！')).pop()==='茶');
 ok('首頁四格圖示 48px',SRC.includes('.lcard .lic{width:48px;height:48px;'));ok('有繼續遊戲格時 logo 縮小',SRC.includes('LOGO(res?60:100,1)'));
 const all=[].concat(...['solo','friend','couple'].map(m=>[].concat(...[0,1,2,3].map(s=>BANKS[m][s]||[]))));
 ok('題目不再寫 ±',!all.some(q=>/±/.test(q.zh+(q.me||'')+(q.fr||'')+(q.mefr||''))),all.filter(q=>/±/.test(q.zh+(q.me||''))).map(q=>q.zh));
 ok('「我」版本不寫「你」借錢',!all.some(q=>/跟你借/.test(q.me||'')));
 ok('幽默題寫覺得自己',all.some(q=>q.zh==='被猜者覺得自己幽默嗎？')&&all.some(q=>q.me==='我覺得自己幽默嗎？')&&!all.some(q=>q.me==='我幽默嗎？'))}
// §82 12-31：困難、專家題猜題者送出後可以修改答案；學校、脫口秀改成視窗
{const PD=(pid,a)=>dispatch({...a,pid},true);toQ('solo',4,1,[]);play([]);if(S.phase!=='answering')D({type:'startAnswer'});
 const jp=S.teams[S.judge].pa,gs=answerers();PD(jp,{type:'judgeDone',text:'貓'});
 PD(gs[0],{type:'ansDone',text:'狗'});ok('送出後在已送出名單',S.done2.includes(gs[0])&&S.phase==='answering');
 PD(gs[0],{type:'ansEdit'});ok('按修改：可以重寫，原本的答案還在',!S.done2.includes(gs[0])&&S.answers[gs[0]]==='狗');
 PD(gs[0],{type:'ansDone',text:'兔子'});ok('改完再送出：答案換成新的',S.done2.includes(gs[0])&&S.answers[gs[0]]==='兔子');
 ok('主持人不能改',PD(jp,{type:'ansEdit'})===false||!S.done2.includes(jp));
 asPlayer=true;myPid=gs[0];me=slotOf(gs[0]).team;render();const h=appEl.innerHTML;ok('手機：答案框可以點、寫「點答案可以修改」',h.includes('data-act="ansEdit"')&&h.includes(L('ansLockedEdit'))&&h.includes(L('ansEditBtn')));
 S.timeUp=true;render();ok('倒數結束：不能改、照舊寫已送出',!appEl.innerHTML.includes('data-act="ansEdit"')&&appEl.innerHTML.includes(L('ansLocked')));PD(gs[0],{type:'ansEdit'});ok('倒數結束送修改：不理',S.done2.includes(gs[0]));
 asPlayer=false;myPid=hostPid();ok('法文有修改文字',!!fr.ansLockedEdit&&!!fr.ansEditBtn&&!!fr.fSchoolHow&&!!fr.fSchoolHowT)}
{const PD=(pid,a)=>dispatch({...a,pid},true);toQ('friend',3,1,[]);play([]);if(S.phase!=='answering')D({type:'startAnswer'});
 S.teams.forEach(t=>PD(t.pb,{type:'written',text:'貓'}));if(!jReady())S.teams.forEach(t=>{if(t.pb){S.answers[t.pb]='貓';S.written=(S.written||[]).concat(t.pb)}});
 const t0=S.teams[0];PD(t0.pa,{type:'ansDone',text:'狗'});S.bidT={[t0.pa]:500};PD(t0.pa,{type:'ansEdit'});ok('組隊猜題者可以改；競標場送出時間重算',!S.done2.includes(t0.pa)&&S.bidT[t0.pa]==null);
 const d0=JSON.stringify(S.done2||[]);PD(t0.pb,{type:'ansEdit'});ok('被猜者不能用修改',JSON.stringify(S.done2||[])===d0&&!answerers().includes(t0.pb))}
// §83 12-31：手機出卡 C 版：視窗自動打開、可以關閉（不算決定）、卡片欄紅色 !、決定後寫「決定好了」＋重選
{toQ('solo',4,0,[]);const T=S.teams[1];T.hand=['double','plus'];if(S.phase!=='pre'||!S.win){openWindow('pre')}S.teams[2].hand=['plus'];S.win.can=S.teams.map((_,i)=>i===1||i===2);S.win.done=S.teams.map((_,i)=>i!==1&&i!==2);/* 第 3 位還沒決定：不會馬上翻牌 */S.win.sel=S.teams.map(()=>null);
 asPlayer=true;myPid=T.pa;me=1;ui.sheet=null;ui.autoKey=null;const R=()=>{render();return appEl.innerHTML},open=h=>h.includes('id="blsheet"');let h=R();
 ok('選卡中：視窗自動打開，沒有標題，有手牌、關閉、不出',open(h)&&/id="blsheet"[\s\S]*class="hand"/.test(h)&&!h.includes(L('blPickT'))&&h.includes('data-act="sheetClose"')&&h.includes(L('blNo')));
 ok('選卡中：題目還在、不顯示還在決定、卡片欄有紅色 !',h.includes('cqtext')&&!h.includes(L('blWaitLab'))&&h.includes('tabbang'));
 handleLocal({type:'sheetClose'});h=R();ok('按關閉：收起來、不算決定、紅色 ! 還在',!open(h)&&S.win.sel[1]==null&&h.includes('tabbang')&&!h.includes(L('blDecided')));
 h=R();ok('關閉後重畫不會自己又打開',!open(h));
 handleLocal({type:'sheet',mode:'cards'});h=R();ok('點卡片欄：再打開',open(h));
 D({type:'bPick',team:1,card:'double'});h=R();
 ok('出卡後：視窗關掉、決定好了＋重選、出現還在決定、! 消失',!open(h)&&ui.sheet!=='cards'&&h.includes(L('blDecided'))&&h.includes('data-act="bUndo"')&&h.includes(L('blWaitLab'))&&!h.includes('tabbang'));
 ok('決定好了在題目下面、分頁列上面',h.indexOf('id="bldone"')>h.indexOf('cqtext')&&h.indexOf('id="bldone"')<h.indexOf('class="foot"'));
 ok('出卡後：題目區不再重複寫你決定好了',!h.includes(L('blMeDone')));
 D({type:'bUndo',team:1});h=R();ok('重選：視窗再打開',open(h)&&/id="blsheet"[\s\S]*class="hand"/.test(h));
 D({type:'bPick',team:1,mode:'no'});h=R();ok('不出：一樣寫決定好了',!open(h)&&h.includes(L('blDecided'))&&!h.includes('🙅 不出</h2>'));
 asPlayer=false;myPid=hostPid();ok('法文有決定好了',!!fr.blDecided&&fr.blPickT.includes('aucune'))}
// §84 12-31：統計分數來源把「被別人的職業扣的」(jh) 跟「自己的職業」(j) 分開記
{globalThis.__STT={on:true};shareOn=true;toQ('solo',4,0,[]);const r=stCur();delete r.pts;delete r.src;
 S.teams[0].job='hunter';S.teams[1].job='doc';S.teams[2].job='gam';S.teams[3].job='robber';S.teams.forEach(t=>t.gained=0);
 S.settle={it:[[{j:'robber',by:3,d:-1}],[{j:'hunter',by:0,d:-1}],[{j:'gam',d:-1}],[{j:'robber',d:1}]]};stScore();
 const j=(r.src&&r.src.j)||[],jh=(r.src&&r.src.jh)||[];
 ok('賭徒沒中、強盜拿到的分：算自己的職業',j[2]===-1&&j[3]===1,r.src);
 ok('被獵人、強盜扣的：算被別人的職業扣',jh[0]===-1&&jh[1]===-1&&!j[0]&&!j[1],r.src);
 ok('結算時被獵人、強盜扣分會記是誰出的',(String(scorePass).match(/\{j,by:i\}/g)||[]).length===2);
 ok('每人總分來源有 jh',String(stBuild).includes('by={q:0,c:0,f:0,j:0,jh:0}'))}
// §85 12-31：手機作答倒數只寫一行「⏳ 20」，不寫「倒數結束前，在手機選出答案！」；房主畫面照舊
{toQ('solo',4,0,[]);play([]);if(S.phase!=='answering')D({type:'startAnswer'});const g=answerers()[0];
 asPlayer=true;myPid=g;me=slotOf(g).team;render();let h=appEl.innerHTML;const vis=h.replace(/<div class="phase" hidden[^]*?<\/div>/g,'');
 ok('手機：倒數在一行裡',/<div class="phase">[^<]*(<img[^>]*>)?[^<]*<b class="timer">/.test(h),h.slice(h.indexOf('class="phase"')-20,h.indexOf('class="phase"')+200));
 ok('手機：不寫倒數結束前在手機選出答案',!vis.includes(L('phaseAnsEasy')));
 asPlayer=false;myPid=hostPid();render();ok('房主畫面：照舊寫這句和大倒數',appEl.innerHTML.includes(L('phaseAnsEasy'))&&appEl.innerHTML.includes('<div class="timer"></div>'))}
// §86 12-31：玩家名字上限：中文 8 個字、英文 12 個字母；隊名照舊 12
{const z='超級無敵好喝的珍珠奶茶哥',z8='超級無敵好喝的珍';
 ok('中文 8 個字',nmCut(z)===z8,nmCut(z));ok('英文 12 個字母',nmCut('Christopher Wu')==='Christopher ',nmCut('Christopher Wu'));
 ok('混用照比例',nmCut('珍奶珍奶abcdefghij')==='珍奶珍奶abcdef',nmCut('珍奶珍奶abcdefghij'));ok('emoji 不切半',nmCut('😀'.repeat(9))==='😀'.repeat(6));ok('空的不壞',nmCut(null)===''&&nmCut(undefined)==='');
 fresh('friend');D({type:'cfgDone'});
 D({type:'joinSlot',pid:'nmtest01',name:z,team:0,slot:'a'},true);const p=()=>S.players.find(x=>x.id==='nmtest01');
 ok('加入時截成 8 個字',p()&&p().name===z8,p()&&p().name);
 D({type:'rename',pid:'nmtest01',name:'Alexander Wu'},true);ok('改名：英文 12 個字母留著',p().name==='Alexander Wu',p().name);
 D({type:'joinSpec',pid:'nmtest02',name:z},true);const q=S.players.find(x=>x.id==='nmtest02');ok('觀眾也是 8 個字',q&&q.name===z8,q&&q.name);
 D({type:'setField',pid:'nmtest01',team:0,field:'name',value:z},true);ok('隊名照舊 12 個字',S.teams[0].name===z,S.teams[0].name)}
