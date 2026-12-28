import React from 'react'
import { Alert } from 'react-native'
import { File, Paths } from 'expo-file-system'
import * as Sharing from 'expo-sharing'
import * as Picker from 'expo-document-picker'
import { z } from 'zod'
import { decodeData, encodeData } from './storage'
import { Data, exercises, template } from './model'
import { Button, Card, Heading, Label } from './ui'

const s = z.string(),
  n = z.number(),
  b = z.boolean()
const set = z.object({
  targetWeight: s.optional(),
  rpe: s.optional(),
  targetRpe: s.optional(),
  tempo: s.optional(),
  tags: s.optional(),
  suggestion: s.optional(),
  loggedAt: n.optional(),
  side: z.enum(['Left', 'Right', 'Both', 'Alternating']).optional(),
  note: s.optional(),
  perHand: b.optional(),
  reps: s,
  target: s.optional(),
  targetRir: s.optional(),
  weight: s,
  done: b,
  skip: b,
  kind: s,
  failure: b,
  rir: s,
  rest: n.optional(),
})
const entry = z.object({
  exerciseName: s.optional(),
  id: s,
  exercise: s,
  mode: z.enum(['body', 'weight', 'assisted', 'time', 'distance']),
  group: s,
  note: s,
  rest: n.optional(),
  sets: z.array(set),
})
const workout = z.object({
  restWasPaused: b.optional(),
  hold: z.object({ itemId: s, index: n, started: n, target: n }).optional(),
  pausedAt: n.optional(),
  pausedMs: n.optional(),
  id: s,
  name: s,
  started: n,
  ended: n,
  items: z.array(entry),
  note: s,
  folder: s,
  days: z.array(n.int().min(0).max(6)).optional(),
  pin: b,
  archived: b,
  source: s.optional(),
  gym: s.optional(),
  rating: n.optional(),
  timer: z.object({ until: n, total: n, paused: n.optional() }).optional(),
})
const custom = z.object({
  id: s,
  name: s,
  primaryMuscles: z.array(s),
  secondaryMuscles: z.array(s),
  equipment: s.nullable(),
  instructions: z.array(s),
  level: s,
  mechanic: s.nullable(),
})
const backup = z.object({
  music: z.enum(['Spotify', 'Apple Music', 'Off']).optional(),
  playlist: s.optional(),
  autoCollapse: b.optional(),
  autoRest: b.optional(),
  focusMode: b.optional(),
  previousRoutine: b.optional(),
  haptics: b.optional(),
  aliases: z.record(s, s).optional(),
  recent: z.array(s).optional(),
  setup: z.record(s, s).optional(),
  unit: z.enum(['kg', 'lb']),
  rest: n,
  step: n,
  awake: b,
  alerts: b,
  effort: b,
  perHand: b,
  gyms: z.array(z.object({ name: s, bar: n, plates: z.array(n) })),
  schedule: z.array(s).length(7),
  routines: z.array(workout),
  logs: z.array(workout),
  trash: z.array(workout),
  active: workout.optional(),
  draft: workout.optional(),
  custom: z.array(custom),
  favorites: z.array(s),
  notes: z.record(s, s),
  pins: z.array(s),
  increase: n,
})
async function share(name: string, contents: string) {
  try {
    const file = new File(Paths.cache, name)
    file.create({ overwrite: true })
    file.write(contents)
    await Sharing.shareAsync(file.uri)
  } catch {
    Alert.alert('Could not export file')
  }
}
export function shareRoutine(data: Data, w: Data['routines'][number]) {
  const routine = {
    ...w,
    note: '',
    items: w.items.map((i) => ({
      ...i,
      note: '',
      sets: i.sets.map((s) => ({
        ...s,
        weight: '',
        targetWeight: undefined,
        rpe: undefined,
        note: '',
        rir: '',
        suggestion: undefined,
        loggedAt: undefined,
      })),
    })),
  }
  void share(
    'Routine.json',
    JSON.stringify({
      routine,
      custom: data.custom.filter((e) =>
        w.items.some((i) => i.exercise === e.id),
      ),
    }),
  )
}
export default function Transfers({
  data,
  save,
}: {
  data: Data
  save: (patch: Partial<Data>) => void
}) {
  function csv() {
    const rows = [
      [
        'Date',
        'Workout',
        'Exercise',
        'Mode',
        'Set type',
        'Weight kg or distance km',
        'Reps or seconds',
        'Failure',
        'RIR',
        'RPE',
        'Tempo',
        'Tags',
      ],
    ]
    for (const w of data.logs)
      for (const i of w.items)
        for (const set of i.sets)
          if (set.done)
            rows.push([
              new Date(w.started).toISOString(),
              w.name,
              i.exerciseName ??
                [...exercises, ...data.custom].find((e) => e.id === i.exercise)
                  ?.name ??
                i.exercise,
              i.mode,
              set.kind,
              set.weight,
              set.reps,
              String(set.failure),
              set.rir,
              set.rpe ?? '',
              set.tempo ?? '',
              set.tags ?? '',
            ])
    void share(
      'History.csv',
      rows
        .map((row) =>
          row
            .map(
              (v) =>
                '"' +
                (/^[=+@-]/.test(v) ? "'" : '') +
                v.replaceAll('"', '""') +
                '"',
            )
            .join(','),
        )
        .join('\r\n'),
    )
  }
  async function restore() {
    try {
      const file = await Picker.getDocumentAsync({ type: 'application/json' })
      if (file.canceled) return
      const raw = decodeData(await new File(file.assets[0]!.uri).text())
      if (raw.routine) {
        const r = workout.parse(raw.routine)
        const additions = z
          .array(custom)
          .parse(raw.custom)
          .filter((e) => !data.custom.some((c) => c.id === e.id))
        if (
          !r.items.every((i) =>
            [...exercises, ...data.custom, ...additions].some(
              (e) => e.id === i.exercise,
            ),
          )
        )
          throw Error()
        const copy = template(r)
        Alert.alert(
          'Import routine?',
          r.name +
            ' · ' +
            r.items.length +
            ' exercises' +
            (data.routines.some((x) => x.id === r.id)
              ? ' · already in your library'
              : ''),
          [
            { text: 'Cancel' },
            {
              text: 'Add copy',
              onPress: () =>
                save({
                  routines: [copy, ...data.routines],
                  custom: [...data.custom, ...additions],
                }),
            },
          ],
        )
        return
      }
      const value = backup.parse(raw)
      Alert.alert(
        'Replace local data?',
        value.logs.length +
          ' workouts and ' +
          value.routines.length +
          ' routines. This replaces your current workouts, drafts and settings.',
        [
          { text: 'Cancel' },
          {
            text: 'Restore',
            style: 'destructive',
            onPress: () =>
              save({ active: undefined, draft: undefined, ...value }),
          },
        ],
      )
    } catch {
      Alert.alert(
        'Unable to import',
        'Choose a GymPioneer backup or routine file.',
      )
    }
  }
  return (
    <Card>
      <Heading>Data and sharing</Heading>
      <Label>Backups contain your personal workout data.</Label>
      <Button label="Export history CSV" onPress={csv} />
      <Button
        label="Share backup"
        onPress={() => void share('GymPioneer.json', encodeData(data))}
      />
      <Button label="Import routine or backup" onPress={() => void restore()} />
    </Card>
  )
}
