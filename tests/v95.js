AUTOACK=true;LANG='zh';AUTOJ=true;testMode=true;global.AUTOMAP=false;
const ok=(n,c,x)=>console.log(n,c?'✓':'✗',x===undefined?'':x);
const hview=()=>{role='host';asPlayer=false;render();return appEl.innerHTML};
function fresh(mode){for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode})}
// 1. 各自為營：人數上限＝設定人數，坐滿才能開始
{globalThis.__ALLOWEMPTY=false;fresh('solo');D({type:'cfgSoloN',v:5});D({type:'cfgDone'});
 for(let i=0;i<4;i++)addBot();D({type:'start'});ok('5 人只來 4 人不能開始',S.phase==='lobby');
 const b=startBlock();ok('原因寫還差 1 人',b&&b[0]==='needSeats'&&L(b[0],b[1]).includes('還差 1 人'),b&&L(b[0],b[1]));
 addBot();addBot();ok('第 6 人加不進來',NT()===5,NT());
 D({type:'start'});ok('坐滿 5 人可以開始',S.phase!=='lobby',S.phase);globalThis.__ALLOWEMPTY=true}
// 2. 設定人數不能比已坐下的人少
{globalThis.__ALLOWEMPTY=false;fresh('solo');D({type:'cfgSoloN',v:5});D({type:'cfgDone'});for(let i=0;i<5;i++)addBot();D({type:'backCfg'});if(S.phase!=='config')S.phase='config';
 D({type:'cfgSoloN',v:3});ok('已坐 5 人，人數不能改成 3',S.cfg.soloN===5,S.cfg.soloN);globalThis.__ALLOWEMPTY=true}
// 3. 手動改過張數：改人數不會蓋掉；沒改過就跟著重算；換模式回預設
{fresh('solo');D({type:'cfgSoloN',v:6});const a6=S.cfg.cards.n.swapQ;D({type:'cfgSoloN',v:8});ok('沒改過：8 人重算',S.cfg.cards.n.swapQ>a6,[a6,S.cfg.cards.n.swapQ]);
 D({type:'custNew',mode:'adv',v:'solo'});D({type:'cfgCardSet',card:'swapQ',v:9});D({type:'cfgSoloN',v:4});ok('改過：換人數不蓋掉',S.cfg.cards.n.swapQ===9&&S.cfg.cards.manual);
 const adv=Object.keys(CARDS).filter(c=>!deckOn(c));D({type:'cfgCardsAdv'});const off=Object.keys(CARDS).filter(c=>!deckOn(c));
 ok('改過：進階卡開關只動進階卡',S.cfg.cards.n.swapQ===(deckOn('swapQ')?9:0)&&off.every(c=>S.cfg.cards.n[c]===0),off.join());
 D({type:'cfgMode',mode:'friend'});ok('（12-16 起玩法固定類型）換成別的類型：回到它複製的模式',S.cfg.cust==null&&S.cfg.preset==='adv'&&!S.cfg.cards.manual);D({type:'modeUse',mode:'adv'});ok('換模式回預設',!S.cfg.cards.manual&&S.cfg.cards.n.swapQ!==9)}
// 4. 存檔保留「手動改過」
{fresh('solo');D({type:'custNew',mode:'adv',v:'solo'});D({type:'cfgCardSet',card:'plus',v:7});D({type:'cfgDone'});const d=loadCfg();ok('存檔記得手動改過',d.cards.manual&&d.cards.n.plus===7,JSON.stringify(d.cards).slice(0,80))}
// 5. App 內確認框（沒有原生 confirm/prompt）
{fresh('friend');D({type:'cfgDone'});for(let i=0;i<6;i++)addBot();D({type:'start'});ui.ask=null;
 handleLocal({type:'goHome'});ok('回首頁先跳 App 確認框',!!ui.ask&&hview().includes('data-act="askYes"'));
 handleLocal({type:'askNo'});ok('取消會關掉',!ui.ask);
 const src=require('fs').readFileSync(process.env.HTML,'utf8');ok('沒有原生 confirm/prompt',!/\bconfirm\(|\bprompt\(/.test(src))}
// 6. 用詞：房主／房主畫面／主持人
{const src=require('fs').readFileSync(process.env.HTML,'utf8');ok('沒有「本題主持人」',!src.includes('本題主持人'));ok('沒有「主持畫面」',!src.includes('主持畫面'));
 ok('等房主開始',L('lbWait')==='等房主開始');S.solo=true;ok('各自為營偵訊室等主持人',L('fIntgWait').includes('主持人'));S.solo=false;ok('組隊偵訊室等房主',L('fIntgWait').includes('房主'))}
// 7. 丟牌文字
ok('丟牌寫「關卡結束」',L('trimQ',{n:1}).startsWith('關卡結束'));
// 8. 12-08k：只有房主能按開始；組隊手機也能再玩一次；組隊房主可提早結束
{globalThis.__ALLOWEMPTY=false;fresh('solo');D({type:'cfgSoloN',v:3});D({type:'cfgDone'});for(let i=0;i<3;i++)addBot();
 const p1=S.teams[1].pa;dispatch(cleanAct({type:'start',pid:p1}),true);ok('各自為營：玩家手機不能開始',S.phase==='lobby');
 const keep=S;role='client';myPid=p1;S=cleanState(JSON.parse(JSON.stringify(stateFor(p1))));render();const v=appEl.innerHTML;S=keep;role='host';ok('手機大廳沒有開始鈕',!/data-act="start"/.test(v));
 D({type:'start'});ok('房主可以開始',S.phase!=='lobby');globalThis.__ALLOWEMPTY=true}
{fresh('friend');D({type:'cfgDone'});for(let i=0;i<6;i++)addBot();D({type:'start'});S.phase='final';const p=S.teams[0].pb;
 const keep=S;role='client';myPid=p;S=cleanState(JSON.parse(JSON.stringify(stateFor(p))));render();const v=appEl.innerHTML;S=keep;role='host';ok('（12-08o 起）組隊手機結束時沒有再玩一次',!/data-act="again"/.test(v));
 D({type:'again'});ok('房主按再玩一次有效',S.phase!=='final',S.phase)}
ok('規則頁有離開畫面警報',(()=>{ui.rules=true;return rulesHTML?rulesHTML().includes('3 秒'):true})());
{const so=S.solo;S.solo=false;const a=cdl('steal');S.solo=true;const b=cdl('steal');S.solo=so;ok('搶奪卡寫 15 秒隨機',a.includes('15 秒')&&b.includes('15 秒'))}
// 9. 困難、專家題：兩邊各用設定的時間
{fresh('friend');const v=configHTML();ok('組隊設定寫「被猜者、猜題者各」',v.includes('被猜者、猜題者各'));fresh('solo');ok('各自為營寫「主持人、其他人各」',configHTML().includes('主持人、其他人各'));ok('沒有 gtime',!('gtime' in S.cfg))}
// 10. 12-08m
{LANG='fr';S.solo=true;ok('法文各自為營偵訊室是 juge',L('fIntgWait').includes('juge'));S.solo=false;ok('法文組隊偵訊室是 animateur',L('fIntgWait').includes('animateur'));LANG='zh'}
{const src=require('fs').readFileSync(process.env.HTML,'utf8');ok('沒有 blood 內部名稱',!/\bblood\b/.test(src));ok('沒有「卡片時間」',!src.includes('卡片時間'));ok('沒有「抽到卡」',!/抽到的卡片|抽到卡'/.test(src))}
{fresh('friend');D({type:'cfgDone'});addBot();addBot();D({type:'backCfg'});ui.ask=null;handleLocal({type:'cfgMode',mode:'solo'});ok('換玩法會踢掉已坐好的人：先確認',!!ui.ask&&S.cfg.mode==='friend');handleLocal({type:'askNo'});
 ui.ask=null;const r=handleLocal({type:'cfgTeams',v:2});ok('減少隊伍沒踢到人就不問',!ui.ask&&r===false)}
function toFirstQ(){D({type:S.solo?'ordDone':'oath'});if(S.phase==='intro')D({type:'oath'});D({type:'deal'});D({type:'mapNext'});S.ack=ackNeed().slice();D({type:'deal'});
 if(S.phase==='field'){S.ack=ackNeed().slice();D({type:'fieldGo'})}if(S.phase==='deal'){S.ack=ackNeed().slice();D({type:'stageIntro'})}if(S.win&&S.win.kind==='sushi')D({type:'winTimeout'});D({type:'draw'});if(S.phase==='jintro')D({type:'jdraw',force:true})}
// 11. 12-08n：8 人以上可以押 3 人
{fresh('solo');D({type:'cfgSoloN',v:8});D({type:'cfgDone'});for(let i=0;i<8;i++)addBot();D({type:'start'});bots=[];toFirstQ();
 S.stage=0;S.order[S.si]=0;S.q=0;S.phase='answering';S.jready=true;S.picks={};S.pick2={};S.pick3={};S.bet2={};S.pickLock=[];const J=S.teams[S.judge].pa;S.picks[J]='t1';
 const others=S.teams.map((t,i)=>i).filter(i=>i!==S.judge);const me=S.teams[others[0]].pa,me2=S.teams[others[1]].pa,me3=S.teams[others[2]].pa,me4=S.teams[others[3]].pa;
 D({type:'pick',pid:me,v:'t1'});D({type:'pick',pid:me2,v:'t1'});D({type:'pick',pid:me2,v:'t2'});
 D({type:'pick',pid:me3,v:'t2'});D({type:'pick',pid:me3,v:'t3'});D({type:'pick',pid:me3,v:'t1'});
 D({type:'pick',pid:me4,v:'t2'});D({type:'pick',pid:me4,v:'t3'});D({type:'pick',pid:me4,v:'t4'});D({type:'pick',pid:me4,v:'t5'});
 ok('押 1 人猜中 +3',pickPts(others[0])===3,pickPts(others[0]));ok('押 2 人猜中 +2',pickPts(others[1])===2,pickPts(others[1]));ok('押 3 人猜中 +1',pickPts(others[2])===1,pickPts(others[2]));
 ok('最多 3 人，第 4 個換掉最後一個',picksOf(me4).join()==='t2,t3,t5',picksOf(me4).join());ok('沒猜中 0 分',pickPts(others[3])===0);
 D({type:'pick',pid:me3,v:'t3'});ok('再點一次取消',picksOf(me3).join()==='t2,t1'&&pickPts(others[2])===2,picksOf(me3).join());
 ok('8 人規則文字',L('soloRuleP3').includes('+3'))}
{fresh('solo');D({type:'cfgSoloN',v:6});D({type:'cfgDone'});for(let i=0;i<6;i++)addBot();D({type:'start'});bots=[];toFirstQ();S.stage=0;S.order[S.si]=0;S.q=0;S.phase='answering';S.jready=true;S.picks={};S.pick2={};S.pick3={};S.bet2={};S.pickLock=[];
 const J=S.teams[S.judge].pa;S.picks[J]='t1';const o=S.teams.map((t,i)=>i).filter(i=>i!==S.judge);const p=S.teams[o[0]].pa;D({type:'pick',pid:p,v:'t1'});D({type:'pick',pid:p,v:'t2'});D({type:'pick',pid:p,v:'t3'});
 ok('6 人最多押 2 人',picksOf(p).length===2,picksOf(p).join());ok('6 人押 2 人 +1',pickPts(o[0])===1)}
// 投注站沒有 ○／×；人數按鈕變灰
{const src=require('fs').readFileSync(process.env.HTML,'utf8');ok('投注站按鈕沒有 ○／×',!/'○ '\+L\('fBetY'\)|○ \$\{L\('fBetY'\)\}/.test(src))}
// 12. 12-08o
{fresh('friend');D({type:'cfgDone'});for(let i=0;i<6;i++)addBot();D({type:'start'});S.phase='final';const p=S.teams[0].pb;
 const keep=S;role='client';myPid=p;S=cleanState(JSON.parse(JSON.stringify(stateFor(p))));render();const v=appEl.innerHTML;S=keep;role='host';ok('玩家手機沒有再玩一次',!/data-act="again"/.test(v));
 dispatch(cleanAct({type:'again',pid:p}),true);ok('玩家手機傳再玩一次無效',S.phase==='final')}
{fresh('solo');D({type:'cfgSoloN',v:6});D({type:'cfgCardSet',card:'plus',v:9});D({type:'cfgPreset',mode:'normal'});const k=S.cfg.cards;
 ok('普通設定：不改玩法和人數',S.cfg.mode==='solo'&&S.cfg.soloN===6);ok('桌遊：不用進階卡、不用場地',k.advOn===false&&!S.cfg.fields.on);ok('普通設定：張數回預設',k.n.plus!==9&&!k.manual);
 ok('困難、專家各 30 秒',S.cfg.times[1]===30&&S.cfg.times[2]===30);ok('每關題數＝人數',[0,1,2,3].every(s=>S.cfg.st[s].count===Math.min(6,cfgAvail(s))));
 D({type:'cfgPreset',mode:'basic'});ok('基本設定：沒有專家題',!S.cfg.st[2].on);const adv=Object.keys(CARDS).filter(c=>CARDS[c].adv);ok('基本設定：沒有進階卡',adv.every(c=>!(k.n[c]>0)||!deckOn(c)),adv.map(c=>c+k.n[c]).join());
 {const T=DECKS.solo.normal,bad=Object.keys(CARDS).filter(c=>(k.n[c]|0)!==((T[c]||[])[3]|0));ok('（12-16 起固定表）基本設定的牌組＝桌遊表',!bad.length,bad.join());ok('基本設定：總數夠',deckTotal()>=deckNeed(6),deckTotal())}
 D({type:'cfgPreset',mode:'adv'});ok('進階設定：場地打開',S.cfg.fields.on||globalThis.__NOFIELDS)}
{fresh('friend');D({type:'cfgTeams',v:3});ok('組隊 3 隊每關 6 題',S.cfg.st[3].count===Math.min(6,cfgAvail(3)));D({type:'cfgPreset',mode:'basic'});const k=S.cfg.cards,T=DECKS.team.normal,bad=Object.keys(CARDS).filter(c=>(k.n[c]|0)!==((T[c]||[])[1]|0));ok('（12-16 起固定表）組隊基本設定的牌組＝桌遊表',!bad.length,bad.join())}
{const src=require('fs').readFileSync(process.env.HTML,'utf8');ok('沒有 bloodTop、.bl',!/bloodTop|\.bl\b/.test(src));S.solo=false;ok('組隊困難題寫時間',sr(1).includes('也是'))}
// 13. 12-08p（恢復預設已改成三種預設，不會請人離開座位）
{fresh('friend');ok('組隊逆轉之丘沒有主持人',!fds('rev').includes('主持人'));ok('組隊規則頁最低分那條沒有主持人',!L('rMore2').includes('主持人'));LANG='fr';ok('法文組隊逆轉之丘沒有 juge',!fds('rev').includes('juge'));LANG='zh';
 fresh('solo');ok('各自為營逆轉之丘說明不寫主持人也算（使用者決定：只拿掉文字，計算照舊）',!fds('rev').includes('主持人也算'))}
// 14. 12-08q：翻開覆蓋之前的加分卡列成（無效）；之後的照算
{fresh('friend');D({type:'cfgDone'});for(let i=0;i<6;i++)addBot();D({type:'start'});bots=[];toFirstQ();S.fieldOf[S.si]='qc';S.teams.forEach(t=>t.score=5);S.win=null;
 S.phase='reveal';S.picksShown=true;S.judged={};S.teams.forEach((t,i)=>{t.base=i===1?0:2;S.judged[i]=1});S.teams[0].hand=['plus'];S.teams[2].hand=['plus'];S.teams[1].hand=['nullify'];D({type:'confirmScore'});if(S.phase==='fstep')D({type:'fsGo'});
D({type:'useCard',team:0,card:'plus'});D({type:'useCard',team:1,card:'nullify'});D({type:'useCard',team:2,card:'plus'});
 for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});if(S.phase==='post')D({type:'apply'});
 const it=settleItems(0).map(x=>x[0]).join(' ');ok('之前的加分卡列成（無效）',/加分卡（無效）/.test(it),it);const it2=settleItems(2).map(x=>x[0]).join(' ');ok('之後的加分卡照算',S.teams[2].gained>0&&!/加分卡（無效）/.test(it2.split('翻開覆蓋')[1]||''),it2+' / '+S.teams[2].gained)}
{fresh('friend');ok('組隊失業補助寫隊伍',fds('dole').includes('最少的隊伍'));fresh('solo');ok('各自為營失業補助寫人',fds('dole').includes('最少的人（同分'));S.solo=true;
 ok('作答前出卡時間',L('cardTime').includes('作答前出卡時間'));}
// 15. 12-08r
{const a=cleanAct({type:'joinSlot',pid:'p'+'x12345678',g:'f',pq:2,pa:1});ok('手機的個人資料不會被濾掉',a.g==='f'&&a.pq===2&&a.pa===1,JSON.stringify(a))}
{fresh('solo');D({type:'cfgSoloN',v:5});D({type:'cfgDone'});for(let i=0;i<5;i++)addBot();D({type:'start'});bots=[];toFirstQ();const o=S.teams.map((t,i)=>i).filter(i=>i!==S.judge);
 S.teams.forEach(t=>{t.base=0;t.link=false});S.teams[o[0]].base=2;const linkI=o[1];S.teams[linkI].link=true;
 ok('只靠連線卡得分不算答對（獨家卡）',!rightNow(linkI)&&rightNow(o[0]));S.win={kind:'post',done:S.teams.map(()=>false),used:S.teams.map(()=>false)};S.teams[linkI].hand=['plus'];
 ok('只靠連線卡得分不能用加分卡',!usable(linkI,'post').includes('plus'));ok('程式不再把連線卡算進答對',!/linkOn/.test(rightNow.toString()))}
{globalThis.__NOFIELDS=false;fresh('friend');D({type:'cfgDone'});for(let i=0;i<6;i++)addBot();D({type:'start'});bots=[];toFirstQ();S.fieldOf[S.si]='rev';S.fRev[S.si]=true;S.teams.forEach((t,i)=>t.score=i===0?1:5);S.win=null;
 S.phase='reveal';S.picksShown=true;S.judged={};S.teams.forEach((t,i)=>{t.base=2;S.judged[i]=1});D({type:'confirmScore'});if(S.phase==='fstep')D({type:'fsGo'});if(S.phase==='post'){for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});if(S.phase==='post')D({type:'apply'})}
 const e=(S.log||[]).filter(x=>x.k==='rev');ok('逆轉之丘有自己的紀錄',e.length===1&&(e[0].d.l||[]).length===1,JSON.stringify(e)+curField());globalThis.__NOFIELDS=true}
ok('組隊翻開覆蓋說明沒有獨家卡',!CARDS.nullify.zh.d.includes('獨家卡'));
