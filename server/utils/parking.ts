import type { Spot } from '../../app/utils/catalog'
import type { KVNamespace } from '@cloudflare/workers-types'
const cities: Record<string, string> = {
  taipei: 'Taipei',
  'new-taipei': 'NewTaipei',
  keelung: 'Keelung',
  taoyuan: 'Taoyuan',
  yilan: 'YilanCounty',
}
function distance(s: Spot, p: any) {
  const rad = Math.PI / 180
  return (
    6371000 *
    rad *
    Math.hypot(
      s.lat - p?.PositionLat,
      (s.lng - p?.PositionLon) * Math.cos(s.lat * rad),
    )
  )
}
export async function lookup(
  s: Spot,
  env: {
    TDX_CLIENT_ID: string
    TDX_CLIENT_SECRET: string
    RAINY_DAY_KV: KVNamespace
  },
  request = fetch,
) {
  const key = 'parking:' + s.id
  const hit = await env?.RAINY_DAY_KV?.get(key, 'json')
  if (hit) return { lots: hit, cached: true }
  if (!env?.TDX_CLIENT_ID || !env.TDX_CLIENT_SECRET || !env.RAINY_DAY_KV)
    throw Error('TDX unavailable')
  async function json(url: string, options: RequestInit): Promise<any> {
    const r = await request(url, {
      ...options,
      signal: AbortSignal.timeout(8500),
    })
    if (!r.ok) throw Error('TDX request failed')
    return r.json()
  }
  const token = await json(
    'https://tdx.transportdata.tw/auth/realms/TDXConnect/protocol/openid-connect/token',
    {
      method: 'POST',
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: env.TDX_CLIENT_ID,
        client_secret: env.TDX_CLIENT_SECRET,
      }),
    },
  )
  if (!token.access_token) throw Error('TDX token unavailable')
  const [a, b] = await Promise.all(
    ['CarPark', 'ParkingAvailability'].map((path) =>
      json(
        'https://tdx.transportdata.tw/api/basic/v1/Parking/OffStreet/' +
          path +
          '/City/' +
          cities[s.city] +
          '?$format=JSON&$select=' +
          (path === 'CarPark'
            ? 'CarParkID,CarParkName,CarParkPosition'
            : 'CarParkID,AvailableSpaces,TotalSpaces,ServiceStatus'),
        { headers: { Authorization: 'Bearer ' + token.access_token } },
      ),
    ),
  )
  const live = new Map<string, any>(
    b.ParkingAvailabilities.map((x: any) => [x.CarParkID, x]),
  )
  const lots = a.CarParks.map((x: any) => {
    const p = live.get(x.CarParkID)
    const total = p?.TotalSpaces
    return {
      name: x.CarParkName?.Zh_tw,
      distance: distance(s, x.CarParkPosition),
      total: Number.isInteger(total) && total >= 0 ? total : null,
      available:
        p?.ServiceStatus !== 0 &&
        Number.isInteger(p?.AvailableSpaces) &&
        p.AvailableSpaces >= 0
          ? p.AvailableSpaces
          : null,
    }
  })
    .filter((x: any) => x.name && x.distance <= 500)
    .sort((x: any, y: any) => x.distance - y.distance)
    .slice(0, 3)
    .map((x: any) => ({ ...x, distance: Math.round(x.distance) }))
  await env.RAINY_DAY_KV.put(key, JSON.stringify(lots), { expirationTtl: 300 })
  return { lots, cached: false }
}
