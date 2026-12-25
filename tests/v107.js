// v107：題目 ID、標籤（12-25）：每題有試算表 ID 和標籤；勾選和 ⭐ 存 ID；標籤篩選（基本／桌遊／派對只出一般，我的玩法預設一般＋熟人）；題目設定頁新版面；我的題目只列自己寫的題目
AUTOACK=true;LANG='zh';AUTOJ=true;testMode=true;global.AUTOMAP=false;
const ok=(n,c,x)=>console.log(n,c?'✓':'✗',x===undefined?'':JSON.stringify(x));
function fresh(mode){for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode})}
const page=s=>{ui.qst=s;ui.wzSub='qst';role='bank';render();role='host';return appEl.innerHTML};
const vis=(s,t)=>BANKS[S.cfg.mode][s].filter((q,i)=>S.cfg.st[s].sel[i]&&!q.gone&&t.includes(q.tag)).length;
// 1 每題都有試算表的 ID 和標籤
{let bad=[],dup=[];for(const m in BANKS){const seen={};BANKS[m].forEach((b,s)=>b.forEach((q,i)=>{if(q.gone)return;if(!/^[ENHX]-\d{4}$/.test(q.id)||!TAGS.includes(q.tag))bad.push(m+s+':'+i);if(seen[q.id])dup.push(m+':'+q.id);seen[q.id]=1}))}
 ok('每題都有試算表 ID 和標籤',!bad.length,bad.slice(0,5));ok('同一個模式裡 ID 不重複',!dup.length,dup.slice(0,5));
 const f=BANKS.friend[0].find(q=>q.zh==='誰比較勤勞？'),so=BANKS.solo[0].find(q=>q.zh==='誰最勤勞？');ok('加了勤勞題（團體、個人同一個 ID）',f&&so&&f.id==='N-2018'&&so.id==='N-2018');
 ok('教室放煙火不出',BANKS.couple[0].filter(q=>/教室放煙火/.test(q.zh)).every(q=>q.gone));
 const id=(m,s,re)=>(BANKS[m][s].find(q=>re.test(q.zh))||{});ok('標籤照試算表（坐著小便＝私密、喜歡加班＝熟人、吃香菜＝一般）',id('friend',3,/坐著小便/).tag==='私密'&&id('friend',3,/喜歡加班/).tag==='熟人'&&id('friend',3,/吃香菜/).tag==='一般');
 ok('簡單題團體、個人共用 ID',id('friend',3,/吃香菜/).id===id('solo',3,/吃香菜/).id&&id('couple',3,/吃香菜/).id===id('friend',3,/吃香菜/).id)}
// 2 基本／桌遊／派對：只出一般
{fresh('friend');D({type:'cfgPreset',mode:'adv'});ok('派對只出一般題',cfgTags(S.cfg,3).join()==='一般'&&cfgAvail(3)===vis(3,['一般'])&&vis(3,['熟人','私密'])>0);
 D({type:'cfgTag',stage:3,mode:'熟人'});ok('基本、桌遊、派對不能改標籤',cfgTags(S.cfg,3).join()==='一般');
 D({type:'cfgDone'});for(let i=0;i<6;i++)addBot();D({type:'start'});bots=[];ok('派對抽題沒有熟人、私密題',S.pool.every(P=>P.every(q=>q.custom||q.tag==='一般')))}
// 3 我的玩法：預設一般＋熟人；取消熟人後題數、⭐、警告都扣掉；勾選和 ⭐ 留著
{fresh('friend');D({type:'custNew',mode:'normal',v:'friend'});ok('新玩法預設一般＋熟人',cfgTags(S.cfg,3).join()==='一般,熟人');
 const B=BANKS.friend[3],fi=B.map((q,i)=>i).filter(i=>B[i].tag==='熟人'&&!B[i].gone),gi=B.map((q,i)=>i).filter(i=>B[i].tag==='一般'&&!B[i].gone);
 ok('私密題預設沒顯示',cfgAvail(3)===vis(3,['一般','熟人']));
 D({type:'cfgStar',stage:3,qi:fi[0]});D({type:'cfgStar',stage:3,qi:gi[0]});D({type:'cfgSel',stage:3,qi:fi[1]});
 const sel0=S.cfg.st[3].sel.slice(),star0=S.cfg.st[3].star.slice(),a0=cfgAvail(3),n0=starN(3);
 D({type:'cfgTag',stage:3,mode:'熟人'});ok('取消熟人：可出題數扣掉熟人題',cfgAvail(3)===vis(3,['一般'])&&cfgAvail(3)<a0,[a0,cfgAvail(3)]);
 ok('取消熟人：必出題數也扣掉',starN(3)===n0-1,[n0,starN(3)]);
 ok('取消熟人：勾選和 ⭐ 原樣留著',S.cfg.st[3].sel.join()===sel0.join()&&S.cfg.st[3].star.join()===star0.join());
 D({type:'cfgSel',stage:3,qi:fi[2]});D({type:'cfgStar',stage:3,qi:fi[2]});ok('藏起來的題目不能勾、不能打星',S.cfg.st[3].sel[fi[2]]===sel0[fi[2]]&&!S.cfg.st[3].star.includes(fi[2]));
 D({type:'cfgTag',stage:3,mode:'熟人'});ok('勾回熟人：題目原樣出現',cfgAvail(3)===a0&&starN(3)===n0&&S.cfg.st[3].sel[fi[1]]===false);
 D({type:'cfgTag',stage:3,mode:'熟人'});D({type:'cfgTag',stage:3,mode:'一般'});ok('三個標籤都取消：這關不出',cfgTags(S.cfg,3).join()===''&&!S.cfg.st[3].on);
 D({type:'cfgTag',stage:3,mode:'一般'});ok('關著時勾一個標籤：這關打開',cfgTags(S.cfg,3).join()==='一般'&&S.cfg.st[3].on);
 ok('每關各自記標籤（簡單題改了，普通題不變）',cfgTags(S.cfg,0).join()==='一般,熟人');
 D({type:'cfgTag',stage:3,mode:'一般'});D({type:'cfgStage',stage:3});ok('沒標籤時打開開關：自動勾一般',S.cfg.st[3].on&&cfgTags(S.cfg,3).join()==='一般');
 [0,1,2].forEach(x=>S.cfg.st[x].on=false);D({type:'cfgTag',stage:3,mode:'一般'});D({type:'cfgStage',stage:3});ok('只剩這關開著：最後一個標籤和開關都不能關',S.cfg.st[3].on&&cfgTags(S.cfg,3).join()==='一般');[0,1,2].forEach(x=>S.cfg.st[x].on=true);
 D({type:'cfgTag',stage:3,mode:'私密'});ok('可以複選（一般＋私密）',cfgTags(S.cfg,3).join()==='一般,私密');D({type:'cfgTag',stage:3,mode:'私密'});
 S.cfg.cards.on=true;S.cfg.cards.n.swapQ=3;S.cfg.st[3].count=a0-3;ok('勾的題目太少的警告算的是看得到的題目',!!swapIssue(3),swapIssue(3));
 modeStash();const sl=modeStore().c[S.cfg.cust];ok('玩法記住每關標籤',sl.cfg.st[3].tags.join()==='一般'&&sl.cfg.st[0].tags.join()==='一般,熟人');
 ok('玩法存題目 ID（off／star），不存位置',Array.isArray(sl.cfg.st[3].off)&&!('sel' in sl.cfg.st[3])&&sl.cfg.st[3].off.includes(B[fi[1]].id)&&sl.cfg.st[3].star.includes(B[gi[0]].id));
 S.cfg.st[3].count=3;[0,1,2].forEach(x=>S.cfg.st[x].tags=['一般']);D({type:'cfgDone'});for(let i=0;i<6;i++)addBot();D({type:'start'});bots=[];ok('只勾一般：抽題沒有熟人、私密題',S.pool.every(P=>P.every(q=>q.custom||q.tag==='一般')))}
// 4 舊存檔（照位置存）轉成 ID：勾選和 ⭐ 不變
{fresh('solo');const B=BANKS.solo[3],sel=B.map((q,i)=>i%3!==0),star=[1,4];
 store[MODE_KEY]=JSON.stringify({c:[{name:'舊玩法',base:'adv',mode:'solo',cfg:{st:[0,1,2,3].map(s=>s===3?{on:true,sel,star}:{on:true})}}]});
 const m=modeStore(),t=m.c[0].cfg.st[3];ok('舊格式轉成 ID 存回去',Array.isArray(t.off)&&!('sel' in t)&&JSON.parse(store[MODE_KEY]).c[0].cfg.st[3].off.length===t.off.length);
 ok('轉換後取消勾選的題目一樣',t.off.join()===B.filter((q,i)=>!q.gone&&!sel[i]).map(q=>q.id).join());
 ok('轉換後 ⭐ 一樣',t.star.join()===[1,4].map(i=>B[i].id).join());
 D({type:'modeUse',mode:'c0'});ok('讀進來的勾選和 ⭐ 跟原本一樣',S.cfg.st[3].sel.every((v,i)=>B[i].gone||v===sel[i])&&S.cfg.st[3].star.join()==='1,4');
 ok('舊玩法沒記標籤：預設一般＋熟人',cfgTags(S.cfg,3).join()==='一般,熟人')}
// 4b 舊玩法整組共用的標籤：複製給四關
{fresh('friend');store[MODE_KEY]=JSON.stringify({c:[{name:'舊',base:'normal',mode:'friend',cfg:{tags:['一般','私密'],st:[0,1,2,3].map(()=>({on:true}))}}]});D({type:'modeUse',mode:'c0'});
 ok('舊玩法整組標籤複製給四關',[0,1,2,3].every(x=>cfgTags(S.cfg,x).join()==='一般,私密'))}
// 5 題庫新加一題：預設是勾選的
{fresh('friend');D({type:'custNew',mode:'normal',v:'friend'});D({type:'cfgSel',stage:3,qi:0});modeStash();
 BANKS.friend[3].push({zh:'測試新題？',fr:'t',pts:1,id:'E-9999',tag:'一般'});D({type:'modeUse',mode:'c0'});const n=BANKS.friend[3].length-1;
 ok('新加的內建題目預設勾好',S.cfg.st[3].sel[n]===true&&S.cfg.st[3].sel[0]===false);BANKS.friend[3].pop()}
// 6 題目設定頁：照 tag_mock.png
{fresh('solo');D({type:'custNew',mode:'normal',v:'solo'});let H=page(3);
 ok('三個標籤按鈕（一般、熟人有勾，私密沒勾）',/data-act="cfgTag" data-stage="3" data-mode="一般" aria-pressed="true"/.test(H)&&/data-act="cfgTag" data-stage="3" data-mode="熟人" aria-pressed="true"/.test(H)&&/data-act="cfgTag" data-stage="3" data-mode="私密" aria-pressed="false"/.test(H));
 ok('拿掉全選／全不選',!H.includes('data-act="cfgAll"'));
 ok('一般題那一行靠右寫「必出題」（不寫數字、不加星星）',/<div class="advhead" style="justify-content:space-between"><b>一般題<\/b><span style="color:#fff5f9;font-weight:400">必出題<\/span><\/div>/.test(H));
 ok('每題小字後面寫標籤',H.includes('・<span style="color:#7dffb0">一般</span>')&&H.includes('・<span style="color:#ffc74d">熟人</span>'));
 const np=BANKS.solo[3].filter(q=>!q.gone&&q.tag==='私密').length;ok('藏一種：寫「私密 n 題沒顯示」',H.includes(`私密 ${np} 題沒顯示，勾上面的「私密」就會出現`));
 D({type:'cfgTag',stage:3,mode:'熟人'});H=page(3);const nf=BANKS.solo[3].filter(q=>!q.gone&&q.tag==='熟人').length;ok('藏兩種：寫「熟人 n 題、私密 m 題沒顯示」',H.includes(`熟人 ${nf} 題、私密 ${np} 題沒顯示，勾上面的標籤就會出現`));
 ok('還有別關開著：最後一個標籤可以取消',/data-act="cfgTag" data-stage="3" data-mode="一般" aria-pressed="true"  style/.test(H));
 D({type:'cfgTag',stage:3,mode:'熟人'});D({type:'cfgTag',stage:3,mode:'私密'});H=page(3);ok('沒藏題目：不顯示提示框',!H.includes('題沒顯示'));
 H=page(1);ok('每關各自記：普通題不跟著變',/data-mode="私密" aria-pressed="false"/.test(H));
 ok('開關在標題那一行、拿掉「出這一關」那一列',H.includes('data-act="cfgStage" data-stage="1"')&&!H.includes('<div class="mrow"><span>出這一關'));
 ok('總共選了幾題、必出題幾題',/總共選了 \d+ 題，必出題 \d+ 題/.test(H));
 [0,2,3].forEach(x=>S.cfg.st[x].on=false);H=page(1);D({type:'cfgTag',stage:1,mode:'熟人'});H=page(1);ok('只剩這關：最後一個標籤不能按、開關不能按、寫「至少要出一關」',H.includes('至少要出一關')&&/data-act="cfgTag" data-stage="1" data-mode="一般" aria-pressed="true" disabled/.test(H)&&/data-act="cfgStage" data-stage="1"[^>]*disabled/.test(H))}
// 7 我的題目：只列自己寫的題目
{fresh('friend');D({type:'cfgAdd',stage:3,text:'我自己寫的題目'});ui.qopen={0:true,1:true,2:true,3:true};ui.wzSub='bank';role='bank';render();role='host';const H=appEl.innerHTML;
 ok('我的題目不列內建題',!H.includes('data-act="cfgSel"')&&!H.includes(esc(qt(BANKS.friend[3][0])))&&H.includes('我自己寫的題目'));
 ok('我的題目沒有個人／朋友／情侶分頁',!H.includes('data-act="bankMode"'));ok('副標題改成「自己寫題目」',I18N.zh.mineQSub==='自己寫題目')}
// 8 房間設置存檔也用 ID
{fresh('friend');D({type:'custNew',mode:'normal',v:'friend'});role='host';commit();const c=JSON.parse(store[CFG_KEY]);ok('房間設置存檔用 ID',Array.isArray(c.st[3].off)&&!('sel' in c.st[3]))}
// 9 法文
{const f=I18N.fr;ok('新文字都有法文',['tagG','tagF','tagP','tagHid1','tagHid2','tagHidN','tagSep','qShowMine','stSum','starHead','stLastOne'].every(k=>f[k]&&I18N.zh[k]))}
