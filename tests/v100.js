AUTOACK=true;LANG='zh';AUTOJ=true;global.confirm=()=>true;testMode=true;
// v100：2026-12-16 新題目、組隊題目換名字、對答卡關卡、我的玩法最多 10 組
const ok=(n,c,x)=>console.log(n,c?'✓':'✗',x===undefined?'':JSON.stringify(x));
const has=(b,s,re)=>BANKS[b][s].some(q=>re.test(q.zh));
// 1 新題目在題庫最後面
ok('簡單題三套都有訴苦題',['couple','friend','solo'].every(b=>has(b,3,/訴苦/)));
ok('各自為營簡單題寫主持人、有我版本',BANKS.solo[3].some(q=>/主持人.*演唱會/.test(q.zh)&&/^我/.test(q.me)));
ok('唬爛題拿掉（幹夠）',!['friend','solo'].some(b=>has(b,0,/幹夠/))&&has('friend',0,/^誰比較唬爛？$/)&&has('solo',0,/^誰最會唬爛？$/));
ok('普通題音樂、遊戲花錢',has('friend',0,/喜歡音樂/)&&has('solo',0,/誰在遊戲上花最多錢/));
ok('困難題：情侶桌布、朋友偶像',has('couple',1,/手機桌布/)&&has('friend',1,/偶像/)&&has('solo',1,/主持人最怕什麼生物/));
ok('專家題：異世界是歡樂題',BANKS.friend[2].some(q=>/異世界/.test(q.zh)&&q.adv)&&has('solo',2,/主持人跨年夜通常幾點睡/));
ok('新題都有法文（含 12-25 新題，12-26 補）',[0,1,2,3].every(s=>['couple','friend','solo'].every(b=>BANKS[b][s].every(q=>q.fr&&q.fr.trim()&&(!q.o||q.ofr)))));
ok('各自為營法文寫 le juge、組隊寫 la personne devinée',BANKS.solo.every(b=>b.every(q=>q.gone||!/personne devinée/.test(q.fr)))&&['couple','friend'].every(m=>BANKS[m].every(b=>b.every(q=>q.gone||!/\bjuge\b/.test(q.fr)))));
ok('組隊簡單題都有我版本',[BANKS.couple[3],BANKS.friend[3]].every(b=>b.every(q=>q.me&&!/被猜者/.test(q.me))));
// 2 組隊題目換名字
{for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:'friend'});D({type:'cfgDone'});for(let k=0;k<6;k++)addBot();bots=[];
 const t=S.teams[0],q={zh:'被猜者最怕什麼生物？',fr:"De quelle créature la personne devinée a-t-elle le plus peur ?",me:'我最怕什麼生物？',pts:2};S.stage=1;
 const host=qHTML(q,1);ok('房主畫面照寫被猜者（黃色）',host.includes('<span class="qj">被猜者</span>'),host);
 role='client';myPid=t.pa;me=0;const ga=qHTML(q);ok('猜題者看到自己這隊被猜者名字',ga.includes(pname(t.pb))&&!ga.includes('被猜者')&&ga.includes('class="qj"'),ga);
 myPid=t.pb;const gb=qHTML(q);ok('被猜者看我版本',gb==='我最怕什麼生物？',gb);
 LANG='fr';const fb=qHTML(q);ok('法文沒有我版本：換成自己名字',fb.includes(pname(t.pb))&&!/personne devinée/.test(fb),fb);
 myPid=t.pa;const fa=qHTML(q);ok('法文猜題者換名字',fa.includes(pname(t.pb)),fa);LANG='zh';
 myPid=S.teams[1].pa;me=1;ok('別隊看到他們自己的被猜者',qHTML(q).includes(pname(S.teams[1].pb)));
 role='host';me=null;}
// 3 拿掉對答卡、禮物卡、陷阱卡、投注站；情報卡、比手畫腳卡改在作答前；新場地
ok('沒有對答卡、禮物卡、陷阱卡、投注站',!CARDS.yesno&&!CARDS.drawC&&!CARDS.trap&&!FIELDS.bet);
ok('情報卡、比手畫腳卡作答前出',CARDS.intel.when==='pre'&&CARDS.mime.when==='pre');
ok('沒有獨家卡；主持人卡、好友卡、翻開覆蓋、連線卡、國王的新卡、轉場卡已刪除',!CARDS.excl&&!['judgeC','friend','nullify','link','king','trans'].some(c=>CARDS[c]));
ok('月老廟還在、刪掉的場地都不在（12-24）',!!FIELDS.yue&&['poll','intg','market','vote','dole'].every(k=>!FIELDS[k]));
// 4 我的玩法最多 10 組
ok('玩法上限 10',PLAY_MAX===10);
// 5 牌庫不夠：房間設置提醒、按設定完成跳提醒框擋下；大廳那句也指到我的自訂
{for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:'friend'});D({type:'cfgTeams',v:2});D({type:'modeUse',mode:'normal'});
 ok('桌遊 2 隊牌庫剛好夠',!deckShort(),[deckTotal(),deckNeed(2)]);
 S.cfg.cards.n.plus-=1;S.cfg.cards.manual=true;const d=deckShort();ok('少 1 張就不夠',d&&d.n===13&&d.m===12,d);
 ui={};const r=handleLocal({type:'cfgDone'});ok('設定完成被擋下、跳提醒框',r===true&&S.phase==='config'&&ui.ask&&ui.ask.info&&/牌庫至少要 13 張（現在 12 張）/.test(ui.ask.msg),ui.ask);
 ok('提醒指到我的自訂',/我的自訂/.test(L('needDeck',d)));ui={};}
