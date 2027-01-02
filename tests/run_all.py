# 每次改完必跑：從遊戲檔取出程式，組合成測試檔，用 Node 一個一個跑
# 用法：python run_all.py            （測上一層資料夾的 index.html）
#       python run_all.py ..\index_9.html   （指定要測的檔案）
import os, re, sys, subprocess, pathlib

HERE = pathlib.Path(__file__).resolve().parent
html = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(os.environ.get('HTML') or HERE.parent / 'index.html').resolve()
if not html.exists():
    sys.exit(f'找不到遊戲檔：{html}\n請把遊戲檔改名成 index.html，或執行 python run_all.py 檔名')
os.environ['HTML'] = str(html)
BUILD = HERE / 'build'
BUILD.mkdir(exist_ok=True)
rd = lambda n: (HERE / n).read_text(encoding='utf8')

h = html.read_text(encoding='utf8')
js = re.findall(r'<script>(.*?)</script>', h, re.S)[-1]
(BUILD / 'main.js').write_text(js, encoding='utf8')
g = rd('game.js'); g2 = g[:g.index("game('zh',3")]
s1 = rd('stub.js'); s2 = rd('stub2.js')
cap = s2.replace("addEventListener(){}", "addEventListener(t,f){if(t==='click')global.clickH=f}")
TESTS = ['stress.js','v102.js','v98.js','stress98.js','v97.js','v96.js','v95.js','v94.js','v93.js','v92.js','v89.js','v87.js','v78.js','v62.js','v59.js','v58.js','v57.js','v56.js','v54.js','v52.js','v49.js','v47.js','v46.js','v43.js','v41.js','v40.js','v39.js','v38.js','v37.js','v36.js','v33.js','v32.js','v31.js','v30.js','v29.js','v28.js','v27.js','v26.js','v25.js','v24.js','v23.js','v22.js','v21.js','v20.js','v19.js','v17.js','v16.js','v14.js','solo2.js','fuzz.js','v99.js','v100.js','v101.js','v104.js','v105.js','v106.js','v107.js','v108.js','v109.js','v110.js','v103.js','v11.js','v12.js','v42.js','v65c.js','sync.js']
jobs = [('run_undo2', s2, 'undo2.js'), ('r_undo', s2, 'undo_all.js'), ('run_v18', cap, 'v18.js'), ('run_solo', s1, 'solo.js')] + [('run_' + b[:-3], s2, b) for b in TESTS]
head = "globalThis.__NOFIELDS=true;globalThis.__NOJOBS=true;globalThis.__ALLOWEMPTY=true;globalThis.__DEFPRESET='adv';\n"
order = ['run_lrt', 'r_game']
for n, st, b in jobs:
    (BUILD / (n + '.js')).write_text(head + st + js + '\ntestMode=true;\n' + g2 + '\n' + rd(b), encoding='utf8')
    order.append(n)
(BUILD / 'run_lrt.js').write_text(s2 + js + '\n' + rd('lr_test.js'), encoding='utf8')
(BUILD / 'r_game.js').write_text('globalThis.__NOFIELDS=true;globalThis.__NOJOBS=true;globalThis.__ALLOWEMPTY=true;\n' + s1 + js + '\n' + g, encoding='utf8')

# 先檢查語法：語法錯就整個停下來（不然後面全部測試都不會跑）
r = subprocess.run(['node', '--check', str(BUILD / 'main.js')], capture_output=True, text=True, encoding='utf8')
if r.returncode:
    print(r.stderr); sys.exit('❌ 遊戲程式有語法錯誤，先修好再測')
print(f'測試檔案：{html.name}')
fail = 0
for n in order:
    try:
        r = subprocess.run(['node', str(BUILD / (n + '.js'))], capture_output=True, text=True, encoding='utf8', timeout=400)
        out, rc = r.stdout + r.stderr, r.returncode
    except subprocess.TimeoutExpired:
        out, rc = '超過 400 秒', -1
    (BUILD / ('out_' + n + '.txt')).write_text(out, encoding='utf8')
    bad = len(re.findall(r'Error|❌|⚠️沒|✗', out))
    if rc or bad:
        print(f'FAIL {n}（{bad} 個問題，看 build/out_{n}.txt）'); fail = 1
    else:
        print(f'ok   {n}')
print('\n全部通過 ✅' if not fail else '\n有失敗 ❌')
sys.exit(fail)
