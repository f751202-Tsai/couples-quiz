LANG='zh';const solo=(n,st)=>{for(const k in store)delete store[k];role='host';asPlayer=false;ui={pick:null,proxy:null,confirm:null};startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});
 for(let k=0;k<n;k++)D({type:'joinSolo',pid:'solo'+k+'xyz',name:'P'+k,av:'a1'},true);['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=st;S.si=S.order.indexOf(st);D({type:'draw'})};
solo(2,0);S.teams.forEach(t=>t.hand=['swapP','nullify','punish']);S.win=null;openWindow('pre');
console.log('2p judge can swapP:',usable(S.judge,'pre').includes('swapP'),'| non-judge swapP blocked:',!usable(1-S.judge,'pre').includes('swapP'));
let H=view(S.teams[1-S.judge].pa);console.log('phone reason shown:',H.includes('用了會變成你自己當主持人'),H.includes('2 人各自為營不能用'));
console.log('deck 2p punish/nullify',S.deckDef.punish,S.deckDef.nullify);
solo(4,0);S.teams.forEach(t=>t.hand=['swapP']);S.win=null;openWindow('pre');const nx=(S.judge+1)%4;console.log('4p: next-in-line blocked',!usable(nx,'pre').includes('swapP'),'| others ok',usable((S.judge+2)%4,'pre').includes('swapP'));
D({type:'useCard',team:(S.judge+2)%4,card:'swapP'});console.log('after a skip, judge',S.judge,'next now blocked:',!usable((S.judge+1)%4,'pre').includes('swapP')||(S.judge+1)%4===S.judge);
// nullify nothing to void
const team=()=>{for(const k in store)delete store[k];role='host';startHost(false);D({type:'cfgDone'});for(let i=0;i<3;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=1;S.si=S.order.indexOf(1);D({type:'draw'})};
team();for(let i=0;i<3;i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});D({type:'endAnswer'});S.teams[0].hand=['nullify'];D({type:'confirmScore'});
console.log('all wrong → nullify useless, blocked:',!(S.win&&usable(0,'post').includes('nullify')),'| phase',S.phase);
team();for(let i=0;i<3;i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});D({type:'endAnswer'});D({type:'setBase',team:1,v:2});S.teams[0].hand=['nullify'];D({type:'confirmScore'});
console.log('someone scored → nullify usable:',usable(0,'post').includes('nullify'));
team();S.teams[2].pb=null;S.teams[1].pb=null;S.teams[0].hand=['friend'];S.win=null;openWindow('pre');console.log('friend with no complete other team blocked:',!usable(0,'pre').includes('friend'));
S.teams[1].pb='pid1bx';console.log('friend target list only complete teams:',targetChooser(0,'friend',false).includes('data-target="1"')&&!targetChooser(0,'friend',false).includes('data-target="2"'));
