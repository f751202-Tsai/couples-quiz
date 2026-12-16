LANG='zh';for(const k in store)delete store[k];role='host';ui={pick:null,proxy:null,confirm:null};startHost(false);D({type:'cfgDone'});
for(let i=0;i<3;i++)D({type:'joinSlot',pid:'pid'+i+'ax',name:'N'+i+'a',team:i,slot:'a'},true);
D({type:'joinSlot',pid:'pid0bx',name:'N0b',team:0,slot:'b'},true);
S.teams[1].b='小明（沒手機）';// host typed a name, no phone
['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));S.stage=1;S.si=S.order.indexOf(1);D({type:'draw'});
S.teams[0].hand=['friend'];S.win=null;openWindow('pre');const tc=targetChooser(0,'friend',false);
console.log('friend can target team with no-phone member (team1):',tc.includes('data-target="1"'),'| team2 only one person:',!tc.includes('data-target="2"'));
for(let i=0;i<3;i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});D({type:'written',pid:'pid0bx',text:'x'},true);
console.log('jready (no-phone guessed teams don\'t block):',jReady());S.teams[1].hand=['intel','mime','yesno'];console.log('team1 (guessed no phone) can use',usable(1,'ans').join());
