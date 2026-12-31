// sync：遊戲、DESIGN_RULES.md、讀心派對統計 App 三邊有沒有對上（12-30）。每次 push 前跑 run_all 就會一起跑。
// ✗ ＝一定要處理（改文件或改程式，衝突先問使用者）；「提醒」不算失敗。
const ok=(n,c,x)=>console.log(n,c?'✓':'✗',x===undefined?'':JSON.stringify(x));
const note=(n,x)=>console.log('提醒',n,x===undefined?'':JSON.stringify(x));
const P=require('path'),F=require('fs');
const find=f=>{for(const d of [P.join(__dirname,'..','..'),P.join(__dirname,'..'),process.cwd(),P.join(process.cwd(),'..')]){const p=P.join(d,f);if(F.existsSync(p))return p}return null};
const rd=f=>{const p=find(f);return p?F.readFileSync(p,'utf8'):''};
const SRC=process.env.HTML&&F.existsSync(process.env.HTML)?F.readFileSync(process.env.HTML,'utf8'):rd('index_9.html');
const DOC=rd('DESIGN_RULES.md'),DEC=rd('mpp_stats_decoder.html'),SK=rd('SKILL_consistent-ui-changes_1.md');
ok('找得到 DESIGN_RULES.md',!!DOC);ok('找得到統計 App',!!DEC);
/* 從統計 App 取出常數（只取用 const X=... 一行的物件或陣列） */
const decGet=nm=>{const m=DEC.match(new RegExp('const '+nm+'=([\\[{].*?[\\]}]);'));if(!m)return null;try{return Function('return '+m[1])()}catch(e){return null}};

/* 一、版本號 */
const vline=(DOC.split(/\r?\n/).find(l=>l.startsWith('- 版本號：'))||'');
const docVers=vline.match(/0\.\d+_\d+/g)||[];
ok('DESIGN_RULES 版本紀錄最後一筆＝遊戲 APP_VER',docVers[docVers.length-1]===APP_VER,[docVers[docVers.length-1],APP_VER]);
const VERS=decGet('VERS')||[],DVERS=decGet('DVERS')||[];
ok('統計 App 遊戲版本清單最後一筆＝APP_VER',(VERS[VERS.length-1]||[])[0]===APP_VER,[(VERS[VERS.length-1]||[])[0],APP_VER]);
const decVer=(DEC.match(/const DEC_VER='(d_\d+)'/)||[])[1];
ok('統計 App DEC_VER＝自己版本清單最後一筆',(DVERS[DVERS.length-1]||[])[0]===decVer,[(DVERS[DVERS.length-1]||[])[0],decVer]);
{/* 0.1_99 的下一版是 0.2_00，之後底線後面固定兩位數 */const miss=[],m=/^0\.(\d+)_(\d+)$/.exec(APP_VER),end=(+m[1]-1)*100+ +m[2],nm=i=>i<100?'0.1_'+i:'0.'+(Math.floor(i/100)+1)+'_'+String(i%100).padStart(2,'0');if(nm(end)!==APP_VER)miss.push('格式不對 '+APP_VER);for(let i=1;i<=end;i++)if(!VERS.some(v=>v[0]===nm(i)))miss.push(nm(i));ok('統計 App 遊戲版本清單沒有跳號',!miss.length,miss)}

/* 二、統計 App 對照表 vs 遊戲 */
const plain=s=>String(s||'').replace(/\uFE0F/g,'');
const drawn=ic=>!ic||/[\uE000-\uF8FF]/.test(ic); /* 遊戲自己畫的圖示（競標場、獵人）不比圖示 */
function cmpTable(lab,dec,game,zh){
  if(!dec){ok('統計 App 有 '+lab+' 對照表',false);return}
  const gk=Object.keys(game),dk=Object.keys(dec);
  ok('統計 App 的'+lab+'代碼都有（遊戲有、統計沒有）',gk.every(k=>dk.includes(k)),gk.filter(k=>!dk.includes(k)));
  const extra=dk.filter(k=>!gk.includes(k));if(extra.length)note('統計 App 多出的'+lab+'代碼（舊資料用，可以留）',extra);
  const badN=gk.filter(k=>dec[k]&&dec[k][1]!==zh(k)).map(k=>[k,dec[k][1],zh(k)]);
  ok(lab+'名稱遊戲＝統計 App',!badN.length,badN);
  const badI=gk.filter(k=>dec[k]&&!drawn(game[k].icon)&&plain(dec[k][0])!==plain(game[k].icon)).map(k=>[k,dec[k][0],game[k].icon]);
  ok(lab+'圖示遊戲＝統計 App',!badI.length,badI);
}
cmpTable('卡片',decGet('CARDS'),CARDS,k=>CARDS[k].zh.n);
cmpTable('場地',decGet('FIELDS'),FIELDS,k=>FIELDS[k].zh.n);
cmpTable('職業',decGet('JOBS'),JOBS,k=>I18N.zh['job_'+k]);
{const PH=decGet('PHASES')||{};const used=[...new Set((SRC.match(/phase='([a-zA-Z]+)'/g)||[]).map(s=>s.slice(7,-1)))].filter(p=>!['config','lobby'].includes(p));
 ok('遊戲用到的階段統計 App 都有名稱',used.every(p=>PH[p]),used.filter(p=>!PH[p]))}
{const MO=decGet('MODES')||{};const bad=['solo','friend','couple'].filter(m=>MO[m]&&!DOC.includes(MO[m]));ok('統計 App 玩法名稱在 DESIGN_RULES 找得到',!bad.length,bad.map(m=>MO[m]))}

/* 三、DESIGN_RULES 有寫到每張卡、每個場地、每個職業 */
{const nm=[...Object.keys(CARDS).map(k=>CARDS[k].zh.n),...Object.keys(FIELDS).map(k=>FIELDS[k].zh.n),...JOB_KEYS.map(k=>I18N.zh['job_'+k])];
 const miss=nm.filter(n=>!DOC.includes(n));ok('卡片、場地、職業名稱在 DESIGN_RULES 都找得到',!miss.length,miss)}
{const nm=[...Object.keys(CARDS).map(k=>CARDS[k].zh.n),...Object.keys(FIELDS).map(k=>FIELDS[k].zh.n)];
 const noHist=t=>t.replace(/原名?逆轉之丘|逆轉之丘改成/g,'');const old=['逆轉之丘'].filter(o=>noHist(SRC+DEC).includes(o)); /* 版本紀錄裡寫「原逆轉之丘」「逆轉之丘改成」是歷史，不算 */ok('舊名稱沒有留在遊戲或統計 App',!old.length,old);
 const oldS=['逆轉之丘'].filter(o=>SK.includes(o));ok('舊名稱沒有留在 SKILL',!oldS.length,oldS)}

/* 四、中法文字表一致 */
{const z=Object.keys(I18N.zh),f=Object.keys(I18N.fr);
 ok('每個中文字串都有法文',z.every(k=>k in I18N.fr),z.filter(k=>!(k in I18N.fr)).slice(0,20));
 ok('每個法文字串都有中文',f.every(k=>k in I18N.zh),f.filter(k=>!(k in I18N.zh)).slice(0,20))}
{const bad=Object.keys(CARDS).filter(k=>!CARDS[k].fr||!CARDS[k].fr.n||!CARDS[k].fr.d);ok('每張卡片都有法文',!bad.length,bad)}
{const bad=Object.keys(FIELDS).filter(k=>!FIELDS[k].fr||!FIELDS[k].fr.n||!FIELDS[k].fr.d);ok('每個場地都有法文',!bad.length,bad)}

/* 六、立體 emoji 圖：清單裡每個都有圖檔、遊戲裡用到的 emoji 都在清單（說好用字的除外） */
{const dir=find('emo');const L=EMO_LIST.split(' ');const fn=k=>[...k].map(c=>c.codePointAt(0).toString(16)).join('-')+'.webp';
 ok('emo 資料夾在',!!dir);const miss=dir?L.filter(k=>!F.existsSync(P.join(dir,fn(k)))):L;ok('每個 emoji 都有圖檔',!miss.length,miss);
 ok('emo 資料夾有授權檔 LICENSE',!!dir&&F.existsSync(P.join(dir,'LICENSE')));
 const TXT=new Set(['☑','✖','↩','↔','♂','♀','✓','✕','☐','⇄','→','←','↑','↓','▶','◀','©','®','™','‼','⁉','ℹ','↕','↗','↘','↙','↖','↪','⤴','⤵','▪','▫','◻','◼','◽','◾','♠','♣','♥','♦','〰','〽','㊗','㊙','*','#']);
 const js=(SRC.match(/<script>([\s\S]*)<\/script>/)||[,''])[1].replace(/const EMO_LIST='[^']*'/,'');const re=/\p{Extended_Pictographic}(\uFE0F?\u200D\p{Extended_Pictographic})*/gu;
 const used=new Set();for(const m of js.matchAll(re)){const k=m[0].replace(/\uFE0F/g,'');if(!TXT.has(k))used.add(k)}
 const notIn=[...used].filter(k=>!L.includes(k));if(notIn.length)note('遊戲程式裡有、但沒換成圖的 emoji（新加的要放圖、加進 EMO_LIST；只在分享文字等地方用的可以不管）',notIn.join(' '))}
/* 五、上架用的 index.html（只提醒：push 前才複製） */
{const a=rd('index.html'),b=rd('index_9.html');if(a!==b)note('index.html 跟 index_9.html 不一樣：push 前要先複製')}
