LANG='zh';const rows=[];
const norm=()=>{const o=JSON.parse(JSON.stringify(S));delete o.anim;delete o.event;delete o.paused;delete o.undoN;delete o.wleft;delete o.gHold;if(o.timer){delete o.timer.left;delete o.timer.running}return JSON.stringify(o)};
const check=(name,fn)=>{const before=norm(),depth=undoStack.length;let ok1;try{fn()}catch(e){rows.push({name,changed:'ERR '+e,restored:''});return}
 const changed=norm()!==before;D({type:'undo'});const after=norm();
 let diff='';if(after!==before){const A=JSON.parse(before),B=JSON.parse(after);diff=Object.keys(A).filter(k=>JSON.stringify(A[k])!==JSON.stringify(B[k])).join(',')}
 rows.push({name,changed:changed?'✓':'✗ 沒變化',restored:after===before?'✓':'✗ '+diff,stack:undoStack.length===depth?'✓':'✗'})};
const team=(stage)=>{for(const k in store)delete store[k];role='host';asPlayer=false;ui={pick:null,proxy:null,confirm:null};startHost(false);D({type:'cfgDone'});
 for(let i=0;i<3;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);
 ['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=stage;S.si=S.order.indexOf(stage);D({type:'draw'});S.teams.forEach((t,i)=>t.score=[6,4,2][i])};
const go=()=>{for(let i=0;i<NT();i++)if(S.win&&S.win.sel&&S.win.can[i]&&S.win.sel[i]==null)D({type:'done',team:i});if(S.win&&S.win.none&&!S.rev)D({type:'winTimeout'});};
// ---- pre-window cards (team) ----
for(const [c,tg,st] of [['swapQ',undefined,1],['swapP',1,1],['storm',undefined,1],['double',undefined,1],['friend',1,1],['punish',undefined,1],['steal',1,1],['king',undefined,1]]){
 team(st);S.teams[0].hand=[c,'plus'];S.teams[1].hand=['intel','yesno'];S.win=null;openWindow('pre');
 check('作答前 '+c,()=>D({type:'useCard',team:0,card:c,target:tg,text:c==='king'?'自訂題':undefined}))}
team(1);S.teams[2].hand=['steal'];S.teams[1].hand=['intel','king'];S.win=null;openWindow('pre');check('搶奪卡（最低分自己挑）',()=>D({type:'useCard',team:2,card:'steal',target:1,take:'king'}));
team(1);S.teams[0].hand=['steal'];S.teams[1].hand=['intel'];S.win=null;openWindow('pre');D({type:'useCard',team:0,card:'steal',target:1});check('搶奪卡：對方選牌',()=>D({type:'stealGive',team:1,card:'intel'}));
// ---- flow (team, normal stage) ----
team(1);S.teams.forEach(t=>t.hand=['double']);S.win=null;openWindow('pre');for(let i=0;i<NT()-1;i++)D({type:'done',team:i});check('開始作答（最後一隊決定不出）',()=>{D({type:'done',team:NT()-1});if(S.win&&S.win.none&&!S.rev)D({type:'winTimeout'});});D({type:'done',team:NT()-1});if(S.win&&S.win.none&&!S.rev)D({type:'winTimeout'});if(S.phase==='qconf')D({type:'qcGo'});['pid0bx','pid1bx','pid2bx'].forEach(p=>D({type:'written',pid:p,text:'a'},true));
for(const c of['intel','yesno','mime']){S.teams[0].hand=[c];check('作答中 '+c,()=>D({type:'useAns',team:0,card:c}))}
check('結束作答',()=>D({type:'endAnswer'}));D({type:'endAnswer'});
check('揭曉下一個',()=>D({type:'revealNext'}));check('揭曉指定',()=>D({type:'revealAns',pid:'pid1bx'}));
check('給分',()=>D({type:'setBase',team:0,v:2}));D({type:'setBase',team:0,v:2});
S.teams[0].hand=['plus'];S.teams[2].hand=['nullify'];S.teams[1].hand=['plus'];D({type:'setBase',team:1,v:2});
check('確認得分',()=>D({type:'confirmScore'}));D({type:'confirmScore'});
check('加分卡（最低分 +2）',()=>D({type:'useCard',team:1,card:'plus'}));D({type:'useCard',team:1,card:'plus'});
check('翻開覆蓋的卡',()=>D({type:'useCard',team:2,card:'nullify'}));D({type:'useCard',team:2,card:'nullify'});
check('翻開後再加分',()=>D({type:'useCard',team:0,card:'plus'}));
check('結算',()=>D({type:'apply'}));D({type:'apply'});check('下一題',()=>D({type:'next'}));
// g-phase timeout
team(2);S.teams.forEach(t=>t.hand=['double']);S.win=null;openWindow('pre');for(let i=0;i<NT()-1;i++)D({type:'done',team:i});const pre0=norm();D({type:'done',team:NT()-1});if(S.win&&S.win.none&&!S.rev)D({type:'winTimeout'});if(S.phase==='qconf')D({type:'qcGo'});tickFor(stageTime(S.stage)*1000+3000);const t1=jReady();D({type:'undo'});const a1=S.phase==='answering'&&!jReady()&&S.timer.left===stageTime(S.stage)*1000;rows.push({name:'被猜者時間到後按上一步（回到被猜者作答開頭，完整倒數）',changed:t1?'✓':'✗',restored:a1?'✓':'✗',stack:''});D({type:'undo'});rows.push({name:'再按上一步（跳過無人蓋卡，回到最後一隊決定前）',changed:'✓',restored:norm()===pre0?'✓':'✗',stack:''});
team(2);go();if(S.phase==='qconf')D({type:'qcGo'});tickFor(8000);S.teams[0].hand=['king'];const pre1=norm();D({type:'written',pid:'pid0bx',text:'z'},true);S.teams[1].hand=[];
rows.push({name:'被猜者階段：倒數用的是該階段作答時間',changed:'',restored:S.timer.dur===stageTime(S.stage)*1000?'✓':'✗ '+S.timer.dur,stack:''});
// easy friend pick
team(0);S.teams[0].hand=['friend'];S.win=null;openWindow('pre');D({type:'useCard',team:0,card:'friend',target:1});go();if(S.phase==='qconf')D({type:'qcGo'});
D({type:'fpick',pid:'pid0ax',v:'b'},true);D({type:'pick',pid:'pid1bx',v:'b'},true);check('簡單題結束（含好友自動判分）',()=>D({type:'endAnswer'}));
// ---- solo ----
const solo=st=>{for(const k in store)delete store[k];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});['solo1aaa','solo2bbb','solo3ccc'].forEach((pid,k)=>D({type:'joinSolo',pid,name:'P'+k,av:'a1'},true));
 ['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=st;S.si=S.order.indexOf(st);D({type:'draw'})};
solo(0);{const u=S.teams.map((_,i)=>i).find(i=>i!==S.judge&&i!==nextJ(1));S.teams[u].hand=['swapP'];S.win=null;openWindow('pre');check('各自為營 換人卡（跳主持人）',()=>D({type:'useCard',team:u,card:'swapP'}))}
solo(2);go();if(S.phase==='qconf')D({type:'qcGo'});check('各自為營 主持人寫好了',()=>D({type:'judgeDone',pid:S.teams[S.judge].pa,text:'答'},true));
D({type:'judgeDone',pid:S.teams[S.judge].pa,text:'答'},true);S.teams[1].hand=['yesno','intel'];
check('各自為營 對答卡',()=>D({type:'useAns',team:1,card:'yesno',text:'猜'}));check('各自為營 情報卡',()=>D({type:'useAns',team:1,card:'intel'}));
D({type:'answer',pid:S.teams[1].pa,text:'x'},true);AUTOJ=false;D({type:'endAnswer'});AUTOJ=true;
const J=S.teams[S.judge].pa;check('主持人公布自己的答案',()=>D({type:'jShow',pid:J},true));D({type:'jShow',pid:J},true);check('主持人手機 公布(🔍)',()=>D({type:'revealAns',pid:J,who:S.teams[1].pa},true));
check('主持人手機 給分',()=>D({type:'setBase',pid:J,team:1,v:3},true));
D({type:'setBase',pid:J,team:1,v:3},true);check('主持人手機 確認得分',()=>D({type:'confirmScore',pid:J},true));
const dd=undoStack.length;D({type:'confirmScore',pid:J},true);D({type:'undo',pid:J},true);rows.push({name:'主持人手機按「復原」',changed:'',restored:S.phase==='reveal'?'✓':'✗ '+S.phase,stack:undoStack.length===dd?'✓':'✗'});
D({type:'undo',pid:S.teams[(S.judge+1)%NT()].pa},true);rows.push({name:'非主持人不能按復原',changed:'',restored:S.phase==='reveal'?'✓':'✗',stack:undoStack.length===dd?'✓':'✗'});
// timer after undo
team(1);go();if(S.phase==='qconf')D({type:'qcGo'});['pid0bx','pid1bx','pid2bx'].forEach(p=>D({type:'written',pid:p,text:'a'},true));tickFor(5000);S.teams[0].hand=['intel'];D({type:'useAns',team:0,card:'intel'});tickFor(2000);D({type:'undo'});const l0=S.timer.left;tickFor(3000);
rows.push({name:'作答中復原後倒數繼續',changed:'',restored:S.timer.left<l0&&S.timer.running?'✓':'✗',stack:''});
console.table(rows);
team(0);go();if(S.phase==='qconf')D({type:'qcGo'});D({type:'pick',pid:'pid0ax',v:'a'},true);D({type:'pick',pid:'pid0bx',v:'a'},true);D({type:'endAnswer'});
check('簡單題 手動給分（沒收到選擇的隊）',()=>D({type:'setBase',team:2,v:1}));
const bA=norm();D({type:'setBase',team:0,v:0});rows.push({name:'簡單題 自動判分的隊不能被改',changed:'',restored:norm()===bA?'✓':'✗',stack:''});
check('簡單題 確認得分',()=>D({type:'confirmScore'}));
console.table(rows.slice(-3));
team(1);go();if(S.phase==='qconf')D({type:'qcGo'});['pid0bx','pid1bx','pid2bx'].forEach(p=>D({type:'written',pid:p,text:'a'},true));D({type:'endAnswer'});D({type:'setBase',team:1,v:2});S.teams[0].hand=['nullify'];D({type:'confirmScore'});
check('翻開覆蓋的卡（有分可作廢時）',()=>D({type:'useCard',team:0,card:'nullify'}));
team(1);S.teams[0].hand=['friend'];S.win=null;openWindow('pre');check('好友卡（只能選完整隊伍）',()=>D({type:'useCard',team:0,card:'friend',target:2}));
console.table(rows.slice(-2));
team(1);go();if(S.phase==='qconf')D({type:'qcGo'});D({type:'written',pid:'pid0bx',text:'同'},true);D({type:'written',pid:'pid1bx',text:'a'},true);D({type:'written',pid:'pid2bx',text:'b'},true);D({type:'answer',pid:'pid0ax',text:'同'},true);
check('普通題結束（答案一樣自動給分）',()=>D({type:'endAnswer'}));console.table(rows.slice(-1));
team(1);go();if(S.phase==='qconf')D({type:'qcGo'});['pid0bx','pid1bx','pid2bx'].forEach(p=>D({type:'written',pid:p,text:'a'},true));D({type:'ansDone',pid:'pid0ax',text:'a'},true);D({type:'ansDone',pid:'pid1ax',text:'b'},true);
const bx=norm();D({type:'ansDone',pid:'pid2ax',text:'c'},true);tickFor(1000);const stay=S.phase==='answering'&&answersIn();D({type:'endAnswer'});const ph=S.phase;D({type:'undo'});const ok=S.phase==='answering';
rows.push({name:'組隊：大家寫好後主持人按公布答案 → 上一步回作答中',changed:stay&&ph==='reveal'?'✓':'✗',restored:ok?'✓':'✗',stack:''});console.table(rows.slice(-1));
solo(1);S.teams.forEach(t=>t.hand=['judgeC']);S.win=null;openWindow('pre');check('各自為營 主持人卡',()=>D({type:'useCard',team:S.judge,card:'judgeC'}));console.table(rows.slice(-1));
solo(1);S.teams.forEach(t=>t.hand=['judgeC','swapP']);S.win=null;openWindow('pre');D({type:'useCard',team:S.judge,card:'judgeC'});D({type:'undo'});rows.push({name:'主持人卡退回後，換人卡又能用',changed:'',restored:usable(S.teams.map((_,i)=>i).find(i=>i!==S.judge&&i!==nextJ(1)),'pre').includes('swapP')?'✓':'✗',stack:''});console.table(rows.slice(-1));
AUTOJ=false;solo(1);S.phase='stageIntro';S.win=null;check('各自為營 抽題目（主持人和題目同一頁）',()=>D({type:'draw'}));
team(0);go();if(S.phase==='qconf')D({type:'qcGo'});['a','b'].forEach(s=>D({type:'pick',pid:'pid1'+s+'x',v:'a'},true));D({type:'endAnswer'});S.teams[1].hand=['plus','plus'];D({type:'confirmScore'});check('加分卡（一題限一次）',()=>D({type:'useCard',team:1,card:'plus'}));
D({type:'useCard',team:1,card:'plus'});D({type:'undo'});rows.push({name:'加分卡退回後可再用',changed:'',restored:usable(1,'post').includes('plus')?'✓':'✗',stack:''});AUTOJ=true;console.table(rows.slice(-3));
team(1);S.teams[0].hand=['king','plus'];S.win=null;openWindow('pre');D({type:'kingStart',team:0,pid:'pid0ax'},true);check('國王發動中→送出題目',()=>D({type:'useCard',team:0,card:'king',text:'題',pid:'pid0ax'},true));console.table(rows.slice(-1));
{const P=['solo1aaa','solo2bbb','solo3ccc'];for(const k in store)delete store[k];startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});P.forEach((pid,k)=>D({type:'joinSolo',pid,name:'P'+k,av:'a1'},true));['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=1;S.si=S.order.indexOf(1);D({type:'draw'});S.teams.forEach(t=>t.hand=['yesno']);for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});if(S.win&&S.win.none&&!S.rev)D({type:'winTimeout'});if(S.phase==='qconf')D({type:'qcGo'});const J=S.teams[S.judge].pa,g=(S.judge+1)%3;D({type:'judgeDone',pid:J,text:'x'},true);D({type:'ynStart',team:g,pid:S.teams[g].pa},true);
check('對答卡發動中→送出猜測',()=>D({type:'useAns',team:g,card:'yesno',text:'y',pid:S.teams[g].pa},true));console.table(rows.slice(-1))}
{const P=['solo1aaa','solo2bbb','solo3ccc'];for(const k in store)delete store[k];startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});P.forEach((pid,k)=>D({type:'joinSolo',pid,name:'P'+k,av:'a1'},true));D({type:'start'});
check('主持人順序：調整順序',()=>D({type:'ordMove',qi:0,v:1}));
check('主持人順序：往上移（最後一位）',()=>D({type:'ordMove',qi:S.jorder.length-1,v:-1}));
check('座位調整好了（各自為營：直接宣誓）',()=>D({type:'ordDone'}));console.table(rows.slice(-2))}

// v60：按了「不用了」後改成「我還是要用卡」
team(1);S.teams[0].hand=['double'];S.win=null;openWindow('pre');D({type:'done',team:0});
check('按了不用了→從卡片分頁點卡（自動回到選卡）',()=>D({type:'reopenWin',team:0}));
D({type:'reopenWin',team:0});check('回到選卡→再按不用了',()=>D({type:'done',team:0}));

// v65：抽牌卡
team(1);S.teams[0].hand=['drawC'];S.deck=['plus','double','swapQ'];S.win=null;openWindow('pre');
check('抽牌卡（抽牌、牌堆）',()=>D({type:'useCard',team:0,card:'drawC'}));

// v67：牌堆抽完，洗回用過的牌
team(1);S.teams[0].hand=['drawC'];S.deck=[];S.discard=['plus','double'];S.win=null;openWindow('pre');
check('牌堆空→洗回用過的牌再抽',()=>D({type:'useCard',team:0,card:'drawC'}));

// v68：押 2 人
{for(const k in store)delete store[k];startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});['s1aaaa','s2bbbb','s3cccc','s4dddd','s5eeee'].forEach((pid,k)=>D({type:'joinSolo',pid,name:'P'+k,av:'a1'},true));['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=0;S.win=null;D({type:'draw'});D({type:'jdraw',force:true});S.win=null;S.phase='pre';D({type:'startAnswer'});
 const p=S.teams.find((t,i)=>i!==S.judge).pa;D({type:'pick',pid:p,v:'t0'},true);D({type:'pick',pid:p,v:'t1'},true);const pk=JSON.stringify([S.picks,S.pick2,S.bet2]);AUTOJ=false;D({type:'endAnswer'});const ch=S.phase!=='answering';D({type:'undo'});AUTOJ=true;rows.push({name:'押 2 人→公布答案→上一步（兩個選擇都還在）',changed:ch?'✓':'✗',restored:S.phase==='answering'&&JSON.stringify([S.picks,S.pick2,S.bet2])===pk?'✓':'✗',stack:'✓'})}

// v70：最低分搶牌（挑牌）
team(1);S.teams.forEach((t,j)=>t.score=j===0?0:5);S.teams[0].hand=['steal'];S.teams[1].hand=['plus','king'];S.win=null;openWindow('pre');
check('最低分搶牌：選對象（進入挑牌）',()=>D({type:'useCard',team:0,card:'steal',target:1}));D({type:'useCard',team:0,card:'steal',target:1});
check('最低分搶牌：挑一張',()=>D({type:'stealTake',team:0,card:'king',pid:S.teams[0].pa},true));

// v73：挑戰清單
{for(const k in store)delete store[k];startHost(false);global.AUTOMAP=false;D({type:'cfgDone'});for(let k=0;k<4;k++)addBot();bots=[];D({type:'start'});D({type:'oath'});
 check('宣誓完畢→挑戰清單',()=>D({type:'deal'}));D({type:'deal'});check('挑戰清單：下一步',()=>D({type:'mapNext'}));D({type:'mapNext'});S.ack=ackNeed().slice();{const b0=[S.phase,S.mapStep];D({type:'deal'});const ch=S.phase==='deal';D({type:'undo'});rows.push({name:'挑戰清單→抽卡（上一步回到挑戰清單；確認會清掉，照原設計）',changed:ch?'✓':'✗',restored:S.phase===b0[0]&&S.mapStep===b0[1]?'✓':'✗',stack:'✓'})}global.AUTOMAP=true}
console.table(rows.slice(-10));console.log('TOTAL',rows.length,'all ✓:',rows.every(r=>!String(r.changed+r.restored+(r.stack||'')).includes('✗')));
