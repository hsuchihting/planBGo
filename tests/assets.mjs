import assert from 'node:assert/strict'
import spots from '../app/data/spots.json' with { type: 'json' }

const origin = process.env.TEST_URL || 'http://127.0.0.1:3100'
const paths = [...new Set(spots.map(s => s.image))]
const total = paths.length
const errors = []
await Promise.all(Array.from({ length: 5 }, async () => {
  while (paths.length) {
    const path = paths.pop()
    const r = await fetch(origin + path, { method: 'HEAD' })
    if (!r.ok || !r.headers.get('content-type')?.startsWith('image/')) {
      errors.push({ path, status: r.status })
    }
  }
}))
assert.deepEqual(errors, [])
console.log(total + ' spot images verified')
