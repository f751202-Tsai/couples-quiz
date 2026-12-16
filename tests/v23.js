for(const k in store)delete store[k];global.Peer=class{constructor(){this.h={}}on(e,f){this.h[e]=f}destroy(){}};
LANG='zh';role='host';ui={pick:null,proxy:null,confirm:null};startHost(false);D({type:'cfgMode',mode:'solo'});D({type:'cfgDone'});
hostNet();const c={open:true,hs:{},sent:[],on(e,f){this.hs[e]=f},send(m){this.sent.push(m)}};peer.h.connection(c);c.hs.open();c.hs.data({t:'hello',pid:'solo1aaa'});
const act=a=>c.hs.data({t:'act',a:{...a,pid:'solo1aaa'}});
act({type:'joinSolo',name:'炸雞',av:'a1'});handleLocal({type:'playMe'});myName='GG';handleLocal({type:'joinSoloBtn'});addBot();bots=[]; // 各自為營至少 3 人
asPlayer=false;['start','oath','deal','stageIntro'].forEach(t=>D({type:t}));asPlayer=true;console.log('phase',S.phase,'judge',tn(S.judge));
S.stage=2;S.si=S.order.indexOf(2);
const J=S.teams[S.judge].pa,hostIsJudge=J===myPid;console.log('host is judge',hostIsJudge);
const jd=a=>hostIsJudge?dispatch(a):act(a);
asPlayer=false;D({type:'draw'});for(let i=0;i<NT();i++)if(S.win&&!S.win.done[i])D({type:'done',team:i});asPlayer=true;jd({type:'startAnswer'});
jd({type:'judgeDone',text:'2'});(hostIsJudge?act:dispatch)({type:'answer',text:'5'});jd({type:'endAnswer'});console.log('phase',S.phase,'answers',JSON.stringify(S.answers));
render();const H=appEl.innerHTML;const i=H.indexOf('class="alist"');console.log('host-player screen list:',H.slice(i,i+700).replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<[^>]+>/g,'|').replace(/\|+/g,'|'));

// now make the host-player the judge
asPlayer=false;S.judge=S.teams.findIndex(t=>t.pa===myPid);S.phase='answering';S.jready=false;S.answers={};S.ansFrom=[];S.revealed=[];asPlayer=true;
dispatch({type:'judgeDone',text:'7'});act({type:'answer',text:'9'});dispatch({type:'endAnswer'});console.log('2nd: phase',S.phase,JSON.stringify(S.answers));
render();const H2=appEl.innerHTML;const i2=H2.indexOf('class="alist"');console.log('host-player judge list:',H2.slice(i2,i2+700).replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<[^>]+>/g,'|').replace(/\|+/g,'|'));
console.log('remote phone view:',view('solo1aaa').includes('class="alist"'));
// remote phone as judge again, check its view
asPlayer=false;S.judge=S.teams.findIndex(t=>t.pa==='solo1aaa');S.phase='answering';S.jready=false;S.answers={};S.ansFrom=[];S.revealed=[];asPlayer=true;
act({type:'judgeDone',text:'3'});dispatch({type:'answer',text:'4'});act({type:'endAnswer'});
const last=c.sent.filter(m=>m.t==='state').pop();console.log('remote judge received answers:',JSON.stringify(last.s.answers),'phase',last.s.phase);
const sv=[role,S,me,myPid,asPlayer];role='client';asPlayer=false;myPid='solo1aaa';S=cleanState(last.s);refreshMe();render();const HR=appEl.innerHTML;[role,S,me,myPid,asPlayer]=sv;
const i3=HR.indexOf('class="alist"');console.log('remote judge screen:',HR.slice(i3,i3+500).replace(/<[^>]+>/g,'|').replace(/\|+/g,'|'));
console.log('hello gets version:',c.sent.some(m=>m.t==='ver'&&m.v===APP_VER));
const sv2=[role,S,me,myPid,asPlayer];role='client';asPlayer=false;myPid='solo1aaa';S=cleanState(last.s);refreshMe();
verBad=true;render();console.log('mismatch shows reload overlay:',appEl.innerHTML.includes('data-act="reload"'));verBad=false;[role,S,me,myPid,asPlayer]=sv2;
