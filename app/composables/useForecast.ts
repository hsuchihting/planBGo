export function useForecast() {
  return useFetch('/api/weather', { key: 'forecast', deep: false })
}
