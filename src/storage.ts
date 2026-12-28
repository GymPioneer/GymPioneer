import type { Data } from './model'

// Native text inputs use empty strings. Keep missing numeric measurements
// distinct from zero in SQLite and JSON, including backups from older builds.
const fields = new Set([
  'weight',
  'reps',
  'rir',
  'targetRir',
  'target',
  'targetWeight',
  'targetRpe',
  'rpe',
])
export function encodeData(data: Data) {
  return JSON.stringify(data, (key, value) =>
    fields.has(key) && value === '' ? null : value,
  )
}
export function decodeData(json: string) {
  return JSON.parse(json, (key, value) =>
    fields.has(key) && value === null ? '' : value,
  )
}
