LANG='zh';AUTOJ=false;global.confirm=()=>true;
const team=st=>{for(const k in store)delete store[k];role='host';asPlayer=false;ui={pick:null,proxy:null,confirm:null};startHost(false);D({type:'cfgDone'});for(let i=0;i<3;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=st;S.si=S.order.indexOf(st);D({type:'draw'});S.q=S.pool[S.stage].findIndex(q=>!q.each&&!q.multi);S.teams.forEach((t,i)=>{t.score=[5,4,6][i];t.hand=[]});S.win=null;openWindow('pre')};
const allDone=()=>{for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i})};
// ans: per team [guesser, guessed]
const playT=(ans,bases,post)=>{allDone();D({type:'startAnswer'});S.teams.forEach((t,i)=>D({type:'written',pid:t.pb,text:ans[i][1]},true));console.log('  timer uses stage time',S.timer.dur===stageTime(S.stage)*1000);S.teams.forEach((t,i)=>D({type:'answer',pid:t.pa,text:ans[i][0]},true));D({type:'endAnswer'});bases.forEach((b,i)=>{if(b!=null)D({type:'setBase',team:i,v:b})});D({type:'confirmScore'});if(post)post();allDone();return S.teams.map(t=>t.gained).join()};
team(1);S.teams[0].hand=['link','double','plus'];D({type:'useCard',team:0,card:'link'});D({type:'useCard',team:0,card:'double'});
console.log('A 隊伍：自己錯、跟第2隊被猜者一樣 + 雙倍 + 加分 →',playT([['炸雞','滷肉飯'],['牛排','炸雞'],['拉麵','壽司']],[0,0,0],()=>{console.log('  plus usable via link:',usable(0,'post').includes('plus'));D({type:'useCard',team:0,card:'plus'})}),'(expect team0: 連線2 + 加分1，雙倍不加倍 → 3)');
team(1);S.teams[0].hand=['link','double'];D({type:'useCard',team:0,card:'link'});D({type:'useCard',team:0,card:'double'});
console.log('B 自己就答對 + 連線 + 雙倍 →',playT([['炸雞','炸雞'],['牛排','麵'],['拉麵','壽司']],[null,0,0]),'(expect 4，連線不重複加)');
team(1);S.teams[0].hand=['link'];S.teams[1].hand=['punish'];D({type:'useCard',team:0,card:'link'});D({type:'useCard',team:1,card:'punish'});
console.log('C 懲罰卡 + 連線成功不扣分 →',playT([['炸雞','滷肉飯'],['牛排','炸雞'],['拉麵','壽司']],[0,0,0]),'(expect team0 +2, team2 −1)');
team(1);S.teams[0].hand=['link'];S.teams[1].hand=['nullify'];D({type:'useCard',team:0,card:'link'});
console.log('D 翻開覆蓋的卡作廢連線 →',playT([['炸雞','x'],['y','炸雞'],['z','w']],[0,0,0],()=>{console.log('  nullify usable by team1:',usable(1,'post').includes('nullify'));D({type:'useCard',team:1,card:'nullify'})}));
team(2);S.teams[0].hand=['link'];D({type:'useCard',team:0,card:'link'});S.q=S.pool[2].findIndex(q=>q.each||q.multi);
console.log('E 複數題封頂 +3 →',playT([['蘋果','x'],['y','蘋果'],['z','w']],[0,0,0]),'fullPts',fullPts());
team(1);S.teams[0].hand=['link'];D({type:'useCard',team:0,card:'link'});console.log('F 空白答案不算 →',playT([['','x'],['','y'],['z','']],[0,0,0]));
team(0);S.teams[0].hand=['link'];console.log('G 簡單題不能用:',!usable(0,'pre').includes('link'));
// solo
const solo=(n,st=1)=>{for(const k in store)delete store[k];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});const P=['s1aaaaa','s2bbbbb','s3ccccc','s4ddddd','s5eeeee','s6fffff','s7ggggg'].slice(0,n);P.forEach((pid,k)=>D({type:'joinSolo',pid,name:'P'+k,av:'a1'},true));['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=st;S.si=S.order.indexOf(st);D({type:'draw'});if(S.phase==='jintro')D({type:'jdraw',force:true});S.q=S.pool[S.stage].findIndex(q=>!q.each&&!q.multi);S.teams.forEach(t=>{t.score=5;t.hand=[]});S.win=null;openWindow('pre');return P};
const playS=(ans,post)=>{allDone();D({type:'startAnswer'});const J=S.teams[S.judge].pa;D({type:'judgeDone',pid:J,text:ans[S.judge]},true);S.teams.forEach((t,i)=>{if(i!==S.judge)D({type:'answer',pid:t.pa,text:ans[i]},true)});if(S.phase==='answering')D({type:'endAnswer'});D({type:'jShow'});D({type:'confirmScore'});if(post)post();allDone();return S.teams.map(t=>t.gained).join()};
for(const n of[2,3,4,6,7]){solo(n);const mi=(S.judge+1)%n;S.teams[mi].hand=['excl'];D({type:'useCard',team:mi,card:'excl'});const ans=S.teams.map((_,i)=>i===S.judge||i===mi?'炸雞':'錯'+i);console.log(`H 獨家 ${n}人 只有我對 → mi+`,playS(ans).split(',')[mi],'(含答對2分)')}
solo(4);let mx=(S.judge+1)%4;S.teams[mx].hand=['excl'];D({type:'useCard',team:mx,card:'excl'});console.log('I 獨家 兩人都對 →',playS(S.teams.map((_,i)=>i===(S.judge+3)%4||i===S.judge||i===mx?'炸雞':'錯')).split(',')[mx],'(expect 2)');
solo(4);mx=(S.judge+1)%4;const o=(S.judge+2)%4;S.teams[mx].hand=['excl'];S.teams[o].hand=['link'];D({type:'useCard',team:mx,card:'excl'});D({type:'useCard',team:o,card:'link'});
console.log('J 獨家 vs 別人用連線也對 →',playS(S.teams.map((_,i)=>i===S.judge||i===mx?'炸雞':i===o?'牛排':(S.judge+3)%4===i?'牛排':'x')).split(',')[mx],'(對方連線算答對 → 我不是唯一，expect 2)');
solo(4);console.log('K 主持人不能用獨家/連線:',(S.teams[S.judge].hand=['excl','link'],usable(S.judge,'pre').length===0));
solo(2);mx=(S.judge+1)%2;S.teams[mx].hand=['link'];console.log('L 2人不能用連線:',!usable(mx,'pre').includes('link'),guardWhy(mx,'link'));
for(const k in store)delete store[k];startHost(false);render();console.log('M 組隊設定沒有被猜者秒數:',!appEl.innerHTML.includes('cfgGTime'),'| 獨家卡在組隊變灰:',cardOffWhy('excl'));
solo(4);mx=(S.judge+1)%4;S.teams[mx].hand=['excl'];D({type:'useCard',team:mx,card:'excl'});const sk=(S.judge+3)%4;S.teams[sk].hand=['swapP'];D({type:'useCard',team:sk,card:'swapP'});
console.log('N 換人卡把我變主持人 → 獨家:',S.judge===mx?playS(S.teams.map(()=>'炸雞')).split(',')[mx]:'(judge not mi)');
