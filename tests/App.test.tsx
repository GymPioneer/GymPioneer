import React from 'react'
import { act, create, ReactTestRenderer } from 'react-test-renderer'
import Storage from 'expo-sqlite/kv-store'
import App from '../src/App'
import { encodeData, decodeData } from '../src/storage'
import { musicUrl } from '../src/Music'
import { Button } from '../src/ui'
import { suggestedRoutine } from '../src/Train'
import {
  initial,
  togglePause,
  resultText,
  previous,
  start,
  nextSet,
  fillDown,
  swapExercise,
  exercises,
  elapsed,
  records,
} from '../src/model'

jest.mock('expo-sqlite/kv-store', () => {
  let value: string | null = null
  return {
    getItemSync: () => value,
    setItemSync: (_: string, v: string) => {
      value = v
    },
  }
})
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: 'View',
  SafeAreaView: 'View',
}))
jest.mock('expo-font', () => ({ useFonts: () => [true] }))
jest.mock('lucide-react-native', () => ({
  Dumbbell: 'View',
  LayoutDashboard: 'View',
  Apple: 'View',
  Settings2: 'View',
  Music2: 'View',
  Activity: 'View',
  CalendarDays: 'View',
  ChevronRight: 'View',
  Check: 'View',
}))
jest.mock('expo-keep-awake', () => ({ useKeepAwake: jest.fn() }))
jest.mock('@expo/vector-icons/Ionicons', () => () => null)
jest.mock('expo-sharing', () => ({}))
jest.mock('expo-document-picker', () => ({}))
jest.mock('expo-file-system', () => ({}))

test('shows the source link in Tools', async () => {
  let root!: ReactTestRenderer
  await act(async () => {
    root = create(<App />)
  })
  await act(async () => {
    root.root
      .findAllByProps({ accessibilityLabel: 'Settings' })[0]!
      .props.onPress()
  })
  expect(JSON.stringify(root.toJSON())).toContain('Source on GitHub')
  await act(async () => root.unmount())
})

test('starts and restores a workout after relaunch', async () => {
  let root: ReactTestRenderer
  const mount = async () => {
    await act(async () => {
      root = create(<App />)
    })
  }
  const tap = async (label: string) => {
    await act(async () => {
      root.root
        .findAllByProps({ accessibilityLabel: label })[0]!
        .props.onPress()
    })
  }
  await mount()
  await tap('Start workout')
  expect(
    root!.root
      .findAllByType(Button)
      .filter((b) => b.props.label === 'Complete set'),
  ).toHaveLength(1)
  await tap('All sets')
  expect(
    root!.root
      .findAllByType(Button)
      .filter((b) => b.props.label === 'Complete set').length,
  ).toBeGreaterThan(1)
  await tap('Focus')
  await tap('Complete set')

  await tap('Pause session')
  await tap('Back')
  await act(async () => root.unmount())
  await mount()
  await tap('Nutrition')
  expect(JSON.stringify(root!.toJSON())).toContain(
    'Nutrition tracking is in development',
  )
  await tap('Dashboard')
  await tap('Resume workout')
  const active = decodeData(Storage.getItemSync('gympioneer.v1')!).active
  expect(active.items[0].sets[0]).toMatchObject({
    done: true,
    reps: '',
    weight: '',
  })
  expect(active.pausedAt).toBeUndefined()
  expect(active.timer.paused).toBeUndefined()
  expect(active.timer.until).toBeGreaterThan(Date.now())
  expect(
    root!.root
      .findAllByType(Button)
      .filter((b) => b.props.label === 'Complete set').length,
  ).toBeGreaterThan(0)
  await act(async () => root.unmount())
})
test('previous sets match by type and remain independent of routine edits', () => {
  const r = initial().routines[0]!
  const log = start(r, [], 0)
  const i = log.items[0]!
  i.sets[0]!.kind = 'Warm-up'
  i.sets[1]!.done = true
  i.sets[1]!.weight = '40'
  expect(previous([log], r.items[0]!, 0)?.weight).toBe('40')
  expect(r.items[0]!.sets[0]!.weight).toBe('')
})
test('saves a recurring workout with optional reps and individual RIR targets', async () => {
  let root: ReactTestRenderer
  await act(async () => {
    root = create(<App />)
  })
  const tap = async (label: string) => {
    await act(async () =>
      root.root
        .findAllByProps({ accessibilityLabel: label })[0]!
        .props.onPress(),
    )
  }
  await tap('My routines')
  await tap('Create routine')
  await tap('Schedule and folder')
  await tap('Monday')
  await tap('Thursday')
  await tap('Add exercise')
  await tap('Select 3/4 Sit-Up')
  await act(async () =>
    root.root
      .findAllByProps({ accessibilityLabel: 'Target RIR for set 1' })[0]!
      .props.onChangeText('0'),
  )
  await tap('Save to calendar')
  const data = decodeData(Storage.getItemSync('gympioneer.v1')!)
  expect(data.schedule[1]).toBe(data.routines[0].id)
  expect(data.schedule[4]).toBe(data.routines[0].id)
  const session = start(data.routines[0], [], 2.5)
  expect(session.items[0]!.sets[0]).toMatchObject({
    reps: '',
    targetRir: '0',
    rir: '',
  })
  expect(session.items[0]!.sets[1]!.targetRir).toBe('2')
  await act(async () => root.unmount())
})

test('superset focus advances by round and fill-down preserves completed sets', () => {
  const w = initial().routines[0]!
  const [a, b] = w.items
  a!.group = b!.group = 'A'
  a!.sets[0]!.done = true
  expect(nextSet(w)?.item.id).toBe(b!.id)
  b!.sets[0]!.done = true
  expect(nextSet(w)?.index).toBe(1)
  a!.sets[1]!.weight = '50'
  a!.sets[2]!.skip = true
  expect(fillDown(a!.sets, 1)[2]!.weight).toBe('')
  a!.sets[2]!.skip = false
  expect(fillDown(a!.sets, 1)[2]!.weight).toBe('50')
})
test('exercise swaps preserve programming without carrying over logged load', () => {
  const i = initial().routines[0]!.items[0]!
  i.note = 'Slow tempo'
  i.sets[0]!.weight = '80'
  i.sets[0]!.done = true
  const swapped = swapExercise(i, exercises[0]!)
  expect(swapped.note).toBe(i.note)
  expect(swapped.sets[0]).toMatchObject({
    done: false,
    weight: '',
    targetRir: '2',
  })
})
test('RIR suggestions require logged effort and only apply after acceptance', () => {
  const w = initial().routines[0]!
  const prior = start(w, [], 0)
  const i = prior.items[0]!
  for (const s of i.sets)
    Object.assign(s, { weight: '60', done: true, reps: '8', rir: '2' })
  const active = start(w, [prior], 2.5)
  expect(active.items[0]!.sets[0]).toMatchObject({
    weight: '',
    suggestion: '62.5',
  })
  i.sets[1]!.rir = '1'
  expect(start(w, [prior], 2.5).items[0]!.sets[0]!.suggestion).toBeUndefined()
  active.items[0]!.sets[0]!.reps = '8'
  active.items[0]!.sets[0]!.weight = '65'
  active.items[0]!.sets[0]!.done = true
  expect(records(active, [prior]).get(i.id)).toBe('Weight PR')
  expect(
    elapsed({ ...active, started: 1000, pausedAt: 12000, pausedMs: 1000 }),
  ).toBe(10000)
})

test('uses the next workout in the same folder unless the day is scheduled', () => {
  const data = initial()
  const [upper, lower, other] = data.routines
  upper!.folder = lower!.folder = 'Upper lower'
  data.logs = [start(upper!, [], 0)]
  expect(suggestedRoutine(data, 1)?.id).toBe(lower!.id)
  data.schedule[1] = other!.id
  expect(suggestedRoutine(data, 1)?.id).toBe(other!.id)
})

test('pause and resume preserve manually paused rest and elapsed time', () => {
  const w = start(initial().routines[0]!, [], 0)
  w.started = 1000
  w.timer = { total: 90, until: 91000, paused: 40 }
  const paused = togglePause(w, 11000)
  const resumed = togglePause(paused, 31000)
  expect(resumed.timer?.paused).toBe(40)
  expect(elapsed(resumed, 31000)).toBe(10000)
})
test('unlogged targets stay separate and zero remains a valid measurement', () => {
  const routine = initial().routines[0]!
  const set = routine.items[0]!.sets[0]!
  Object.assign(set, { weight: '80', reps: '8-10', targetRir: '' })
  const active = start(routine, [], 0)
  const i = active.items[0]!
  const result = i.sets[0]!
  expect(result).toMatchObject({
    weight: '',
    reps: '',
    targetWeight: '80',
    target: '8-10',
    targetRir: '',
  })
  expect(resultText(result, i, 'kg')).toBe('Completed')
  expect(resultText({ ...result, reps: '0', weight: '0' }, i, 'kg')).toBe(
    '0 kg × 0 reps',
  )
})
test('music shortcut only accepts links for the chosen app', () => {
  expect(musicUrl({ music: 'Off' })).toBeUndefined()
  expect(
    musicUrl({
      music: 'Spotify',
      playlist: 'https://open.spotify.com/playlist/test',
    }),
  ).toBe('https://open.spotify.com/playlist/test')
  expect(
    musicUrl({
      music: 'Apple Music',
      playlist: 'https://open.spotify.com/playlist/test',
    }),
  ).toBeUndefined()
})

test('missing measurements round-trip as null while explicit zeros survive', () => {
  const data = initial()
  const set = data.routines[0]!.items[0]!.sets[0]!
  set.targetRir = '0'
  const encoded = encodeData(data)
  expect(JSON.parse(encoded).routines[0].items[0].sets[0]).toMatchObject({
    weight: null,
    reps: null,
    targetRir: '0',
  })
  expect(decodeData(encoded)).toEqual(data)
})
