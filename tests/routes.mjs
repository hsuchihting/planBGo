import assert from 'node:assert/strict'
const origin = process.env.TEST_URL || 'http://127.0.0.1:3100'
const xml = await (await fetch(origin + '/sitemap.xml')).text()
const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(
  (x) => new URL(x[1]).pathname,
)
assert.equal(new Set(urls).size, 116)
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (urls.length) {
      const url = urls.pop()
      const r = await fetch(origin + url)
      assert.equal(r.status, 200, url)
      const html = await r.text()
      assert.ok(
        html.includes('<title>') && html.includes('name="description"'),
        url,
      )
      if (url.startsWith('/rainy')) assert.ok(html.includes('FAQPage'), url)
      if (url.startsWith('/spot'))
        assert.ok(html.includes('TouristAttraction'), url)
      if (process.env.TEST_KV && ['/', '/rainy/taipei'].includes(url))
        assert.ok(html.includes('85%') && html.includes('提醒'), url)
    }
  }),
)
console.log('116 SSR routes verified')
