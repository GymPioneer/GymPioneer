import React, { useEffect, useRef, useState } from 'react'
import {
  Alert,
  Animated,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  View,
} from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import Ionicons from '@expo/vector-icons/Ionicons'
import Storage from 'expo-sqlite/kv-store'
import { decodeData, encodeData } from './storage'
import * as Haptics from 'expo-haptics'
import Train from './Train'
import { MusicSettings, openMusic } from './Music'

import {
  Dumbbell,
  LayoutDashboard,
  Apple,
  Settings2,
  Music2,
  Activity,
} from 'lucide-react-native'
import { useFonts } from 'expo-font'
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular'
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold'
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold'
import { useKeepAwake } from 'expo-keep-awake'
import {
  Data,
  Workout,
  blank,
  clock,
  exercises,
  initial,
  item,
  start,
  template,
  assignedDays,
  assignRoutine,
  weekdays,
  elapsed,
  togglePause,
  resultText,
  records,
  swapExercise,
} from './model'
import {
  Button,
  Card,
  Chips,
  Field,
  Heading,
  Label,
  Row,
  bg,
  accent,
  muted,
  styles,
} from './ui'
import Editor from './Editor'
import Library from './Library'
import Progress from './Progress'
import Tools, { Schedule } from './Tools'
import Transfers from './Transfers'

const tabs = {
  Dashboard: LayoutDashboard,
  Exercise: Dumbbell,
  Nutrition: Apple,
} as const
const sections = {
  Overview: 'Overview',
  Routines: 'Routines',
  Library: 'Exercises',
  Schedule: 'Schedule',
  History: 'History',
  Progress: 'Progress',
} as const
type Tab = keyof typeof sections | 'Dashboard' | 'Nutrition' | 'Tools'
const key = 'gympioneer.v1'
const date = (time: number) =>
  new Date(time).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
const count = (w: Workout) =>
  w.items.reduce((sum, i) => sum + i.sets.filter((s) => s.done).length, 0)
function Awake() {
  useKeepAwake()
  return null
}
function Timer({
  w,
  update,
  alerts,
  rest,
  music,
  undo,
  focus,
  toggleFocus,
}: {
  music?: () => void
  undo?: () => void
  focus: boolean
  toggleFocus: () => void
  w: Workout
  update: (w: Workout) => void
  alerts: boolean
  rest: number
}) {
  const [now, tick] = useState(Date.now)
  const timer = w.timer
  const remaining = timer
    ? (timer.paused ?? Math.max(0, (timer.until - now) / 1000))
    : 0
  const fired = useRef(0)
  useEffect(() => {
    const handle = setInterval(() => tick(Date.now()), 250)
    return () => clearInterval(handle)
  }, [])
  useEffect(() => {
    if (timer && !remaining && fired.current !== timer.until) {
      fired.current = timer.until
      if (alerts)
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    }
  }, [timer, remaining, alerts])
  const change = (seconds: number, paused = false) =>
    update({
      ...w,
      restWasPaused: timer ? w.restWasPaused : undefined,
      timer: {
        total: Math.max(seconds, timer?.total ?? 0),
        until: Date.now() + seconds * 1000,
        paused: paused || w.pausedAt ? seconds : undefined,
      },
    })
  return (
    <View
      style={{
        paddingHorizontal: 18,
        paddingVertical: 10,
        gap: 8,
        backgroundColor: '#1a1619',
      }}
    >
      <Row>
        <View style={{ flex: 1 }}>
          <Label>{w.pausedAt ? 'Paused' : 'Elapsed'}</Label>
          <Heading>{clock(elapsed(w, now) / 1000)}</Heading>
        </View>
        <View style={{ flex: 1 }}>
          <Label>{timer && remaining === 0 ? 'Ready' : 'Rest'}</Label>
          <Text
            style={[
              styles.heading,
              { color: accent, fontVariant: ['tabular-nums'] },
            ]}
          >
            {clock(remaining)}
          </Text>
        </View>
        {timer ? (
          <>
            <Button
              small
              label="−15"
              onPress={() =>
                change(Math.max(0, remaining - 15), timer.paused !== undefined)
              }
            />
            <Button
              small
              label="+15"
              onPress={() => change(remaining + 15, timer.paused !== undefined)}
            />
            <Button
              small
              label="Pause or resume"
              disabled={!!w.pausedAt}
              icon={timer.paused === undefined ? 'pause' : 'play'}
              onPress={() => change(remaining, timer.paused === undefined)}
            />
            <Button
              small
              label="Skip rest"
              icon="close"
              onPress={() =>
                update({ ...w, timer: undefined, restWasPaused: undefined })
              }
            />
          </>
        ) : (
          <Button
            label="Start rest"
            disabled={!!w.pausedAt}
            small
            onPress={() => change(rest)}
          />
        )}
      </Row>
      <Row>
        <Button
          small
          label={w.pausedAt ? 'Resume session' : 'Pause session'}
          icon={w.pausedAt ? 'play' : 'pause'}
          onPress={() => {
            if (w.hold) {
              Alert.alert('Stop the set timer before pausing')
              return
            }
            update(togglePause(w, Date.now()))
          }}
        />
        <View style={{ flex: 1 }}>
          <Label>
            {count(w)} / {w.items.reduce((sum, i) => sum + i.sets.length, 0)}{' '}
            sets
          </Label>
        </View>
        {music && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open music"
            onPress={music}
            style={{ padding: 10 }}
          >
            <Music2 color={muted} size={22} />
          </Pressable>
        )}
        {undo && <Button small label="Undo" icon="arrow-undo" onPress={undo} />}
        <Button
          small
          label={focus ? 'All sets' : 'Focus'}
          primary={focus}

          onPress={toggleFocus}
        />
      </Row>
      {timer && (
        <View
          style={{ backgroundColor: '#38383d', height: 4, borderRadius: 4 }}
        >
          <View
            style={{
              height: 4,
              borderRadius: 4,
              backgroundColor: accent,
              width:
                Math.min(100, (remaining / Math.max(1, timer.total)) * 100) +
                '%',
            }}
          />
        </View>
      )}
    </View>
  )
}
function Summary({ w, data }: { w: Workout; data: Data }) {
  const sets = w.items.flatMap((i) =>
    i.sets.filter((s) => s.done && !['time', 'distance'].includes(i.mode)),
  )
  const hasLoad = w.items.some(
    (i) =>
      i.mode === 'weight' &&
      i.sets.some((s) => s.done && s.weight !== '' && s.reps !== ''),
  )
  const load = w.items.reduce(
    (total, i) =>
      total +
      (i.mode === 'weight'
        ? i.sets
            .filter((s) => s.done)
            .reduce(
              (sum, s) =>
                sum + Number(s.weight) * Number(s.reps) * (s.perHand ? 2 : 1),
              0,
            )
        : 0),
    0,
  )
  return (
    <Card>
      <Heading>{w.name}</Heading>
      <Label>
        {date(w.started)} · {clock(elapsed(w) / 1000)} · {count(w)} sets
      </Label>
      <Row>
        {sets.some((s) => s.reps !== '') && (
          <Heading>
            {sets.reduce((sum, s) => sum + Number(s.reps), 0)} reps
          </Heading>
        )}
        {hasLoad && (
          <Heading>
            {Math.round(load * (data.unit === 'kg' ? 1 : 2.20462))} {data.unit}{' '}
            lifted
          </Heading>
        )}
      </Row>
      {w.note && <Label>{w.note}</Label>}
    </Card>
  )
}
function AppContent() {
  const [data, setData] = useState<Data>(
    () => decodeData(Storage.getItemSync(key) ?? 'null') ?? initial(),
  )
  const [tab, setTab] = useState<Tab>('Dashboard')
  const [page, setPage] = useState<
    'home' | 'edit' | 'live' | 'pick' | 'review' | 'past' | 'detail'
  >('home')
  const [past, setPast] = useState<Workout>()
  const [index, setIndex] = useState<number>()
  const [origin, setOrigin] = useState<'edit' | 'live' | 'past'>('edit')
  const [query, setQuery] = useState('')

  const [trash, setTrash] = useState(false)
  const [saveOptions, setSaveOptions] = useState(false)
  const [result, setResult] = useState<Workout>()
  const [showDates, setShowDates] = useState(false)
  const [historyDate, setHistoryDate] = useState('')
  const [chooser, setChooser] = useState(false)
  const [exerciseTab, setExerciseTab] =
    useState<keyof typeof sections>('Overview')
  const nutrition = page === 'home' && tab === 'Nutrition'
  const [undo, setUndo] = useState<Workout[]>([])
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null)
  const [fade] = useState(() => new Animated.Value(1))
  const latest = useRef(data)
  const all = [...data.custom, ...exercises]
  const name = (id: string) => all.find((e) => e.id === id)?.name ?? id
  function save(patch: Partial<Data>) {
    const next = { ...latest.current, ...patch }
    try {
      Storage.setItemSync(key, encodeData(next))
      latest.current = next
      setData(next)
    } catch {
      Alert.alert('Unable to save', 'Check available storage and try again.')
    }
  }
  function go(to: typeof page) {
    setPage(to)
    scroll.current?.scrollTo({ y: 0, animated: false })
    fade.setValue(0.5)
    Animated.timing(fade, {
      toValue: 1,
      duration: 180,
      useNativeDriver: true,
    }).start()
  }
  function home(t: Tab) {
    setChooser(false)
    setTab(t)
    if (t in sections) setExerciseTab(t as keyof typeof sections)
    setQuery('')

    setResult(undefined)
    setSaveOptions(false)
    go('home')
  }
  function begin(w: Workout) {
    if (data.active) {
      if (data.active.pausedAt !== undefined)
        save({ active: togglePause(data.active, new Date().getTime()) })
      go('live')
      return
    }
    setUndo([])
    const active = start(
      w,
      data.previousRoutine
        ? data.logs.filter((l) => l.source === w.id)
        : data.logs,
      data.increase,
    )
    save({ active })
    go('live')
  }
  function build(w: Workout) {
    if (data.draft && data.draft.id !== w.id) {
      Alert.alert('Replace your draft?', data.draft.name, [
        { text: 'Cancel' },
        {
          text: 'Replace',
          style: 'destructive',
          onPress: () => {
            save({ draft: w })
            go('edit')
          },
        },
      ])
      return
    }
    save({ draft: w })
    go('edit')
  }
  const mode = page === 'pick' ? origin : page
  const w = mode === 'edit' ? data.draft : mode === 'past' ? past : data.active
  function update(value: Workout) {
    if (mode === 'edit') save({ draft: value })
    else if (mode === 'past') setPast(value)
    else {
      const current = latest.current.active
      if (current && current.items !== value.items && !current.hold) {
        setUndo((stack) => [current, ...stack.slice(0, 19)])
      }
      save({
        active:
          value.hold && value.items !== current?.items
            ? { ...value, hold: undefined }
            : value,
      })
    }
  }
  function put(w: Workout) {
    return data.routines.some((r) => r.id === w.id)
      ? data.routines.map((r) => (r.id === w.id ? w : r))
      : [w, ...data.routines]
  }
  function log(w: Workout, option = '') {
    w = {
      ...w,
      items: w.items.map((i) => ({
        ...i,
        exerciseName: i.exerciseName ?? name(i.exercise),
      })),
    }
    const logs = [w, ...data.logs.filter((l) => l.id !== w.id)].sort(
      (a, b) => b.started - a.started,
    )
    const r = data.routines.find((r) => r.id === w.source)
    const routines =
      option === 'new'
        ? put(template(w))
        : option === 'update' && r
          ? put({ ...r, items: template(w).items, note: w.note })
          : data.routines
    save({
      logs,
      routines,
      active: page === 'review' ? undefined : data.active,
    })
    setPast(w)
    setTab('History')
    setExerciseTab('History')
    go('detail')
  }
  function finish() {
    if (!w) return
    if (
      w.items.some((i) =>
        i.sets.some(
          (s) => s.weight !== '' && !Number.isFinite(Number(s.weight)),
        ),
      )
    ) {
      Alert.alert(
        'Check your weight entry',
        'Enter a number or clear the field.',
      )
      return
    }
    const workout = {
      ...w,
      name:
        w.name.trim() ||
        (page === 'edit' ? 'Untitled Routine' : 'Untitled Workout'),
    }
    if (page === 'edit') {
      if (
        w.items.some((i) =>
          i.sets.some((s) => s.reps !== '' && !/^\d+(-\d+)?$/.test(s.reps)),
        )
      ) {
        Alert.alert(
          'Check the rep range',
          'Use a number or a range such as 8-10. You can also leave this blank.',
        )
        return
      }
      const days = assignedDays(w, data.schedule)
      const conflicts = days.filter(
        (day) => data.schedule[day] && data.schedule[day] !== w.id,
      )
      const commit = () => {
        save({
          routines: put({ ...workout, days: undefined }),
          draft: undefined,
          schedule: assignRoutine(w, data.schedule),
        })
        home('Dashboard')
      }
      if (conflicts.length) {
        Alert.alert(
          'Replace scheduled workouts?',
          conflicts
            .map(
              (day) =>
                weekdays[day] +
                ': ' +
                data.routines.find((r) => r.id === data.schedule[day])?.name,
            )
            .join('\n'),
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Replace', onPress: commit },
          ],
        )
      } else commit()
    } else if (w.hold) Alert.alert('Stop the set timer before finishing')
    else if (page === 'past') log(workout)
    else {
      setSaveOptions(false)
      setResult({
        ...workout,
        ended: w.pausedAt ?? new Date().getTime(),
        pausedAt: undefined,
        timer: undefined,
      })
      go('review')
    }
  }
  const library = (
    <Library
      exercises={all}
      aliases={data.aliases ?? {}}
      onAlias={(id, text) => save({ aliases: { ...data.aliases, [id]: text } })}
      recent={data.recent ?? []}
      onBatch={
        page === 'pick' && w && index === undefined
          ? (selected) => {
              save({
                recent: [
                  ...new Set([
                    ...selected.map((e) => e.id),
                    ...(data.recent ?? []),
                  ]),
                ].slice(0, 30),
              })
              update({
                ...w,
                items: [...w.items, ...selected.map((e) => item(e, data.rest))],
              })
              go(origin)
            }
          : undefined
      }
      alternatives={
        page === 'pick' && index !== undefined
          ? all.find((e) => e.id === w?.items[index]?.exercise)
          : undefined
      }
      favorites={data.favorites}
      notes={data.notes}
      onFavorites={(favorites) => save({ favorites })}
      onNote={(id, note) => save({ notes: { ...data.notes, [id]: note } })}
      onCreate={(ex) => save({ custom: [...data.custom, ex] })}
      onEdit={(ex) =>
        save({ custom: data.custom.map((e) => (e.id === ex.id ? ex : e)) })
      }
      onPick={
        page === 'pick' && w
          ? (id, ex) => {
              save({
                recent: [
                  id,
                  ...(data.recent ?? []).filter((x) => x !== id),
                ].slice(0, 30),
              })
              const replace = () => {
                update({
                  ...w,
                  items:
                    index === undefined
                      ? [...w.items, item(ex, data.rest)]
                      : w.items.map((i, k) =>
                          k === index ? swapExercise(i, ex) : i,
                        ),
                })
                go(origin)
              }
              if (
                index !== undefined &&
                w.items[index]?.sets.some((s) => s.done)
              ) {
                Alert.alert(
                  'Replace a logged exercise?',
                  'Completed sets will be reset. Add another exercise to keep these results.',
                  [
                    { text: 'Cancel' },
                    { text: 'Replace', style: 'destructive', onPress: replace },
                  ],
                )
              } else replace()
            }
          : undefined
      }
    />
  )

  const lists = trash ? data.trash : data.logs
  const matches = lists.filter(
    (l) =>
      (!historyDate || date(l.started) === historyDate) &&
      (
        l.name +
        ' ' +
        l.items.map((i) => name(i.exercise)).join(' ') +
        ' ' +
        (l.gym ?? '')
      )
        .toLowerCase()
        .includes(query.toLowerCase()),
  )
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: nutrition ? '#f8fafc' : bg }}
    >
      <StatusBar barStyle={nutrition ? 'dark-content' : 'light-content'} />
      {data.active && data.awake && <Awake />}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        {page === 'home' && (
          <>
            <View
              style={[
                styles.row,
                { paddingHorizontal: 18, paddingVertical: 6 },
              ]}
            >
              <Activity color={nutrition ? '#2563eb' : accent} size={24} />
              <Text
                style={[
                  styles.heading,
                  { flex: 1, color: nutrition ? '#172033' : '#f5f5f5' },
                ]}
              >
                {tab === 'Tools'
                  ? 'Settings'
                  : tab in sections
                    ? sections[exerciseTab]
                    : 'GymPioneer'}
              </Text>
              {tab in sections && (
                <Button
                  small
                  label={chooser ? 'Close menu' : 'Sections'}
                  onPress={() => setChooser(!chooser)}
                />
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Settings"
                onPress={() => home('Tools')}
                style={{ padding: 10 }}
              >
                <Settings2 color={nutrition ? '#64748b' : muted} size={22} />
              </Pressable>
            </View>
            {tab in sections && chooser && (
              <View
                style={{ paddingHorizontal: 16, gap: 8, paddingBottom: 10 }}
              >
                <Chips
                  values={Object.values(sections)}
                  value={sections[exerciseTab]}
                  select={(label) => {
                    const chosen = (
                      Object.keys(sections) as (keyof typeof sections)[]
                    ).find((key) => sections[key] === label)
                    if (chosen) home(chosen)
                  }}
                />
              </View>
            )}
            {!nutrition &&
              data.active &&
              tab !== 'Dashboard' &&
              tab !== 'Overview' && (
                <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
                  <Button
                    label="Resume workout"
                    primary
                    onPress={() => begin(data.active!)}
                  />
                </View>
              )}
          </>
        )}
        {data.active && page === 'live' && (
          <Timer
            w={data.active}
            update={update}
            alerts={data.alerts}
            rest={data.rest}
            music={
              data.music && data.music !== 'Off'
                ? () => void openMusic(data)
                : undefined
            }
            focus={data.focusMode !== false}
            toggleFocus={() => save({ focusMode: data.focusMode === false })}
            undo={
              undo.length && !data.active.hold
                ? () => {
                    save({
                      active: {
                        ...data.active!,
                        items: undo[0]!.items,
                        timer: undefined,
                        restWasPaused: undefined,
                      },
                    })
                    setUndo(undo.slice(1))
                  }
                : undefined
            }
          />
        )}
        <ScrollView
          ref={scroll}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 15, paddingBottom: 38 }}
        >
          <Animated.View style={{ opacity: fade, gap: 12 }}>
            {nutrition && (
              <View
                style={{ alignItems: 'center', paddingVertical: 74, gap: 20 }}
              >
                <Apple size={44} color="#2563eb" />
                <Text style={[styles.title, { color: '#172033' }]}>
                  Nutrition
                </Text>
                <Text
                  style={[
                    styles.sub,
                    { color: '#64748b', textAlign: 'center' },
                  ]}
                >
                  Nutrition tracking is in development.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => home('Overview')}
                  style={{
                    backgroundColor: '#2563eb',
                    padding: 14,
                    borderRadius: 10,
                  }}
                >
                  <Text style={styles.text}>Return to Exercise</Text>
                </Pressable>
              </View>
            )}
            {page === 'home' && tab === 'Schedule' && (
              <Schedule
                data={data}
                save={save}
                start={begin}
                create={(day) => build({ ...blank(), days: [day] })}
              />
            )}
            {page === 'home' &&
              (tab === 'Dashboard' ||
                tab === 'Overview' ||
                tab === 'Routines') && (
                <Train
                  view={tab}
                  go={home}
                  data={data}
                  name={name}
                  begin={begin}
                  build={build}
                  save={save}
                  progress={() => home('Progress')}
                  resumeDraft={() => go('edit')}
                />
              )}
            {page === 'home' && tab === 'Library' && library}
            {page === 'home' && tab === 'Progress' && (
              <Progress
                routines={data.routines}
                schedule={data.schedule}
                logs={data.logs}
                exercises={all}
                unit={data.unit}
                pins={data.pins}
                onPins={(pins) => save({ pins })}
              />
            )}
            {page === 'home' && tab === 'Tools' && (
              <>
                <MusicSettings data={data} save={save} />
                <Tools data={data} save={save} />
                <Transfers data={data} save={save} />
              </>
            )}
            {page === 'home' && tab === 'History' && (
              <>
                <Row>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.title}>History</Text>
                  </View>
                  <Button
                    label="Log past"
                    small
                    onPress={() => {
                      setPast({
                        ...blank('Workout'),
                        started: Date.now() - 3600000,
                        ended: Date.now(),
                      })
                      go('past')
                    }}
                  />
                  <Button
                    small
                    label="Trash"
                    icon="trash-outline"
                    primary={trash}
                    onPress={() => setTrash(!trash)}
                  />
                </Row>
                <Field
                  placeholder="Search workouts, exercises or gyms"
                  value={query}
                  onChangeText={setQuery}
                />
                <Button
                  small
                  label={historyDate || 'Filter by date'}
                  onPress={() => setShowDates(!showDates)}
                />
                {showDates && (
                  <Chips
                    values={[
                      'All',
                      ...new Set(lists.map((l) => date(l.started))),
                    ]}
                    value={historyDate || 'All'}
                    select={(v) => {
                      setHistoryDate(v === 'All' ? '' : v)
                      setShowDates(false)
                    }}
                  />
                )}
                {!matches.length && (
                  <Label>
                    {lists.length
                      ? 'No matches'
                      : 'Your saved workouts will appear here.'}
                  </Label>
                )}
                {matches.map((l) => (
                  <Pressable
                    key={l.id}
                    onPress={() => {
                      setPast(l)
                      go('detail')
                    }}
                  >
                    <Summary w={l} data={data} />
                  </Pressable>
                ))}
              </>
            )}
            {page === 'pick' && (
              <>
                <Button
                  label="Back to workout"
                  icon="arrow-back"
                  onPress={() => go(origin)}
                />
                {library}
              </>
            )}
            {w && (page === 'live' || page === 'edit' || page === 'past') && (
              <Editor
                w={w}
                live={page === 'live'}
                historical={page === 'past'}
                data={data}
                preferences={save}
                exercises={all}
                update={update}
                pick={(n) => {
                  setIndex(n)
                  setOrigin(page)
                  go('pick')
                }}
                finish={finish}
                cancel={() => home(tab)}
              />
            )}
            {page === 'live' && (
              <Button
                label="Discard workout"
                onPress={() =>
                  Alert.alert(
                    'Discard this workout?',
                    'Your logged sets will be deleted.',
                    [
                      { text: 'Cancel' },
                      {
                        text: 'Discard',
                        style: 'destructive',
                        onPress: () => {
                          save({ active: undefined })
                          home('Dashboard')
                        },
                      },
                    ],
                  )
                }
              />
            )}
            {page === 'edit' && (
              <Button
                label="Discard draft"
                onPress={() => {
                  save({ draft: undefined })
                  home('Dashboard')
                }}
              />
            )}
            {page === 'review' && result && (
              <>
                <Text style={styles.title}>Workout summary</Text>
                <Summary w={result} data={data} />
                {[...records(result, data.logs)].map(([id, award]) => (
                  <Row key={id}>
                    <Ionicons name="trophy-outline" size={22} color="#ffca76" />
                    <Text style={styles.text}>
                      {award} ·{' '}
                      {name(result.items.find((i) => i.id === id)!.exercise)}
                    </Text>
                  </Row>
                ))}
                <Label>
                  {
                    result.items
                      .flatMap((i) => i.sets)
                      .filter((s) => !s.done && !s.skip).length
                  }{' '}
                  unfinished ·{' '}
                  {
                    result.items.flatMap((i) => i.sets).filter((s) => s.skip)
                      .length
                  }{' '}
                  skipped
                </Label>
                <Field
                  value={result.note}
                  placeholder="How did it go?"
                  onChangeText={(note) => setResult({ ...result, note })}
                />
                <Button
                  label="Save workout"
                  primary
                  onPress={() => log(result)}
                />
                <Button
                  label="More saving options"
                  small
                  onPress={() => setSaveOptions(!saveOptions)}
                />
                {saveOptions && (
                  <>
                    {' '}
                    <Chips
                      values={['1', '2', '3', '4', '5']}
                      value={String(result.rating)}
                      select={(v) =>
                        setResult({ ...result, rating: Number(v) })
                      }
                    />
                    {data.routines.some((r) => r.id === result.source) && (
                      <Button
                        label="Save and update routine"
                        onPress={() => log(result, 'update')}
                      />
                    )}
                    <Button
                      label="Save as new routine too"
                      onPress={() => log(result, 'new')}
                    />
                  </>
                )}
                <Button label="Back to workout" onPress={() => go('live')} />
              </>
            )}
            {page === 'detail' && past && (
              <>
                <Button
                  label="History"
                  icon="arrow-back"
                  onPress={() => home('History')}
                />
                <Summary w={past} data={data} />
                {past.items.map((i) => (
                  <Card key={i.id}>
                    <Heading>{i.exerciseName ?? name(i.exercise)}</Heading>
                    {i.note && <Label>{i.note}</Label>}
                    {i.sets
                      .filter((s) => s.done)
                      .map((s, n) => (
                        <Label key={n}>
                          {s.kind} ·{' '}
                          {s.side && s.side !== 'Both' ? s.side + ' · ' : ''}
                          {resultText(s, i, data.unit)}
                          {s.rpe ? ' · ' + s.rpe + ' RPE' : ''}
                          {s.rir ? ' · ' + s.rir + ' RIR' : ''}
                          {s.note ? ' · ' + s.note : ''}
                          {s.failure ? ' · Failure' : ''}
                        </Label>
                      ))}
                  </Card>
                ))}
                {data.trash.some((l) => l.id === past.id) ? (
                  <Button
                    label="Restore"
                    onPress={() => {
                      save({
                        trash: data.trash.filter((l) => l.id !== past.id),
                        logs: [past, ...data.logs].sort(
                          (a, b) => b.started - a.started,
                        ),
                      })
                      setTrash(false)
                      home('History')
                    }}
                  />
                ) : (
                  <>
                    <Button
                      primary
                      label="Repeat workout"
                      onPress={() => begin(past)}
                    />
                    <Button label="Edit log" onPress={() => go('past')} />
                    <Button
                      label="Save as routine"
                      onPress={() => build(template(past))}
                    />
                    <Button
                      label="Move to trash"
                      onPress={() => {
                        save({
                          trash: [past, ...data.trash],
                          logs: data.logs.filter((l) => l.id !== past.id),
                        })
                        home('History')
                      }}
                    />
                  </>
                )}
              </>
            )}
          </Animated.View>
        </ScrollView>
        {page === 'home' && (
          <View
            style={{
              flexDirection: 'row',
              paddingTop: 8,
              borderTopColor: nutrition ? '#e2e8f0' : '#303036',
              borderTopWidth: 1,
            }}
          >
            {(Object.keys(tabs) as (keyof typeof tabs)[]).map((t) => {
              const Icon = tabs[t]
              const selected =
                t === tab || (t === 'Exercise' && tab in sections)
              const color = selected
                ? nutrition
                  ? '#2563eb'
                  : accent
                : nutrition
                  ? '#64748b'
                  : muted
              return (
                <Pressable
                  key={t}
                  accessibilityRole="tab"
                  accessibilityLabel={t}
                  accessibilityState={{ selected }}
                  onPress={() => home(t === 'Exercise' ? exerciseTab : t)}
                  style={{
                    flex: 1,
                    alignItems: 'center',
                    gap: 5,
                    paddingVertical: 6,
                  }}
                >
                  <Icon size={22} color={color} />
                  <Text
                    style={{ fontFamily: 'InterSemi', color, fontSize: 12 }}
                  >
                    {t}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
export default function App() {
  const [loaded, error] = useFonts({
    Inter: Inter_400Regular,
    InterSemi: Inter_600SemiBold,
    InterBold: Inter_700Bold,
  })
  if (!loaded && !error) return null
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  )
}
