import type { Spot } from './catalog'
export function schedule(items: Spot[]) {
  const queue = items.slice(),
    rows: { time: string; name: string; note: string; spot?: Spot }[] = []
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
    if (prev) {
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
