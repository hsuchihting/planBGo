import type { KVNamespace } from '@cloudflare/workers-types'
import { cities } from '../../../app/data/regions.ts'
const day = 86400000
function timestamp(value: string) {
  if (!value) throw Error('Missing forecast date')
  const t = Date.parse(
    value.replace(' ', 'T') + (/Z$|[+-]\d\d:\d\d$/.test(value) ? '' : '+08:00'),
  )
  if (!Number.isFinite(t)) throw Error('Invalid time')
  return t
}
function number(value: unknown, min = -40, max = 60) {
  if (
    value == null ||
    !String(value).trim() ||
    !Number.isFinite(+value) ||
    +value < min ||
    +value > max
  )
    throw Error('Invalid forecast value')
  return Number(value)
}
export function summarize(short: any, weekly: any, now = new Date()) {
  const start = Math.floor((+now + 28800000) / day) * day - 28800000
  const weekday = new Date(start + 28800000).getUTCDay()
  const weekend = start + (weekday === 0 ? 0 : 6 - weekday) * day
  const locations =
    weekly.records.Locations?.[0].Location ??
    weekly.records.locations[0].location
  const result: Record<string, unknown> = {}
  for (const [key, name] of Object.entries(cities)) {
    const match = (x: any) =>
      (x.locationName || x.LocationName)?.replace('臺', '台') === name
    const local = short.records.location.find(match)
    const periods = (field: string) =>
      local.weatherElement
        .find((x: any) => x.elementName === field)
        .time.filter(
          (x: any) =>
            timestamp(x.startTime) < start + day &&
            timestamp(x.endTime) > start,
        )
        .map((x: any) => x.parameter.parameterName)
    const todayPop = Math.max(
      ...periods('PoP').map((x: any) => number(x, 0, 100)),
    )
    const minTemp = Math.min(...periods('MinT').map((x: any) => number(x)))
    const maxTemp = Math.max(...periods('MaxT').map((x: any) => number(x)))
    const weatherDesc = periods('Wx')[0]
    const city = locations.find(match)
    const pop = (city.WeatherElement || city.weatherElement).find((x: any) =>
      /PoP12h|12小時降雨機率/.test(x.ElementName || x.elementName),
    )
    // A Friday night interval alone cannot describe Saturday's forecast.
    const weekendEnd = weekend + (weekday === 0 ? 1 : 2) * day
    const periodsForWeekend = (pop.Time || pop.time)
      .filter(
        (x: any) =>
          timestamp(x.StartTime || x.startTime) < weekendEnd &&
          timestamp(x.EndTime || x.endTime) > weekend,
      )
      .map((x: any) => {
        const raw =
          x.ElementValue?.[0]?.ProbabilityOfPrecipitation ??
          x.elementValue?.[0]?.value
        return {
          start: timestamp(x.StartTime || x.startTime),
          value: raw === '-' ? null : number(raw, 0, 100),
        }
      })
    if (!periodsForWeekend.length)
      throw Error('Missing weekend forecast periods')
    const available = periodsForWeekend.filter((p: any) => p.value !== null)
    const weekendMaxPop = available.some((p: any) => p.start >= weekend)
      ? Math.max(...available.map((p: any) => p.value))
      : null
    const weekendPartial =
      weekendMaxPop !== null && available.length < periodsForWeekend.length
    if (
      ![todayPop, minTemp, maxTemp].every(Number.isFinite) ||
      minTemp > maxTemp ||
      typeof weatherDesc !== 'string' ||
      !weatherDesc.trim()
    )
      throw Error('Incomplete weather data')
    result[key] = {
      cityName: name,
      todayPop,
      weekendMaxPop,
      weekendPartial,
      minTemp,
      maxTemp,
      weatherDesc,
      isRainyAlert: Math.max(todayPop, weekendMaxPop ?? 0) >= 50,
    }
  }
  return { updatedAt: now.toISOString(), cities: result }
}
export async function refresh(
  env: { CWA_API_KEY: string; RAINY_DAY_KV: KVNamespace },
  request = fetch,
) {
  try {
    if (!env.CWA_API_KEY) throw Error('Missing credentials')
    const [short, weekly] = await Promise.all(
      ['F-C0032-001', 'F-D0047-091'].map(async (id) => {
        const url = new URL(
          'https://opendata.cwa.gov.tw/api/v1/rest/datastore/' + id,
        )
        url.searchParams.set('Authorization', env.CWA_API_KEY)
        url.searchParams.set('format', 'JSON')
        const r = await request(url, { signal: AbortSignal.timeout(12000) })
        if (!r.ok) throw Error('CWA response error')
        return r.json()
      }),
    )
    await env.RAINY_DAY_KV.put(
      'weather:summary:v1',
      JSON.stringify(summarize(short, weekly)),
    )
    return true
  } catch {
    console.error('CWA update failed. Retaining previous forecast.')
    return false
  }
}
export default {
  async scheduled(_controller: unknown, env: Parameters<typeof refresh>[0]) {
    await refresh(env)
  },
}
