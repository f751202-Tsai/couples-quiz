AUTOACK=true;LANG='zh';AUTOJ=true;testMode=true;global.AUTOMAP=false;
const ok=(n,c,x)=>console.log(n,c?'✓':'✗',x===undefined?'':x);
function fresh(mode){for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode})}
const src=require('fs').readFileSync(process.env.HTML,'utf8');
// 預防：手機會送的動作，reducer 用到的欄位都要被 cleanAct 留下
{const red=src.slice(src.indexOf('function reduce('),src.indexOf('function reduce(')+400000);const ca=cleanAct.toString();const miss=[];
 for(const t of CLIENT_ACTS){const i=red.indexOf("case'"+t+"':");if(i<0)continue;let j=red.indexOf("\n case'",i+5);if(j<0)j=i+3000;const body=red.slice(i,j);
  for(const m of body.matchAll(/\ba\.(\w+)/g)){const f=m[1];if(['type','pid'].includes(f))continue;if(!new RegExp('\\b'+f+':').test(ca))miss.push(t+'.'+f)}}
 ok('手機動作用到的欄位都會被 cleanAct 留下',!miss.length,[...new Set(miss)].join(' '))}
// 預防：送到手機的狀態，cleanState 不能把值丟掉（玩一場機器人局，每一步比對）
function roundTrip(){const bad=new Set();for(const t of S.teams)for(const pid of [t.pa,t.pb].filter(Boolean)){const a=stateFor(pid),b=cleanState(JSON.parse(JSON.stringify(a)));
  for(const k of Object.keys(a)){if(['timer','event'].includes(k))continue;/* 手機不跑倒數、不用 event.pid */const v=a[k];if(v&&typeof v==='object'&&!Array.isArray(v)&&b[k]&&typeof b[k]==='object'){for(const kk of Object.keys(v)){const x=v[kk];if(x==null||typeof x==='object')continue;if(b[k][kk]!==x)bad.add(k+'.'+kk.replace(/^p\w+/,'pid')+'='+x)}}}}return bad}
for(const mode of ['friend','solo']){fresh(mode);D({type:'cfgDone'});for(let i=0;i<(mode==='solo'?5:6);i++)addBot();D({type:'start'});const bad=new Set();let st=0;
 while(S.phase!=='final'&&st<2500){tickFor(400);st++;
  if(mode!=='solo'&&st%5===0){const ph=S.phase;if(ph==='intro')D({type:'oath'});else if(ph==='oath')D({type:'deal'});else if(ph==='deal')D({type:'stageIntro'});else if(ph==='stageIntro')D({type:'draw'});else if(ph==='pre'&&S.win&&S.win.done.every(Boolean)&&!S.steal)D({type:'startAnswer'});
   else if(ph==='reveal'){S.teams.forEach((t,i)=>{if(!autoScored().base(i))D({type:'setBase',team:i,v:0})});D({type:'confirmScore'})}else if(ph==='post'&&S.win&&S.win.done.every(Boolean))D({type:'apply'});else if(ph==='result')D({type:'next'});else if(ph==='stageEnd')D({type:'nextStage'})}
  if(st%3===0)roundTrip().forEach(x=>bad.add(x))}
 ok(mode+'：手機收到的狀態沒有被丟掉的值',!bad.size,[...bad].slice(0,8).join(' '))}
// 好友卡：是／不是 的選擇手機看得到
{const s={fpicks:{pabcdefgh1:'y',pabcdefgh2:'n',pabcdefgh3:'a'}};const c=cleanState({...stateFor(null),...s});ok('好友卡 是／不是 會傳到手機',c.fpicks.pabcdefgh1==='y'&&c.fpicks.pabcdefgh2==='n',JSON.stringify(c.fpicks))}
// 各自為營大廳：設定 5 人，一開始就排 5 個座位；手機沒有開始鈕
{globalThis.__ALLOWEMPTY=false;fresh('solo');D({type:'cfgSoloN',v:5});D({type:'cfgDone'});for(let i=0;i<4;i++)addBot();role='host';render();const v=appEl.innerHTML;
 ok('房主畫面寫 5 人遊戲、5 個座位',v.includes('5 人遊戲')&&(v.match(/class="team"/g)||[]).length>=5);ok('還沒坐滿開始鈕是灰的',/<button class="big" disabled>還差 1 人/.test(v));
 const p=S.teams[0].pa,keep=S;role='client';myPid=p;myName='x';S=cleanState(JSON.parse(JSON.stringify(stateFor(p))));render();const w=appEl.innerHTML;S=keep;role='host';
 ok('手機也排 5 個座位、寫 5 人遊戲（另外 1 格是觀眾）',(w.match(/class="lsl/g)||[]).length===6&&w.includes('5 人遊戲'),(w.match(/class="lsl/g)||[]).length);ok('手機沒有開始鈕',!/data-act="start"/.test(w));globalThis.__ALLOWEMPTY=true}
// C：每關結束猜題者、被猜者互換（設定開關，預設開）
for(const on of [true,false]){fresh('friend');if(!on)D({type:'cfgSwapRoles'});D({type:'cfgDone'});for(let i=0;i<6;i++)addBot();D({type:'start'});bots=[];
 const before=S.teams.map(t=>[t.pa,t.pb].join());goNextStage();const after=S.teams.map(t=>[t.pb,t.pa].join());
 ok(on?'開：進下一關互換、有動畫和紀錄':'關：不互換',on?before.join()===after.join()&&S.anim&&S.anim.k==='roleSwap'&&(S.log||[]).some(e=>e.k==='roleSwap'):before.join()===S.teams.map(t=>[t.pa,t.pb].join()).join())}
{fresh('solo');D({type:'cfgDone'});for(let i=0;i<4;i++)addBot();D({type:'start'});bots=[];const b=S.teams.map(t=>t.pa).join();goNextStage();ok('各自為營不互換',b===S.teams.map(t=>t.pa).join()&&!(S.anim&&S.anim.k==='roleSwap'))}
// 沒有卡片：畫面上不出現出卡流程的字
{fresh('friend');D({type:'cfgCards'});D({type:'cfgDone'});for(let i=0;i<6;i++)addBot();D({type:'start'});bots=[];const seen=new Set();let st=0;
 while(S.phase!=='final'&&st<3000){tickFor(400);st++;const ph=S.phase;if(st%5===0){if(ph==='intro')D({type:'oath'});else if(ph==='oath')D({type:'deal'});else if(ph==='map')D({type:S.mapStep?'deal':'mapNext'});else if(ph==='deal')D({type:'stageIntro'});else if(ph==='stageIntro')D({type:'draw'});else if(ph==='pre')D({type:'startAnswer'});else if(ph==='reveal'){S.teams.forEach((t,i)=>{if(!autoScored().base(i))D({type:'setBase',team:i,v:0})});D({type:'confirmScore'})}else if(ph==='post')D({type:'apply'});else if(ph==='result')D({type:'next'});else if(ph==='stageEnd')D({type:'nextStage'})}
  if(st%7===0){render();const v=appEl.innerHTML;['出卡時間','抽到的牌','丟掉','手牌','🃏 卡片'].forEach(w=>{if(v.includes(w))seen.add(ph+':'+w)})}}
 ok('沒有卡片：畫面沒有卡片流程的字',!seen.size,[...seen].join(' '))}
// 12-09b
{const keep=globalThis.__DEFPRESET;delete globalThis.__DEFPRESET;for(const k in store)delete store[k];startHost(false);ok('第一次開房是基本設定',S.cfg.preset==='basic'&&S.cfg.cards.advOn===false&&!S.cfg.fields.on&&!S.cfg.st[2].on);globalThis.__DEFPRESET=keep}
{fresh('solo');D({type:'cfgPreset',mode:'basic'});ok('快速設定亮著',S.cfg.preset==='basic');D({type:'cfgCount',stage:0,v:-1});ok('改題數後模式不變（各模式自己記住題數）',S.cfg.preset==='basic');D({type:'cfgPreset',mode:'basic'});D({type:'cfgCards'});ok('關卡片後不再亮',S.cfg.preset===null)}
ok('各自為營主持人可以用懲罰卡',JUDGE_OK.includes('punish')&&(()=>{const so=S.solo;S.solo=true;const r=!cdl('punish').includes('不能用');S.solo=so;return r})());
ok('比手畫腳只有一種寫法',!require('fs').readFileSync(process.env.HTML,'utf8').includes('比手劃腳'));
{fresh('friend');LANG='fr';ok('法文組隊壽司店寫每隊',fds('sushi').includes('chaque équipe'));fresh('solo');ok('法文各自為營偵訊室寫 juge',fds('intg').includes('le juge'));LANG='zh'}
{fresh('solo');D({type:'cfgSoloN',v:8});D({type:'cfgDone'});for(let i=0;i<8;i++)addBot();D({type:'start'});bots=[];const p=S.teams[(S.judge+1)%8].pa;S.stage=0;S.order[S.si]=0;S.q=0;S.phase='answering';S.jready=true;S.pick3={[p]:'t3'};S.bet2={[p]:true};S.pick2={[p]:'t2'};D({type:'betMode',pid:p,v:1});ok('切回單押：第 3 個也清掉',!(S.pick3||{})[p]);
 S.phase='reveal';const r=dispatch({type:'away',pid:p,sec:5},true);ok('公布答案時不算離開畫面',!(S.away||{})[p])}
// 12-09c：翻開覆蓋之後才出的獨家卡照樣有效；之前出的作廢
for(const after of [true,false]){fresh('solo');D({type:'cfgDone'});for(let i=0;i<5;i++)addBot();D({type:'start'});bots=[];S.stage=1;S.order[S.si]=0;S.q=0;S.phase='post';
 const j=S.judge,x=(j+1)%5,y=(j+2)%5;S.teams.forEach((t,i)=>{perQ(t);t.score=i===x?0:5});S.teams[x].base=2;
 if(!after)S.teams[x].excl=true;S.nullify={by:y,was:{}};if(after){S.teams[x].excl=true;S.teams[x].exA=true}
 ok(after?'翻開覆蓋後還能出獨家卡':'(略)',!after||guardWhy(x,'excl')===null,JSON.stringify(guardWhy(x,'excl')));
 applyScores();const it=(S.settle&&S.settle.it||[])[x]||[];const ex=it.filter(e=>e.c==='excl');
 ok(after?'翻開覆蓋後出的獨家卡有加分、不標無效':'翻開覆蓋前出的獨家卡作廢',after?S.teams[x].exG>0&&ex.length===1&&!ex[0].x:S.teams[x].exG===0&&ex.every(e=>e.x),JSON.stringify(it))}
// 12-09d：第二張翻開覆蓋的卡作廢第一張之後出的加分卡、獨家卡
{fresh('solo');D({type:'cfgDone'});for(let i=0;i<5;i++)addBot();D({type:'start'});bots=[];S.stage=1;S.order[S.si]=0;S.q=0;S.phase='post';
 const j=S.judge,x=(j+1)%5,y=(j+2)%5,z=(j+3)%5;S.teams.forEach((t,i)=>{perQ(t);t.score=i===x?0:5});S.teams[x].base=2;
 S.nullify={by:y,bys:[y],was:{}};S.teams[x].excl=true;S.teams[x].exA=true;S.teams[x].bonus=1;
 ok('第一張之後有加分，可以再出翻開覆蓋',guardWhy(z,'nullify')===null,JSON.stringify(guardWhy(z,'nullify')));
 S.win={kind:'post',done:S.teams.map(()=>false),used:S.teams.map(()=>false)};S.teams[z].hand=['nullify'];D({type:'useCard',team:z,card:'nullify',pid:S.teams[z].pa});
 ok('第二張翻開覆蓋生效',S.nullify&&S.nullify.by===z&&S.nullify.bys.length===2&&S.teams[x].bonus===0,JSON.stringify(S.nullify));
 applyScores();const it=S.settle.it[x];ok('第二張之後：加分卡、獨家卡都作廢',S.teams[x].gained===0&&it.filter(e=>e.c==='excl'||e.c==='plus').every(e=>e.x),JSON.stringify(it))
 ok('沒有新的加分就不能再出',(()=>{S.settle=null;S.phase='post';S.win={kind:'post',done:S.teams.map(()=>false),used:S.teams.map(()=>false)};S.nullify={by:z,bys:[y,z],was:{}};S.teams.forEach(t=>{t.bonus=0;t.exA=false});S.teams[z].hand=['nullify'];return guardWhy(z,'nullify')!==null})())}
{fresh('solo');D({type:'cfgAdd',stage:2,text:'測試專家',ctype:'each'});const q=S.cfg.st[2].custom.slice(-1)[0];ok('自訂專家題 1 個 2 分、最多 6 分',q.each&&q.unit===2&&q.max===6,JSON.stringify(q));
 D({type:'cfgAdd',stage:1,text:'測試困難',ctype:'each'});const q2=S.cfg.st[1].custom.slice(-1)[0];ok('自訂困難題 1 個 1 分、最多 3 分',q2.max===3&&(q2.unit|0)<=1);
 ui.qopen={2:true};ui.wzSub='bank';render();ok('專家題選項寫 1 個 2 分',appEl.innerHTML.includes('答對 1 個 2 分（最多 6 分）'))}
// 12-09e
{fresh('solo');S.cfg.st[3].count=3;D({type:'cfgStar',stage:3,qi:0});D({type:'cfgStar',stage:3,qi:2});D({type:'cfgSel',stage:3,qi:5});D({type:'cfgStar',stage:3,qi:5});
 ok('星星可以打，自動勾選',S.cfg.st[3].star.join()==='0,2,5'&&S.cfg.st[3].sel[5]===true,JSON.stringify(S.cfg.st[3].star));
 D({type:'cfgStar',stage:3,qi:7});ok('星星滿了（＝題數）不能再打',S.cfg.st[3].star.length===3);
 D({type:'cfgCount',stage:3,v:-1});ok('星星數＝題數時不能減題數',S.cfg.st[3].count===3);
 ui.qopen={3:true};ui.wzSub='qs';render();ok('滿了的 ☆ 變灰',/data-act="cfgStar" data-stage="3" data-qi="7"\s+disabled/.test(appEl.innerHTML));
 ok('題目有編號',/<span class="muted">1\.<\/span>/.test(appEl.innerHTML));
 D({type:'cfgSel',stage:3,qi:2});ok('取消勾選會拿掉星星',S.cfg.st[3].star.join()==='0,5');
 D({type:'cfgAdd',stage:3,text:'自訂星星題'});const ci=S.cfg.st[3].custom.length-1;D({type:'cfgStar',stage:3,qi:ci,mode:'c'});ok('自訂題也能打星',S.cfg.st[3].custom[ci].star===true&&starN(3)===3);
 const sv=JSON.stringify(S.cfg);store[CFG_KEY]=sv;const c2=loadCfg();ok('星星會存起來',c2.st[3].star.join()==='0,5'&&c2.st[3].custom[ci].star===true);
 // 開局：星星題先出，換題卡不換成星星題
 D({type:'cfgDone'});for(let i=0;i<4;i++)addBot();D({type:'start'});bots=[];
 const stz=S.stars[3];ok('開局記住星星題',stz.length===3,JSON.stringify(stz));
 S.stage=3;S.used[3]=[];const got=[];for(let k=0;k<3;k++){drawNewQ('draw');got.push(S.q)}ok('前三題都是星星題',got.every(q=>stz.includes(q)),JSON.stringify(got));
 S.used[3]=[stz[0]];S.q=stz[0];let bad=0;for(let k=0;k<30;k++){S.used[3]=[stz[0]];drawNewQ('swap');if(stz.includes(S.q))bad++}ok('換題卡不會換到星星題',bad===0);
 const ph=cleanState(stateFor(S.teams[1].pa));ok('手機收到星星題資料',JSON.stringify(ph.stars[3])===JSON.stringify(stz))}
{fresh('solo');D({type:'cfgSoloN',v:3});const before=S.cfg.st[0].count;const f=fairFix(3);if(f&&f.up)D({type:'fairFix',mode:'up'});else D({type:'cfgCountSet',stage:0,v:before+1});
 ok('按「改成 n 題」：題數不再自動、模式不變',S.cfg.countAuto===false&&S.cfg.preset!==null);
 store[CFG_KEY]=JSON.stringify({mode:'couple',st:[{on:true,count:3}]});ok('舊存檔沒有記快速設定：不亮按鈕',loadCfg().preset===null)}
{fresh('solo');D({type:'cfgDone'});for(let i=0;i<4;i++)addBot();D({type:'start'});bots=[];S.stage=1;S.order[S.si]=1;S.q=0;S.phase='post';S.win={kind:'post',done:S.teams.map(()=>false),used:S.teams.map(()=>false)};
 const j=S.judge,x=(j+1)%4;S.teams.forEach(t=>{perQ(t);t.score=3});S.incense={by:x,team:x};
 const anyIt=scorePass().it.some(L=>L.some(e=>e.d));S.teams[(j+2)%4].hand=['nullify'];
 ok('只有場地／頭香加分時也能出翻開覆蓋',!anyIt||guardWhy((j+2)%4,'nullify')===null,JSON.stringify(guardWhy((j+2)%4,'nullify'))+' it:'+anyIt)}
ok('出櫃題搬到簡單題（歡樂題）',BANKS.friend[3].some(q=>/有機會出櫃/.test(q.zh)&&q.adv)&&BANKS.friend[1].filter(q=>/有機會出櫃/.test(q.zh)).every(q=>q.gone)&&BANKS.solo[1].filter(q=>/有機會出櫃/.test(q.zh)).every(q=>q.gone))
{fresh('solo');D({type:'cfgSoloN',v:8});D({type:'cfgDone'});render();const cap=soloCap();ok('大廳超過 5 個座位分兩排平均',new RegExp('class="setup" style="--n:'+(cap<=5?cap:Math.ceil(cap/2))+'"').test(appEl.innerHTML),cap);
 undoStack.push(JSON.stringify(S));D({type:'undo'});ok('上一步後機器人等 5 秒',botWaitUntil>performance.now()+4000)}

// 12-09g：手機大廳人數跟著設定改（之前手機沒有設定檔，永遠寫 4 人）
for(const n of [3,7,8]){globalThis.__ALLOWEMPTY=false;fresh('solo');D({type:'cfgSoloN',v:n});D({type:'cfgDone'});for(let i=0;i<2;i++)addBot();
 const p=S.teams[0].pa,keep=S;role='client';myPid=p;S=cleanState(JSON.parse(JSON.stringify(stateFor(p))));render();const w=appEl.innerHTML;S=keep;role='host';
 ok('手機大廳 '+n+' 人：標題和座位數對',w.includes(n+' 人遊戲')&&(w.match(/class="lsl/g)||[]).length===n+1,(w.match(/class="lsl/g)||[]).length);globalThis.__ALLOWEMPTY=true}
// 12-10c：遊戲紀錄標 ⭐
{fresh('solo');D({type:'cfgSoloN',v:4});const st=S.cfg.st[1];D({type:'cfgCount',stage:1,v:3-st.count});const b=BANKS.solo[1];b.map((q,i)=>i).filter(i=>st.sel[i]&&!b[i].gone).slice(0,3).forEach(i=>D({type:'cfgStar',stage:1,qi:i}));
 D({type:'cfgDone'});for(let i=0;i<4;i++)addBot();D({type:'start'});bots=[];S.stage=1;S.used[1]=[];drawNewQ('draw');glog('q',{x:qtxtJ(),st:isStarQ()?1:0});
 const e=S.log[S.log.length-1];ok('紀錄的題目標 ⭐',e.d.st===1&&logListHTML([e]).includes('⭐'),logListHTML([e]).slice(0,200))}
// 12-10e
{fresh('solo');D({type:'cfgSoloN',v:10});ok('各自為營最多 8 人',S.cfg.soloN===8);render();ok('設定頁沒有 9、10 人按鈕',!appEl.innerHTML.includes('data-act="cfgSoloN" data-v="9"'));}
{fresh('solo');D({type:'cfgSoloN',v:4});D({type:'cfgDone'});for(let i=0;i<4;i++)addBot();D({type:'start'});bots=[];S.phase='jintro';S.jok=[];const W=jWaiters();S.jok=W.slice(1);render();const h=appEl.innerHTML;
 ok('主持人介紹：房主畫面看得到誰還沒按知道了',(h.match(/還沒按「知道了」/g)||[]).length===1&&!h.includes(L('decided')),(h.match(/還沒按「知道了」/g)||[]).length)}
{fresh('solo');D({type:'cfgSoloN',v:4});D({type:'cfgDone'});for(let i=0;i<4;i++)addBot();D({type:'start'});bots=[];S.stage=0;S.q=0;const q={zh:'主持人會選誰？',fr:'x',pk:1};S.pool[0][0]=q;
 ok('題目裡的主持人名字沒有頭像',!qHTML(q,1).includes('class="av'),qHTML(q,1));ok('選項名字沒有頭像',!pickName('t1',null,28).includes('class="av'))}
ok('上課／上班',BANKS.friend[0].some(q=>q.zh==='誰上課／上班比較愛睡覺？'))
// 12-10f：最多人選
{fresh('solo');D({type:'cfgSoloN',v:5});D({type:'cfgDone'});for(let i=0;i<5;i++)addBot();D({type:'start'});bots=[];S.stage=0;S.order[S.si]=0;S.q=0;S.judge=0;S.phase='reveal';S.picks={};S.pick2={};
 S.teams.forEach((t,i)=>{if(i)S.picks[t.pa]=i<3?'t1':i===3?'t2':'t3'});const tp=topPicks();ok('最多人選：只算主持人以外、取最多票',tp&&tp.v.join()==='t1'&&tp.n===2,JSON.stringify(tp));
 S.picks[S.teams[4].pa]='t2';S.picks[S.teams[3].pa]='t2';const tp2=topPicks();ok('同票全部列出',tp2.v.length===2&&tp2.n===2,JSON.stringify(tp2));
 render();ok('房主畫面顯示最多人選、答案區沒有頭像',appEl.innerHTML.includes('最多人選')&&!/class="sologrid[\s\S]*class="av/.test(appEl.innerHTML.split('class="scores"')[0]));
 S.stage=1;S.order[S.si]=1;ok('困難題沒有最多人選',topPicks()===null)}
