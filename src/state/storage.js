import { KEY } from '../data/constants.js'

export function loadDb() {
  try {
    return JSON.parse(localStorage.getItem(KEY))
  } catch {
    return null
  }
}

// Returns false when the browser refuses to store the data (for example, quota exceeded).
export function saveDb(db) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db))
    return true
  } catch {
    return false
  }
}
