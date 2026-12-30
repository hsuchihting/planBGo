import spots from '~/data/spots.json'
export { spots }
export type Spot = (typeof spots)[number]
export const cities = {
  taipei: '台北市',
  'new-taipei': '新北市',
  keelung: '基隆市',
  taoyuan: '桃園市',
  yilan: '宜蘭縣',
}
export const people = {
  kids: '親子家庭',
  couple: '情侶約會',
  friends: '朋友聚會',
  solo: '獨自放空',
}
export const indoor = { full_indoor: '全室內', semi_indoor: '半室內' }
export const parking = {
  easy: '好停車',
  moderate: '周邊停車',
  transit_only: '大眾運輸',
}
export const maps = (s: Spot) =>
  'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent(s.googleMapsQuery + ' ' + s.address)
export const duration = (s: Spot) => s.stayDurationMinutes / 60 + ' 小時'
export function schema(data: object) {
  useHead({
    script: [
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify({
          '@context': 'https://schema.org',
          ...data,
        }).replaceAll('<', '\\u003c'),
      },
    ],
  })
}
