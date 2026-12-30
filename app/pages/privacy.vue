<script setup>
useSeoMeta({
  title: "隱私權政策",
  description: "行程儲存、Cookie、廣告及第三方服務說明。",
});
</script>
<template>
  <main class="reader">
    <h1>隱私權政策</h1>
    <h2>行程與分享</h2>
    <p>
      已選景點存放於瀏覽器
      localStorage，可移除所有景點或清除網站資料。分享連結會包含景點編號，任何取得連結的人均可讀取行程。複製按鈕只會將文字寫入剪貼簿。
    </p>
    <h2>第三方服務與 Cookie</h2>
    <p>
      本站透過 Cloudflare 提供服務，可能處理 IP
      位址、請求網址及瀏覽器資訊。查詢車位使用景點座標，無須取得你的裝置定位。外開
      Google 地圖後適用該服務的隱私政策。
    </p>
    <p>
      本站使用 Google Analytics 4 (GA4)
      了解網站流量及功能使用情況，可能收集瀏覽頁面、互動事件、裝置與瀏覽器資訊及概略位置等資料。Google
      會依其政策處理這些資料；你可使用瀏覽器設定或 Google
      提供的控制項管理相關資料與 Cookie。
    </p>
    <p>
      啟用廣告後，Google 等第三方廣告商可能使用
      Cookie，依據你造訪本站及其他網站的紀錄投放個人化廣告。你可以在瀏覽器限制
      Cookie，或到
      <a href="https://myadcenter.google.com/">Google 廣告中心</a
      >調整個人化設定。詳見
      <a href="https://policies.google.com/technologies/partner-sites"
        >Google 合作夥伴資料使用說明</a
      >。
    </p>
    <NuxtLink to="/contact">隱私問題與聯絡方式</NuxtLink>
  </main>
</template>
