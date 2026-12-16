for(const k in store)delete store[k];
const ACTS=['start','oath','deal','stageIntro','draw','startAnswer','endAnswer','confirmScore','apply','next','nextStage','pause','resume','useCard','useAns','done','setBase','setFriend','revealNext','backCfg'];
let bad=null,steps=0;
const check=(lab)=>{if(!S.deckDef||!['deal','stageIntro','pre','answering','reveal','post','result','stageEnd','final'].includes(S.phase))return;
 for(const c in S.deckDef){const n=S.deck.filter(x=>x===c).length+S.teams.reduce((a,t)=>a+t.hand.filter(x=>x===c).length,0);
  if(n>S.deckDef[c]&&!bad)bad={lab,c,n,def:S.deckDef[c],phase:S.phase,hist:JSON.stringify(window.__log.slice(-12))}}};
window.__log=[];
for(let g=0;g<400&&!bad;g++){
 LANG='zh';role='host';ui={pick:null,proxy:null,confirm:null};startHost(false);D({type:'cfgDone'});
 for(let i=0;i<3;i++)for(const sl of['a','b'])D({type:'joinSlot',pid:'pid'+i+sl+'x',name:'N'+i+sl,team:i,slot:sl},true);
 window.__log=[];
 for(let s=0;s<400&&!bad;s++){
  const type=ACTS[Math.floor(Math.random()*ACTS.length)],i=Math.floor(Math.random()*3);
  const a={type,team:i};
  if(type==='useCard'||type==='useAns'){const h=S.teams[i].hand;if(!h.length)continue;a.card=h[Math.floor(Math.random()*h.length)];a.target=(i+1)%3;a.text='q'}
  if(type==='setBase'||type==='setFriend')a.v=Math.floor(Math.random()*4);
  window.__log.push(type+(a.card?':'+a.card:'')+' @'+S.phase);
  D(a);steps++;check(type);
  if(Math.random()<.05){D({type:'undo'});window.__log.push('undo');check('undo')}
 }
}
console.log(bad?('FOUND: '+JSON.stringify(bad,null,1)):'no duplicate after '+steps+' random button presses');
