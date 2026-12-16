AUTOACK=true;LANG='zh';AUTOJ=true;global.confirm=()=>true;testMode=true;
// v97：🪤 陷阱卡、💣 炸彈卡
const ok=(n,c,x)=>console.log(n,c?'✓':'✗',x===undefined?'':JSON.stringify(x));
const setup=(mode)=>{for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:mode||'solo'});D({type:'cfgDone'});for(let k=0;k<(mode==='friend'?6:4);k++)addBot();bots=[];D({type:'start'});
 if(S.solo)D({type:'ordDone'});['oath','deal','stageIntro'].forEach(t=>D({type:t}));D({type:'draw'});if(S.phase==='jintro')D({type:'jdraw',force:true});S.anim=null;S.stage=1;S.q=0;S.win=null;S.teams.forEach(t=>{t.hand=[];t.score=5});openWindow('pre');S.win.done=S.teams.map(()=>false)};
const others=()=>S.teams.map((_,j)=>j).filter(j=>!(S.solo&&j===S.judge));
const finish=(right)=>{S.teams.forEach((t,i)=>{t.base=right.includes(i)?2:0});S.win=null;goPost();if(S.phase==='post'&&!bwPend())applyScores()};
const td=(a,f)=>{const r=D(a,f);if(S.phase==='post'&&S.win)applyScores();return r};
// 1 陷阱：答錯 −1、等丟牌、下一題鎖住
{setup();const [a,b,c]=others();S.teams[a].hand=['trap'];S.teams[b].hand=['plus','double'];
 const r=D({type:'useCard',team:a,card:'trap',target:b});ok('出陷阱卡',S.trap.length===1&&S.trap[0].to===b);
 const lg=S.log.filter(e=>e.k==='card').pop();ok('紀錄不寫埋在誰',lg.d.o===''&&lg.d.h===1);
 ok('事件不帶目標',S.event.target==null);
 const st=cleanState(stateFor('x'));ok('手機收不到陷阱目標',!('trap' in (st||{})),st&&st.trap);
 finish([c]);ok('等丟牌（公布答案後出卡之前）',bwPend()&&S.tdisc.length===1&&S.phase==='post');
 D({type:'next'});ok('還不能下一題',S.phase==='post');
 td({type:'trapDisc',team:b,card:'double'});ok('丟掉選的牌',S.teams[b].hand.join()==='plus'&&!bwPend());ok('答錯 −1',S.teams[b].score===4,S.teams[b].score);
 ok('紀錄踩到陷阱',S.log.some(e=>e.k==='trapHit'&&e.d.c==='double'));}
// 2 沒踩到：公開埋在誰
{setup();const [a,b]=others();S.teams[a].hand=['trap'];D({type:'useCard',team:a,card:'trap',target:b});finish([b]);ok('答對沒觸發',S.teams[b].score>=5&&!bwPend());ok('紀錄沒觸發',S.log.some(e=>e.k==='trapMiss'));}
// 3 不能埋主持人、不能埋自己
{setup();const [a]=others();S.teams[a].hand=['trap'];const r1=cardEffect(a,'trap',S.judge);const r2=cardEffect(a,'trap',a);ok('不能埋主持人、自己',r1===false&&r2===false);}
// 4 翻開覆蓋作廢陷阱
{setup();const [a,b]=others();S.teams[a].hand=['trap'];S.teams[b].hand=['plus','nullify'];D({type:'useCard',team:a,card:'trap',target:b});S.teams.forEach(t=>t.base=0);S.win=null;S.phase='post';openWindow('post');D({type:'useCard',team:b,card:'nullify'});if(S.phase==='post')applyScores();ok('作廢：不扣分不丟牌',S.teams[b].score===5&&!bwPend()&&S.teams[b].hand.length===1,[S.teams[b].score,S.tdisc]);}
// 5 炸彈：答錯加 ✗，第 3 次爆炸
{setup();const [a,b]=others();S.teams[a].hand=['bomb','plus'];S.bombX=0;
 finish([]);ok('答錯 叉1',S.bombX===1);finish([]);ok('答錯 叉2',S.bombX===2);const s0=S.teams[a].score;finish([]);
 ok('第 3 個 叉 爆炸 −2',S.teams[a].score===s0-2&&!S.teams[a].hand.includes('bomb')&&S.bombGone&&S.bombX===0,[s0,S.teams[a].score]);
 ok('爆炸動畫、紀錄',S.anim&&JSON.stringify(S.anim).includes('boom')&&S.log.some(e=>e.k==='bombBoom'));
 ok('本題得分有炸彈爆炸',(S.settle.it[a]||[]).some(x=>x.t==='stBoom'));}
// 6 答對一定要傳
{setup();const [a,b]=others();S.teams[a].hand=['bomb'];S.bombX=2;finish([a]);ok('答對等傳炸彈',S.bpass&&S.bpass.t===a&&bwPend());
 ok('不能傳給自己',D({type:'bombPass',team:a,target:a})===false||S.bpass);
 D({type:'bombPass',team:a,target:S.judge});ok('傳給主持人、叉 跟著走',S.teams[S.judge].hand.includes('bomb')&&S.bombX===2&&!bwPend());
 finish([]);ok('主持人那題炸彈不動',S.bombX===2&&S.teams[S.judge].hand.includes('bomb'));}
// 7 先陷阱再炸彈：丟掉炸彈就不加 ✗
{setup();const [a,b]=others();S.teams[a].hand=['trap'];S.teams[b].hand=['bomb','plus'];S.bombX=2;D({type:'useCard',team:a,card:'trap',target:b});finish([]);
 ok('先等丟牌，炸彈還沒算',S.bombX===2&&S.tdisc.length===1);td({type:'trapDisc',team:b,card:'bomb'});
 ok('丟掉炸彈：不爆炸、拿掉',S.bombGone&&!S.teams.some(t=>t.hand.includes('bomb'))&&S.teams[b].score===4&&!(S.discard||[]).includes('bomb'),S.teams[b].score);}
// 8 不丟炸彈 → 再算 ✗（✗✗ 爆炸：一題 −1 −2）
{setup();const [a,b]=others();S.teams[a].hand=['trap'];S.teams[b].hand=['bomb','plus'];S.bombX=2;D({type:'useCard',team:a,card:'trap',target:b});finish([]);td({type:'trapDisc',team:b,card:'plus'});
 ok('自己不丟炸彈：爆炸',S.teams[b].score===2&&S.bombGone,S.teams[b].score);}
// 9 時間到隨機
{setup();const [a,b]=others();S.teams[a].hand=['bomb'];S.bombX=0;finish([a]);D({type:'bwAuto'});ok('時間到隨機傳',!bwPend()&&!S.teams[a].hand.includes('bomb')&&S.log.some(e=>e.k==='bombPass'&&e.d.r===1));}
// 10 關卡結束丟牌不能丟炸彈
{setup();const [a]=others();S.teams[a].hand=['bomb','plus','plus','double','swapQ','swapP','plus'];ok('丟牌選項沒有炸彈',!usable(a,'trim').includes('bomb'));
 S.trimSel={};S.win={kind:'trim',done:S.teams.map((_,i)=>i!==a),used:S.teams.map(()=>false)};const r=D({type:'trimPick',team:a,mode:'0,1'});ok('選炸彈被拒',r===false||!S.win||S.win.done[a]===false);
 S.trimSel[a]=[0,1];const d0=(S.discard||[]).length;trimEnd();ok('丟牌後炸彈還在',S.teams[a].hand.includes('bomb')&&(S.discard||[]).length===d0+2&&!S.discard.includes('bomb'));}
// 11 炸彈不能出、說明
{setup();const [a]=others();S.teams[a].hand=['bomb'];S.bombX=1;ok('不能出',!usable(a,'pre').includes('bomb'));const g=guardWhy(a,'bomb');ok('炸彈卡底下寫答對要轉移',g&&g[0]==='gwBomb'&&L(g[0],g[1]).includes('轉移'));ok('叉用紅色 emoji',bombXs(2)==='❌❌');}
// 12 搶奪卡可以給炸彈
{setup();const [a,b]=others();S.teams.forEach(t=>t.score=5);S.teams[a].score=9;S.teams[a].hand=['steal'];S.teams[b].hand=['bomb'];D({type:'useCard',team:a,card:'steal',target:b});D({type:'stealGive',team:b,card:'bomb'});ok('搶奪卡拿到炸彈',S.teams[a].hand.includes('bomb')&&S.log.some(e=>e.k==='bombSteal'));}
// 13 遊戲結束紀錄
{setup();const [a]=others();S.teams[a].hand=['bomb'];S.bombX=1;S.phase='result';S.si=S.order.length-1;S.qNum=S.counts[S.stage]-1;D({type:'next'});ok('結束寫炸彈沒爆',S.phase==='final'&&S.log.some(e=>e.k==='bombEnd'));}
// 14 組隊
{setup('friend');const T=S.teams;T[0].hand=['trap'];T[1].hand=['bomb','plus'];S.bombX=0;D({type:'useCard',team:0,card:'trap',target:1});finish([0,2]);
 ok('組隊：陷阱等丟牌',S.tdisc.length===1);const r=D({type:'trapDisc',team:1,card:'plus',pid:T[1].pb},true);ok('被猜者的手機不能選',T[1].hand.length===2);
 td({type:'trapDisc',team:1,card:'plus'});ok('組隊：丟牌後 −1、算炸彈 叉',T[1].score===4&&S.bombX===1&&T[1].hand.join()==='bomb');}
// 15 牌庫：炸彈最多 1 張
{for(const k in store)delete store[k];startHost(false);D({type:'cfgCardN',card:'bomb',v:5});ok('炸彈最多 1 張',S.cfg.cards.n.bomb<=1,S.cfg.cards.n.bomb);}
// 16 押好幾個人：紀錄寫全部、得分寫押幾人
{for(const k in store)delete store[k];bots=[];role='host';startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});for(let k=0;k<8;k++)addBot();bots=[];D({type:'start'});D({type:'ordDone'});['oath','deal','stageIntro'].forEach(t=>D({type:t}));
 S.stage=0;S.q=0;D({type:'draw'});if(S.phase==='jintro')D({type:'jdraw',force:true});S.anim=null;
 const J=S.teams[S.judge],o=S.teams.map((_,j)=>j).filter(j=>j!==S.judge);S.picks={};S.bet2={};S.pick2={};S.pick3={};
 S.picks[J.pa]='t'+o[0];const a=S.teams[o[1]],b=S.teams[o[2]];S.picks[a.pa]='t'+o[0];S.picks[b.pa]='t'+o[0];S.bet2[b.pa]=1;S.pick2[b.pa]='t'+o[3];
 S.teams.forEach(t=>t.base=0);a.base=pickPts(o[1]);b.base=pickPts(o[2]);S.win=null;S.phase='post';applyScores();
 const ans=S.log.filter(e=>e.k==='ans').pop();const row=ans.d.l.find(r=>r[0]===tn(o[2]));ok('紀錄寫全部押的人',row&&row[1].includes('、')&&row[1].includes('押 2 人'),row);
 const sc=S.log.filter(e=>e.k==='score').pop().d.l.find(r=>r[0]===tn(o[2]));ok('得分寫押幾人',sc&&sc[3].includes('押 2 人'),sc&&sc[3]);}
// 17 卡片上限 30
{for(const k in store)delete store[k];startHost(false);D({type:'custNew',mode:'adv',v:S.cfg.mode});D({type:'cfgCardSet',card:'plus',v:40});ok('卡片最多 30',S.cfg.cards.n.plus===30,S.cfg.cards.n.plus);}
// 18 沒有卡片：規則頁不列卡片、同分不寫手牌
{for(const k in store)delete store[k];bots=[];role='host';startHost(false);D({type:'cfgMode',mode:'friend'});S.cfg.cards.on=false;FIELD_KEYS.forEach(k=>S.cfg.fields.sel[k]=false);D({type:'cfgDone'});for(let k=0;k<4;k++)addBot();bots=[];D({type:'start'});
 const r=rulesHTML();const tx=r.replace(/<[^>]+>/g,' ');ok('沒卡沒場地：規則頁照樣列出各段，寫沒有開放',tx.includes(L('rOff',{x:L('rCards')}))&&tx.includes(L('rOff',{x:L('rFields')}))&&!/每人抽牌|翻開這關的場地/.test(tx));}
