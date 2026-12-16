LANG='zh';const txt=lrStart({modes:['solo','friend','couple'],presets:['basic','normal','adv','play','nocards'],soloN:[3,8],teamN:[2,4],runs:1,small:true,sync:true});
const m=txt.match(/❌ 問題 (\d+) 個/),w=txt.match(/⚠️ 注意 (\d+) 個/),d=txt.match(/完成 (\d+) 場/),t=txt.match(/共 (\d+) 場/);
console.log('自動跑：問題 0 個',m&&m[1]==='0'?'✓':'✗','問題 '+(m&&m[1])+' 個、注意 '+(w&&w[1])+' 個');console.log('自動跑：全部打完',d&&t&&d[1]===t[1]?'✓':'✗');
require('fs').writeFileSync(__dirname+'/lr_last.txt',txt);
