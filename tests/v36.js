LANG='zh';AUTOJ=false;global.confirm=()=>true;
for(const k in store)delete store[k];role='host';asPlayer=false;ui={pick:null,proxy:null,confirm:null};startHost(false);
console.log('晚餐 gone from couple/friend normal config:',!BANKS.couple[1].concat(BANKS.friend[1]).some(q=>q.zh.includes('昨天晚餐')&&!q.gone),'| solo normal',!BANKS.solo[1].some(q=>q.zh.includes('昨天晚餐')));
for(let i=0;i<12;i++)D({type:'cfgCardN',card:'plus',v:1});console.log('card max',S.cfg.cards.n.plus);
D({type:'cfgDone'});console.log('pool has no 晚餐:',!S.pool[1].some(q=>q.zh.includes('昨天晚餐')));
// plus once
for(let i=0;i<3;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));D({type:'draw'});
for(let i=0;i<3;i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});['a','b'].forEach(s=>D({type:'pick',pid:'pid0'+s+'x',v:'a'},true));D({type:'endAnswer'});S.teams[0].hand=['plus','plus'];D({type:'confirmScore'});
D({type:'useCard',team:0,card:'plus'});console.log('after one plus, second usable?',usable(0,'post').includes('plus'),'bonus',S.teams[0].bonus);
// solo jintro
for(const k in store)delete store[k];startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});['solo1aaa','solo2bbb','solo3ccc'].forEach((pid,k)=>D({type:'joinSolo',pid,name:['甲','乙','丙'][k],av:'a1'},true));
['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=1;S.si=S.order.indexOf(1);D({type:'draw'});console.log('draw → phase',S.phase,'judge',tn(S.judge));
const J=S.teams[S.judge].pa;let H=view('solo2bbb');console.log('player overlay:',H.includes('jintro')&&H.includes('data-act="jok"'),'| judge: draw disabled',/data-act="jdraw" disabled/.test(view(J)));
D({type:'jdraw',pid:J},true);console.log('judge cannot draw before confirms:',S.phase);
D({type:'jok',pid:'solo2bbb'},true);console.log('count',view(J).includes('已確認 1/2'));D({type:'jok',pid:'solo3ccc'},true);
console.log('judge draw enabled:',!/data-act="jdraw" disabled/.test(view(J)));D({type:'jdraw',pid:'solo2bbb'},true);console.log('non-judge cannot draw:',S.phase);D({type:'jdraw',pid:J},true);console.log('judge draws →',S.phase);
D({type:'undo',pid:J},true);console.log('undo → back to jintro',S.phase);D({type:'jdraw',pid:J},true);
// all answers visible + live judging
for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});D({type:'judgeDone',pid:J,text:'牛肉麵'},true);
D({type:'ansDone',pid:'solo2bbb',text:'牛肉麵'},true);D({type:'ansDone',pid:'solo3ccc',text:'紅燒牛肉麵'},true);D({type:'endAnswer'});
H=view('solo2bbb');console.log('player sees judge answer & 丙 answer:',H.includes('主持人 甲 的答案')&&H.includes('紅燒牛肉麵'),'| 丙 shows 判斷中:',H.includes('主持人判斷中'),'| 乙 auto',H.includes('完全一樣'));
D({type:'setBase',pid:J,team:2,v:2},true);H=view('solo2bbb');console.log('after judge marks 丙 right → others see ⭕:',H.includes('⭕ 答對 +2')&&!H.includes('主持人判斷中'));
// next question goes to jintro again
D({type:'confirmScore',pid:J},true);if(S.phase==='post')D({type:'apply'});D({type:'next',pid:J},true);console.log('next →',S.phase,'new judge',tn(S.judge));
