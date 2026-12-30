import spots from '../../../app/data/spots.json'
import { lookup } from '../../utils/parking.ts'
export default defineEventHandler(async (event) => {
  const spot = spots.find((x) => x.id === getRouterParam(event, 'spotId'))
  if (!spot) throw createError({ statusCode: 404 })
  try {
    return await lookup(spot, event.context.cloudflare?.env)
  } catch {
    throw createError({ statusCode: 503, statusMessage: 'Parking unavailable' })
  }
})
