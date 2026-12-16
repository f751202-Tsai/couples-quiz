LANG='zh';for(const k in store)delete store[k];role='host';ui={pick:null,proxy:null,confirm:null};startHost(false);D({type:'cfgDone'});
for(let i=0;i<3;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);
['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));D({type:'draw'});
// not lowest: target chooses, stealer gives nothing
S.teams.forEach((t,i)=>t.score=[5,3,1][i]);S.teams[0].hand=['steal','plus','double'];S.teams[1].hand=['swapQ','intel'];S.win=null;openWindow('pre');
D({type:'useCard',team:0,card:'steal',target:1});console.log('pending',JSON.stringify(S.steal));
D({type:'stealGive',team:1,card:'intel'});console.log('team0',S.teams[0].hand.join(),'| team1',S.teams[1].hand.join(),'(team1 should NOT get a card back)');
// lowest: stealer picks
S.teams[2].hand=['steal','plus'];S.teams[1].hand=['swapQ','king'];S.win=null;openWindow('pre');
D({type:'useCard',team:2,card:'steal',target:1,take:'king'});console.log('lowest: team2',S.teams[2].hand.join(),'| team1',S.teams[1].hand.join());
// phone flow: not lowest → goes straight to target, no "give" step
S.teams[0].hand=['steal','plus'];S.teams[1].hand=['swapQ'];S.win=null;openWindow('pre');
const sv=[role,S,me,myPid];role='client';myPid='pid0ax';S=cleanState(JSON.parse(JSON.stringify(stateFor('pid0ax'))));refreshMe();const sent=[];const oc=conn;conn={open:true,send:m=>sent.push(m)};
handleLocal({type:'useCard',team:0,card:'steal',target:1,confirmed:true});const st=ui.steal;conn=oc;[role,S,me,myPid]=sv;
console.log('phone sent directly:',JSON.stringify(sent.map(m=>m.a&&m.a.type+':'+m.a.give)),'| give modal',!!st);
console.log('desc:',cd('steal'));
