export default defineNuxtPlugin(() => {
  const id = useRuntimeConfig().public.ga4
  if (!id) return;

  const script = document.createElement('script')
  script.async = true;
  script.src =
    'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id)
  document.head.appendChild(script)

  window.dataLayer = window.dataLayer || [];
  window.gtag = (...args: unknown[]) => window.dataLayer.push(args);
  window.gtag('js', new Date())
  window.gtag('config', id, { send_page_view: false })

  const trackPageView = (path: string) => {
    window.gtag?.("event", "page_view", {
      page_title: document.title,
      page_location: window.location.origin + path,
      page_path: path,
    });
  };

  const router = useRouter()
  router.afterEach((to) => trackPageView(to.fullPath));
  trackPageView(router.currentRoute.value.fullPath)
});
