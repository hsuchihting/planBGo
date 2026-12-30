import { cities } from '../../app/data/regions'
export default defineEventHandler(async (event) => {
  const kv = event.context.cloudflare?.env?.RAINY_DAY_KV
  try {
    const data = await kv?.get('weather:summary:v1', 'json')
    if (
      data &&
      Object.keys(cities).every((k) =>
        [
          data.cities?.[k]?.todayPop,
          data.cities?.[k]?.weekendMaxPop === null
            ? 0
            : data.cities?.[k]?.weekendMaxPop,
        ].every((x) => Number.isInteger(x) && x >= 0 && x <= 100),
      )
    ) {
      for (const item of Object.values<any>(data.cities))
        item.isRainyAlert = Math.max(item.todayPop, item.weekendMaxPop) >= 50
      return { ...data, demo: false }
    }
  } catch {
    console.error('Weather cache unavailable')
  }
  if (import.meta.dev)
    return {
      demo: true,
      cities: Object.fromEntries(
        Object.keys(cities).map((k, i) => [
          k,
          {
            todayPop: [60, 70, 80, 20, 60][i % 5],
            weekendMaxPop: [80, 70, 90, 40, 75][i % 5],
            isRainyAlert: i % 5 !== 3,
            minTemp: [21, 21, 20, 22, 20][i % 5],
            maxTemp: [25, 25, 23, 27, 24][i % 5],
          },
        ]),
      ),
    }
  return { cities: {} }
})
