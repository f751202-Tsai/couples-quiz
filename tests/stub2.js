const store={};global.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=String(v),removeItem:k=>delete store[k]};
const el=()=>({innerHTML:'',textContent:'',className:'',classList:{toggle(){}},value:'',dataset:{},setAttribute(){},getAttribute(){return null}});
const appEl=el(),fxEl=el();
global.document={documentElement:{},getElementById:id=>id==='app'?appEl:el(),querySelector:s=>s==='#fx'?fxEl:el(),querySelectorAll:()=>[],addEventListener(){},visibilityState:'visible',activeElement:null};
global.location={search:'',origin:'https://x.vercel.app',pathname:'/'};global.history={replaceState(){}};
let NOW=0;global.performance={now:()=>NOW};global.navigator={};global.window=global;global.confirm=()=>true;
const IVS=[];global.setInterval=f=>{IVS.push(f);return IVS.length};global.setTimeout=()=>0;global.clearTimeout=()=>{};
let rafQ=null;global.requestAnimationFrame=f=>{rafQ=f;return 1};global.cancelAnimationFrame=()=>{rafQ=null};
const tickFor=ms=>{for(let t=0;t<ms;t+=200){NOW+=200;IVS.forEach(f=>f())}};
