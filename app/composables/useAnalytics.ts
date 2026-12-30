type AnalyticsParams = Record<string, string | number | boolean | undefined>

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

export function useAnalytics() {
  const config = useRuntimeConfig().public

  function track(eventName: string, params: AnalyticsParams = {}) {
    if (!import.meta.client || !config.ga4 || !window.gtag) return
    window.gtag('event', eventName, params)
  }

  return { track, enabled: Boolean(config.ga4) }
}
