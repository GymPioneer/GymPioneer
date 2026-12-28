import { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import {
  factor,
  resultText,
  elapsed,
  clock,
  type Workout,
  type Exercise,
  type Item,
  type Lift,
} from './model'
import { accent, muted, panel } from './ui'

type Props = {
  routines: Workout[]
  schedule: string[]
  logs: Workout[]
  exercises: Exercise[]
  unit: string
  pins: string[]
  onPins: (pins: string[]) => void
}

type SetResult = Lift & { mode: Item['mode'] }
type Metric =
  | 'Volume'
  | 'Sets'
  | 'Workouts'
  | 'Minutes'
  | 'Top weight'
  | 'Distance'
  | 'Time'
  | 'Reps'

const day = (time: number) =>
  new Date(time).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
const fullDate = (time: number) => new Date(time).toLocaleDateString()
const format = (value: number) =>
  value.toLocaleString(undefined, { maximumFractionDigits: 1 })
const volume = (sets: SetResult[]) =>
  sets.reduce(
    (sum, set) =>
      sum +
      (set.mode === 'weight'
        ? Number(set.weight) * Number(set.reps) * (set.perHand ? 2 : 1)
        : 0),
    0,
  )
const topWeight = (sets: SetResult[]) =>
  sets.reduce(
    (max, set) =>
      set.mode === 'weight' ? Math.max(max, Number(set.weight)) : max,
    0,
  )
const timed = (set: SetResult) => set.mode === 'time' || set.mode === 'distance'
const reps = (sets: SetResult[]) =>
  sets.reduce((sum, set) => sum + (timed(set) ? 0 : Number(set.reps)), 0)
const time = (sets: SetResult[]) =>
  sets.reduce((sum, set) => sum + (timed(set) ? Number(set.reps) : 0), 0)
const distance = (sets: SetResult[]) =>
  sets.reduce(
    (sum, set) => sum + (set.mode === 'distance' ? Number(set.weight) : 0),
    0,
  )

function weekStart(weeksAgo: number) {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7) - weeksAgo * 7)
  return date.getTime()
}

function Chip({
  text,
  active,
  onPress,
}: {
  text: string
  active: boolean
  onPress: () => void
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.chip, active && styles.selected]}
    >
      <Text style={[styles.label, active && styles.selectedLabel]}>{text}</Text>
    </Pressable>
  )
}

export function Progress({
  logs,
  exercises,
  unit,
  pins,
  onPins,
  routines,
  schedule,
}: Props) {
  const [selected, setSelected] = useState('')
  const [metric, setMetric] = useState<Metric>('Volume')
  const [warmups, setWarmups] = useState(false)
  const [secondary, setSecondary] = useState(false)
  const [comparison, setComparison] = useState('')
  const [expanded, setExpanded] = useState(false)
  const [focus, setFocus] = useState<number | null>(null)
  const weight = (kg: number) => format(kg * factor(unit)) + ' ' + unit
  const library = new Map(exercises.map((exercise) => [exercise.id, exercise]))
  const sessions = [...logs].sort((a, b) => b.started - a.started)
  const loggedIds = Array.from(
    new Set(
      sessions.flatMap((log) =>
        log.items
          .filter((item) => item.sets.some((set) => set.done))
          .map((item) => item.exercise),
      ),
    ),
  )
  const choices = [
    ...pins.filter((id) => loggedIds.includes(id)),
    ...loggedIds.filter((id) => !pins.includes(id)),
  ]
  const name = (id: string) => library.get(id)?.name ?? id
  const include = (set: Lift) =>
    set.done && (warmups || !/^warm/i.test(set.kind))
  const history = sessions
    .map((log) => {
      const items = log.items.filter(
        (item) => !selected || item.exercise === selected,
      )
      return {
        log,
        items,
        sets: items.flatMap((item) =>
          item.sets.filter(include).map((set) => ({ ...set, mode: item.mode })),
        ),
      }
    })
    .filter((entry) => !selected || entry.sets.length)
  const allSets = history.flatMap((entry) => entry.sets)
  const metrics: Metric[] = []
  if (
    allSets.some(
      (set) => set.mode === 'weight' && set.weight !== '' && set.reps !== '',
    )
  )
    metrics.push('Volume')
  if (
    selected &&
    allSets.some((set) => set.mode === 'weight' && set.weight !== '')
  )
    metrics.push('Top weight')
  if (allSets.some((set) => !timed(set) && set.reps !== ''))
    metrics.push('Reps')
  if (allSets.some((set) => timed(set) && set.reps !== '')) metrics.push('Time')
  if (allSets.some((set) => set.mode === 'distance' && set.weight !== ''))
    metrics.push('Distance')
  metrics.push('Sets', 'Workouts')
  if (!selected) metrics.push('Minutes')
  const activeMetric = metrics.includes(metric) ? metric : metrics[0]!
  const renderValue = (label: Metric, value: number) => {
    if (label === 'Time') return clock(value)
    if (label === 'Volume' || label === 'Top weight') return weight(value)
    if (label === 'Distance') return format(value) + ' km'
    return format(value)
  }
  const measure = (entries: typeof history, label = activeMetric) => {
    const sets = entries.flatMap((entry) => entry.sets)
    switch (label) {
      case 'Time':
        return time(sets)
      case 'Distance':
        return distance(sets)
      case 'Reps':
        return reps(sets)
      case 'Sets':
        return sets.length
      case 'Workouts':
        return entries.length
      case 'Minutes':
        return entries.reduce(
          (sum, entry) => sum + elapsed(entry.log) / 60000,
          0,
        )
      case 'Top weight':
        return topWeight(sets)
      case 'Volume':
        return volume(sets)
    }
  }
  const weeks = Array.from({ length: 8 }, (_, index) => {
    const start = weekStart(7 - index)
    const end = weekStart(6 - index)
    return {
      start,
      value: measure(
        history.filter(
          (entry) => entry.log.started >= start && entry.log.started < end,
        ),
      ),
    }
  })
  const peak = Math.max(1, ...weeks.map((week) => week.value))
  const current = weeks[focus ?? 7]!
  const muscles = new Map<string, number>()
  for (const entry of history) {
    if (entry.log.started < weekStart(0) || entry.log.started >= weekStart(-1))
      continue
    for (const item of entry.items) {
      const exercise = library.get(item.exercise)
      const count = item.sets.filter(include).length
      if (!exercise || !count) continue
      const groups = new Set([
        ...exercise.primaryMuscles,
        ...(secondary ? exercise.secondaryMuscles : []),
      ])
      for (const group of groups)
        muscles.set(group, (muscles.get(group) ?? 0) + count)
    }
  }
  const planned = new Map<string, number>()
  for (const id of schedule) {
    const routine = routines.find((r) => r.id === id && !r.archived)
    for (const item of routine?.items ?? []) {
      const exercise = library.get(item.exercise)
      if (!exercise || item.mode === 'time' || item.mode === 'distance')
        continue
      const groups = new Set([
        ...exercise.primaryMuscles,
        ...(secondary ? exercise.secondaryMuscles : []),
      ])
      const total = item.sets.filter(
        (s) => !s.skip && (warmups || s.kind !== 'Warm-up'),
      ).length
      for (const group of groups)
        planned.set(group, (planned.get(group) ?? 0) + total)
    }
  }
  const rankings = [...new Set([...muscles.keys(), ...planned.keys()])]
    .map((group) => [group, muscles.get(group) ?? 0] as const)
    .sort((a, b) => b[1] - a[1])
  const maxSets = Math.max(1, ...muscles.values(), ...planned.values())
  const last = history[0]
  const baseline =
    history.slice(1).find((entry) => entry.log.id === comparison) ?? history[1]
  const record = topWeight(allSets)
  const bestReps = allSets.reduce(
    (max, set) => (timed(set) ? max : Math.max(max, Number(set.reps))),
    0,
  )
  const longest = allSets.reduce(
    (max, set) => (timed(set) ? Math.max(max, Number(set.reps)) : max),
    0,
  )
  const farthest = allSets.reduce(
    (max, set) =>
      set.mode === 'distance' ? Math.max(max, Number(set.weight)) : max,
    0,
  )
  const estimate = allSets.reduce((max, set) => {
    const reps = Number(set.reps)
    if (
      set.mode !== 'weight' ||
      reps < 1 ||
      reps > 10 ||
      set.kind === 'Eccentric' ||
      set.side === 'Alternating'
    )
      return max
    return Math.max(max, Number(set.weight) * (reps === 1 ? 1 : 1 + reps / 30))
  }, 0)

  if (!sessions.length && !planned.size)
    return (
      <View style={styles.card}>
        <Ionicons name="stats-chart" size={30} color={accent} />
        <Text style={styles.title}>Your first workout starts the chart</Text>
        <Text style={styles.muted}>
          Complete a workout to see weekly trends, muscle groups and personal
          records here.
        </Text>
      </View>
    )

  return (
    <View style={styles.stack}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {['', ...choices].map((id) => (
          <Chip
            key={id}
            text={
              id ? (pins.includes(id) ? '★ ' : '') + name(id) : 'All exercises'
            }
            active={id === selected}
            onPress={() => {
              setSelected(id)
              setMetric('Volume')
              setComparison('')
              setExpanded(false)
              setFocus(null)
            }}
          />
        ))}
      </ScrollView>
      <View style={styles.between}>
        <Chip
          text="Include warm-ups"
          active={warmups}
          onPress={() => setWarmups(!warmups)}
        />
        {selected !== '' && (
          <Chip
            text={pins.includes(selected) ? '★ Pinned' : '☆ Pin'}
            active={pins.includes(selected)}
            onPress={() =>
              onPins(
                pins.includes(selected)
                  ? pins.filter((id) => id !== selected)
                  : [selected, ...pins],
              )
            }
          />
        )}
      </View>
      <View style={styles.card}>
        <View style={styles.wrap}>
          {metrics.map((option) => (
            <Chip
              key={option}
              text={option}
              active={option === activeMetric}
              onPress={() => setMetric(option)}
            />
          ))}
        </View>
        <View style={styles.between}>
          <Text style={styles.value}>
            {renderValue(activeMetric, current.value)}
          </Text>
          <Text style={styles.muted}>
            {focus === null || focus === 7
              ? 'This week'
              : 'Week of ' + day(current.start)}
          </Text>
        </View>
        <View style={styles.chart}>
          {weeks.map((week, index) => (
            <Pressable
              key={week.start}
              onPress={() => setFocus(index)}
              style={styles.barColumn}
              accessibilityRole="button"
              accessibilityLabel={
                'Week of ' +
                day(week.start) +
                ', ' +
                activeMetric +
                ' ' +
                renderValue(activeMetric, week.value)
              }
            >
              <View
                style={[
                  styles.bar,
                  {
                    height: 4 + (96 * week.value) / peak,
                    backgroundColor: current === week ? accent : '#85505a',
                  },
                ]}
              />
              <Text style={styles.tick}>{new Date(week.start).getDate()}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.muted}>Last 8 weeks · Tap a week to inspect</Text>
      </View>
      {!last && (
        <Text style={styles.muted}>
          Include warm-ups to see your logged sets.
        </Text>
      )}
      {selected !== '' && last && (
        <View style={styles.card}>
          <Text style={styles.title}>Personal records</Text>
          {record > 0 && (
            <View style={styles.between}>
              <Text style={styles.muted}>Heaviest lift</Text>
              <Text style={styles.label}>{weight(record)}</Text>
            </View>
          )}
          {bestReps > 0 && (
            <View style={styles.between}>
              <Text style={styles.muted}>Most reps in a set</Text>
              <Text style={styles.label}>{format(bestReps)}</Text>
            </View>
          )}
          {longest > 0 && (
            <View style={styles.between}>
              <Text style={styles.muted}>Longest set</Text>
              <Text style={styles.label}>{clock(longest)}</Text>
            </View>
          )}
          {farthest > 0 && (
            <View style={styles.between}>
              <Text style={styles.muted}>Farthest distance</Text>
              <Text style={styles.label}>{format(farthest)} km</Text>
            </View>
          )}
          {estimate > 0 && (
            <View style={styles.between}>
              <Text style={styles.muted}>Estimated 1RM · 1–10 reps</Text>
              <Text style={styles.label}>{weight(estimate)}</Text>
            </View>
          )}
        </View>
      )}
      {!selected && (
        <View style={styles.card}>
          <Text style={styles.title}>Sets by muscle · This week</Text>
          <Text style={styles.muted}>
            Completed / scheduled. Each set counts once per muscle it works.
          </Text>
          <Chip
            text="Include secondary muscles"
            active={secondary}
            onPress={() => setSecondary(!secondary)}
          />
          {!rankings.length && (
            <Text style={styles.muted}>No muscle groups logged this week.</Text>
          )}
          {rankings.map(([group, count]) => (
            <View key={group} style={styles.row}>
              <Text style={[styles.label, styles.muscle]}>{group}</Text>
              <View style={styles.track}>
                <View
                  style={[
                    styles.fill,
                    {
                      width: ((count / maxSets) * 100 + '%') as `${number}%`,
                    },
                  ]}
                />
              </View>
              <Text style={styles.label}>
                {count} / {planned.get(group) ?? 0}
              </Text>
            </View>
          ))}
        </View>
      )}
      {last && baseline && (
        <View style={styles.card}>
          <Text style={styles.title}>Compare with your latest session</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.row}
          >
            {history.slice(1).map((entry) => (
              <Chip
                key={entry.log.id}
                text={day(entry.log.started) + ' · ' + entry.log.name}
                active={entry === baseline}
                onPress={() => setComparison(entry.log.id)}
              />
            ))}
          </ScrollView>
          <View style={styles.between}>
            <Text style={[styles.muted, styles.cell]}>Session</Text>
            <Text style={[styles.label, styles.cell]}>
              {fullDate(baseline.log.started)}
            </Text>
            <Text style={[styles.label, styles.cell]}>
              {fullDate(last.log.started)}
            </Text>
          </View>
          {metrics
            .filter((label) => label !== 'Workouts' && label !== 'Minutes')
            .map((label) => (
              <View key={label} style={styles.between}>
                <Text style={[styles.muted, styles.cell]}>{label}</Text>
                {[baseline, last].map((entry) => (
                  <Text key={entry.log.id} style={[styles.label, styles.cell]}>
                    {renderValue(label, measure([entry], label))}
                  </Text>
                ))}
              </View>
            ))}
        </View>
      )}
      {selected !== '' && last && (
        <View style={styles.card}>
          <Text style={styles.title}>Exercise history</Text>
          {history
            .slice(0, expanded ? history.length : 4)
            .map(({ log, items }) => (
              <View key={log.id} style={styles.entry}>
                <Text style={styles.label}>
                  {fullDate(log.started)} · {log.name}
                </Text>
                {items.map((item) => (
                  <View key={item.id}>
                    {item.sets.filter(include).map((set, index) => (
                      <Text key={index} style={styles.muted}>
                        {set.kind} · {resultText(set, item, unit)}
                        {set.failure
                          ? ' · Failure'
                          : set.rir
                            ? ' · ' + set.rir + ' RIR'
                            : ''}
                      </Text>
                    ))}
                    {!!item.note && (
                      <Text style={styles.label}>{item.note}</Text>
                    )}
                  </View>
                ))}
              </View>
            ))}
          {history.length > 4 && (
            <Chip
              text={expanded ? 'Show less' : 'Show all sessions'}
              active={false}
              onPress={() => setExpanded(!expanded)}
            />
          )}
        </View>
      )}
    </View>
  )
}

export default Progress

const styles = StyleSheet.create({
  stack: { gap: 16 },
  cell: { flex: 1 },
  card: { backgroundColor: panel, padding: 18, borderRadius: 22, gap: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  between: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  chip: {
    backgroundColor: '#29292d',
    paddingHorizontal: 14,
    minHeight: 42,
    justifyContent: 'center',
    alignSelf: 'flex-start',
    borderRadius: 24,
  },
  selected: { backgroundColor: accent },
  selectedLabel: { color: '#111113' },
  title: { color: 'white', fontWeight: '700', fontSize: 18 },
  label: { color: 'white', fontWeight: '600', fontSize: 14 },
  muted: { color: muted, fontSize: 14 },
  value: { fontSize: 26, color: accent, fontWeight: '800', flexShrink: 1 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: 128 },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: '100%',
    gap: 6,
  },
  bar: { width: '64%', borderRadius: 6 },
  tick: { color: muted, fontSize: 12 },
  muscle: { width: '42%', textTransform: 'capitalize' },
  track: { flex: 1, height: 8, backgroundColor: '#39393e', borderRadius: 6 },
  fill: { height: 8, backgroundColor: accent, borderRadius: 6 },
  entry: {
    borderTopWidth: 1,
    borderTopColor: '#343438',
    paddingTop: 12,
    gap: 6,
  },
})
