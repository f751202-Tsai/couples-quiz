LANG='zh';const solo=(n,st)=>{for(const k in store)delete store[k];role='host';asPlayer=false;ui={pick:null,proxy:null,confirm:null};startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});
 for(let k=0;k<n;k++)D({type:'joinSolo',pid:'solo'+k+'xyz',name:'P'+k,av:'a1'},true);['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=st;S.si=S.order.indexOf(st);D({type:'draw'})};
solo(2,0);S.teams.forEach(t=>t.hand=['swapP','punish']);S.win=null;openWindow('pre');
console.log('2p judge can swapP:',usable(S.judge,'pre').includes('swapP'),'| non-judge swapP blocked:',!usable(1-S.judge,'pre').includes('swapP'));
let H=view(S.teams[1-S.judge].pa);console.log('phone reason shown:',H.includes('用了會變成你自己當主持人'),H.includes('2 人各自為營不能用'));
console.log('deck 2p punish',S.deckDef.punish,'(expect 0)');
solo(4,0);S.teams.forEach(t=>t.hand=['swapP']);S.win=null;openWindow('pre');const nx=(S.judge+1)%4;console.log('4p: next-in-line blocked',!usable(nx,'pre').includes('swapP'),'| others ok',usable((S.judge+2)%4,'pre').includes('swapP'));
D({type:'useCard',team:(S.judge+2)%4,card:'swapP'});console.log('after a skip, judge',S.judge,'next now blocked:',!usable((S.judge+1)%4,'pre').includes('swapP')||(S.judge+1)%4===S.judge);
const team=()=>{for(const k in store)delete store[k];role='host';startHost(false);D({type:'cfgDone'});for(let i=0;i<3;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=1;S.si=S.order.indexOf(1);D({type:'draw'})};
team();S.teams[0].hand=['swapP','punish'];S.win=null;openWindow('pre');{const ok=!usable(0,'pre').includes('swapP')&&usable(0,'pre').includes('punish');console.log('team swapP greyed (團體戰不能用):',ok?'✓':'✗',JSON.stringify(guardWhy(0,'swapP')))}
