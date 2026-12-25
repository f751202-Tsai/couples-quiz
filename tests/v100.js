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
ok('專家題：異世界是歡樂題',BANKS.friend[2].some(q=>/異世界/.test(q.zh)&&q.adv)&&has('solo',2,/主持人元旦凌晨/));
const FR_TODO=new Set('N-3050 E-0053 E-0054 E-0055 E-0056 E-0057 E-0058 E-0059 E-0060 E-0061 E-0062 E-0063 E-0064 E-0065 E-0066 E-0067 E-0068 E-0069 E-0070 E-0071 E-0072 E-0073 E-0074 E-0075 E-0076 E-0077 E-0078 E-0079 E-0080 E-0081 E-0082 E-0083 E-0084 E-0085 E-0086 E-0087 E-1031 E-1032 E-1033 E-1034 E-1035 E-1036 E-1037 E-1038 H-0017 H-0018 H-0019 H-0020 H-0021 H-0022 H-0023 H-0024 H-0025 H-0026 H-0027 H-0028 H-0029 H-0030 H-0031 H-0032 H-0033 H-0034 H-1005 H-1006 H-2030 H-2031 H-2032 H-2033 H-2034 H-2035 H-2036 H-2037 H-2038 H-2039 H-2040 H-2041 H-2042 H-2043 H-2044 H-2045 H-2046 H-2047 H-2048 H-2049 H-2050 H-2051 H-2052 H-2053 H-2054 H-2055 H-2056 H-2057 H-2058 H-2059 H-2060 H-2061 H-2062 H-2063 H-2064 H-2065 H-2066 H-3017 H-3018 H-3019 H-3020 H-3021 H-3022 H-3023 N-0022 N-0023 N-0024 N-0025 N-0026 N-0027 N-0028 N-0029 N-0030 N-0031 N-0032 N-0033 N-0034 N-0035 N-0036 N-0037 N-0038 N-0039 N-0040 N-0041 N-0042 N-0043 N-1005 N-1006 N-1007 N-1008 N-1009 N-1010 N-2060 N-2061 N-2062 N-2063 N-2064 N-2065 N-2066 N-2067 N-2068 N-2069 N-2070 N-2071 N-2072 N-2073 N-2074 N-2075 N-2076 N-2077 N-2078 N-2079 N-2080 N-2081 N-2082 N-2083 N-2084 N-2085 N-2086 N-2087 N-2088 N-2089 N-2090 N-2091 N-3031 N-3032 N-3033 N-3034 N-3035 N-3036 N-3037 N-3038 N-3039 N-3040 N-3041 N-3042 N-3043 N-3044 N-3045 N-3046 N-3047 N-3048 N-3049 X-0012 X-0013 X-0014 X-0015 X-0016 X-0017 X-0018 X-0019 X-0020 X-0021 X-0022 X-0023 X-0024 X-0025 X-0026 X-0027 X-0028 X-2031 X-2032 X-2033 X-2034 X-2035 X-2036 X-2037 X-2038 X-2039 X-2040 X-2041 X-2042 X-2043 X-2044 X-2045 X-2046 X-2047 X-2048 X-2049 X-2050 X-2051 X-2052 X-2053 X-2054 X-2055 X-2056 X-2057 X-2058 X-2059 X-2060 X-2061 X-3015 X-3016 X-3017 X-3018 X-3019 X-3020 X-3021 X-3022'.split(' '));// 12-25 新題，法文之後補；補完把這行和下面的例外拿掉
ok('新題都有法文（12-25 新題法文之後補）',[0,1,2,3].every(s=>['couple','friend','solo'].every(b=>BANKS[b][s].every(q=>(q.fr&&q.fr.trim())||FR_TODO.has(q.id)))));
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
