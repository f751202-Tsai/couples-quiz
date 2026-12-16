AUTOACK=true;LANG='zh';AUTOJ=true;global.confirm=()=>true;testMode=true;
for(const c of ['link','excl']){for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});for(let k=0;k<4;k++)addBot();D({type:'start'});
 ['oath','deal','stageIntro'].forEach(t=>D({type:t}));D({type:'draw'});D({type:'jdraw',force:true});S.stage=0;S.q=0;const i=S.teams.findIndex((t,j)=>j!==S.judge);S.teams[i].hand=[c,c];S.win=null;openWindow('pre');
 const u1=usable(i,'pre').includes(c);if(!u1)console.log('why',JSON.stringify(guardWhy(i,c)),S.teams[i].pa,S.stage);D({type:'useCard',team:i,card:c});const u2=usable(i,'pre').includes(c),gw=guardWhy(i,c);
 console.log(c,'第一張可用',u1?'✓':'✗','第二張不能用',!u2?'✓':'✗','原因',gw&&gw[0]==='gwUsedQ'?'✓ 這題已經用過了':'✗')}
// 精簡版、詳細版都有
let miss=[];for(const c of Object.keys(CARDS)){for(const so of [false,true]){S.solo=so;if(!cdShort(c)||!cdl(c))miss.push(c)}}console.log('精簡／詳細說明缺漏',miss.length?'✗ '+miss:'✓ 0')
// v64：主持人可以用國王的新卡、懲罰卡、搶奪卡
{for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});for(let k=0;k<4;k++)addBot();D({type:'start'});
 ['oath','deal','stageIntro'].forEach(t=>D({type:t}));D({type:'draw'});D({type:'jdraw',force:true});S.stage=0;const J=S.judge;S.teams[J].hand=['king','punish','steal','double','plus'];S.teams.forEach((t,i)=>{if(i!==J&&!t.hand.length)t.hand=['swapQ']});S.win=null;openWindow('pre');
 const u=usable(J,'pre');console.log('主持人可用',['king','punish','steal'].every(c=>u.includes(c))?'✓':'✗',u.join(','),'| 雙倍卡仍不能用',!u.includes('double')?'✓':'✗');
 D({type:'useCard',team:J,card:'punish'});console.log('主持人用懲罰卡',(S.punish||[]).some(p=>p.by===J)?'✓':'✗')}
// v65：抽牌卡、主持人得分照難度、主持人卡上限 4
{const setup=()=>{for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});for(let k=0;k<6;k++)addBot();D({type:'start'});['oath','deal','stageIntro'].forEach(t=>D({type:t}));D({type:'draw'});D({type:'jdraw',force:true})};
 setup();const i=S.teams.findIndex((t,j)=>j!==S.judge);S.teams.forEach((t,j)=>t.score=j===i?0:5);S.teams[i].hand=['drawC'];S.deck=['plus','double','swapQ'];S.win=null;openWindow('pre');const d0=S.deck.length;D({type:'useCard',team:i,card:'drawC'});
 console.log('抽牌卡（最低分）抽 2 張',S.teams[i].hand.length===2&&S.deck.length===d0-2?'✓':'✗');
 setup();const k=S.teams.findIndex((t,j)=>j!==S.judge);S.teams.forEach((t,j)=>t.score=j===k?5:0);S.teams[k].hand=['drawC'];S.deck=['plus','double'];S.win=null;openWindow('pre');D({type:'useCard',team:k,card:'drawC'});console.log('抽牌卡（不是最低分）抽 1 張',S.teams[k].hand.length===1?'✓':'✗');
 setup();const m=S.teams.findIndex((t,j)=>j!==S.judge);S.teams[m].hand=['drawC'];S.deck=[];S.win=null;openWindow('pre');const gw=guardWhy(m,'drawC');console.log('牌堆空了不能用',!usable(m,'pre').includes('drawC')&&gw&&gw[0]==='gwDeckEmpty'?'✓':'✗');
 for(const st of [3,0]){setup();S.stage=st;const J=S.judge;S.teams[J].hand=['judgeC'];S.win=null;openWindow('pre');D({type:'useCard',team:J,card:'judgeC'});
  S.teams.forEach((t,j)=>{t.base=j===J?0:SP[st]});applyScores();const tj=S.teams[J];console.log(sn(st),'主持人有人猜中 +',tj.jh,tj.jh===SP[st]?'✓':'✗','主持人卡',tj.jb,'(6人猜中→上限4)',tj.jb===4?'✓':'✗')}
 S.phase='config';S.cfg.cards.n.drawC=0;const a=dealPlan().reserve;S.cfg.cards.n.drawC=2;const b=dealPlan().reserve;console.log('抽牌卡防呆：2 張抽牌卡要多留 4 張',b-a===4?'✓':'✗')}
// v67：用過的牌進棄牌堆，牌堆抽完才洗回來
{for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});for(let k=0;k<3;k++)addBot();D({type:'start'});['oath','deal','stageIntro'].forEach(t=>D({type:t}));D({type:'draw'});D({type:'jdraw',force:true});S.stage=0;
 const i=S.teams.findIndex((t,j)=>j!==S.judge);S.deck=[];S.discard=[];S.teams[i].hand=['double','drawC'];S.win=null;openWindow('pre');
 D({type:'useCard',team:i,card:'double'});console.log('用過的卡進棄牌堆',S.discard.includes('double')?'✓':'✗');
 const h0=S.teams[i].hand.length;D({type:'useCard',team:i,card:'drawC'});
 console.log('牌堆空了→洗回用過的牌再抽',S.teams[i].hand.length>=1&&S.teams[i].hand.includes('double')||S.teams[i].hand.includes('drawC')?'✓':'✗',JSON.stringify(S.teams[i].hand),'牌堆',S.deck.length,'棄牌',S.discard.length,'紀錄',(S.log||[]).some(e=>e.k==='reshuf')?'✓':'✗');
 S.deck=['plus'];S.discard=['swapQ'];const c=drawOne();console.log('牌堆還有牌時不洗',c==='plus'&&S.discard.length===1?'✓':'✗')}
// v68：座位排序
{for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});const P=['solo1aaa','solo2bbb','solo3ccc','solo4ddd'];P.forEach((pid,k)=>D({type:'joinSolo',pid,name:'P'+k,av:'a1'},true));D({type:'start'});
 const by=S.ordBy,o0=S.jorder.slice(),L1=o0.length-1;D({type:'ordMove',qi:L1,v:-1,pid:by},true);console.log('▲ 最後一位往上移',S.jorder[L1-1]===o0[L1]&&S.jorder[L1]===o0[L1-1]?'✓':'✗');
 const o1=S.jorder.slice();D({type:'ordMove',qi:0,v:1,pid:by},true);console.log('▼ 第一位往下移',S.jorder[1]===o1[0]?'✓':'✗');
 console.log('排座位的人把自己移到後面，還是由他控制',ctrlPid()===by?'✓':'✗');
 const other=P.find(p=>p!==by);console.log('還沒按座位調整好了，別人不能按知道了',D({type:'ack',pid:other},true)===false||!(S.ack||[]).includes(other)?'✓':'✗');
 console.log('別人不能排座位',(()=>{const x=S.jorder.slice();D({type:'ordMove',qi:0,v:1,pid:other},true);return JSON.stringify(x)===JSON.stringify(S.jorder)})()?'✓':'✗');
 D({type:'ordDone',pid:by},true);console.log('按了座位調整好了→不能再移',(()=>{const x=S.jorder.slice();D({type:'ordMove',qi:0,v:1,pid:by},true);return JSON.stringify(x)===JSON.stringify(S.jorder)})()?'✓':'✗');
 AUTOACK=false;D({type:'oath',pid:by},true);AUTOACK=true;console.log('各自為營：排好座位就直接宣誓（不用大家按知道了）',S.phase==='oath'||S.phase==='intro'?'✓':'✗');
 P.forEach(p=>D({type:'ack',pid:p},true));D({type:'oath',pid:by},true);console.log('大家確認後開始宣誓',S.phase==='oath'?'✓':'✗','→ 控制權交給第一位主持人',ctrlPid()===S.teams[S.jorder[0]].pa?'✓':'✗')}
// v68：名次與稱號
{for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});for(let k=0;k<4;k++)addBot();D({type:'start'});
 const T=S.teams;[[8,3,1],[8,3,2],[8,2,5],[3,1,0]].forEach(([s,r,c],i)=>{T[i].score=s;T[i].nRight=r;T[i].hand=Array(c).fill('plus')});
 let R=rankList();console.log('同分比答對題數、再比手牌（少的在前）',R.map(x=>x.i+':'+x.rk).join(' '),R[0].i===0&&R[1].i===1&&R[2].i===2&&R[2].rk===3?'✓':'✗');
 T[0].hand=['plus','plus'];R=rankList();console.log('三項都一樣→兩個第一名、沒有第二名',R.filter(x=>x.rk===1).length===2&&!R.some(x=>x.rk===2)?'✓':'✗');
 T.forEach((t,i)=>{t.nUsed=[1,4,4,0][i];t.jQ=[2,2,2,2][i];t.jHits=[3,1,4,2][i];t.worstRk=[4,1,2,4][i]});const TI=titlesOf();
 console.log('卡片魔人（同分都給）',TI[1].includes('tiCards')&&TI[2].includes('tiCards')?'✓':'✗','神秘人物',TI[1].includes('tiMyst')?'✓':'✗','最懂主持人',TI[0].includes('tiSmart')&&TI[1].includes('tiSmart')?'✓':'✗','逆轉王',TI[0].includes('tiComeback')?'✓':'✗',JSON.stringify(TI))}
// v68：答對題數、用卡數有記錄
{for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});for(let k=0;k<3;k++)addBot();D({type:'start'});['oath','deal','stageIntro'].forEach(t=>D({type:t}));D({type:'draw'});D({type:'jdraw',force:true});
 const J=S.judge,i=S.teams.findIndex((t,j)=>j!==J);S.teams[i].hand=['swapQ'];S.win=null;openWindow('pre');D({type:'useCard',team:i,card:'swapQ'});console.log('用卡數 +1',S.teams[i].nUsed===1?'✓':'✗');
 S.teams.forEach((t,j)=>{t.base=j===i?1:0});applyScores();console.log('答對題數 +1',S.teams[i].nRight===1?'✓':'✗','主持人被猜中次數',S.teams[J].jHits===1&&S.teams[J].jQ===1?'✓':'✗')}
// v68：押 1 人／押 2 人
{for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});for(let k=0;k<5;k++)addBot();D({type:'start'});['oath','deal','stageIntro'].forEach(t=>D({type:t}));
 S.stage=0;D({type:'draw'});D({type:'jdraw',force:true});S.win=null;S.phase='pre';D({type:'startAnswer'});
 const J=S.judge,others=S.teams.map((t,i)=>i).filter(i=>i!==J),[a,b,c]=others,pa=i=>S.teams[i].pa,tgt='t'+others[3];
 D({type:'pick',pid:pa(J),v:tgt},true);
 D({type:'pick',pid:pa(a),v:tgt},true);                                   // 押 1 人，猜中 → +2
 D({type:'pick',pid:pa(b),v:'t'+J},true);D({type:'pick',pid:pa(b),v:tgt},true);  // 押 2 人，其中一個中 → +1
 D({type:'pick',pid:pa(c),v:'t'+J},true);
 console.log('只選 1 個＝押 1 人',!two(pa(c))?'✓':'✗');
 D({type:'pick',pid:pa(c),v:'t'+a},true);                                 // 押 2 人，兩個都沒中 → 0
 console.log('押 2 人選了第 3 個會換掉第 2 個',(()=>{D({type:'pick',pid:pa(c),v:'t'+b},true);return S.pick2[pa(c)]==='t'+b&&S.picks[pa(c)]==='t'+J})()?'✓':'✗');
 console.log('再點一次取消選擇',(()=>{D({type:'pick',pid:pa(c),v:'t'+b},true);return !S.pick2[pa(c)]})()?'✓':'✗');D({type:'pick',pid:pa(c),v:'t'+a},true);
 D({type:'endAnswer'});console.log('押 1 中 +2',S.teams[a].base===2?'✓':'✗','押 2 中 +1',S.teams[b].base===1?'✓':'✗','押 2 都沒中 0',S.teams[c].base===0?'✓':'✗');
 const v=view(pa(b));console.log('公布時看得到兩個選擇',/、/.test(v)?'✓':'✗')
 S.phase='answering';S.pickLock=[];const d=others[0];S.picks[pa(d)]=null;delete S.picks[pa(d)];D({type:'pick',pid:pa(d),v:'t'+J},true);D({type:'pick',pid:pa(d),v:'t'+b},true);console.log('點第二個人自動變押 2 人',two(pa(d))?'✓':'✗');D({type:'pick',pid:pa(d),v:'t'+b},true);console.log('再點一次取消→變回押 1 人',!two(pa(d))?'✓':'✗')}
// v70：搶奪卡（最低分挑牌不能取消）、一回合一次、獨家卡最低分公布後可用
{const setup=()=>{for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});for(let k=0;k<4;k++)addBot();D({type:'start'});['oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=0;D({type:'draw'});D({type:'jdraw',force:true})};
 setup();const i=S.teams.findIndex((t,j)=>j!==S.judge),o=S.teams.findIndex((t,j)=>j!==S.judge&&j!==i);S.teams.forEach((t,j)=>t.score=j===i?0:5);S.teams[i].hand=['steal','steal'];S.teams[o].hand=['plus','king'];S.win=null;openWindow('pre');
 D({type:'useCard',team:i,card:'steal',target:o});console.log('最低分選了對象→進入挑牌，卡已用掉',S.steal&&S.steal.pick&&S.teams[i].hand.length===1?'✓':'✗');
 const v=view(S.teams[i].pa);console.log('挑牌畫面沒有取消',/stealTake/.test(v)&&!/stealCancel/.test(v)?'✓':'✗');
 const vo=view(S.teams[o].pa);console.log('被搶的人看到「正在挑」',/正在挑/.test(vo)?'✓':'✗');
 D({type:'stealTake',team:i,card:'king',pid:S.teams[i].pa},true);console.log('挑到指定的牌',S.teams[i].hand.includes('king')&&!S.teams[o].hand.includes('king')&&!S.steal?'✓':'✗');
 console.log('一回合只能用一次搶奪卡',!usable(i,'pre').includes('steal')&&guardWhy(i,'steal')[0]==='gwUsedQ'?'✓':'✗');
 setup();const a=S.teams.findIndex((t,j)=>j!==S.judge);S.teams[a].hand=['drawC','drawC'];S.deck=['plus','plus','plus'];S.win=null;openWindow('pre');D({type:'useCard',team:a,card:'drawC'});console.log('一回合只能用一次抽牌卡',!usable(a,'pre').includes('drawC')?'✓':'✗');
setup();const e=S.teams.findIndex((t,j)=>j!==S.judge),f=S.teams.findIndex((t,j)=>j!==S.judge&&j!==e);S.teams.forEach((t,j)=>{t.score=j===e?0:5;t.base=0;t.link=false});S.teams[e].hand=['excl'];S.teams[f].hand=['excl'];
 const tryP=()=>{S.win=null;S.phase='post';openWindow('post');return usable(e,'post').includes('excl')};
 console.log('獨家卡：最低分但沒猜對不能用',!tryP()&&guardWhy(e,'excl')[0]==='gwExclRight'?'✓':'✗');
 S.teams[e].base=2;S.teams[f].base=2;console.log('獨家卡：最低分猜對但不只他對不能用',!tryP()&&guardWhy(e,'excl')[0]==='gwExclOnly'?'✓':'✗');
 S.teams[f].base=0;console.log('獨家卡：最低分且只有他猜對可用',tryP()?'✓':'✗','不是最低分不行',!usable(f,'post').includes('excl')&&guardWhy(f,'excl')[0]==='gwExclLow'?'✓':'✗')}
// v73：挑戰清單
{global.AUTOMAP=false;AUTOACK=false;for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});const P=['m1aaaa','m2bbbb','m3cccc'];P.forEach((pid,k)=>D({type:'joinSolo',pid,name:'P'+k,av:'a1'},true));D({type:'start'});
 const by=S.ordBy;D({type:'ordDone',pid:by},true);P.forEach(p=>D({type:'ack',pid:p},true));D({type:'oath',pid:by},true);const C=()=>ctrlPid();
 D({type:'deal',pid:C()},true);console.log('宣誓後進挑戰清單',S.phase==='map'&&!S.mapStep?'✓':'✗');
 const other=P.find(p=>p!==C());console.log('第一步不用按知道了',D({type:'ack',pid:other},true)===false||!(S.ack||[]).length?'✓':'✗');
 D({type:'deal',pid:C()},true);console.log('還沒按下一步不能抽卡',S.phase==='map'?'✓':'✗');
 D({type:'mapNext',pid:C()},true);console.log('下一步→只亮第一關',S.mapStep===1&&/mnode now/.test(view(other))&&/mnode off/.test(view(other))?'✓':'✗');
 D({type:'deal',pid:C()},true);console.log('各自為營：主持人按就抽牌（不用等大家）',S.phase!=='map'?'✓':'✗');
 P.forEach(p=>D({type:'ack',pid:p},true));D({type:'deal',pid:C()},true);console.log('大家知道了→抽卡',S.phase==='deal'?'✓':'✗');
 P.forEach(p=>D({type:'ack',pid:p},true));D({type:'stageIntro',pid:C()},true);
 S.qNum=S.counts[S.stage]-1;S.phase='result';D({type:'next',pid:C()},true);
 console.log('關卡結束先看挑戰清單',S.phase==='stageEnd'&&!S.endStep&&/mnode done/.test(view(other))&&/mnode now/.test(view(other))?'✓':'✗');
 D({type:'nextStage',pid:C()},true);console.log('還沒看抽到的牌不能下一關',S.phase==='stageEnd'?'✓':'✗');
 P.forEach(p=>D({type:'ack',pid:p},true));D({type:'mapNext',pid:C()},true);console.log('知道了→看抽到的牌',S.endStep===1&&/youDrew|你抽到|抽到/.test(view(other))?'✓':'✗');
 P.forEach(p=>D({type:'ack',pid:p},true));D({type:'nextStage',pid:C()},true);console.log('→進入下一關',S.phase==='stageIntro'&&S.si===1?'✓':'✗');
 // 只有 2 個難度
 const v=(()=>{S.order=[0,1];S.phase='map';S.mapStep=0;return view(other)})();console.log('只有 2 關時畫 2 關',(v.match(/mprow mnode/g)||[]).length===2?'✓':'✗');
 global.AUTOMAP=true;AUTOACK=true}
// v75：連線卡答對也加分、對答卡鎖作答、觀眾區、歷史紀錄
{for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});for(let k=0;k<4;k++)addBot();D({type:'start'});['oath','deal','stageIntro'].forEach(t=>D({type:t}));
 S.stage=1;S.phase='reveal';S.jShown=true;const i=S.teams.findIndex((t,j)=>j!==S.judge);const t=S.teams[i];t.link=true;t.base=3;S.judged={};S.judged[i]=true;
 console.log('連線卡：自己答對時也能判連線',linkPend(i)?'✓':'✗');
 t.linkJ=true;S.judged['l'+i]=true;console.log('連線卡：答對＋連線成功都算',linkOn(i)?'✓':'✗');
 S.phase='answering';S.jready=true;S.ynHold={by:i,team:false,id:0};const ap=answerers()[0];console.log('對答卡暫停時不能按寫好了',D({type:'ansDone',pid:ap,text:'x'},true)===false||!(S.done2||[]).includes(ap)?'✓':'✗');S.ynHold=null;}
{for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:'friend'});D({type:'cfgDone'});
 D({type:'joinSlot',pid:'pxyz0001',name:'A',team:0,slot:'a'},true);D({type:'joinSpec',pid:'pxyz0001',name:'A'},true);
 console.log('坐到觀眾區會離開隊伍',S.teams[0].pa===null&&S.specs.includes('pxyz0001')?'✓':'✗');
 D({type:'joinSlot',pid:'pxyz0001',name:'A',team:1,slot:'b'},true);console.log('從觀眾區直接點空位坐下',S.teams[1].pb==='pxyz0001'&&!S.specs.includes('pxyz0001')?'✓':'✗');
 D({type:'joinSlot',pid:'pxyz0001',name:'A',team:0,slot:'b'},true);console.log('直接點別隊空位就換過去',S.teams[0].pb==='pxyz0001'&&S.teams[1].pb===null?'✓':'✗');
 console.log('觀眾名單有傳到手機',Array.isArray(stateFor('pxyz0001').specs)?'✓':'✗');}
