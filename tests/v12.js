LANG='zh';role='host';ui={pick:null,proxy:null,confirm:null};
for(const k in store)delete store[k];
startHost(false);
console.log('cards',Object.keys(CARDS).join(','),'| total',deckTotal(),'| refill',JSON.stringify(S.cfg.cards.refill),'| dealPlan',JSON.stringify(dealPlan()));
// persistence
D({type:'cfgTeams',v:4});D({type:'cfgMode',mode:'friend'});D({type:'cfgAll',stage:0,mode:'a'});D({type:'cfgCardsAdv'});D({type:'cfgCardN',card:'swapQ',v:1});D({type:'cfgAdd',stage:2,text:'被猜者最怕什麼？'});
const saved=JSON.stringify(S.cfg);startHost(false);
console.log('settings remembered after reopen:',JSON.stringify(S.cfg)===saved,'| teams',S.teams.length,'| mode',S.cfg.mode,'| adv cards off',S.cfg.cards.advOn===false,'| easy adv unchecked',BANKS.friend[0].filter((q,i)=>q.adv&&S.cfg.st[0].sel[i]).length===0);
render();console.log('config shows 進階題 / 進階卡 / 恢復預設:',appEl.innerHTML.includes('🔥 進階題'),appEl.innerHTML.includes('🔥 進階卡'),appEl.innerHTML.includes('恢復預設'));
D({type:'cfgDone'});console.log('deck excludes adv cards when off:',Object.keys(S.deckDef).filter(c=>S.deckDef[c]>0&&CARDS[c].adv).length===0,'| easy pool has no adv',S.pool[0].every(q=>!q.adv));
D({type:'backCfg'});D({type:'cfgReset'});console.log('reset to default:',S.cfg.mode==='couple'&&S.cfg.teams===3&&S.cfg.cards.advOn===true);
// first-person view
startHost(false);D({type:'cfgDone'});for(let i=0;i<3;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);
['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=2;S.si=2;D({type:'draw'});
const q=curQ();const g=view('pid0ax'),b=view('pid0bx');render();const host=appEl.innerHTML;
console.log('guesser sees :',q.zh,g.includes(esc(q.zh)));console.log('guessed sees :',q.me,b.includes(esc(q.me)),'| host sees original',host.includes(esc(q.zh)));
// storm swaps everyone and the view follows
S.teams[0].hand=['storm'];openWindow('pre');D({type:'useCard',team:0,card:'storm'});
console.log('storm: all swapped',S.teams.every((t,i)=>t.pa==='pid'+i+'bx'),'| old guessed now sees original',view('pid0bx').includes(esc(q.zh)),'| anim',S.anim.k);
playAnim(S.anim);console.log('storm anim renders',fxEl.innerHTML.includes('tornado'));
// double cap: hard question 3 pts doubled -> +3 max => 6
for(let i=0;i<3;i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});S.teams[1].double=true;D({type:'startAnswer'});D({type:'endAnswer'});
const opts=scoreOpts();D({type:'setBase',team:1,v:opts[opts.length-1]});D({type:'confirmScore'});for(let i=0;i<3;i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});
console.log('double: base',S.teams[1].base,'→ gained',S.teams[1].gained,'(cap +3)');
// king custom q auto first-person
D({type:'next'});S.teams[2].hand=['king'];openWindow('pre');D({type:'useCard',team:2,card:'king',text:'被猜者最喜歡的顏色？'});console.log('king q guessed view:',view('pid2bx').includes('我最喜歡的顏色'),'| guesser view:',view('pid2ax').includes('被猜者最喜歡的顏色'));
