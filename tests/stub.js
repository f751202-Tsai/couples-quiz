const store={};global.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=String(v),removeItem:k=>delete store[k]};
const el=()=>({innerHTML:'',textContent:'',className:'',classList:{toggle(){}},value:'',dataset:{},setAttribute(){},getAttribute(){return null}});
const appEl=el(),fxEl=el();
global.document={documentElement:{},getElementById:id=>id==='app'?appEl:el(),querySelector:s=>s==='#fx'?fxEl:(s==='#app'?appEl:el()),querySelectorAll:()=>[],addEventListener(){},visibilityState:'visible',activeElement:null};
global.location={search:'',origin:'https://x.vercel.app',pathname:'/'};
global.history={replaceState(){}};
global.performance={now:()=>Date.now()};global.navigator={};global.window=global;global.confirm=()=>true;
global.setInterval=()=>0;global.setTimeout=()=>0;global.clearTimeout=()=>{};
let rafQ=null;global.requestAnimationFrame=f=>{rafQ=f;return 1};global.cancelAnimationFrame=()=>{rafQ=null};
