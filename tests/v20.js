for(const k in store)delete store[k];global.Peer=class{constructor(){this.h={}}on(e,f){this.h[e]=f}destroy(){}};
LANG='zh';role='host';ui={pick:null,proxy:null,confirm:null};startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});
hostNet();const C={};const P=['solo1aaa','solo2bbb','solo3ccc'];P.forEach(pid=>{const c={open:true,hs:{},on(e,f){this.hs[e]=f},send(m){this.last=m}};peer.h.connection(c);c.hs.open();c.hs.data({t:'hello',pid});C[pid]=c});
const act=(pid,a)=>C[pid].hs.data({t:'act',a:{...a,pid}});
['GG','炸雞','阿明'].forEach((n,k)=>act(P[k],{type:'joinSolo',name:n,av:'a1'}));
act(P[0],{type:'start'});['oath','deal','stageIntro'].forEach(t=>act(P[0],{type:t}));S.stage=2;S.si=S.order.indexOf(2);act(P[0],{type:'draw'});
S.teams.forEach(t=>t.hand=['yesno']);for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});act(P[0],{type:'startAnswer'});
act(P[0],{type:'judgeDone',text:'2'});act(P[1],{type:'useAns',team:1,card:'yesno',text:'是3嗎'});
console.log('judge sees pending request:',view(P[0]).includes('ynRes'));act(P[0],{type:'ynRes',id:0,v:false});
console.log('after answering it, judge box gone:',!view(P[0]).includes('是3嗎'),'| asker still sees result while answering:',view(P[1]).includes('❌ 不是'));
act(P[1],{type:'answer',text:'2'});act(P[2],{type:'answer',text:'5'});act(P[0],{type:'endAnswer'});
console.log('asker result box gone after answering:',!view(P[1]).includes('是3嗎'));
let H=view(P[0]);const txt=s=>s.replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<[^>]+>/g,'|').replace(/\|+/g,'|');
const al=H.match(/<div class="alist">[\s\S]*?<\/div><\/div><\/div>(?=<\/div>|<p)/);
console.log('judge list:',txt(H.slice(H.indexOf('class="alist"'),H.indexOf('zoomReveals')>0?H.indexOf('按 🔍'):H.indexOf('class="alist"')+1500)).slice(0,260));
console.log('judge scoring buttons per player:',(H.match(/data-act="setBase"/g)||[]).length,'| ctrl has no 揭曉下一個:',!H.includes('data-act="revealNext"'),'| confirm',H.includes('confirmScore'));
H=view(P[2]);console.log('阿明 phone before reveal sees 炸雞 answer?',H.includes('炸雞 的答案'));
// judge taps 🔍 on 炸雞
const sv=[role,S,me,myPid,conn];role='client';myPid=P[0];S=cleanState(JSON.parse(JSON.stringify(stateFor(P[0]))));refreshMe();const sent=[];conn={open:true,send:m=>sent.push(m)};
handleLocal({type:'zoomAns',id:1});const z=ui.zoom;[role,S,me,myPid,conn]=sv;ui.zoom=null;
console.log('zoom text',z,'| sent',JSON.stringify(sent.map(m=>m.a)));sent.forEach(m=>act(P[0],m.a));
H=view(P[2]);console.log('阿明 now sees 炸雞 answer:',H.includes('炸雞 的答案'));
act(P[0],{type:'setBase',team:1,v:3});act(P[0],{type:'confirmScore'});console.log('scored 炸雞',S.teams[1].base,'phase',S.phase);
// team-mode own-answer row
for(const k in store)delete store[k];startHost(false);D({type:'cfgDone'});for(let i=0;i<3;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);
['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=1;S.si=S.order.indexOf(1);D({type:'draw'});for(let i=0;i<3;i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});
D({type:'answer',pid:'pid0ax',text:'牛肉麵'},true);D({type:'endAnswer'});H=view('pid0ax');console.log('team own answer row with 🔍:',H.includes('class="aline"')&&H.includes('zoomMine')&&!H.includes('放大給大家看'));
