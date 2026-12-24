// v104：🎤 脫口秀（12-24，取代投票所）：答錯的才能被選、可以不加分、大家都答對跳過；各自為營主持人選、組隊房主選
AUTOACK=true;LANG='zh';AUTOJ=true;testMode=true;global.AUTOMAP=false;
const ok=(n,c,x)=>console.log(n,c?'✓':'✗',x===undefined?'':JSON.stringify(x));
function fresh(mode){for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode})}
function toFirstQ(){D({type:S.solo?'ordDone':'oath'});if(S.phase==='intro')D({type:'oath'});D({type:'deal'});D({type:'mapNext'});S.ack=ackNeed().slice();D({type:'deal'});
 if(S.phase==='field'){S.ack=ackNeed().slice();D({type:'fieldGo'})}if(S.phase==='deal'){S.ack=ackNeed().slice();D({type:'stageIntro'})}if(S.win&&S.win.kind==='sushi')D({type:'winTimeout'});D({type:'draw'});if(S.phase==='jintro')D({type:'jdraw',force:true})}
const hview=()=>{role='host';asPlayer=false;render();return appEl.innerHTML};
const pview=pid=>{role='host';asPlayer=true;myPid=pid;botView=pid;render();const h=appEl.innerHTML;asPlayer=false;botView=null;myPid=hostPid();return h};
/* 開一局，到困難題公布答案；right＝答對的隊伍（人） */
function toReveal(mode,n,right,stage){globalThis.__NOFIELDS=false;fresh(mode);if(mode==='solo')D({type:'cfgSoloN',v:n});else D({type:'cfgTeams',v:n});D({type:'cfgDone'});
 const k=mode==='solo'?n:n*2;for(let i=0;i<k;i++)addBot();D({type:'start'});bots=[];toFirstQ();
 const st=stage==null?1:stage;S.stage=st;S.order[S.si]=st;S.q=S.pool[st].findIndex(q=>!q.each);S.fieldOf[S.si]='talk';S.fRev[S.si]=true;S.win=null;S.nullify=null;S.talk=null;
 S.answers={};S.ansFrom=[];S.teams.forEach((t,i)=>{t.score=5;[t.pa,t.pb].forEach(p=>{if(p){S.answers[p]='答案'+i;S.ansFrom.push(p)}})});
 S.revealed=S.teams.flatMap(t=>[t.pa,t.pb].filter(Boolean));S.jready=true;S.jShown=true;S.picksShown=true;S.phase='reveal';
 S.teams.forEach((t,i)=>{t.base=right.includes(i)?fullPts():0});globalThis.__NOFIELDS=true}
const finish=()=>{if(S.phase==='fstep')D({type:'fsGo'});if(S.win){for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i})}if(S.phase==='post')D({type:'apply'})};
const fg=()=>S.teams.map(t=>t.fg|0);
// 1 場地設定
ok('脫口秀只在困難、專家',FIELDS.talk&&FIELDS.talk.stages.join()==='1,2'&&!FIELDS.talk.soloOnly&&!FIELDS.talk.min);
{fresh('friend');ok('組隊說明寫房主',fds('talk')==='房主選一個最好笑的錯誤答案 +1 分，也可以不加分',fds('talk'));fresh('solo');ok('各自為營說明寫主持人',fds('talk')==='主持人選一個最好笑的錯誤答案 +1 分，也可以不加分',fds('talk'));
 ok('大卡在「選一個」後面可以換行',fdsBig('talk').split('<span').length>=4);LANG='fr';ok('法文各自為營寫 juge',fds('talk').includes('Le juge'));fresh('friend');ok('法文組隊寫 animateur',fds('talk').includes("L'animateur"));LANG='zh'}
// 2 組隊：答錯的隊伍才能選；房主選了才能確認；+1
{toReveal('friend',3,[0]);D({type:'confirmScore'});ok('組隊：到脫口秀步驟',S.phase==='fstep'&&S.talk&&S.talk.c.join()==='1,2',S.talk);
 ok('還沒選：確認按鈕變灰寫「先點一張卡」',fsWait()&&fsLabT()==='先點一張卡');D({type:'fsGo'});ok('還沒選不能往下',S.phase==='fstep');
 ok('答對的隊伍不能選',D({type:'talkSel',mode:'0'})===false||S.talk.sel==null);
 let H=hview();ok('房主畫面有 2 張答案卡＋都不加分',(H.match(/data-act="talkSel"/g)||[]).length===3&&H.includes('都不加分')&&H.includes('被猜者：'));
 const P=pview(S.teams[1].pa);ok('手機看得到答案卡、不能點、寫等房主選',!P.includes('data-act="talkSel"')&&P.includes('等房主選…')&&P.includes('答案2'));
 D({type:'talkSel',mode:'2'});ok('選了第二隊：按鈕寫確認',fsLabT()==='確認：'+tn(2)+' +1 ✓'&&!fsWait());H=hview();ok('選中的卡寫 +1 分',H.includes('😂 +1 分'));
 finish();ok('第二隊 +1',fg().join()==='0,0,1',fg());ok('有逆轉之丘那種動畫',JSON.stringify(S.anim||{}).includes('"f":"talk"'),S.anim&&S.anim.k);
 ok('紀錄寫誰 +1',S.log.some(e=>e.k==='talk'&&e.d.n===tn(2)))}
// 3 都不加分
{toReveal('friend',3,[]);D({type:'confirmScore'});D({type:'talkSel',mode:'none'});ok('都不加分：按鈕寫確認不加分',fsLabT()==='確認：不加分 ✓'&&hview().includes('✓ 這題不加分'));
 finish();ok('都不加分：沒人 +1',fg().every(x=>x===0),fg());ok('都不加分：紀錄寫這題不加分',S.log.some(e=>e.k==='talk'&&!e.d.n&&!e.d.all))}
// 4 大家都答對：跳過
{toReveal('friend',3,[0,1,2]);D({type:'confirmScore'});ok('大家都答對：不用選，直接到出卡',S.phase!=='fstep',S.phase);finish();
 ok('大家都答對：紀錄寫不用選',S.log.some(e=>e.k==='talk'&&e.d.all));ok('紀錄文字',L('lgTalkAll')==='大家都答對，不用選')}
// 5 各自為營：主持人手機選；房主畫面要按代按；主持人不能被選
{toReveal('solo',4,[]);const J=S.judge;D({type:'confirmScore'});ok('各自為營：主持人不在選項裡',S.phase==='fstep'&&!S.talk.c.includes(J)&&S.talk.c.length===3,S.talk);
 let H=hview();ok('房主畫面不能直接選、寫等主持人選、有代按',!H.includes('data-act="talkSel"')&&H.includes('等主持人選…')&&H.includes('data-act="talkPx"'));
 const JP=S.teams[J].pa;const PJ=pview(JP);ok('主持人手機可以選',(PJ.match(/data-act="talkSel"/g)||[]).length===4&&PJ.includes('👑 主持人的答案'));
 ok('主持人手機送來的選擇收得到',soloCtlOK({type:'talkSel',mode:'x',pid:JP})&&!soloCtlOK({type:'talkSel',mode:'x',pid:S.teams[S.talk.c[0]].pa}));
 const oth=S.teams[S.talk.c[0]].pa;ok('其他人手機不能點',!pview(oth).includes('data-act="talkSel"'));
 handleLocal({type:'talkPx'});H=hview();ok('按代按後房主畫面可以選',H.includes('data-act="talkSel"'));
 const w=S.talk.c[1];D({type:'talkSel',mode:String(w)});finish();ok('各自為營：選中的 +1',fg()[w]===1&&fg().reduce((a,b)=>a+b,0)===1,fg())}
// 6 簡單、普通題不會出現
{globalThis.__NOFIELDS=false;fresh('friend');ok('普通題不能排脫口秀',!fieldOK('talk',0)&&!fieldOK('talk',3)&&fieldOK('talk',1)&&fieldOK('talk',2));globalThis.__NOFIELDS=true}
// 7 上一步：選完確認後回到公布答案
{toReveal('friend',3,[]);D({type:'confirmScore'});D({type:'talkSel',mode:'1'});D({type:'fsGo'});D({type:'undo'});ok('上一步：回到脫口秀、剛剛選的還在',S.phase==='fstep'&&S.talk&&S.talk.sel===1,S.phase);D({type:'undo'});ok('再上一步：回到公布答案、脫口秀重選',S.phase==='reveal'&&!S.talk,S.phase)}
