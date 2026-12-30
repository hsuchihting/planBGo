import type { Spot } from './catalog'
import { regions } from '../data/regions.ts'

function separateDay(a: Spot, b: Spot) {
  const island = (city: string) => regions.離島.some((k) => k === city)
  if (a.city !== b.city && (island(a.city) || island(b.city))) return true
  if (a.city === 'lienchiang' && a.district !== b.district) return true
  return Math.hypot((a.lat - b.lat) * 111, (a.lng - b.lng) * 101) > 100
}

export function schedule(items: Spot[]) {
  const queue = items.slice(),
    rows: { time: string; name: string; note: string; spot?: Spot }[] = []
  let day = 1
  let t = 600,
    lunch = false
  const eat = (transfer = 0) => {
    const time = Math.max(750, t)
    rows.push({
      time: clock(time),
      name: '午餐與休息',
      note: rows.at(-1)?.spot?.nearbyFoodSummary || '',
    })
    t = Math.max(840, time + 60 + transfer)
    lunch = true
  }
  function clock(t: number) {
    return (
      String(Math.floor(t / 60)).padStart(2, '0') +
      ':' +
      String(t % 60).padStart(2, '0')
    )
  }
  while (queue.length) {
    const prev = rows.at(-1)?.spot
    const index = queue.findIndex(
      (s) => s.city === prev?.city && s.district === prev?.district,
    )
    const spot = queue.splice(Math.max(index, 0), 1)[0]!
    if (prev && separateDay(prev, spot)) {
      day++
      rows.push({
        time: '另日',
        name: '第 ' + day + ' 天',
        note: '跨島或長距離移動，請另查交通班次與住宿。',
      })
      t = 600
      lunch = false
    } else if (prev) {
      const transfer = index >= 0 ? 15 : prev.city === spot.city ? 40 : 90
      if (!lunch && t + transfer + spot.stayDurationMinutes > 750) eat(transfer)
      else t += transfer
    }
    rows.push({
      time: clock(t),
      name: spot.name,
      note: spot.district + ' · ' + spot.stayDurationMinutes + ' 分鐘',
      spot,
    })
    t += spot.stayDurationMinutes
  }
  if (rows.length && !lunch) eat()
  return rows
}
