# baseball-ai-hud

棒球運動科學影片分析 HUD 的 Astro 靜態站，部署在 GitHub Pages。

版面：16:9 橫屏可選 0.8×／1×／1.5×／2× 縮放（預設 0.8×；字型維持固定視覺大小）；9:16 與 4:5 的數據面板在左側，與右側影片並排。

比較視窗可選「🎞️ 合成並排影片（無聲）」：把時段一／時段二畫成左右分割畫面，直接輸出 MP4（不含聲音），適合上傳社群或簡報。

AI 追蹤以 `<video>` 元素的實際 rect 做 cover 換算（不是 stage），避免直式左側面板造成的水平偏移。若個別拍攝視角仍有殘差，按「🎯 校準偏移」後拖曳任一發光圓點到正確位置，系統會把差值套用到後續所有追蹤點；再按一次按鈕或按「重設關節」可清除偏移。

- 首頁：`src/pages/index.astro`（介紹頁）
- 文章：`src/pages/blog/` + `src/content/blog/*.md`（Astro Content Collections）
- 工具頁：`src/pages/hud/index.astro`（原本的單檔 HUD，功能完整保留）
- 分析報告頁：`src/pages/report/index.astro`（讀取本機儲存的報告，可中英切換、匯入 JSON）
- 離線模型：`public/hud/mediapipe/`（模型隨網站提供，不連外部 CDN）

工具裡按「📋 產生分析報告」會依目前量測值列出動作問題與修正建議；報告可切換中文／英文，下載 HTML 或 JSON，並自動存到本機（最多 10 份）供報告頁檢視。影片不上傳，但原影片聲音會保留：播放時可調音量／靜音，匯出 MP4 會混入原音（首選 H.264 + AAC）；若瀏覽器擋下自動播放，按播放列的橘色 🔇 提示即可開聲音。

工具列下方有「分析引擎」選擇：

- **內建規則式**：以目前關節角度／滑桿值做診斷（預設）。
- **相位＋DTW**：兩種來源可選——① 一次選兩支影片，工具自動依序分析；② 同一支影片指定兩段時間區間（各至少 4 幀，建議 4–5 秒以上）。以角度峰值推估六個相位並做 DTW 對齊。按「比較並產生報告」會開啟並排視窗：兩支影片同步播放／拖曳進度，下方為中英可切換的文字分析，並可下載 HTML／JSON。相位推估是簡化版，不是 icSPORTS 論文的訓練模型，回饋為規則式、不接 LLM。
- **Biomech Emcee / icSPORTS 2026 / KIPS 2026**：僅方法說明與外部連結，未整合；原因見說明彈窗與 Blog 文章。
- 影片來源：**不限制資料夾**。訪客按「📂 選擇影片（任意位置）」挑選本機 MP4 / MOV 即可分析，不需要放在特定目錄；網站也不存放範例影片。`public/hud/video-hud/` 僅保留給進階的路徑載入使用。

## 本機開發

```bash
npm install
npm run dev       # http://localhost:4321/baseball-ai-hud/
npm run build     # 輸出 dist/
npm run preview
```

## 更新工具功能

工具頁是從上一層的 `gemini-code-baseball-AI.html` 自動轉出的（保留全部 CSS 與內聯 JS）。修改 HTML 後在 `astro-app/` 執行：

```bash
node scripts/build-hud-page.mjs
npm run build
```

若直接改 `src/pages/hud/index.astro`，下次跑轉出腳本會被覆蓋；請以 HTML 為來源，或不要再跑轉出腳本。

## 部署

`.github/workflows/deploy.yml` 會在 push 到 `main` 後自動建置並部署到 GitHub Pages，網址：

```
https://<帳號>.github.io/baseball-ai-hud/
```

目前網址：

- 首頁：https://willykwan-ai.github.io/baseball-ai-hud/
- 工具：https://willykwan-ai.github.io/baseball-ai-hud/hud/

首次需要在 repo 的 **Settings → Pages → Build and deployment** 確認 Source 為 **GitHub Actions**。之後每次 push 就是一次更新，不需要手動上傳。

## 使用限制（公開說明）

- 建議桌面版 Chrome / Edge。資料夾自動存檔使用 File System Access API，需 HTTPS 與使用者授權。
- 影片只在本機瀏覽器解碼，不上傳到本站。
- 球速、肩外旋最大角、肘力矩三張卡是滑桿設定的示意值；單一 2D 影片無法可靠量測球速與力矩。追蹤模式下的四條 KINEMATIC BAR 才是真實關節角度。
