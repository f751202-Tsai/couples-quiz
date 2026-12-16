const strip=s=>{const o=JSON.parse(JSON.stringify(s));delete o.event;delete o.anim;delete o.paused;delete o.undoN;delete o.wleft;o.timer={};return JSON.stringify(o)};
const views=()=>{render();if(!appEl.innerHTML)throw 'host blank';for(const pid of['pid0ax','pid1bx']){const H=view(pid);if(!H||H.length<50)throw 'client blank'}view('spec0000',true)};
function setup(stage){
 LANG='zh';role='host';ui={pick:null,proxy:null,confirm:null};lastEventId=undefined;lastAnimId=undefined;startHost(false);D({type:'cfgDone'});
 for(let i=0;i<3;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);
 ['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=stage;S.si=S.order.indexOf(stage);D({type:'draw'});
}
const allCards=Object.keys(CARDS).filter(c=>!CARDS[c].soloOnly&&c!=='trans'); // 轉場卡要開場地，在 v78.js 測 // 各自為營專用卡在 undo2.js 測
function giveAll(){S.teams.forEach(t=>t.hand=allCards.slice());}
const results=[];
function check(label,fn){const before=strip(S);const ok1=fn();const changed=strip(S)!==before;D({type:'undo'});const same=strip(S)===before;let ren='ok';try{views()}catch(e){ren=String(e)}
 results.push([label,changed?'用了有效果':'⚠️沒變化',same?'上一步完全還原':'❌沒還原',ren]);if(!same){const a=JSON.parse(before),b=JSON.parse(strip(S));for(const k in a)if(JSON.stringify(a[k])!==JSON.stringify(b[k]))console.log('  diff',label,k)}}
// --- pre window cards (normal stage)
for(const c of allCards.filter(c=>['pre','preAns'].includes(CARDS[c].when))){
 setup(1);giveAll();openWindow('pre');const C=CARDS[c];
 check('作答前 '+cn(c),()=>D({type:'useCard',team:0,card:c,target:C.target?1:undefined,text:c==='king'?'自訂題目':undefined}));
}
// --- answering cards
for(const c of allCards.filter(c=>['preAns','ans'].includes(CARDS[c].when))){
 setup(2);giveAll();for(let i=0;i<3;i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});if(S.win&&S.win.none&&!S.rev)D({type:'winTimeout'});if(S.phase==='qconf')D({type:'qcGo'});tickFor(3000);S.teams.forEach(t=>{if(t.pb)D({type:'written',pid:t.pb,text:'答案'},true)});
 check('作答中 '+cn(c),()=>D({type:'useAns',team:0,card:c}));
 const left=S.timer.left;tickFor(1000);results.push(['  ↳ 還原後倒數',S.timer.left<left?'有在讀秒':'❌沒讀秒','','']);
}
// --- post cards
for(const c of['plus','nullify']){
 setup(1);giveAll();for(let i=0;i<3;i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});if(S.win&&S.win.none&&!S.rev)D({type:'winTimeout'});if(S.phase==='qconf')D({type:'qcGo'});D({type:'endAnswer'});
 D({type:'setBase',team:0,v:c==='plus'?2:0});D({type:'setBase',team:1,v:2});D({type:'confirmScore'});
 check('答對後 '+cn(c),()=>D({type:'useCard',team:0,card:c}));
}
// --- easy-stage swap card (draw animation path)
setup(0);giveAll();openWindow('pre');check('簡單題 換題卡',()=>D({type:'useCard',team:0,card:'swapQ'}));
// --- step-by-step undo across a whole question, incl. after the countdown ends
setup(1);S.teams.forEach(t=>t.hand=['double','plus','intel']);openWindow('pre');
const snaps=[];const step=(lab,f)=>{snaps.push([lab,strip(S)]);f()};
step('用雙倍卡',()=>D({type:'useCard',team:0,card:'double'}));
step('其他隊不用',()=>{for(let i=0;i<3;i++)if(S.win&&!S.win.done[i])D({type:'done',team:i})});
step('作答中用情報卡',()=>{tickFor(2000);D({type:'useAns',team:1,card:'intel'})});
step('倒數自然結束',()=>tickFor(70000));
step('計分',()=>{D({type:'setBase',team:0,v:2});D({type:'setBase',team:1,v:2})});
step('確認得分',()=>D({type:'confirmScore'}));
step('用加分卡+結算',()=>{D({type:'useCard',team:0,card:'plus'});for(let i=0;i<3;i++)if(S.win&&!S.win.done[i])D({type:'done',team:i})});
step('下一題',()=>D({type:'next'}));
const chain=[];
// undo back one action at a time until we pass the first snapshot
let guard=0;while(undoStack.length&&guard++<40){const phase=S.phase;D({type:'undo'});try{views()}catch(e){chain.push('render error '+e)}
 if(S.phase==='answering'){const l=S.timer.left;tickFor(400);chain.push(`回到作答中→${l>1000?'倒數 '+Math.round(l/1000)+'s 繼續':'⚠️'}${S.timer.left<l?' ✓讀秒':' ❌不動'}`)}
 if(strip(S)===snaps[0][1]){chain.push('✓ 一路退回到用雙倍卡之前，狀態完全一致');break}}
console.table(results);console.log(chain.join('\n'));
