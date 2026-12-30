<script setup>
const email = useRuntimeConfig().public.email
useSeoMeta({ title: '聯絡我們', description: '回報場館資訊與網站使用問題。' })
</script>
<template>
  <main class="reader">
    <h1>聯絡我們</h1>
    <p>
      發現景點搬遷、票價調整或連結失效嗎？請附上景點名稱、頁面網址及最新公告，方便我們核對。請勿提供個人證件或付款資訊。
    </p>
    <a v-if="email" :href="'mailto:' + email">{{ email }}</a>
    <p v-else>
      網站聯絡信箱尚未開放。若要確認營業時間或預約，請使用景點頁列出的場館電話。
    </p>
  </main>
</template>
