LANG='zh';AUTOJ=false;global.confirm=()=>true;
const team=st=>{for(const k in store)delete store[k];role='host';asPlayer=false;ui={pick:null,proxy:null,confirm:null};startHost(false);D({type:'cfgDone'});for(let i=0;i<3;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=st;S.si=S.order.indexOf(st);D({type:'draw'});S.teams.forEach((t,i)=>{t.score=[5,5,5][i];t.hand=[]});S.win=null;openWindow('pre')};
const allDone=()=>{for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i})};
const play=(bases,post)=>{allDone();if(S.phase==='pre')D({type:'startAnswer'});S.teams.forEach(t=>D({type:'written',pid:t.pb,text:'a'},true));D({type:'endAnswer'});bases.forEach((b,i)=>D({type:'setBase',team:i,v:b}));D({type:'confirmScore'});if(post)post();allDone();return S.teams.map(t=>t.gained)};
team(1);S.teams[0].hand=['bet','double','plus'];
D({type:'useCard',team:0,card:'bet',target:0});console.log('cannot bet own team:',S.teams[0].hand.includes('bet'));
D({type:'useCard',team:0,card:'bet',target:1});D({type:'useCard',team:0,card:'double'});render();console.log('bet tag shown: own phone',view('pid0ax').includes('🎰 押'),'projector',appEl.innerHTML.includes('🎰 押'));
console.log('A 雙倍+投注成功+加分(非最低) → team0 gained',play([2,2,0],()=>D({type:'useCard',team:0,card:'plus'})).join(),' expect 2×2 +2 +1 = 7');
team(1);S.teams[0].hand=['bet','double'];D({type:'useCard',team:0,card:'bet',target:2});D({type:'useCard',team:0,card:'double'});
console.log('B 雙倍+投注失敗 →',play([2,2,0]).join(),' expect 4-1=3');
team(1);S.teams[0].hand=['bet'];S.teams[0].score=0;D({type:'useCard',team:0,card:'bet',target:2});console.log('C 0分+投注失敗+自己答錯 →',play([0,2,0]).join(),'score',S.teams[0].score,' expect floor 0');
team(1);S.teams[0].hand=['bet'];S.teams[1].hand=['nullify'];D({type:'useCard',team:0,card:'bet',target:2});
console.log('D 翻開覆蓋的卡作廢投注 →',play([0,0,2],()=>D({type:'useCard',team:1,card:'nullify'})).join());
team(0);S.teams[0].hand=['bet'];D({type:'useCard',team:0,card:'bet',target:1});console.log('E 簡單題 bet used:',!S.teams[0].hand.includes('bet'));
// solo
const solo=(n)=>{for(const k in store)delete store[k];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});const P=['s1aaaaa','s2bbbbb','s3ccccc','s4ddddd'].slice(0,n);P.forEach((pid,k)=>D({type:'joinSolo',pid,name:'P'+k,av:'a1'},true));['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=1;S.si=S.order.indexOf(1);D({type:'draw'});if(S.phase==='jintro')D({type:'jdraw',force:true});S.teams.forEach(t=>{t.score=5;t.hand=[]});S.win=null;openWindow('pre');return P};
let P=solo(3);const g=(S.judge+1)%3,o=(S.judge+2)%3;S.teams[g].hand=['bet'];S.teams[S.judge].hand=['bet'];
console.log('solo judge cannot use bet:',!usable(S.judge,'pre').includes('bet'));D({type:'useCard',team:g,card:'bet',target:S.judge});console.log('solo cannot bet on judge:',S.teams[g].hand.includes('bet'));
D({type:'useCard',team:g,card:'bet',target:o});console.log('solo bet ok:',!S.teams[g].hand.includes('bet'));
P=solo(2);const g2=(S.judge+1)%2;S.teams[g2].hand=['bet'];console.log('2-player solo bet greyed:',!usable(g2,'pre').includes('bet'),guardWhy(g2,'bet'));
P=solo(4);let j=S.judge,a=(j+1)%4,b=(j+2)%4;S.teams[a].hand=['bet'];S.teams[b].hand=['swapP'];D({type:'useCard',team:a,card:'bet',target:(j+1+1)%4===a?(j+3)%4:(j+1)%4});
console.log('steal anim n test');
// steal anim count
team(1);S.teams.forEach((t,i)=>t.score=[1,5,5][i]);S.teams[0].hand=['steal'];S.teams[1].hand=['intel','mime','yesno','double','plus'];D({type:'useCard',team:0,card:'steal',target:1,take:'plus'});console.log('steal anim n =',S.anim&&S.anim.n,'(victim had 5)');
// delBot
for(const k in store)delete store[k];startHost(false);D({type:'cfgMode',mode:'solo'});testMode=true;bots=[];addBot();addBot();console.log('bots',NT());handleLocal({type:'delBot'});console.log('after delBot',NT(),bots.length);
P=solo(4);j=S.judge;const by=(j+1)%4,on=(j+2)%4;S.teams[by].hand=['bet'];S.teams[(j+3)%4].hand=['swapP'];D({type:'useCard',team:by,card:'bet',target:on});D({type:'useCard',team:(j+3)%4,card:'swapP'});
console.log('solo: after swapP the bettor is judge?',S.judge===by,'| bettor judge → bet void at scoring:',(()=>{S.teams[on].base=2;applyScores();return S.teams[by].betG})());
