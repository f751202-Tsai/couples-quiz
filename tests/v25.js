LANG='zh';for(const k in store)delete store[k];role='host';ui={pick:null,proxy:null,confirm:null};startHost(false);D({type:'cfgMode',mode:'solo'});
render();let H=appEl.innerHTML;const off=()=>[...appEl.innerHTML.matchAll(/qrow cardoff"><span class="ck">[^<]*<\/span><span style="flex:1">([^<]*)<small>[\s\S]*?class="offtag">([^<]*)/g)].map(m=>m[1]+'('+m[2]+')');
console.log('solo all stages greyed:',off().join(' / '));
D({type:'cfgStage',stage:1});D({type:'cfgStage',stage:2});render();console.log('solo easy only greyed:',off().join(' / '));
D({type:'cfgDone'});console.log('deck has none of them:',['storm','friend','mime','intel','yesno'].every(c=>!S.deckDef[c]),'| deck',JSON.stringify(S.deckDef));
