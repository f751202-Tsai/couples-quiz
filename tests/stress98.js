AUTOACK=true;LANG='zh';AUTOJ=true;testMode=false;
// 壓力模擬：8 人、牌庫全是會衝突的卡，跑很多題；檢查不卡住、卡片總數不變、每次退回／沒有作用都有紀錄
const ok=(n,c,x)=>console.log(n,c?'✓':'✗',x===undefined?'':JSON.stringify(x));
const HEAVY=['swapQ','swapP','storm','double','plus','steal','punish','intel','mime'];
let issues=[],games=0,qs=0,backs=0,noeffs=0;
const total=()=>S.teams.reduce((a,t)=>a+t.hand.length,0)+(S.deck||[]).length+(S.discard||[]).length;
for(let g=0;g<40;g++){for(const k in store)delete store[k];bots=[];role='host';asPlayer=false;startHost(false);D({type:'cfgMode',mode:g%4===3?'friend':'solo'});D({type:'cfgDone'});const n=g%4===3?8:8;for(let k=0;k<n;k++)addBot();bots=[];D({type:'start'});
 if(S.solo)D({type:'ordDone'});['oath','deal','stageIntro'].forEach(t=>D({type:t}));S.anim=null;
 for(let q=0;q<12;q++){S.stage=[1,2][q%2];S.q=0;S.used[S.stage]=[];S.phase='stageIntro';D({type:'draw'});
  S.deck=[];S.discard=[];S.teams.forEach(t=>{t.hand=Array.from({length:3},()=>HEAVY[Math.floor(Math.random()*HEAVY.length)])});for(let k=0;k<20;k++)S.deck.push(HEAVY[k%HEAVY.length]);
  S.win=null;openWindow('pre');const T0=total();
  S.teams.forEach((t,i)=>{if(!S.win.can[i])return;const u=usable(i,'pre');D(Math.random()<.8&&u.length?{type:'bPick',team:i,card:u[Math.floor(Math.random()*u.length)]}:{type:'bPick',team:i,mode:'no'});if(S.win&&S.win.pend&&S.win.pend[i])D({type:'bAgree',team:i,pid:S.teams[i].pb},true)});
  if(S.win&&!S.rev&&S.phase==='pre')D({type:'winTimeout'},false);
  let guard=0;while(S.rev&&guard++<200){const A=S.rev.ask;if(A){if(Math.random()<.3)D({type:'rAuto'},false);else{const o=blTargets(A.t,A.c);D({type:'rTarget',team:A.t,target:o[Math.floor(Math.random()*o.length)]})}}else if(S.steal){if(Math.random()<.5)D({type:'stealAuto'},false);else resolveSteal()}else D({type:'rStep'},false)}
  if(S.rev)issues.push('卡住 g'+g+' q'+q+' '+JSON.stringify(S.rev.ask));
  if(total()!==T0)issues.push('卡片總數變了 g'+g+' q'+q+' '+T0+'→'+total());
  const L=S.log||[];backs+=L.filter(e=>e.k==='cardBack').length;noeffs+=L.filter(e=>e.k==='cardNoEff').length;
  if(!(S.phase==='qconf'||S.phase==='answering'))issues.push('翻完沒到確認頁／作答 g'+g+' '+S.phase+' '+JSON.stringify({win:S.win&&{kind:S.win.kind,can:S.win.can,done:S.win.done,sel:S.win.sel,pend:S.win.pend,none:S.win.none},hands:S.teams.map(t=>t.hand)}));
  // 每張卡「使用了」在紀錄只出現一次（同一題）
  const used=L.filter(e=>e.k==='card'&&e.q===(S.qNum|0)+1).length;const qc=(S.qCards||[]).length;if(used!==qc)issues.push('紀錄和實際出卡數不同 g'+g+' '+used+'/'+qc);
  // 房主畫面、手機都能畫
  try{render();S.teams.forEach(t=>{if(t.pa)view(t.pa)})}catch(e){issues.push('畫面錯誤 '+e)}
  S.log=[];qs++}
 games++}
ok('壓力模擬：沒有問題',issues.length===0,issues.slice(0,8));console.log('場數',games,'題數',qs,'退回',backs,'沒有作用',noeffs);
