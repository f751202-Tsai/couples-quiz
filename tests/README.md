# 默契大挑戰：測試工具

把整個 `tests` 資料夾放在遊戲檔（`index.html`）的**同一個資料夾**裡：

```
默契大考驗\Claude\
  index.html          ← 遊戲檔（檔名不同也可以，見下面）
  DESIGN_RULES.md
  SKILL_consistent-ui-changes.md
  tests\              ← 這個資料夾
```

## 第一次要安裝的東西（只要裝一次）
1. **Node.js**（LTS 版）：https://nodejs.org
2. **Python 3**：https://www.python.org（安裝時勾「Add Python to PATH」）
3. 在 VS Code 的終端機（Terminal → New Terminal）輸入：
   ```
   pip install playwright
   python -m playwright install chromium
   ```

> 瀏覽器測試工具都用 `--use-angle=swiftshader` 啟動：預設的無頭 Chrome 在 emoji 圖片多的畫面會當掉（12-31 查過，真的 Chrome、Edge 不會）。新寫的工具也要加。

## 每次改完要跑

在 VS Code 終端機先進到 tests 資料夾：`cd tests`

| 指令 | 檢查什麼 | 大約多久 |
|---|---|---|
| `python run_all.py` | 自動測試：計分、卡片、場地、上一步、手機收到的資料……（必跑；也會跑 sync.js：遊戲、DESIGN_RULES、統計 App 三邊有沒有對上） | 3～5 分鐘 |
| `python human.py` | 真人模擬：只按畫面上看得到的按鈕玩完整場，卡住會截圖 | 每種玩法數分鐘 |
| `python nav.py` | 每一頁按「返回」都回到上一頁 | 1 分鐘 |
| `python layers.py` | 打開再關閉，要回到原本那一層 | 1～2 分鐘 |
| `python rows.py` | 同一個清單每列一樣高 | 1 分鐘 |
| `python fit.py` | 手機 390×800 有沒有東西被擋住 | 數分鐘 |
| `python inv.py` | 每一關、每一步的畫面文字清單和截圖 | 數分鐘 |
| `python deadbtn.py` | 找按了沒反應的按鈕 | 數分鐘 |

- 截圖都存在 `tests\out\`，自動測試的詳細結果在 `tests\build\out_*.txt`。
- `human.py` 可以只跑某幾種玩法：`python human.py 0,1`（0～7 代表不同玩法和人數）。

## 遊戲檔不叫 index.html 的話
- `run_all.py`：在後面加檔名，例如 `python run_all.py ..\index_9.html`
- 其他工具：先設定環境變數再跑，例如 PowerShell 輸入：
  ```
  $env:HTML="..\index_9.html"
  python nav.py
  ```
- 最簡單的做法：把遊戲檔改名成 `index.html`。

## 給 Claude Code 的說明
- 改完程式一定要跑 `python run_all.py`，並讀**全部**輸出（不是只看 FAIL）。有改到畫面，再跑 human、nav、layers、rows、fit。
- 改了遊戲規則，舊測試會跟著失敗：先確認是新規則造成的，再照新規則改測試的預期，不要為了讓測試通過而改回舊規則。
- 新功能要加新測試，接在最新的 vNN.js 後面，或開一個新的 vNN.js，並加進 run_all.py 的 TESTS 清單。
- 新增子頁面要加進 nav.py。
