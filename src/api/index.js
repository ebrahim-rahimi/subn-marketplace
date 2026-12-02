import { createLocalApi } from './localApi.js'
import { createHttpApi } from './httpApi.js'

export { createLocalApi, createHttpApi }

export function createApi({ getDb, upd, getToken } = {}) {
  const baseUrl = import.meta.env.VITE_API_BASE_URL?.trim()
  if (baseUrl) {
    return createHttpApi({ baseUrl, getToken })
  }
  return createLocalApi({ getDb, upd })
}
