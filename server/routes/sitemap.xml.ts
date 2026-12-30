import { cities, people, spots } from '../../app/utils/catalog'
export default defineEventHandler((event) => {
  const base = new URL(
    useRuntimeConfig(event).public.site || getRequestURL(event).origin,
  ).origin
  const paths = [
    '/',
    '/about',
    '/privacy',
    '/contact',
    ...Object.keys(cities).flatMap((c) =>
      ['', ...Object.keys(people), 'free'].map(
        (k) => '/rainy/' + c + (k ? '/' + k : ''),
      ),
    ),
    ...spots.map((s) => '/spot/' + s.slug),
  ]
  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return (
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    paths.map((p) => '<url><loc>' + base + p + '</loc></url>').join('') +
    '</urlset>'
  )
})
