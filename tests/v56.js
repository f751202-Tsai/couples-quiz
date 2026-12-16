LANG='zh';AUTOJ=false;global.confirm=()=>true;
const team=()=>{for(const k in store)delete store[k];role='host';asPlayer=false;startHost(false);D({type:'cfgDone'});for(let i=0;i<3;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);['start','oath','deal'].forEach(t=>D({type:t}));S.ack=ackNeed();D({type:'ackGo'},false,true);S.stage=2;S.si=S.order.indexOf(2);D({type:'draw'});S.q=S.pool[2].findIndex(q=>!q.each)};
const play=(scores,bases,cards)=>{team();S.teams.forEach((t,i)=>{t.score=scores[i];t.hand=cards[i]||[]});S.win=null;openWindow('pre');cards.forEach((c,i)=>(c||[]).forEach(x=>D({type:'useCard',team:i,card:x})));for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});D({type:'startAnswer'});D({type:'endAnswer'});bases.forEach((b,i)=>D({type:'setBase',team:i,v:b}));D({type:'confirmScore'});for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});return S.teams.map(t=>t.gained+'→'+t.score).join('  ')};
console.log('第一回合大家 0 分、全錯，第一隊用懲罰卡：',play([0,0,0],[0,0,0],[['punish']]),'(expect 第一隊 +1)');
console.log('大家都有分、第二三隊錯：',play([3,3,3],[4,0,0],[['punish']]),'(expect +4, −1, −1)');
console.log('第二隊 0 分、第三隊 3 分都錯：',play([2,0,3],[4,0,0],[['punish']]),'(expect +5, 0, −1)');
console.log('用卡的人自己 0 分且答錯（不是最低分保護外）：',play([0,1,1],[0,0,0],[['punish']]),'(第一隊最低 → 不扣，二三隊各扣 1，沒人扣不到 → 第一隊 0)');
