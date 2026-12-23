// v101：月老廟、民調中心計分；預設牌組照 2026-12-18 的表；拿掉投注站、對答卡、禮物卡、陷阱卡
AUTOACK=true;LANG='zh';AUTOJ=true;testMode=true;global.AUTOMAP=false;
const ok=(n,c,x)=>console.log(n,c?'✓':'✗',x===undefined?'':JSON.stringify(x));
function fresh(mode){for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode})}
function toFirstQ(){D({type:S.solo?'ordDone':'oath'});if(S.phase==='intro')D({type:'oath'});D({type:'deal'});D({type:'mapNext'});S.ack=ackNeed().slice();D({type:'deal'});
 if(S.phase==='field'){S.ack=ackNeed().slice();D({type:'fieldGo'})}if(S.phase==='deal'){S.ack=ackNeed().slice();D({type:'stageIntro'})}if(S.win&&S.win.kind==='sushi')D({type:'winTimeout'});D({type:'draw'});if(S.phase==='jintro')D({type:'jdraw',force:true})}
/* 開一局、把這關場地換成 f，回傳每人（隊）場地得分 */
function game(mode,n,f,setup){globalThis.__NOFIELDS=false;fresh(mode);if(mode==='solo')D({type:'cfgSoloN',v:n});else D({type:'cfgTeams',v:n});D({type:'cfgDone'});
 const k=mode==='solo'?n:n*2;for(let i=0;i<k;i++)addBot();D({type:'start'});bots=[];toFirstQ();S.fieldOf[S.si]=f;S.fRev[S.si]=true;S.win=null;S.nullify=null;
 S.teams.forEach(t=>{t.score=5;t.base=0});setup();scorePass();globalThis.__NOFIELDS=true;return S.teams.map(t=>t.fg|0)}
const others=()=>S.teams.map((_,i)=>i).filter(i=>!(S.solo&&i===S.judge));
// 1 月老廟
{const g=game('solo',4,'yue',()=>{S.teams[others()[0]].base=2});ok('月老廟：4 人只有一位答對 +1',g[others()[0]]===1&&g.reduce((a,b)=>a+b,0)===1,g)}
{const g=game('solo',6,'yue',()=>{S.teams[others()[0]].base=2});ok('月老廟：開房 6 人只有一位答對 +2',g[others()[0]]===2&&g.reduce((a,b)=>a+b,0)===2,g)}
{const g=game('solo',6,'yue',()=>{S.teams[others()[0]].base=2;S.teams[others()[1]].base=2});ok('月老廟：兩位答對不加',g.every(x=>x===0),g)}
{const g=game('solo',4,'yue',()=>{});ok('月老廟：沒人答對不加',g.every(x=>x===0),g)}
{const g=game('friend',3,'yue',()=>{S.teams[1].base=3});ok('月老廟：3 隊只有一隊答對 +1',g[1]===1&&g.reduce((a,b)=>a+b,0)===1,g)}
{const g=game('friend',4,'yue',()=>{S.teams[2].base=3});ok('月老廟：4 隊只有一隊答對 +2',g[2]===2&&g.reduce((a,b)=>a+b,0)===2,g)}
// 2 民調中心（各自為營、簡單普通題）
function poll(n,picks){return game('solo',n,'poll',()=>{S.stage=0;S.picks={};S.pick2={};S.bet2={};S.pick3={};S.teams.forEach((t,i)=>{if(picks[i]!=null)S.picks[t.pa]=picks[i]})})}
{const g=poll(4,['t1','t1','t2','t3']);ok('民調中心：最高票的兩位 +1（主持人也算）',g[0]===1&&g[1]===1&&g[2]===0&&g[3]===0,g)}
{const g=poll(4,['t1','t1','t2','t2']);ok('民調中心：同票不給分',g.every(x=>x===0),g)}
{const g=poll(3,['t1','t2','t0']);ok('民調中心：每個答案都 1 票（同票）不給分',g.every(x=>x===0),g)}
{globalThis.__NOFIELDS=false;fresh('friend');ok('民調中心：組隊不能選',cfgFieldOff('poll')==='fSoloOnly');fresh('solo');ok('民調中心：各自為營可以選',!cfgFieldOff('poll'),cfgFieldOff('poll'));
 ok('民調中心：困難題不出現',!fieldOK('poll',1)&&!fieldOK('poll',2));globalThis.__NOFIELDS=true}
// 3 說明照模式
{fresh('solo');const a=fds0('yue');fresh('friend');const b=fds0('yue');ok('月老廟說明：各自為營、組隊不一樣',a.includes('一位玩家')&&a.includes('6 人')&&b.includes('一隊')&&b.includes('4 隊'),[a,b])}
// 4 預設牌組照表：總數、每種張數
{const want={solo:{normal:[18,23,28,33,38,43],adv:[18,23,28,33,38,43]},team:{normal:[13,18,23],adv:[13,18,23]}};let bad=[];
 for(const m of['solo','team'])for(const k of['normal','adv']){const T=DECKS[m][k];want[m][k].forEach((w,i)=>{const sum=Object.values(T).reduce((a,v)=>a+(v[i]|0),0);if(sum!==w)bad.push([m,k,i,sum,w])})}
 ok('預設牌組總數照表',!bad.length,bad);
 ok('各自為營卡片模式 8 人：換題 9、加分 7、懲罰 7（雲端卡片表）',DECKS.solo.normal.swapQ[5]===9&&DECKS.solo.normal.plus[5]===7&&DECKS.solo.normal.punish[5]===7);
 ok('組隊派對 4 隊：情報 1、比手畫腳 3、炸彈 1（雲端卡片表）',DECKS.team.adv.intel[2]===1&&DECKS.team.adv.mime[2]===3&&DECKS.team.adv.bomb[2]===1);
 ok('牌組裡沒有拿掉的卡',!JSON.stringify(DECKS).match(/yesno|drawC|trap|judgeC|friend|nullify|link|king|trans/))}
// 5 舊存檔：手牌裡拿掉的卡會被清掉
{const X={teams:[{hand:['yesno','plus','drawC']}],deck:['trap','swapQ'],discard:[],cfg:{cards:{n:{yesno:2,plus:1}}}};cleanCards(X);
 ok('舊存檔的對答卡、禮物卡、陷阱卡被清掉',X.teams[0].hand.join()==='plus'&&X.deck.join()==='swapQ',X)}
// 6 版本號
ok('版本號 0.1_n',/^0\.1_\d+$/.test(APP_VER));
