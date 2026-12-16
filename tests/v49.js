AUTOACK=false;LANG='zh';AUTOJ=false;global.confirm=()=>true;
for(const k in store)delete store[k];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});
const P=['s1aaaaa','s2bbbbb','s3ccccc','s4ddddd'];P.forEach((pid,k)=>D({type:'joinSolo',pid,name:'P'+k,av:'a1'},true));
const hp=hostPid();D({type:'joinSolo',pid:hp,name:'我',av:'a1'},true);const ht=slotOf(hp).team;
D({type:'start'});console.log('phase',S.phase,'| host first judge:',S.jorder[0]===ht,S.judge===ht,'| order',S.jorder.join());
let H=view(P[0]);console.log('phone order page:',H.includes('主持人順序')&&H.includes('知道了'),'| no 我的卡片 panel:',!H.includes('我的卡片'),'| tabs:',H.includes('data-act="sheet"'));
// controller reorders
const o0=S.jorder.slice();D({type:'ordMove',qi:1,v:1,pid:S.teams[S.judge].pa},true);console.log('reorder by controller:',S.jorder[1]===o0[2]&&S.jorder[2]===o0[1]);
D({type:'ordMove',qi:1,v:1,pid:P.find(p=>p!==S.teams[S.judge].pa)},true);console.log('non-controller cannot reorder:',S.jorder[1]===o0[2]);
D({type:'ordMove',qi:1,v:1});console.log('host device can reorder:',S.jorder[1]===o0[1]);
// acks
S.teams.forEach((t,i)=>{if(i<S.teams.length-1)D({type:'ack',pid:t.pa},true)});tickFor(800);console.log('one left → still intro',S.phase,'| chip waiting shown',view(P[0]).includes('還沒按確認的人'));
S.teams.forEach(t=>D({type:'ack',pid:t.pa},true));D({type:'oath',pid:S.teams[S.judge].pa},true);console.log('all acked → controller presses → oath',S.phase);D({type:'undo'});tickFor(800);console.log('undo → back to order page, acks cleared, stays',S.phase,(S.ack||[]).length);S.teams.forEach(t=>D({type:'ack',pid:t.pa},true));D({type:'oath',pid:S.teams[S.judge].pa},true);
H=view(P.find(p=>p!==S.teams[S.judge].pa));console.log('oath phone: wait chip for judge',H.includes('按「宣誓完畢」'));
D({type:'deal',pid:S.teams[S.judge].pa},true);console.log('deal',S.phase);H=view(P[1]);console.log('deal phone shows cards + 看懂了:',H.includes('你抽到')&&H.includes('看懂了'));
S.teams.forEach(t=>D({type:'ack',pid:t.pa},true));D({type:'stageIntro',pid:S.teams[S.judge].pa},true);console.log('all ack → controller presses → stageIntro',S.phase);
// judge rotation follows order
D({type:'draw',pid:S.teams[S.judge].pa},true);const seen=[S.judge];
for(let k=0;k<4;k++){S.phase='result';D({type:'next',pid:S.teams[S.judge].pa},true);seen.push(S.judge)}
console.log('judges follow order:',seen.join(),'vs',S.jorder.join());
// judge +1
for(const k in store)delete store[k];startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});P.slice(0,3).forEach((pid,k)=>D({type:'joinSolo',pid,name:'P'+k,av:'a1'},true));D({type:'start'});
S.phase='stageIntro';S.stage=1;S.si=S.order.indexOf(1);D({type:'draw'});if(S.phase==='jintro')D({type:'jdraw',force:true});S.q=S.pool[1].findIndex(q=>!q.each&&!q.multi);S.teams.forEach(t=>{t.score=0;t.hand=[]});S.win=null;openWindow('pre');
for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});const J=S.judge,JP=S.teams[J].pa;D({type:'judgeDone',pid:JP,text:'蛋餅'},true);
S.teams.forEach((t,i)=>{if(i!==J)D({type:'answer',pid:t.pa,text:i===(J+1)%3?'蛋餅':'吐司'},true)});if(S.phase==='answering')D({type:'endAnswer'});D({type:'jShow'});
S.teams.forEach((t,i)=>{if(i!==J&&!autoScored().base(i))D({type:'setBase',team:i,v:0})});D({type:'confirmScore'});for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});
console.log('judge +1 when someone guessed:',S.teams[J].gained,'(expect 1) | guesser',S.teams[(J+1)%3].gained);console.log('judge phone shows hint:',view(JP).includes('主持人 +1'));
// fair hint
for(const k in store)delete store[k];startHost(false);D({type:'cfgMode',mode:'solo'});let NN=[3,4,5,6,7].find(n=>fairFix(n));S.cfg.soloN=NN;render();const f=fairFix(NN);console.log('NN',NN);console.log('fair:',f&&f.tot,f&&f.dn&&f.dn.t,f&&f.up&&f.up.t,'| warn shown',appEl.innerHTML.includes('平均輪流'));
if(f&&f.dn){Object.entries(f.dn.ch).forEach(([s,v])=>D({type:'cfgCountSet',stage:+s,v}));console.log('after fix:',fairFix(NN))}
