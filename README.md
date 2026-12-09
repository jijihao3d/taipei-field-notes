# 聖誕假期 台北 藍星 — 出發倒數預告頁

2026/12/25–28 台北四天三夜的預告網頁。視覺是 S5.1「復古太空拼貼」。
預告期間只有首頁和四個章節能看，行程內容全部模糊，12/25 換成正式版。

## 資料夾

```
taipei-field-notes/
├─ index.html        網頁骨架（版面上有哪些東西）
├─ css/
│  ├─ tokens.css     顏色、字體、剪紙／玻璃材質 ← 換配色改這裡
│  ├─ scene.css      背景的循環動畫、底片質感
│  ├─ layout.css     首頁、章節頁、底部分頁的排版
│  └─ intro.css      開場、下潛剪紙條、提示貼紙
├─ js/
│  ├─ config.js      ★ 行程設定：出發日、四層夢境的名字與描述
│  ├─ ui.js          共用小工具（動畫、提示、假字）
│  ├─ scene.js       背景場景（星空、木星、土星、地面、計程車）
│  ├─ countdown.js   倒數計算（台北時間）
│  ├─ coords.js      右上遙測座標（預告期只到台北精度）
│  ├─ chapter.js     章節頁內容與進場動畫
│  ├─ dream.js       夢中夢（神秘行星入口與獨立頁）
│  ├─ intro.js       開場動畫時間軸
│  └─ main.js        啟動、縮放、換頁、事件
└─ assets/
   ├─ jupiter.webp   木星雲帶材質（可無縫捲動）
   ├─ noise.png      噪點材質
   ├─ favicon.svg    分頁小圖示
   └─ og.jpg         分享到 LINE / FB 的預覽圖
```

## 常見修改

| 想改什麼 | 去哪裡 |
|---|---|
| 四層的名字、描述、模糊卡片數 | `js/config.js` 的 `days` |
| 出發日 | `js/config.js` 的 `trip` |
| 夢中夢：哪幾層有神秘行星、行星位置 | `js/config.js` 的 `night` |
| 右上座標的顯示與輪播秒數 | `js/config.js` 的 `coords`（不能放真實座標） |
| 點到鎖住的東西時的提示字 | `js/config.js` 的 `lockedMessage` |
| 首頁標題（聖誕假期／台北 藍星）、副標 | `index.html` 的 `.ttl`、`.strip` |
| 行星自轉速度 | `css/scene.css` 的 `.spin-jup`、`.spin-sat`；環的速度在 `js/scene.js` 的 `ringSpeed` |
| 顏色 | `css/tokens.css` 的 `:root` |
| 開場動畫節奏 | `js/intro.js`（檔案開頭有時間軸說明） |
| 進章節的動畫 | `js/chapter.js` 的 `chapterIn` |
| 背景構圖 | `js/scene.js` 的 `drawScene` |

> ⚠️ 預告期間不要把真的地點寫進任何檔案。網頁原始碼誰都看得到，模糊只是視覺效果。
> 模糊區的字是 `ui.js` 的 `fakeText` 產生的假字。

## 私人行程資料（不會上傳）

`itinerary/` 資料夾放真正的行程（含地點、地址），已列在 `.gitignore`，
VS Code 推送時不會被帶上 GitHub。repo 是公開的，**不要把它移出這個資料夾**。

## 用 VS Code 推上 GitHub

1. VS Code →「檔案 → 開啟資料夾」，選 `E:\work\taipei-field-notes`。
2. 左側「原始檔控制」（分岔圖示）會列出改過的檔案。
3. 上方輸入框寫這次改了什麼 → 按「提交（Commit）」→ 再按「同步變更（Sync）」。
4. 第一次會跳出 GitHub 登入，登入後就會推上去，約 1–2 分鐘網站更新。

## 在自己電腦上看

直接雙擊 `index.html` 就能開（不需要安裝任何東西）。
要看某一天：網址後面加 `#day1`～`#day4`；夢中夢是 `#dream1`～`#dream3`。

## 上線（GitHub Pages）

1. 把整個資料夾推到 GitHub repo（Public）。
2. repo 的 **Settings → Pages**：Source 選 `Deploy from a branch`，分支 `main`、資料夾 `/ (root)`，按 Save。
3. 一兩分鐘後網址是 `https://jijihao3d.github.io/<repo 名稱>/`。
4. `index.html` 裡 `og:image` 的網址要跟 repo 名稱一致，分享時才會出現預覽圖。

## 規則

- 字體：Noto Serif TC（標題）、Noto Sans TC（內文）、Fraunces（大數字）、Space Mono（標籤）
- 色票：太空黑 `#0C0A10`、剪紙米白 `#F3E6CC`、橘 `#E8742A`、鏽紅 `#B04A2A`、金 `#E8B530`
- 使用者開啟「減少動態效果」時，所有動畫會關掉（`ui.js` 的 `T.reduced`）
- 沒有建置步驟、沒有套件，所有檔案都是原始碼
