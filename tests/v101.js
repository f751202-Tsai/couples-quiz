// v101：月老廟計分（民調中心 12-24 已刪）；預設牌組照 2026-12-18 的表；拿掉投注站、對答卡、禮物卡、陷阱卡
AUTOACK=true;LANG='zh';AUTOJ=true;testMode=true;global.AUTOMAP=false;
const ok=(n,c,x)=>console.log(n,c?'✓':'✗',x===undefined?'':JSON.stringify(x));
function fresh(mode){for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode})}
function toFirstQ(){D({type:S.solo?'ordDone':'oath'});if(S.phase==='intro')D({type:'oath'});D({type:'deal'});D({type:'mapNext'});S.ack=ackNeed().slice();D({type:'deal'});
 if(S.phase==='field'){S.ack=ackNeed().slice();D({type:'fieldGo'})}if(S.phase==='deal'){S.ack=ackNeed().slice();D({type:'stageIntro'})}if(S.win&&S.win.kind==='sushi')D({type:'winTimeout'});D({type:'draw'});if(S.phase==='jintro')D({type:'jdraw',force:true})}
/* 開一局、把這關場地換成 f，回傳每人（隊）場地得分 */
function game(mode,n,f,setup){globalThis.__NOFIELDS=false;fresh(mode);if(mode==='solo')D({type:'cfgSoloN',v:n});else D({type:'cfgTeams',v:n});D({type:'cfgDone'});
 const k=mode==='solo'?n:n*2;for(let i=0;i<k;i++)addBot();D({type:'start'});bots=[];toFirstQ();S.fieldOf[S.si]=f;S.fRev[S.si]=true;S.win=null;S.nullify=null;
 S.teams.forEach(t=>{t.score=5;t.base=0});S.taxT='auto';setup();if(S.taxT==='auto')S.taxT=taxLead()/* 這題開始時的分數（測試可以自己指定） */;scorePass();globalThis.__NOFIELDS=true;return S.teams.map(t=>t.fg|0)}
const others=()=>S.teams.map((_,i)=>i).filter(i=>!(S.solo&&i===S.judge));
// 1 月老廟
{const g=game('solo',4,'yue',()=>{S.teams[others()[0]].base=2});ok('月老廟：4 人只有一位答對 +1，主持人也 +1（12-25）',g[others()[0]]===1&&g[S.judge]===1&&g.reduce((a,b)=>a+b,0)===2,g)}
{const g=game('solo',6,'yue',()=>{S.teams[others()[0]].base=2});ok('月老廟：開房 6 人只有一位答對 +2，主持人也 +2（12-25）',g[others()[0]]===2&&g[S.judge]===2&&g.reduce((a,b)=>a+b,0)===4,g)}
{const g=game('solo',6,'yue',()=>{S.teams[others()[0]].base=2;S.teams[others()[1]].base=2});ok('月老廟：兩位答對不加',g.every(x=>x===0),g)}
{const g=game('solo',4,'yue',()=>{});ok('月老廟：沒人答對不加',g.every(x=>x===0),g)}
{const g=game('friend',3,'yue',()=>{S.teams[1].base=3});ok('月老廟：3 隊只有一隊答對 +1',g[1]===1&&g.reduce((a,b)=>a+b,0)===1,g)}
{const g=game('friend',4,'yue',()=>{S.teams[2].base=3});ok('月老廟：4 隊只有一隊答對 +2',g[2]===2&&g.reduce((a,b)=>a+b,0)===2,g)}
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
ok('版本號 0.1_n、0.2_00 起兩位數',/^0\.(1_[1-9]\d?|([2-9]|[1-9]\d+)_\d\d)$/.test(APP_VER));
// 國稅局（12-25）：這題開始時最高分的（同分都算）猜錯 −1；主持人不算；醫生擋下；0 分扣不到
{const g=game('friend',3,'tax',()=>{S.teams[0].score=8;S.teams[1].score=5;S.teams[2].score=3});ok('國稅局組隊（12-27）：第一名領先 3 分、猜錯 → −1，其他隊不扣',g[0]===-1&&g[1]===0&&g[2]===0,g)}
{const g=game('friend',3,'tax',()=>{S.teams[0].score=8;S.teams[1].score=7;S.teams[2].score=3});ok('國稅局：第一名只領先 1 分 → 沒人被查',g.every(x=>x===0),g)}
{const g=game('friend',3,'tax',()=>{S.teams[0].score=8;S.teams[1].score=8;S.teams[2].score=3});ok('國稅局：同分第一 → 沒人被查',g.every(x=>x===0),g)}
{const g=game('friend',3,'tax',()=>{S.teams.forEach(t=>t.score=3)});ok('國稅局：大家都 3 分（第一關）不扣',g.every(x=>x===0),g)}
{const g=game('friend',3,'tax',()=>{S.teams[0].score=8;S.teams[0].base=2});ok('國稅局：第一名猜對（部分分數也算）不扣',g[0]===0,g)}
{const g=game('solo',5,'tax',()=>{S.teams[S.judge].score=20});ok('國稅局各自為營：第一名是主持人、沒人猜對 → 主持人 −1',g[S.judge]===-1&&others().every(i=>g[i]===0),g)}
{const g=game('solo',5,'tax',()=>{const o=others();S.teams[S.judge].score=20;S.teams[o[0]].base=1});ok('國稅局：第一名是主持人，有玩家猜對 → 不扣',g[S.judge]===0,g)}
{const g=game('solo',5,'tax',()=>{const o=others();S.teams[o[0]].score=9});const o=others();ok('國稅局：第一名是玩家、猜錯 −1，其他人不扣',g[o[0]]===-1&&g.filter(x=>x!==0).length===1,g)}
{game('friend',3,'tax',()=>{S.teams[0].score=8;S.teams[0].job='doc';S.teams[0].jobOn=true});const r=scorePass();ok('國稅局：醫生擋下 1 分',(S.teams[0].fg|0)===0&&r.dh[0]===1)}
{const g=game('friend',3,'tax',()=>{S.teams[0].score=8;S.teams[1].score=5;S.taxT=-1});ok('國稅局：照這題開始時（S.taxT）判斷，不是算分當下',g.every(x=>x===0),g)}
{fresh('solo');ok('國稅局說明照模式',fds('tax').includes('第一名領先 2 分以上')&&fds('tax').includes('當主持人時沒人猜對'));fresh('friend');ok('組隊說明沒有「主持人」',fds('tax').includes('第一名領先 2 分以上')&&!fds('tax').includes('主持人'));ok('國稅局法文',!!FIELDS.tax.fr.n&&FDS_FR.tax.length===2&&/2 points/.test(FDS_FR.tax[0])&&/2 points/.test(FDS_FR.tax[1]))}
{fresh('friend');D({type:'cfgTeams',v:3});D({type:'cfgDone'});for(let i=0;i<6;i++)addBot();D({type:'start'});bots=[];S.fieldsOn=true;S.fieldOf[S.si]='tax';S.fRev[S.si]=true;S.phase='answering';S.teams[0].score=9;S.taxT=taxLead();
 ok('房主畫面場地標籤寫查誰',fBtn().includes('查 '+tn(0)));S.taxT=-1;ok('沒人被查寫「這題沒有人被查稅」',fBtn().includes('這題沒有人被查稅'));ok('手機場地標籤不寫',!fieldChip().includes('查'))}
