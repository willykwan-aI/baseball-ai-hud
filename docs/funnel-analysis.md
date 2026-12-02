# 競品分析：athleteplyosystemtw.sigmasmart.store

分析日期：2026-12-01
目的：拆解其技術架構與行銷模式，作為 baseball-hud 後續改版參考。

> 分析方式：webfetch 取回原始 HTML；`curl` 直接請求被 Cloudflare 人機驗證（`cf-mitigated: challenge`，HTTP 403）擋下，原始碼由 html 模式取得。以下結論均可由原始碼中的 class / id / script 佐證。

---

## 0. 一句話定位

它不是「商品官網」，而是一條 **Astro 靜態頁 + Supabase 事件後端 + Meta Pixel/CAPI 歸因** 的單頁 Direct-Response 銷售漏斗，跑在阿根廷 SaaS「impultienda」的多租戶商店平台上，流量來自付費廣告（所以 `robots: noindex, nofollow`）。

你的站是「工具 + 內容（SEO）」；它是「廣告 → 單頁 → 結帳 → 售後加購」。

---

## 1. 技術架構

| 層 | 實際做法 | 證據 / 備註 |
|---|---|---|
| 前端 | **Astro 靜態站**，整頁以 `custom_html` 原始 HTML 注入商店模板 | `data-astro-cid-jfvjk4zr`、`/_astro/global.DOXuId6C.css` |
| 互動 | 純 vanilla JS：分頁卡、左右輪播、倒數、Coupon、Upsell 選擇器 | 沒有 React/Vue；`<details>` 做 FAQ，無 JS 也能用 |
| 樣式 | CSS 變數主題化 `--storePrimary / --storeSecondary / --storeAccent`；Google Fonts preload + `onload` 切換 | 白標 / 多商店共用模板的關鍵設計 |
| 託管 | Cloudflare：人機驗證、email obfuscation、自建網域 | 爬蟲直接 403 |
| 後端 | **Supabase** (`sb.impultienda.ar`)：`visits` 表寫入、Edge Function `meta-track-event` | 用 hidden input 帶 store-id、anon key、price、currency |
| 廣告追蹤 | Meta Pixel (`autoConfig=false`) + **CAPI 雙通道**，共用 `crypto.randomUUID()` 的 `event_id` 去重复 | 事件：PageView / ViewContent / AddToCart / InitiateCheckout / Purchase；`sendBeacon` 優先，fetch + keepalive 備援 |
| 歸因 | UTM **last-touch** 存 sessionStorage；再備份到 localStorage 7 天；IG/FB in-app 瀏覽器用 `document.referrer` 救援；`fbclid/gclid/ttclid` 保持原始不截斷 | 工程上最認真的一塊 |
| 監控 | 自建輕量 Sentry beacon，上限 5 事件/頁，避免迴圈洗流量 | |
| 商務流程 | `/checkout` → `/post-purchase` upsell；coupon 由 `?cupon=` 注入；upsell 用 sessionStorage 帶到結帳預選 | `data-checkout` 點擊時補發 InitiateCheckout |
| 在地化 | `data-v="990\|249\|32"` 三組價格，用 `Intl.DateTimeFormat().timeZone` 判斷 NT/HK/US | 頁面主價格卻固定 HKD 149——不一致 |
| 稀缺機制 | `localStorage` 存 22:22 到期，**到期自動重設**；另有一組 9–13 分鐘隨機倒數 | 典型 evergreen fake scarcity |

### 值得偷的程式設計

1. 事件去重 ID：Pixel 與 CAPI 共用 `event_id`，避免轉換數被重複計算。
2. UTM 跨 webview 救援：URL → sessionStorage → localStorage → referer 四層 fallback。
3. 資料驅動的價格 token：`data-v="原幣\|港幣\|美元"` + 時區判斷，改價不用改 HTML。
4. CSS 變數主題化：一套模板可換色出多品牌。
5. 無 JS 降落：CTA 用錨點、FAQ 用 `<details>`。
6. iframe 高度同步：`postMessage({type:'__cs_h__', h})` 讓第三方區塊自適應。

---

## 2. 行銷模式：11 段漏斗（依頁面順序）

| 區塊 | 心理功能 | 手法 |
|---|---|---|
| 置頂紅條 + 跑馬燈 | 持續施加緊迫與口號 | 倒數 + 「打開·選一堂課·帶進球場」重複 |
| Hero | 具體結果 + 身份 + 數字 | 「一整個賽季排好：49 堂 + 60 卡」、給教練、6 冊/4 贈品 |
| 痛點 ×4 | 共鳴／化身 | 找影片、不知道跳幾下、程度不一、賽季亂掉 |
| 橋接句 | 降低阻力 | 「其實有更簡單的方法…準備時間回到你身上」 |
| 解法 ×4 | 產品化 | 49 課 / 60 卡 / 先落地 / 賽季表，用 i–iv 編號 |
| 角色分頁 ×3 | 自我對號 | 體能教練 / 項目教練 / 青少年教練 |
| 3 步驟 | perceived effort 低 | 「就像 1、2、3」 |
| 6 冊輪播 | 價值堆疊 | VOL.01–06 |
| 4 贈品 | 價格錨點 | 原價 NT$3,760「今天免費」 |
| Offer | 臨門一腳 | 299→149、-50%、倒數、檢查清單、安全付款副標 |
| 假客服對話 | 異議處理 | 聊天泡泡回答「有影片嗎？」「青少年能用嗎？」 |
| 7 天保證 | 風險反轉 | 無附加條件 |
| FAQ + 最終 CTA + 免責 | 收尾 | 教育用途、不保證成績、青少年需成人陪同 |

**底層公式**：

```
具體數字 × 身份辨識 × 痛點共鳴 × 價值堆疊 × 價格錨點
× 假限時 × 風險反轉 × 一次付款
```

客單價 HK$149（約 US$19），典型**低價衝動型數位商品**，靠廣告量大而非單筆利潤。

---

## 3. 不要照抄的地方

- 倒數計時是**假的**：`localStorage['pzh_launch_v1']` 到期自動重設 22:22；長期傷信任。
- 「客服對話」是品牌自己寫的腳本，不是真實見證；沒有真實案例就不要偽装。
- 幣別不一致：主價格 HK$、贈品當初是 NT$，可看出模板快速在地化。
- `noindex` 是刻意放棄 SEO；**你的 blog 是 SEO 資產，千萬不要跟**。
- 它接了 Meta Pixel；你的核心賣點是「影片不上傳」，追蹤要更克制，建議用 Plausible/Umami 而非 Meta。

---

## 4. 與 baseball-hud 的對照

既有優勢：Astro、GitHub Pages 自動部署、Content Collections 六篇 SEO 文章、完整 HUD 工具、報告頁、離線 MediaPipe、本機分析不上傳。

缺口：**offer（主張）、名單、事件追蹤、社會證明、變現路徑**。

| 它的做法 | 你的對應版 |
|---|---|
| 49 堂課 = 成品 | 「一支影片 → 一份中英對照報告」才是你的成品，工具只是入口 |
| 三種教練分頁 | 投手教練 / 打擊教練 / 球員家長 分頁，各自痛點不同 |
| 4 份贈品 | 可包成「分析模板包」：RYG 閾值表、12 週追蹤表、10 張動作圖解卡、IG 短影片模板 |
| 7 天退款 | 你更強的風險反轉：**免註冊、影片不上傳、原始碼公開** |
| `/checkout` | 先 CTA 到 `/hud/` + Email 訂閱；變現再接 Gumroad / Lemon Squeezy / Stripe Payment Link |
| Meta CAPI | 只需要 `tool_open / video_load / report_export / cta_click` 四個事件 |
| `noindex` | 保持文章可被搜尋，漏斗頁可另開 `/offer/` |

---

## 5. 動手時的檔案規劃（等内容備齊再執行）

1. `src/data/offer.ts`：文案、角色、步驟、贈品、FAQ 抽成陣列（對應它的 hidden input + data-v 思路）。
2. `src/components/`：`StickyBar.astro`、`AvatarTabs.astro`、`CardCarousel.astro`、`BonusStack.astro`、`OfferCard.astro`、`Faq.astro`。
3. `src/pages/offer.astro`：新增漏斗頁，首頁導流；**blog 維持 indexable**。
4. `src/scripts/analytics.ts`：事件队列 + UTM last-touch（sessionStorage + 30 天 localStorage），不接 Meta。
5. 倒數用**真實日期**（例如早鳥到某日，build-time 由 frontmatter 帶入），不要環狀重設。

---

## 6. 內容準備 Checklist（目前不足，先補這些再改版）

### 必備素材

- [ ] **一句話主張**：一支影片能做到什麼？寫成「打開 → 選 → 帶走」這種三拍子。
- [ ] **三張角色卡**：投手教練 / 打擊教練 / 球員家長，每張 1 個痛點 + 3 條利益。
- [ ] **四個痛點**：現在教練準備分析時最常卡在哪？（要具體場景，不要抽象）
- [ ] **真實截圖 3–5 張**：HUD 分析畫面、報告頁、 mobile/IG 輸出比例。
- [ ] **真實使用案例 1–3 個**：誰、什麼影片、得到什麼結論；沒有就先不要做見證區。
- [ ] **成品清單**：工具 + 報告 + 文章目前有哪些「可交付物」，把它們命名成册/包。
- [ ] **FAQ 7 題**：量測邊界、器材、影片隱私、青少年、產生報告、匯出格式、費用。
- [ ] **風險反轉文案**：免註冊／不上傳／開源／可離線，Pick 2–3 句。
- [ ] **變現決定**：要不要收費？收多少？賣「模板包」還是「訂閱」？暫時不收費就先做 Email 訂閱。
- [ ] **CTA 命令**：首頁、文中、頁尾各一句，字要做成動作動詞（開啟分析／下載模板／訂閱更新）。

### 可先不做

- 倒數計時（沒有真實截止日就不要）
- 客服對話泡泡（沒有真實對話素材就跳過）
- Meta Pixel / CAPI（先用陽春事件或無追蹤）
- 付费廣告（SEO blog 先累積）

---

## 7. 參考原始碼位置（本機）

- 現有首頁：`src/pages/index.astro`
- 文章：`src/content/blog/*.md`、`src/pages/blog/`
- 工具：`src/pages/hud/index.astro`（由上一層 `gemini-code-baseball-AI.html` 轉出）
- 報告頁：`src/pages/report/index.astro`
- 部署：`.github/workflows/deploy.yml`

> 提醒：直接改 `src/pages/hud/index.astro` 會被 `node scripts/build-hud-page.mjs` 覆蓋，改功能請改 HTML 來源。
