export function useForecast() {
  return useFetch('/api/weather', { key: 'forecast', deep: false })
}

export function forecastText(city: {
  todayPop: number
  weekendMaxPop: number | null
  weekendPartial?: boolean
}) {
  if (city.weekendMaxPop === null) return '今日降雨機率 ' + city.todayPop + '%'
  return (
    (city.weekendPartial ? '週末已發布時段' : '週末') +
    '降雨機率 ' +
    city.weekendMaxPop +
    '%'
  )
}
export function forecastPeriod(data: any) {
  const values = Object.values<any>(data?.cities || {})
  if (values.some((c) => c.weekendMaxPop === null)) return '今日'
  return values.some((c) => c.weekendPartial) ? '週末已發布時段' : '本週末'
}
