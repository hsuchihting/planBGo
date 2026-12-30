import test from 'node:test'
import assert from 'node:assert/strict'
import { summarize, refresh } from '../workers/weather-cron/src/index.ts'
import { lookup } from '../server/utils/parking.ts'
import { schedule } from '../app/utils/schedule.ts'
import spots from '../app/data/spots.json' with { type: 'json' }
import { existsSync } from 'node:fs'
import { cities as names, regions, tdxCities } from '../app/data/regions.ts'
const cities = Object.values(names).map((n) => n.replace('台', '臺'))
const short = {
  records: {
    location: cities.map((locationName) => ({
      locationName,
      weatherElement: Object.entries({
        PoP: 30,
        MinT: 20,
        MaxT: 25,
        Wx: '晴',
      }).map(([elementName, parameterName]) => ({
        elementName,
        time: [
          {
            startTime: '2026-12-30 06:00:00',
            endTime: '2026-12-30 18:00:00',
            parameter: { parameterName },
          },
        ],
      })),
    })),
  },
}
const weekly = {
  records: {
    Locations: [
      {
        Location: cities.map((LocationName) => ({
          LocationName,
          WeatherElement: [
            {
              ElementName: '12小時降雨機率',
              Time: [99, 85, 50, 100].map((ProbabilityOfPrecipitation, i) => ({
                StartTime: '2027-01-0' + (i + 1) + 'T06:00:00+08:00',
                EndTime: '2027-01-0' + (i + 1) + 'T18:00:00+08:00',
                ElementValue: [{ ProbabilityOfPrecipitation }],
              })),
            },
          ],
        })),
      },
    ],
  },
}
test('Taipei date, weekend across year and missing data', () => {
  const now = new Date('2026-12-29T17:00:00Z')
  const c = summarize(short, weekly, now).cities.taipei
  assert.equal(c.weekendMaxPop, 85)
  assert.equal(c.isRainyAlert, true)
  assert.equal(c.todayPop, 30)
  assert.throws(() => summarize(short, {}, now))
})
test('outage preserves KV', async () => {
  let writes = 0
  assert.equal(
    await refresh(
      {
        CWA_API_KEY: 'test',
        RAINY_DAY_KV: {
          put() {
            writes++
          },
        },
      },
      async () => new Response('', { status: 503 }),
    ),
    false,
  )
  assert.equal(writes, 0)
})
test('TDX 500m, nearest three, zero availability and 300s KV', async () => {
  let calls = 0,
    saved
  const spot = spots[0],
    env = {
      TDX_CLIENT_ID: 'test',
      TDX_CLIENT_SECRET: 'test',
      RAINY_DAY_KV: {
        get: () => saved,
        put: (k, v, opt) => {
          assert.equal(opt.expirationTtl, 300)
          saved = JSON.parse(v)
        },
      },
    }
  const request = async (url) => {
    calls++
    return Response.json(
      url.includes('token')
        ? { access_token: 't' }
        : url.includes('/CarPark/')
          ? {
              CarParks: [5, 3, 2, 1, 4].map((i) => ({
                CarParkID: i,
                CarParkName: { Zh_tw: String(i) },
                CarParkPosition: {
                  PositionLat: spot.lat + i / 1000,
                  PositionLon: spot.lng,
                },
              })),
            }
          : {
              ParkingAvailabilities: [
                { CarParkID: 1, AvailableSpaces: 0, TotalSpaces: 8 },
              ],
            },
    )
  }
  const { lots } = await lookup(spot, env, request)
  assert.deepEqual(
    lots.map((x) => x.name),
    ['1', '2', '3'],
  )
  assert.equal(lots[0].available, 0)
  assert.equal((await lookup(spot, env, request)).cached, true)
  assert.equal(calls, 3)
})
test('district grouping, lunch and afternoon', () => {
  const s = { ...spots[0], stayDurationMinutes: 120 }
  const rows = schedule([s, spots[1], s])
  assert.deepEqual(
    rows.slice(0, 3).map((r) => r.time),
    ['10:00', '12:30', '14:00'],
  )
  assert.equal(rows[2].spot, s)
})
test('catalog integrity', () => {
  assert.ok(spots.length >= 80)
  for (const key of ['id', 'slug'])
    assert.equal(new Set(spots.map((s) => s[key])).size, spots.length)
  for (const s of spots) {
    assert.ok(existsSync('public' + s.image))
    assert.ok(s.lat > 21 && s.lat < 27 && s.lng > 118 && s.lng < 123)
    assert.ok(s.summary.length > 8)
  }
})

test('every county has a guide, audiences, free options, parking code and forecast', async () => {
  const { guides } = await import('../app/data/guides.ts')
  assert.equal(Object.keys(names).length, 22)
  assert.deepEqual(
    Object.values(regions).flat().sort(),
    Object.keys(names).sort(),
  )
  const forecast = summarize(short, weekly, new Date('2026-12-30T04:00:00Z'))
  for (const [city, name] of Object.entries(names)) {
    const items = spots.filter((s) => s.city === city)
    assert.ok(items.length >= 6, city)
    assert.ok(
      items.some((s) => s.isFree),
      city,
    )
    assert.ok(guides[city].length >= 4, city)
    assert.ok(tdxCities[city])
    assert.equal(forecast.cities[city].cityName, name)
    for (const group of ['kids', 'friends', 'solo', 'couple'])
      assert.ok(
        items.some((s) => s.audiences.includes(group)),
        city + group,
      )
  }
})
test('split sea crossings and very long journeys', () => {
  const pick = (id) => spots.find((s) => s.id === id)
  for (const [a, b] of [
    ['tpe-001', 'kaohsiung-4519'],
    ['lienchiang-5237', 'lienchiang-5159'],
    ['penghu-4982', 'kinmen-140'],
  ])
    assert.ok(schedule([pick(a), pick(b)]).some((row) => row.time === '另日'))
})

test('CWA dash means unpublished, while real zero and invalid records stay distinct', () => {
  const data = structuredClone(weekly)
  const times = data.records.Locations[0].Location[0].WeatherElement[0].Time
  const now = new Date('2026-12-30T03:00:00Z')
  const city = () => summarize(short, data, now).cities.taipei
  times[2].ElementValue[0].ProbabilityOfPrecipitation = '-'
  assert.equal(city().weekendMaxPop, 85)
  assert.equal(city().weekendPartial, true)
  times[1].ElementValue[0].ProbabilityOfPrecipitation = '-'
  assert.equal(city().weekendMaxPop, null)
  assert.equal(city().todayPop, 30)
  times[1].ElementValue[0].ProbabilityOfPrecipitation = '0'
  assert.equal(city().weekendMaxPop, 0)
  times[1].ElementValue[0].ProbabilityOfPrecipitation = 'bad'
  assert.throws(city)
})
