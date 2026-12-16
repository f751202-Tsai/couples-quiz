AUTOACK=false;LANG='zh';AUTOJ=false;global.confirm=()=>true;
for(const k in store)delete store[k];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});const P=['s1aaaaa','s2bbbbb','s3ccccc'];P.forEach((pid,k)=>D({type:'joinSolo',pid,name:'P'+k,av:'a1'},true));D({type:'start'});
const C=()=>S.teams[S.judge].pa;let H=view(C());
console.log('controller: no 知道了, button 開始宣誓 disabled:',!H.includes('data-act="ackBtn"')&&H.includes('disabled>✋ 開始宣誓'),'| no 不等了:',!H.includes('不等了'));
console.log('seat hint shown:',H.includes('順時針'));
D({type:'oath',pid:C()},true);console.log('cannot start before others confirm:',S.phase);
const others=P.filter(p=>p!==C());D({type:'ack',pid:others[0]},true);H=view(C());console.log('waiting list shows only remaining:',H.includes('還沒按確認'),'| still disabled',H.includes('disabled>✋ 開始宣誓'));
D({type:'ack',pid:others[1]},true);H=view(C());console.log('all confirmed → button enabled, no auto jump:',S.phase,H.includes('data-act="oath"'));
D({type:'ordMove',qi:1,v:1,pid:C()},true);console.log('reorder → confirmations reset:',(S.ack||[]).length===0);
others.forEach(p=>D({type:'ack',pid:p},true));D({type:'oath',pid:C()},true);console.log('controller presses → oath:',S.phase);
D({type:'deal',pid:C()},true);H=view(C());console.log('deal: controller button disabled until others got cards:',H.includes('disabled>開始'));H=view(others[0]);console.log('player sees 看懂了:',H.includes('看懂了'));
others.forEach(p=>D({type:'ack',pid:p},true));tickFor(1500);console.log('no auto jump after all ack:',S.phase);D({type:'stageIntro',pid:C()},true);console.log('controller presses →',S.phase);
D({type:'draw',pid:C()},true);H=view(C());console.log('jintro: no 不等了 link:',!H.includes('jdrawForce'));
console.log('card tab greyed when empty:',(()=>{const t=S.teams.find(t=>t.pa===others[0]);t.hand=[];return view(others[0]).includes('<button disabled><span class="ti">🃏')})());
// team
for(const k in store)delete store[k];startHost(false);D({type:'cfgDone'});for(let i=0;i<2;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);['start','oath','deal'].forEach(t=>D({type:t}));render();
console.log('team projector: button disabled while waiting:',appEl.innerHTML.includes('disabled>開始'));['pid0ax','pid0bx','pid1ax','pid1bx'].forEach(p=>D({type:'ack',pid:p},true));tickFor(1500);console.log('team no auto jump:',S.phase);render();console.log('enabled:',appEl.innerHTML.includes('data-act="stageIntro"'));
