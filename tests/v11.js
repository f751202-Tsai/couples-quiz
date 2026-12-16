LANG='zh';role='host';ui={pick:null,proxy:null,confirm:null};startHost(false);
const show=lab=>{const d=dealPlan();console.log(lab.padEnd(18),'牌庫',d.tot,'保留',d.reserve,'→ 起手最多',d.max)};
D({type:'cfgStage',stage:1});D({type:'cfgStage',stage:2});show('只有簡單題 3隊');
for(let k=0;k<8;k++)D({type:'cfgDeal',v:1});console.log('  stepper can reach',S.cfg.cards.deal);render();console.log('  warn when 5?',appEl.innerHTML.includes('起手改成'));
D({type:'cfgStage',stage:1});show('簡單+普通 3隊');render();console.log('  warn when deal 5 > 4?',appEl.innerHTML.includes('起手改成 4 張'));
D({type:'cfgDealSet',v:4});render();console.log('  after fix warn gone?',!appEl.innerHTML.includes('起手改成'));
D({type:'cfgStage',stage:2});show('三階段都出 3隊');
D({type:'cfgTeams',v:2});show('三階段都出 2隊');
// beeps: fake audio context counting oscillators
let osc=[];actx={currentTime:0,state:'running',destination:{},createOscillator:()=>{const o={type:'',frequency:{value:0},connect:()=>({connect(){}}),start(){},stop(){}};osc.push(o);return o},createGain:()=>({gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect:()=>({connect(){}})})};
startHost(false);D({type:'cfgDone'});['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));D({type:'draw'});for(let i=0;i<3;i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});
osc=[];D({type:'startAnswer'});tickFor(6000);
console.log('easy 5s countdown beeps:',osc.map(o=>o.frequency.value+(o.type==='square'?'■':'')).join(' '));
// card log
D({type:'cfgTeams',v:3});startHost(false);D({type:'cfgDone'});for(let i=0;i<3;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);
['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=1;S.si=1;D({type:'draw'});
S.teams[0].hand=['swapP','double','intel'];S.teams[1].hand=['friend'];openWindow('pre');
D({type:'useCard',team:0,card:'swapP',target:2});D({type:'useCard',team:0,card:'double'});D({type:'useCard',team:1,card:'friend',target:0});
let H=view('pid0ax');const log=H.slice(H.indexOf('本題用過的卡'),H.indexOf('本題用過的卡')+900).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
console.log('phone log:',log.slice(0,200));
render();console.log('host card icons:',(appEl.innerHTML.match(/本題已用：[^<]*/g)||[]).join(' | '));
D({type:'undo'});H=view('pid0ax');console.log('after undo friend gone from log:',!H.includes('🤝 好友卡'));
for(let i=0;i<3;i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});D({type:'endAnswer'});D({type:'confirmScore'});
for(let i=0;i<3;i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});console.log('log still in result:',view('pid0ax').includes('本題用過的卡'));D({type:'next'});console.log('cleared next question:',!view('pid0ax').includes('本題用過的卡'));
