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
{newGame('solo',4,{only:['school','rev','qc','market']});toFirstQ();S.stage=1;S.q=S.pool[1].findIndex(q=>!q.each);const J=S.judge,o=S.teams.map((_,i)=>i).filter(i=>i!==J);
 S.answers={};S.teams.forEach(t=>S.answers[t.pa]='333');S.teams[o[1]].link=true;S.jShown=true;S.phase='reveal';
 ok('連線卡：一模一樣自動算',linkHit(o[1]).length>0);ok('確認得分時不會說連線卡還沒判',!unjudged().some(x=>x.includes('🔗')),unjudged().join());
 if(fsNow()){D({type:'schoolPick',mode:'none'});D({type:'fsGo'})}D({type:'confirmScore'});if(S.phase==='fstep'){D({type:'schoolPick',mode:'none'});D({type:'fsGo'})}if(S.phase==='post')D({type:'apply'});
 ok('連線卡加分（自己也猜對）',S.teams[o[1]].linkG>0,S.teams[o[1]].linkG)}
// 2. 組隊、沒有手機：學校／偵訊室可以點沒手機的人
{newGame('couple',0,{only:['school','rev','qc','market','bet'],teams:3});toFirstQ();S.fieldOf[S.si]='school';S.fRev[S.si]=true;S.phase='reveal';
 const c=intgCands();ok('學校：沒有手機也有人選、只有猜題者',c.length===S.teams.length&&c.every(x=>x.endsWith('a')),c.join());ok('學校步驟在公布答案前（沒有被略過）',S.phase==='reveal'&&fsNow());
 const sc=S.teams[1].score;D({type:'schoolPick',mode:'team1a'});D({type:'fsGo'});D({type:'confirmScore'});if(S.phase==='post')D({type:'apply'});ok('學校：第二隊 +1',S.teams[1].score===sc+1);
 ok('紀錄寫出誰分享',S.log.some(e=>e.k==='school'&&e.d.n.includes(tn(1))))}
{newGame('couple',0,{only:['intg','rev','qc','market','bet'],teams:3});toFirstQ();S.fieldOf[S.si]='intg';S.fRev[S.si]=true;S.phase='reveal';S.teams.forEach(t=>t.score=2);
 ok('偵訊室步驟在公布答案前（沒有被略過）',S.phase==='reveal'&&fsNow());D({type:'intgPick',mode:'team2a'});D({type:'intgSet',v:0});D({type:'fsGo'});D({type:'confirmScore'});if(S.phase==='post')D({type:'apply'});ok('偵訊室：第三隊 −1',S.teams[2].score===1)}
// 3. 投票所：沒有手機的隊伍由主持人代按，沒投完不能繼續
{newGame('friend',0,{only:['vote','rev','qc','market','bet'],teams:4});toFirstQ();S.order[S.si]=1;S.stage=1;S.q=0;S.fieldOf[S.si]='vote';S.fRev[S.si]=true;S.phase='reveal';S.teams.forEach(t=>{t.base=0;t.score=0});
 D({type:'confirmScore'});ok('投票所步驟沒有被略過',S.phase==='fstep'&&S.vote&&S.vote.c.length===S.teams.length,JSON.stringify(S.vote));
 const H=hview();ok('主持畫面有代按的按鈕',H.includes('data-act="vote" data-team="0"'));
 D({type:'fsGo'});ok('沒投完不能繼續',S.phase==='fstep');
 S.teams.forEach((_,i)=>D({type:'vote',team:i,v:i===2?0:2}));D({type:'vote',v:2});ok('都投完',voteDone());D({type:'fsGo'});if(S.phase==='post')D({type:'apply'});
 ok('最高票 +1',S.teams[2].score===1,S.teams.map(t=>t.score).join('/'));ok('紀錄有投票結果',S.log.some(e=>e.k==='vote'&&e.d.w===tn(2)))}
// 4. 投注站：沒有手機也能押，押完才能作答，紀錄寫誰押誰
{newGame('couple',0,{only:['bet','rev','qc','market','school'],teams:3});toFirstQ();S.fieldOf[S.si]='bet';S.fRev[S.si]=true;S.phase='pre';S.bets={};
 ok('每隊都有押注對象',S.teams.every((_,i)=>betTarget(i)!=null));const H=hview();ok('主持畫面有押注按鈕',H.includes('data-act="bet" data-team="0"'));
 D({type:'startAnswer'});ok('還沒押不能開始',S.phase==='pre');S.teams.forEach((_,i)=>D({type:'bet',team:i,mode:i?'n':'y'}));D({type:'startAnswer'});ok('押完開始作答',S.phase==='answering');
 S.phase='reveal';S.teams.forEach((t,i)=>t.base=i===1?3:0);D({type:'confirmScore'});if(S.phase==='post')D({type:'apply'});
 const L0=S.log.find(e=>e.k==='bet');ok('紀錄：誰押誰、猜中沒',L0&&L0.d.l.length===3,JSON.stringify(L0&&L0.d))}
// 5. 廟宇：頭香寫進紀錄和本題得分、動畫上面有頭香；起始 1 分
// 6. 轉場卡：手機上看到的跟主持人一樣能用
{newGame('friend',6,{only:['market','rev','bet','qc','school','intg']});toFirstQ();S.teams[0].hand=['trans'];S.win=null;openWindow('pre');
 const c=client(S.teams[0].pa);ok('手機收到勾選的場地',c.fieldPool&&c.fieldPool.length===S.fieldPool.length);
 const keep=S;S=c;const g=fieldSwapOpts().length;S=keep;ok('手機算得出可以換的場地',g>0&&g===fieldSwapOpts().length,g);
 const H=view(S.teams[0].pa);ok('手機的轉場卡沒有被擋',!H.includes(L('gwNoField')))}
// 7. 得分紀錄照結算順序：答案 → 場地 → 卡片 → 加分卡
{newGame('friend',6,{only:['school','rev','qc','market','bet']});toFirstQ();S.fieldOf[S.si]='school';S.fRev[S.si]=true;S.teams.forEach(t=>{t.score=0;t.base=0});
 S.teams[1].base=3;S.teams[1].double=true;S.teams[1].bonus=2;S.school={pid:S.teams[1].pa};S.phase='post';applyScores();
 const tag=S.log.filter(e=>e.k==='score').pop().d.l[1][3];const pos=['答案得分','學校','雙倍卡','加分卡'].map(x=>tag.indexOf(x));ok('紀錄順序',pos.every((p,k)=>p>=0&&(k===0||p>pos[k-1])),tag)}
// 8. 手機收不到、但手機自己要算的狀態（只列出來給人看）
{newGame('friend',6);toFirstQ();const c=client(S.teams[0].pa);const miss=Object.keys(S).filter(k=>!(k in c));console.log('手機收不到的欄位：',miss.join(','))}
// 9. 每張卡：手機算出來能不能用，要跟主持人一樣
for(const mode of ['friend','solo']){newGame(mode,mode==='solo'?4:6,{only:['market','rev','bet','qc','school','intg']});toFirstQ();const i=S.teams.findIndex((t,j)=>!(S.solo&&j===S.judge));
 const diff=[];Object.keys(CARDS).forEach(c=>{S.teams[i].hand=[c];S.teams[i].score=2;const h=JSON.stringify(guardWhy(i,c)||''),u=usable(i,'pre').includes(c);const keep=S;S=client(S.teams[i].pa);const p=JSON.stringify(guardWhy(i,c)||''),v=usable(i,'pre').includes(c);S=keep;if(h!==p||u!==v)diff.push(c+':'+h+'/'+p+':'+u+'/'+v)});
 ok(mode+'：每張卡手機和主持人判斷一樣',!diff.length,diff.join(' | '))}
// 10. 按鈕的 data-* 不能是空字串（點了會被丟掉，例如偵訊室「換人」）
{const src=require('fs').readFileSync(process.env.HTML,'utf8');const bad=src.match(/data-(?:act|mode|team|v|pid|card)=\\?"\\?"/g);ok('沒有空的 data-* 按鈕參數',!bad,bad&&bad.join())}
// 11. 偵訊室：選人 → 直接判（沒有偵訊中那頁）→ 判完 2.5 秒動畫；換人可以按
{newGame('couple',0,{only:['intg','rev','qc','market','bet'],teams:3});toFirstQ();S.fieldOf[S.si]='intg';S.fRev[S.si]=true;S.phase='reveal';D({type:'confirmScore'});
D({type:'intgPick',mode:'team0a'});ok('選人後直接判',S.intg&&!S.intg.live);let H=hview();ok('沒有「偵訊結束」',!H.includes('data-act="intgEnd"'));
ok('判的按鈕沒有 ○×、沒有寫扣分',H.includes('>說得出來<')&&H.includes('>說不出來<'));
const ms=[...H.matchAll(/data-act="intgPick" data-mode="([^"]+)"/g)].map(x=>x[1]);ok('每個人那一列都能點',ms.length===intgCands().length);const o=ms.find(x=>x!==S.intg.pid);if(o){D({type:'intgPick',mode:o});ok('點別人就換人',S.intg&&S.intg.pid===o)}D({type:'intgSet',v:0});ok('判的時候還不播動畫',!S.anim||S.anim.k!=='intgRes');D({type:'fsGo'});ok('按送出才播偵訊室動畫',S.anim&&S.anim.k==='intgRes'&&S.anim.yn===false)}
// 12. 轉場卡換進廟宇：這張轉場卡不算頭香，之後第一張才算
// 13. 失業補助：紀錄只寫一次，而且在得分後面
{newGame('friend',6,{only:['dole','rev','qc','market','school','intg']});toFirstQ();S.fieldOf[S.si]='dole';S.fRev[S.si]=true;S.phase='reveal';S.teams.forEach(t=>t.base=0);D({type:'confirmScore'});if(S.phase==='post')D({type:'apply'});
 const L2=S.log.slice(-6).map(e=>e.k);ok('失業補助寫在得分後面',L2.indexOf('dole')>L2.indexOf('score'),L2.join());const sc=S.log.filter(e=>e.k==='score').pop();ok('得分那行不重複寫抽牌',!sc.d.l.some(r=>r[3].includes('失業')));const ch=JSON.stringify(S.anim||{});ok('失業補助有動畫（哪幾隊抽牌）',ch.includes('doleRes'),ch.slice(0,200));const cs=JSON.stringify(cleanState(JSON.parse(JSON.stringify(S))).anim||{});ok('手機也收得到失業補助動畫',cs.includes('doleRes'),cs.slice(0,200))}
// 14. 動畫：投票開獎、逆轉之丘、投注對獎，手機收得到
{newGame('friend',6,{only:['vote','rev','qc','market','bet']});toFirstQ();S.order[S.si]=1;S.stage=1;S.q=0;S.fieldOf[S.si]='vote';S.fRev[S.si]=true;S.phase='reveal';S.teams.forEach((t,i)=>t.base=0);
 D({type:'confirmScore'});voteKeys().forEach(k=>{const own=voteOwn(k);const c=S.vote.c.find(x=>x!==own);if(k==='host')D({type:'vote',v:c});else if(k[0]==='t'&&!validPid(k))D({type:'vote',team:+k.slice(1),v:c});else D({type:'vote',pid:k,v:c},true)});
 ok('投完出現開獎動畫',S.anim&&S.anim.k==='voteRes',JSON.stringify(S.anim));ok('手機收得到開獎動畫',client(S.teams[0].pa).anim.k==='voteRes')}
{newGame('friend',6,{only:['rev','vote','qc','market','bet']});toFirstQ();S.fieldOf[S.si]='rev';S.fRev[S.si]=true;S.teams.forEach((t,i)=>{t.score=i*3;t.base=0});S.teams[0].base=2;S.teams[0].double=true;S.phase='post';applyScores();
 ok('逆轉之丘動畫先播',S.anim&&S.anim.k==='rev'&&S.anim.l.length>0,JSON.stringify(S.anim));ok('接著雙倍卡',S.anim.then&&S.anim.then.k==='x2');const c=client(S.teams[1].pa);ok('手機收得到接下來的動畫',c.anim.then&&c.anim.then.k==='x2')}
{newGame('friend',6,{only:['bet','vote','qc','market','rev']});toFirstQ();S.fieldOf[S.si]='bet';S.fRev[S.si]=true;S.bets={0:'y',1:'n'};S.teams.forEach(t=>t.base=0);S.phase='post';applyScores();
 ok('投注對獎動畫',S.anim&&S.anim.k==='betRes'&&S.anim.r[0]===0&&S.anim.r[1]===1,JSON.stringify(S.anim))}
// 15. 連線卡：可以寫好幾個答案的題目，主持人數幾個一樣，一個 +1，最多 +4
{newGame('friend',6,{only:['school','rev','qc','market','bet']});toFirstQ();S.stage=1;S.order[S.si]=1;S.q=S.pool[1].findIndex(q=>q.each);S.teams.forEach(t=>{t.base=0;t.score=0});
 S.answers={};S.teams.forEach(t=>{S.answers[t.pa]='a、b、c';S.answers[t.pb]='a、b、c'});S.teams[0].link=true;S.phase='reveal';
 ok('複數答案不自動算（要主持人判）',!linkHit(0).length&&linkPend(0));const H=hview();ok('主持人有 0～4 個的選項',H.includes('data-act="setLink" data-team="0" data-v="4"'));
 D({type:'setLink',team:0,v:3});{let g=0;while(fsHold()&&!fsNow()&&g++<9)D({type:'revealNext'})}if(fsNow()){D({type:'schoolPick',mode:'none'});D({type:'fsGo'})}D({type:'confirmScore'});if(S.phase==='fstep'){D({type:'schoolPick',mode:'none'});D({type:'fsGo'})}if(S.phase==='post')D({type:'apply'});ok('3 個一樣 +3',S.teams[0].linkG===3&&S.teams[0].gained===3,S.teams[0].linkG+'/'+S.teams[0].gained)}
// 16. 成對按鈕：扣分／答錯在左邊，加分／答對在右邊
{const src=require('fs').readFileSync(process.env.HTML,'utf8');const bad=[...src.matchAll(/data-act="(\w+)"[^>]{0,80}data-(?:v|mode)="(1|y)"[^<]{0,60}<\/button>\s*<button[^>]{0,60}data-act="\1"[^>]{0,60}data-(?:v|mode)="(0|n)"/g)].map(m=>m[1]);ok('成對的按鈕都是負的在左、正的在右',!bad.length,bad.join())}
// 17. 廟宇 + 搶奪卡（等對方給牌）：頭香跟著搶奪卡動畫出現，不先單獨播
// 18. 題庫超過 40 題：手機還是收得到最後一題（不會空白）
for(const mode of ['friend','solo']){newGame(mode,mode==='solo'?4:6,{only:['rev','qc','market','bet']});toFirstQ();for(const s of [0,1,2,3]){const L=S.pool[s].length;S.stage=s;S.order[S.si]=s;S.q=L-1;S.phase='pre';const c=client(S.teams[0].pa);ok(mode+' 第 '+s+' 關 '+L+' 題，最後一題手機收得到',!!c&&c.q===L-1)}}
