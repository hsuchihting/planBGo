# PlanBGo 雨天備案

使用 Nuxt 4、Vue 3、Tailwind CSS 4 與 Cloudflare Pages。網站以繁體中文提供全台 22 縣市 196 個景點。使用 Node.js 24 及 npm，從專案根目錄執行。

## 本機開發

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 3100
```

開啟 http://127.0.0.1:3100/ 。開發環境沒有 KV 時會顯示標記過的示範預報。用 /?ads=1 可檢查未配置廣告時的佔位。正式建置不使用假預報，也不保留未設定的廣告空位。

## 規格與實作

- 原始規格的 Astro 目錄改用 Nuxt 4 的 app/pages、app/components、app/composables 和 app/utils。景點主檔在 app/data/spots.json，圖片在 public，各筆 source 欄位可對應[觀光署景點資料庫](https://data.gov.tw/dataset/7777)的 AttractionID。地圖只使用外部連結。
- Nuxt Nitro 的 cloudflare_pages preset 產生 dist/_worker.js。關於、聯絡與隱私頁預先產生，其餘頁面以 SSR 渲染。車位 API 在 server/api/parking/[spotId].get.ts，公開路徑仍為 /api/parking/:spotId。避免和 Pages 的獨立 functions 路由混用。
- 22 個縣市各有首頁、親子、情侶、朋友、獨旅及免費頁。加上 196 個詳情頁、首頁和 3 個政策頁共 332 個索引網址。/trip?spots=tpe-001,tpe-002 為 noindex。最多 4 站，同區優先，10 點開始，午餐預設 12 點半，若第一站超過 150 分鐘則順延。跨島或直線距離超過 100 公里時分日顯示。轉乘為估算，沒有計算即時交通或開館日曆。
- 天氣每 3 小時讀取兩份 CWA 預報，每天正常運作共 16 次上游請求與 8 次 KV 寫入。以台灣時間判斷區間交集，週日只取當日剩餘預報。今日或週末最高降雨機率達 50% 時提醒。超時、欄位缺失或異常數值不會蓋掉舊資料，請留意更新時間。
- 點擊車位時才以 OAuth 查 TDX，讀取縣市停車場與動態資料，按 CarParkID 合併後篩選直線 500 公尺內最近 3 座，KV 快取 300 秒。無車位資料與剩餘 0 位分開顯示。不同區域的 KV 同步與同時首次請求仍可能造成重複讀取。
- 廣告啟用後，每三張卡片後配置一個版位，詳情頁配置兩個展示版位。預留 280px，浮動行程鈕距底部 72px 加安全區。

## 部署準備

1. 在 GitHub 私有儲存庫提交程式、package-lock.json、app/data 及 public。Cloudflare Pages 連結 main，建置指令 npm run build，輸出 dist，Node 設為 24。預覽和正式環境分開設定。
2. 建立 Cloudflare KV，將 Pages 綁定名稱設成 RAINY_DAY_KV。workers/weather-cron/wrangler.toml 已綁定 PlanBGo 的 KV。若部署至另一個帳號，請替換 Namespace ID。TDX_CLIENT_ID、TDX_CLIENT_SECRET 只放在 Pages 的伺服器端秘密設定。
3. 在 workers/weather-cron 執行 npx wrangler secret put CWA_API_KEY 及 npx wrangler deploy，確認排程 0 */3 * * *。檢查 weather:summary:v1 的 updatedAt、22 縣市數值，以及 /api/weather 的輸出。首次成功前正式站顯示暫無預報。
4. 依 .env.example 設定 Pages 建置變數。NUXT_PUBLIC_SITE_URL 填正式 HTTPS 網址且不含尾斜線，讓建置產生固定 sitemap.xml。未指定時由請求網域動態輸出。NUXT_PUBLIC_CONTACT_EMAIL 務必填入可公開的信箱。廣告需要 PUBLIC_ADSENSE_CLIENT_ID、PUBLIC_FEED_SLOT、PUBLIC_FEED_LAYOUT 和 PUBLIC_ARTICLE_SLOT。錨定廣告由 AdSense 後台啟用。
5. 上線前核對缺漏資訊、聯絡信箱、照片授權及廣告同意設定，確認預報與車位使用正式憑證。上線後在 Search Console 提交 /sitemap.xml，檢查廣告載入後的手機效能，再辦理廣告審核。免費額度取決於流量與外部服務方案。

## 資料維護

目前使用 2026-12-26 的觀光署資料，涵蓋全台 22 縣市，每縣市至少 6 筆。高雄 10 筆使用主題插圖，其餘為景點照片。主題與雨天建議由編輯整理，未逐館確認。130 筆開放時間和 94 筆票價仍有待查詢的提示，請優先用場館官網或電話確認。停車便利度、遮蔽與移動時間皆為規劃參考。更改主檔時保留原 id 與 slug，避免舊行程失效。

如要重新篩選資料，下載觀光署景點 JSON 壓縮包並解開，將 GEMINI_API_KEY 和可用的 GEMINI_MODEL 填入本機 .env，再執行以下命令。此選用腳本會送出公開景點欄位給 Gemini，請先確認可用額度。

```sh
node --env-file=.env scripts/enrich-spots.mjs .local/AttractionList.json .local/spots.review.json
```

輸出是待審建議清單，不會覆蓋主檔。依 source 核對欄位、補足影像與介紹，再合併至 app/data/spots.json。本次未使用 Gemini 金鑰。

## 驗收

```sh
npm test
npm run build
npm run preview -- --port 8877 --compatibility-date 2026-12-01 --compatibility-flags nodejs_compat
```

另一個終端機設定 TEST_URL 為 http://127.0.0.1:8877 後執行 node tests/routes.mjs 和 node tests/browser.mjs，後者需要 Chrome。省略 TEST_URL 時測試開發站 3100。只有在本機測試 KV 已填入 85% 並綁定 RAINY_DAY_KV 時才設定 TEST_KV=yes。

本機驗證涵蓋預報解析與錯誤保留、停車距離和快取、行程排序、景點與圖片、332 個網頁原始碼、手機篩選、還原及分享。尚待正式環境驗證 OAuth、CWA 金鑰、排程和廣告審核。

## 正式站自動發佈

正式站為 https://planbgo.pages.dev/ 。推送 main 時，.github/workflows/pages.yml 使用儲存庫 Secret PLANBGO_PAGES_DEPLOY_HOOK 觸發 Cloudflare Pages 從 GitHub 抓取 main 並建置。工作流程會比對 /api/revision 和 GitHub 提交 SHA，確認實際上線。若需輪替掛鉤，請建立新的 main Deploy Hook，更新同名 Actions Secret，再停用舊掛鉤。請勿將掛鉤網址寫入 Git。天氣 Worker 仍獨立使用 Wrangler 部署。
