import catalog from './exercises.json'

export type Exercise = {
  id: string
  name: string
  primaryMuscles: string[]
  secondaryMuscles: string[]
  equipment: string | null
  instructions: string[]
  level: string
  mechanic: string | null
}
export type Lift = {
  targetWeight?: string
  rpe?: string
  targetRpe?: string
  tempo?: string
  tags?: string
  suggestion?: string
  loggedAt?: number
  side?: 'Left' | 'Right' | 'Both' | 'Alternating'
  note?: string
  perHand?: boolean
  weight: string
  target?: string
  targetRir?: string
  reps: string
  done: boolean
  kind: string
  failure: boolean
  rir: string
  skip: boolean
  rest?: number
}
export type Item = {
  exerciseName?: string
  id: string
  exercise: string
  sets: Lift[]
  note: string
  rest?: number
  group: string
  mode: 'weight' | 'body' | 'assisted' | 'time' | 'distance'
}
export type Workout = {
  restWasPaused?: boolean
  hold?: { itemId: string; index: number; started: number; target: number }
  pausedAt?: number
  pausedMs?: number
  id: string
  name: string
  started: number
  ended: number
  items: Item[]
  note: string
  folder: string
  days?: number[]
  pin: boolean
  archived: boolean
  source?: string
  gym?: string
  rating?: number
  timer?: { until: number; paused?: number; total: number }
}
export type Data = {
  music?: 'Spotify' | 'Apple Music' | 'Off'
  playlist?: string
  autoCollapse?: boolean
  autoRest?: boolean
  focusMode?: boolean
  previousRoutine?: boolean
  haptics?: boolean
  aliases?: Record<string, string>
  recent?: string[]
  setup?: Record<string, string>
  unit: string
  rest: number
  step: number
  awake: boolean
  alerts: boolean
  effort: boolean
  perHand: boolean
  gyms: { name: string; bar: number; plates: number[] }[]
  schedule: string[]
  routines: Workout[]
  logs: Workout[]
  trash: Workout[]
  active?: Workout
  draft?: Workout
  custom: Exercise[]
  favorites: string[]
  notes: Record<string, string>
  pins: string[]
  increase: number
}
export const exercises: Exercise[] = catalog
export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2)
export const lift = (): Lift => ({
  weight: '',
  reps: '',
  targetRir: '2',
  kind: 'Working',
  done: false,
  failure: false,
  rir: '',
  skip: false,
})
export const blank = (name = 'New routine'): Workout => ({
  id: uid(),
  name,
  started: 0,
  ended: 0,
  items: [],
  note: '',
  folder: '',
  pin: false,
  archived: false,
})
export function togglePause(w: Workout, now: number): Workout {
  const timer = w.timer
  if (w.pausedAt !== undefined) {
    return {
      ...w,
      pausedAt: undefined,
      pausedMs: (w.pausedMs ?? 0) + Math.max(0, now - w.pausedAt),
      restWasPaused: undefined,
      timer:
        timer && !w.restWasPaused
          ? {
              ...timer,
              until: now + (timer.paused ?? 0) * 1000,
              paused: undefined,
            }
          : timer,
    }
  }
  return {
    ...w,
    pausedAt: now,
    restWasPaused: timer?.paused !== undefined,
    timer: timer
      ? {
          ...timer,
          paused: timer.paused ?? Math.max(0, (timer.until - now) / 1000),
        }
      : undefined,
  }
}
export function item(ex: Exercise, rest?: number): Item {
  return {
    id: uid(),
    exercise: ex.id,
    exerciseName: ex.name,
    rest,
    note: '',
    group: '',
    mode: ex.equipment === 'body only' ? 'body' : 'weight',
    sets: [lift(), lift(), lift()],
  }
}
export function template(w: Workout, name = w.name): Workout {
  return {
    ...blank(name),
    folder: w.folder,
    note: w.note,
    items: w.items.map((i) => ({
      ...i,
      id: uid(),
      sets: i.sets.map((s) => ({
        ...s,
        suggestion: undefined,
        loggedAt: undefined,
        reps: s.target ?? s.reps,
        weight: s.targetWeight ?? s.weight,
        targetWeight: undefined,
        target: undefined,
        rir: '',
        rpe: undefined,
        done: false,
        skip: false,
        failure: false,
      })),
    })),
  }
}
export function initial(): Data {
  const routines = [
    [
      'Full body',
      'Barbell Squat',
      'Barbell Bench Press - Medium Grip',
      'Bent Over Barbell Row',
    ],
    [
      'Push',
      'Dumbbell Bench Press',
      'Dumbbell Shoulder Press',
      'Triceps Pushdown',
    ],
    ['Pull', 'Pullups', 'Seated Cable Rows', 'Dumbbell Bicep Curl'],
    [
      'Legs',
      'Barbell Squat',
      'Romanian Deadlift',
      'Leg Press',
      'Standing Calf Raises',
    ],
  ].map(([name, ...names]) => ({
    ...blank(name),
    items: names.flatMap((n) => {
      const ex = exercises.find((e) => e.name === n)
      return ex ? [item(ex, 90)] : []
    }),
  }))
  return {
    unit: 'kg',
    rest: 90,
    step: 2.5,
    awake: true,
    alerts: true,
    effort: false,
    perHand: true,
    gyms: [],
    schedule: Array(7).fill(''),
    routines,
    logs: [],
    trash: [],
    custom: [],
    favorites: [],
    notes: {},
    pins: [],
    increase: 2.5,
  }
}
export function clock(seconds: number) {
  const t = Math.max(0, Math.ceil(seconds))
  return [Math.floor(t / 60), t % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')
}
export const factor = (unit: string) => (unit === 'lb' ? 2.2046226218 : 1)
export const display = (value: string, unit: string) =>
  value && unit === 'lb'
    ? String(Math.round(Number(value) * factor(unit) * 100) / 100)
    : value
export function resultText(s: Lift, i: Item, unit: string) {
  const timed = i.mode === 'time' || i.mode === 'distance'
  const load =
    s.weight !== '' && i.mode !== 'body' && i.mode !== 'time'
      ? i.mode === 'distance'
        ? s.weight + ' km'
        : display(s.weight, unit) + ' ' + unit
      : ''
  const reps =
    s.reps !== '' ? (timed ? clock(Number(s.reps)) : s.reps + ' reps') : ''
  return [load, reps].filter(Boolean).join(' × ') || 'Completed'
}
export function previous(logs: Workout[], i: Item, index: number) {
  const last = logs
    .flatMap((w) => w.items)
    .find(
      (x) =>
        x.exercise === i.exercise &&
        x.mode === i.mode &&
        x.sets.some((s) => s.done),
    )
  const kind = i.sets[index]?.kind
  const ordinal = i.sets.slice(0, index).filter((s) => s.kind === kind).length
  return last?.sets.filter((s) => s.kind === kind)[ordinal]
}
export function start(w: Workout, logs: Workout[], increase: number): Workout {
  const compatible = logs.filter((l) => l.gym === w.gym)
  return {
    ...template(w),
    source: w.id,
    started: Date.now(),
    gym: w.gym,
    items: w.items.map((i) => ({
      ...i,
      sets: i.sets.map((s, index) => {
        const prev = previous(compatible, i, index)

        const advance =
          increase > 0 &&
          i.mode === 'weight' &&
          s.kind === 'Working' &&
          i.sets.every((set, k) => {
            if (set.kind !== 'Working') return true
            const prior = previous(compatible, i, k)
            if (!prior?.done || prior.failure || !Number(prior.weight))
              return false
            const effortMet =
              prior.rir !== '' &&
              set.targetRir !== '' &&
              Number(prior.rir) >= Number(set.targetRir ?? 2)
            return set.reps
              ? Number(prior.reps) >= Number(set.reps.split('-').pop()) &&
                  (set.targetRir === '' || effortMet)
              : effortMet
          })
        return {
          ...s,
          done: false,
          skip: false,
          failure: false,
          rir: '',
          rpe: undefined,
          targetWeight: s.targetWeight ?? s.weight,
          weight: '',
          suggestion:
            prev?.done && advance
              ? String(Number(prev.weight) + increase)
              : undefined,
          target: s.target ?? s.reps,
          targetRir: s.targetRir ?? '2',
          reps: '',
        }
      }),
    })),
  }
}

export function elapsed(w: Workout, now = Date.now()) {
  return Math.max(
    0,
    (w.ended || w.pausedAt || now) - w.started - (w.pausedMs ?? 0),
  )
}

export function records(w: Workout, logs: Workout[]) {
  const best = new Map<string, number>()
  const result = new Map<string, string>()
  for (const session of [...logs, w]) {
    for (const item of session.items) {
      for (const s of item.sets) {
        if (
          !s.done ||
          s.kind === 'Warm-up' ||
          s.kind === 'Eccentric' ||
          !Number(s.reps)
        )
          continue
        const weighted = item.mode === 'weight' && Number(s.weight) > 0
        if (item.mode === 'weight' && !weighted) continue
        const value = weighted ? Number(s.weight) : Number(s.reps)
        const key = JSON.stringify([
          item.exercise,
          item.mode,
          s.side ?? 'Both',
          !!s.perHand,
          weighted,
        ])
        const prior = best.get(key)
        if (prior === undefined || value > prior) {
          if (session === w && prior !== undefined)
            result.set(
              item.id,
              weighted
                ? 'Weight PR'
                : item.mode === 'time' || item.mode === 'distance'
                  ? 'Time PR'
                  : 'Rep PR',
            )
          if (session !== w) best.set(key, value)
        }
      }
    }
  }
  return result
}

export function fillDown(sets: Lift[], index: number) {
  const source = sets[index]!
  return sets.map((s, k) =>
    k <= index || s.done || s.skip
      ? s
      : {
          ...s,
          weight: source.weight,
          reps: source.reps,
          targetRir: source.targetRir,
        },
  )
}

export function nextSet(w: Workout) {
  const pending = (s: Lift) => !s.done && !s.skip
  for (const item of w.items) {
    const index = item.sets.findIndex(pending)
    if (index < 0) continue
    if (!item.group) return { item, index }
    const group = w.items.filter((i) => i.group === item.group)
    for (let n = 0; n <= index; n++) {
      const next = group.find((i) => i.sets[n] && pending(i.sets[n]!))
      if (next) return { item: next, index: n }
    }
  }
  return undefined
}

export function swapExercise(i: Item, ex: Exercise) {
  return {
    ...i,
    exercise: ex.id,
    exerciseName: ex.name,
    mode: item(ex, i.rest).mode,
    sets: i.sets.map((s) => ({
      ...s,
      weight: '',
      targetWeight: undefined,
      suggestion: undefined,
      loggedAt: undefined,
      rpe: undefined,
      done: false,
      skip: false,
      rir: '',
      failure: false,
      perHand: undefined,
    })),
  }
}

export const weekdays = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
]
export const weekOrder = [1, 2, 3, 4, 5, 6, 0]

export function assignedDays(w: Workout, schedule: string[]) {
  return w.days ?? weekOrder.filter((day) => schedule[day] === w.id)
}

export function assignRoutine(w: Workout, schedule: string[]) {
  const days = assignedDays(w, schedule)
  return schedule.map((id, day) =>
    days.includes(day) ? w.id : id === w.id ? '' : id,
  )
}
