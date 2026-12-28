import React, { useState } from 'react'
import { Text, View, Pressable, Alert, Keyboard } from 'react-native'
import * as Haptics from 'expo-haptics'
import {
  Data,
  Exercise,
  Item,
  Lift,
  Workout,
  display,
  resultText,
  factor,
  lift,
  previous,
  nextSet,
  fillDown,
  uid,
  clock,
  records,
  assignedDays,
  weekdays,
  weekOrder,
} from './model'
import {
  Button,
  Card,
  Chips,
  Field,
  Heading,
  Label,
  Row,
  styles,
  accent,
  muted,
} from './ui'

const modes: Record<Item['mode'], string> = {
  weight: 'Weight',
  body: 'Bodyweight',
  assisted: 'Assisted',
  time: 'Timed',
  distance: 'Distance',
}
const kinds = [
  'Working',
  'Warm-up',
  'Back-off',
  'Drop',
  'Eccentric',
  'Cluster',
  'AMRAP',
  'Top',
  'Deload',
  'Technique',
]
function SetTimer({
  hold,
  stop,
}: {
  hold: NonNullable<Workout['hold']>
  stop: (seconds: number) => void
}) {
  const [now, tick] = useState(Date.now)
  const seconds = Math.max(0, (now - hold.started) / 1000)
  const ready = hold.target > 0 && seconds >= hold.target
  React.useEffect(() => {
    const id = setInterval(() => tick(Date.now()), 200)
    return () => clearInterval(id)
  }, [])
  React.useEffect(() => {
    if (ready)
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
  }, [ready])
  return (
    <Button
      label={
        (ready ? 'Target reached · ' : 'Stop · ') +
        clock(hold.target ? hold.target - seconds : seconds)
      }
      primary={ready}
      onPress={() =>
        stop(Math.max(1, Math.round((Date.now() - hold.started) / 1000)))
      }
    />
  )
}
type Props = {
  preferences: (patch: Partial<Data>) => void
  w: Workout
  data: Data
  exercises: Exercise[]
  live: boolean
  update: (w: Workout) => void
  pick: (index?: number) => void
  finish: () => void
  cancel: () => void
  historical: boolean
}
export default function Editor({
  preferences,
  w,
  data,
  exercises,
  live,
  update,
  pick,
  finish,
  cancel,
  historical,
}: Props) {
  const [showNotes, setShowNotes] = useState(false)
  const [details, setDetails] = useState(false)
  const [collapsed, setCollapsed] = useState<string[]>([])
  const [entry, setEntry] = useState<{ key: string; text: string }>()
  const [selected, setSelected] = useState('')
  const [expandedItems, setExpandedItems] = useState<string[]>([])
  const next = nextSet(w)
  const prs = live ? records(w, data.logs) : undefined
  const logs = data.previousRoutine
    ? data.logs.filter((l) => l.source === w.source)
    : data.logs
  const focus = live && data.focusMode !== false && next
  const building = !live && !historical
  const days = assignedDays(w, data.schedule)
  const saveLabel = live
    ? 'Finish'
    : building && days.length
      ? 'Save to calendar'
      : 'Save'

  const patch = (p: Partial<Workout>) => update({ ...w, ...p })
  const edit = (
    index: number,
    p: Partial<Item>,
    extra: Partial<Workout> = {},
  ) =>
    patch({
      ...extra,
      items: w.items.map((i, k) => (k === index ? { ...i, ...p } : i)),
    })
  const move = (index: number, dir: number) => {
    const items = w.items.slice()
    const [chosen] = items.splice(index, 1)
    items.splice(index + dir, 0, chosen!)
    patch({ items })
  }
  return (
    <>
      <Row>
        <Button label="Back" small onPress={cancel} />
        <View style={{ flex: 1 }}>
          <Heading>
            {live ? w.name : historical ? 'Edit session' : 'Workout builder'}
          </Heading>
        </View>
        <Button label={saveLabel} primary onPress={finish} />
      </Row>
      {!live && (
        <Field
          value={w.name}
          placeholder="Workout name"
          onChangeText={(name) => patch({ name })}
          style={{ fontSize: 23, fontWeight: '700' }}
        />
      )}
      {building && (
        <Button
          small
          label={details ? 'Hide schedule and folder' : 'Schedule and folder'}
          onPress={() => setDetails(!details)}
        />
      )}
      {building && details && (
        <Card>
          <Heading>Workout days</Heading>
          <View style={{ flexDirection: 'row', gap: 5 }}>
            {weekOrder.map((day) => {
              const chosen = days.includes(day)
              return (
                <Pressable
                  key={day}
                  accessibilityRole="checkbox"
                  accessibilityLabel={weekdays[day]}
                  accessibilityState={{ checked: chosen }}
                  onPress={() =>
                    patch({
                      days: chosen
                        ? days.filter((d) => d !== day)
                        : [...days, day],
                    })
                  }
                  style={{
                    flex: 1,
                    alignItems: 'center',
                    paddingVertical: 13,
                    borderRadius: 12,
                    backgroundColor: chosen ? accent : '#29292d',
                  }}
                >
                  <Text
                    style={[
                      styles.text,
                      { color: chosen ? '#09090b' : 'white' },
                    ]}
                  >
                    {weekdays[day]![0]}
                  </Text>
                </Pressable>
              )
            })}
          </View>
          <Label>
            {days.length
              ? 'Repeats weekly · ' +
                weekOrder
                  .filter((d) => days.includes(d))
                  .map((d) => weekdays[d]!.slice(0, 3))
                  .join(', ')
              : 'Choose days to add this routine to your calendar.'}
          </Label>
        </Card>
      )}
      {building && details && (
        <Field
          value={w.folder}
          placeholder="Folder (optional)"
          onChangeText={(folder) => patch({ folder })}
        />
      )}
      {historical && (
        <Card>
          <Label>Start date and time (local) · YYYY-MM-DD HH:MM</Label>
          <Field
            defaultValue={new Date(
              w.started - new Date(w.started).getTimezoneOffset() * 60000,
            )
              .toISOString()
              .slice(0, 16)
              .replace('T', ' ')}
            onEndEditing={(e) => {
              const started = Date.parse(e.nativeEvent.text.replace(' ', 'T'))
              if (Number.isFinite(started))
                patch({ started, ended: started + w.ended - w.started })
              else Alert.alert('Invalid date', 'Use YYYY-MM-DD HH:MM')
            }}
          />
          <Label>Duration in minutes</Label>
          <Field
            keyboardType="number-pad"
            defaultValue={String(Math.round((w.ended - w.started) / 60000))}
            onChangeText={(t) =>
              patch({ ended: w.started + Number(t.replace(/\D/g, '')) * 60000 })
            }
          />
        </Card>
      )}
      {data.gyms.length > 0 && (!building || details) && (
        <Chips
          values={data.gyms.map((g) => g.name)}
          value={w.gym || ''}
          select={(gym) => patch({ gym })}
        />
      )}
      {w.items.map((i, index) => {
        if (focus && next?.item.id !== i.id && w.hold?.itemId !== i.id)
          return null
        const ex = exercises.find((e) => e.id === i.exercise)
        const completed =
          i.sets.length > 0 && i.sets.every((s) => s.done || s.skip)
        const hidden =
          !focus &&
          (collapsed.includes(i.id) ||
            (live &&
              completed &&
              data.autoCollapse !== false &&
              !expandedItems.includes(i.id)))
        const toggleItem = () => {
          setExpandedItems(
            hidden
              ? [...expandedItems, i.id]
              : expandedItems.filter((id) => id !== i.id),
          )
          setCollapsed(
            hidden
              ? collapsed.filter((id) => id !== i.id)
              : [...collapsed, i.id],
          )
        }
        const previousItem = logs
          .flatMap((l) => l.items)
          .find(
            (x) =>
              x.exercise === i.exercise &&
              x.mode === i.mode &&
              x.sets.some((s) => s.done),
          )
        const setupKey = JSON.stringify([w.gym ?? '', i.exercise])
        const timed = i.mode === 'time' || i.mode === 'distance'
        const unit = i.mode === 'distance' ? 'km' : data.unit
        const hasWeight = i.mode !== 'time' && i.mode !== 'body'
        const set = (
          n: number,
          p: Partial<Lift>,
          extra: Partial<Workout> = {},
        ) =>
          edit(
            index,
            { sets: i.sets.map((s, k) => (k === n ? { ...s, ...p } : s)) },
            extra,
          )
        return (
          <Card key={i.id}>
            <Pressable
              style={styles.row}
              onPress={focus ? undefined : toggleItem}
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.heading, completed && { color: accent }]}>
                  {completed ? '✓ ' : ''}
                  {ex?.name}
                </Text>
                {prs?.has(i.id) && (
                  <Text style={{ color: '#ffca76', fontWeight: '700' }}>
                    {prs.get(i.id)}
                  </Text>
                )}
                <Label>
                  {i.group ? 'Group ' + i.group + ' · ' : ''}
                  {i.sets.filter((s) => s.done).length}/{i.sets.length} sets ·{' '}
                  {i.rest === undefined ? 'Default rest' : i.rest + 's rest'}
                </Label>
              </View>
              <Button
                small
                label="Exercise options"
                icon="ellipsis-horizontal"
                onPress={() => setSelected(selected === i.id ? '' : i.id)}
              />
              {!focus && (
                <Button
                  small
                  label={hidden ? 'Expand' : 'Collapse'}
                  icon={hidden ? 'chevron-down' : 'chevron-up'}
                  onPress={toggleItem}
                />
              )}
            </Pressable>
            {selected === i.id && (
              <>
                <Field
                  placeholder="Pinned cue · all workouts"
                  value={data.notes[i.exercise] ?? ''}
                  onChangeText={(note) =>
                    preferences({
                      notes: { ...data.notes, [i.exercise]: note },
                    })
                  }
                />
                <Field
                  placeholder={'Machine setup · ' + (w.gym || 'default gym')}
                  value={data.setup?.[setupKey] ?? ''}
                  onChangeText={(note) =>
                    preferences({ setup: { ...data.setup, [setupKey]: note } })
                  }
                />
                <Row>
                  <Button
                    label="Duplicate"
                    small
                    onPress={() =>
                      patch({
                        items: [
                          ...w.items.slice(0, index + 1),
                          {
                            ...i,
                            id: uid(),
                            sets: i.sets.map((s) => ({
                              ...s,
                              done: false,
                              skip: false,
                              rir: '',
                              failure: false,
                            })),
                          },
                          ...w.items.slice(index + 1),
                        ],
                      })
                    }
                  />
                  <Button
                    label="Skip remaining"
                    small
                    onPress={() =>
                      edit(index, {
                        sets: i.sets.map((s) =>
                          s.done ? s : { ...s, skip: true },
                        ),
                      })
                    }
                  />
                </Row>
                <Chips
                  values={Object.values(modes)}
                  value={modes[i.mode]}
                  select={(v) =>
                    edit(index, {
                      mode: Object.keys(modes).find(
                        (k) => modes[k as Item['mode']] === v,
                      ) as Item['mode'],
                    })
                  }
                />
                <Row>
                  <Label>Rest (sec)</Label>
                  <Field
                    style={{ flex: 1 }}
                    keyboardType="number-pad"
                    value={i.rest === undefined ? '' : String(i.rest)}
                    placeholder={String(data.rest)}
                    onChangeText={(v) =>
                      edit(index, {
                        rest: v ? Number(v.replace(/\D/g, '')) : undefined,
                      })
                    }
                  />
                  <Label>Group</Label>
                  <Field
                    placeholder="A"
                    maxLength={2}
                    value={i.group}
                    onChangeText={(group) =>
                      edit(index, { group: group.toUpperCase() })
                    }
                  />
                </Row>
                <Row>
                  <Button
                    label="Move up"
                    icon="arrow-up"
                    disabled={!index}
                    small
                    onPress={() => move(index, -1)}
                  />
                  <Button
                    label="Move down"
                    icon="arrow-down"
                    disabled={index === w.items.length - 1}
                    small
                    onPress={() => move(index, 1)}
                  />
                  <Button label="Replace" small onPress={() => pick(index)} />
                  <Button
                    label="Remove"
                    small
                    onPress={() =>
                      Alert.alert('Remove exercise?', ex?.name, [
                        { text: 'Cancel' },
                        {
                          text: 'Remove',
                          style: 'destructive',
                          onPress: () =>
                            patch({
                              items: w.items.filter((x) => x.id !== i.id),
                            }),
                        },
                      ])
                    }
                  />
                </Row>
              </>
            )}
            {!hidden && (
              <>
                {data.notes[i.exercise] && (
                  <Label>{data.notes[i.exercise]}</Label>
                )}
                {data.setup?.[setupKey] && (
                  <Label>
                    {w.gym || 'Setup'} · {data.setup[setupKey]}
                  </Label>
                )}
                {live && previousItem?.note && previousItem.note !== i.note && (
                  <Pressable
                    onPress={() => edit(index, { note: previousItem.note })}
                  >
                    <Label>
                      Last time · {previousItem.note} · Tap to reuse
                    </Label>
                  </Pressable>
                )}
                {(!focus || selected === i.id || i.note) && (
                  <Field
                    placeholder="Exercise note"
                    value={i.note}
                    onChangeText={(note) => edit(index, { note })}
                  />
                )}
                <Row>
                  <Text style={[styles.sub, { width: 38 }]}>Set</Text>
                  {live && (
                    <Text style={[styles.sub, { flex: 1.25 }]}>Previous</Text>
                  )}
                  {hasWeight && (
                    <Text
                      style={[
                        styles.sub,
                        { flex: 1, color: unit === 'km' ? muted : accent },
                      ]}
                      onPress={
                        unit === 'km'
                          ? undefined
                          : () => {
                              Keyboard.dismiss()
                              setEntry(undefined)
                              preferences({ unit: unit === 'kg' ? 'lb' : 'kg' })
                            }
                      }
                    >
                      {i.mode === 'assisted' ? '− ' : ''}
                      {unit}
                      {ex?.equipment === 'dumbbell' && data.perHand
                        ? ' ea'
                        : ''}
                    </Text>
                  )}
                  <Text style={[styles.sub, { flex: 1 }]}>
                    {timed ? 'Sec' : 'Reps'}
                  </Text>
                  {building && !timed && (
                    <Text style={[styles.sub, { flex: 1 }]}>RIR</Text>
                  )}
                  {!focus && (
                    <Text style={[styles.sub, { width: 39 }]}>
                      {live ? 'Done' : 'Edit'}
                    </Text>
                  )}
                </Row>
                {building && !timed && (
                  <Label>
                    Reps optional · RIR is how many reps you could still do.
                  </Label>
                )}
                {i.sets.map((s, n) => {
                  if (
                    focus &&
                    next?.index !== n &&
                    !(w.hold?.itemId === i.id && w.hold.index === n)
                  )
                    return null
                  const prev = previous(logs, i, n)
                  const key = i.id + '-' + n
                  const expanded = selected === key

                  const copy = (source: Lift) =>
                    set(n, { weight: source.weight, reps: source.reps })
                  const toggle = () => {
                    if (s.done) {
                      set(n, { done: false }, { timer: undefined })
                      return
                    }
                    if (live && w.hold) {
                      Alert.alert('Stop the set timer before logging')
                      return
                    }
                    if (live && w.pausedAt) {
                      Alert.alert('Resume workout to log sets')
                      return
                    }
                    if (
                      hasWeight &&
                      s.weight !== '' &&
                      !Number.isFinite(Number(s.weight))
                    ) {
                      Alert.alert(
                        'Check the weight',
                        'Enter a number or leave this field blank.',
                      )
                      return
                    }
                    const next = w.items.find(
                      (x) =>
                        x.group &&
                        x.group === i.group &&
                        x.id !== i.id &&
                        x.sets[n] &&
                        !x.sets[n]!.done &&
                        !x.sets[n]!.skip,
                    )
                    const total = s.rest ?? i.rest ?? data.rest
                    Keyboard.dismiss()
                    if (live && data.haptics !== false)
                      void Haptics.impactAsync(
                        Haptics.ImpactFeedbackStyle.Light,
                      )
                    if (
                      live &&
                      i.sets.every((set, k) => k === n || set.done || set.skip)
                    ) {
                      setExpandedItems(
                        expandedItems.filter((id) => id !== i.id),
                      )
                    }
                    set(
                      n,
                      {
                        done: true,
                        loggedAt: live ? Date.now() : s.loggedAt,
                        skip: false,
                        perHand: ex?.equipment === 'dumbbell' && data.perHand,
                      },
                      live &&
                        !next &&
                        total &&
                        data.autoRest !== false &&
                        !w.pausedAt
                        ? { timer: { total, until: Date.now() + total * 1000 } }
                        : { timer: undefined },
                    )
                  }
                  return (
                    <View
                      key={key}
                      style={{
                        gap: 9,
                        backgroundColor: s.done
                          ? '#36191e'
                          : s.skip
                            ? '#242426'
                            : undefined,
                        borderRadius: 12,
                        paddingVertical: 4,
                      }}
                    >
                      <Row>
                        <Pressable
                          style={{ width: 38, alignItems: 'center' }}
                          onPress={() => setSelected(expanded ? '' : key)}
                        >
                          <Text
                            style={[
                              styles.text,
                              {
                                color: s.failure
                                  ? '#ffc08b'
                                  : s.done
                                    ? accent
                                    : 'white',
                              },
                            ]}
                          >
                            {s.kind === 'Working' ? n + 1 : s.kind[0]}
                            {s.side && s.side !== 'Both' ? '·' + s.side[0] : ''}
                            {s.failure ? '!' : ''}
                          </Text>
                          <Text style={{ color: muted, fontSize: 11 }}>
                            •••
                          </Text>
                        </Pressable>
                        {live && (
                          <Pressable
                            style={{ flex: 1.25 }}
                            onPress={() => prev?.done && copy(prev)}
                            onLongPress={() =>
                              prev?.done &&
                              Alert.alert(
                                'Previous set',
                                prev.reps +
                                  ' reps · ' +
                                  (prev.rir || '—') +
                                  ' RIR\n' +
                                  (prev.note ?? ''),
                              )
                            }
                          >
                            <Text style={[styles.sub, { fontSize: 13 }]}>
                              {prev?.done ? resultText(prev, i, unit) : '—'}
                            </Text>
                          </Pressable>
                        )}
                        {hasWeight && (
                          <Field
                            style={{ flex: 1, paddingHorizontal: 6 }}
                            keyboardType="decimal-pad"
                            value={
                              entry?.key === key
                                ? entry.text
                                : display(s.weight, unit)
                            }
                            onBlur={() => setEntry(undefined)}
                            placeholder={
                              live && s.targetWeight
                                ? display(s.targetWeight, unit)
                                : '—'
                            }
                            onChangeText={(v) => {
                              const t = v.replace(',', '.')
                              if (/^\d*\.?\d*$/.test(t)) {
                                setEntry({ key, text: t })
                                set(n, {
                                  weight:
                                    t && unit === 'lb'
                                      ? String(Number(t) / factor(unit))
                                      : t,
                                })
                              }
                            }}
                          />
                        )}
                        <Field
                          style={{ flex: 1, paddingHorizontal: 6 }}
                          keyboardType={
                            live || historical
                              ? 'number-pad'
                              : 'numbers-and-punctuation'
                          }
                          value={s.reps}
                          placeholder={live ? s.target || '—' : '—'}
                          onChangeText={(v) =>
                            set(n, {
                              reps: v.replace(
                                live || historical ? /\D/g : /[^\d-]/g,
                                '',
                              ),
                            })
                          }
                        />
                        {building && !timed && (
                          <Field
                            accessibilityLabel={'Target RIR for set ' + (n + 1)}
                            style={{ flex: 1, paddingHorizontal: 6 }}
                            keyboardType="number-pad"
                            maxLength={2}
                            value={s.targetRir ?? '2'}
                            onChangeText={(v) =>
                              set(n, { targetRir: v.replace(/\D/g, '') })
                            }
                          />
                        )}
                        {!focus && (
                          <Button
                            label={
                              live || historical
                                ? 'Complete set'
                                : 'Set options'
                            }
                            small
                            primary={s.done}
                            icon={
                              live || historical
                                ? s.skip
                                  ? 'remove'
                                  : s.done
                                    ? 'checkmark'
                                    : 'checkmark-outline'
                                : 'options-outline'
                            }
                            onPress={
                              live || historical
                                ? toggle
                                : () => setSelected(expanded ? '' : key)
                            }
                          />
                        )}
                      </Row>
                      {live &&
                        timed &&
                        !s.done &&
                        (w.hold?.itemId === i.id && w.hold.index === n ? (
                          <SetTimer
                            hold={w.hold}
                            stop={(seconds) =>
                              set(
                                n,
                                { reps: String(seconds) },
                                { hold: undefined },
                              )
                            }
                          />
                        ) : (
                          <Button
                            small
                            label={
                              s.target ? 'Start countdown' : 'Start stopwatch'
                            }
                            disabled={!!w.hold || !!w.pausedAt}
                            onPress={() =>
                              patch({
                                hold: {
                                  itemId: i.id,
                                  index: n,
                                  started: Date.now(),
                                  target: Number(s.target) || 0,
                                },
                              })
                            }
                          />
                        ))}
                      {live && s.suggestion && !s.done && (
                        <Button
                          small
                          label={
                            'Try ' + display(s.suggestion, unit) + ' ' + unit
                          }
                          onPress={() =>
                            set(n, {
                              weight: s.suggestion,
                              suggestion: undefined,
                            })
                          }
                        />
                      )}
                      {live &&
                        (s.targetWeight ||
                          s.target ||
                          (!timed && s.targetRir) ||
                          s.targetRpe ||
                          s.tempo) && (
                          <Label>
                            Target{' '}
                            {s.targetWeight && hasWeight
                              ? display(s.targetWeight, unit) +
                                ' ' +
                                unit +
                                (s.target ? ' · ' : '')
                              : ''}
                            {s.target
                              ? s.target + ' ' + (timed ? 'sec' : 'reps')
                              : ''}
                            {s.target && !timed && s.targetRir ? ' · ' : ''}
                            {!timed && s.targetRir ? s.targetRir + ' RIR' : ''}
                            {s.targetRpe ? ' · ' + s.targetRpe + ' RPE' : ''}
                            {s.tempo ? ' · ' + s.tempo : ''}
                          </Label>
                        )}
                      {live && focus && (
                        <>
                          <Row>
                            {hasWeight && (
                              <Button
                                small
                                label="Reduce weight"
                                icon="remove"
                                onPress={() =>
                                  set(n, {
                                    weight: String(
                                      Math.max(0, Number(s.weight) - data.step),
                                    ),
                                  })
                                }
                              />
                            )}
                            {hasWeight && (
                              <Text
                                style={[
                                  styles.sub,
                                  { flex: 1, textAlign: 'center' },
                                ]}
                              >
                                {display(String(data.step), unit)} {unit}
                              </Text>
                            )}
                            {hasWeight && (
                              <Button
                                small
                                label="Add weight"
                                icon="add"
                                onPress={() =>
                                  set(n, {
                                    weight: String(
                                      Number(s.weight) + data.step,
                                    ),
                                  })
                                }
                              />
                            )}
                            <Button
                              small
                              label="Remove rep"
                              icon="remove"
                              onPress={() =>
                                set(n, {
                                  reps: String(Math.max(0, Number(s.reps) - 1)),
                                })
                              }
                            />
                            <Text
                              style={[
                                styles.sub,
                                { flex: 1, textAlign: 'center' },
                              ]}
                            >
                              {timed ? '1 sec' : '1 rep'}
                            </Text>
                            <Button
                              small
                              label="Add rep"
                              icon="add"
                              onPress={() =>
                                set(n, { reps: String(Number(s.reps) + 1) })
                              }
                            />
                          </Row>
                          <Row>
                            <Button
                              small
                              label={n ? 'Copy above' : 'Last time'}
                              disabled={!n && !prev?.done}
                              onPress={() => {
                                if (n) copy(i.sets[n - 1]!)
                                else if (prev?.done) copy(prev)
                              }}
                            />
                            <Button
                              label="Set options"
                              small
                              onPress={() => setSelected(expanded ? '' : key)}
                            />
                            <Button
                              small
                              label="Skip"
                              onPress={() => set(n, { skip: true })}
                            />
                          </Row>
                          <Button
                            label="Complete set"
                            icon="checkmark"
                            primary
                            onPress={toggle}
                          />
                        </>
                      )}
                      {expanded && (
                        <>
                          <Row>
                            <Button
                              small
                              label="Insert set"
                              onPress={() => {
                                edit(index, {
                                  sets: [
                                    ...i.sets.slice(0, n),
                                    lift(),
                                    ...i.sets.slice(n),
                                  ],
                                })
                                setSelected('')
                              }}
                            />
                            <Button
                              small
                              label="Duplicate set"
                              onPress={() => {
                                edit(index, {
                                  sets: [
                                    ...i.sets.slice(0, n + 1),
                                    {
                                      ...s,
                                      done: false,
                                      skip: false,
                                      rir: '',
                                      rpe: undefined,
                                      loggedAt: undefined,
                                    },
                                    ...i.sets.slice(n + 1),
                                  ],
                                })
                                setSelected('')
                              }}
                            />
                            <Button
                              small
                              icon="arrow-up"
                              label="Move set up"
                              disabled={!n}
                              onPress={() => {
                                const sets = i.sets.slice()
                                sets.splice(n, 1)
                                sets.splice(n - 1, 0, s)
                                edit(index, { sets })
                                setSelected('')
                              }}
                            />
                            <Button
                              small
                              icon="arrow-down"
                              label="Move set down"
                              disabled={n === i.sets.length - 1}
                              onPress={() => {
                                const sets = i.sets.slice()
                                sets.splice(n, 1)
                                sets.splice(n + 1, 0, s)
                                edit(index, { sets })
                                setSelected('')
                              }}
                            />
                          </Row>
                          <Button
                            label="Fill remaining sets"
                            small
                            disabled={n === i.sets.length - 1}
                            onPress={() =>
                              edit(index, { sets: fillDown(i.sets, n) })
                            }
                          />
                          {!timed && (
                            <Chips
                              values={['Both', 'Left', 'Right', 'Alternating']}
                              value={s.side ?? 'Both'}
                              select={(side) =>
                                set(n, { side: side as Lift['side'] })
                              }
                            />
                          )}
                          <Row>
                            <Label>
                              {building ? 'Target RPE' : 'Actual RPE'}
                            </Label>
                            <Field
                              keyboardType="decimal-pad"
                              style={{ flex: 1 }}
                              value={
                                building ? (s.targetRpe ?? '') : (s.rpe ?? '')
                              }
                              onChangeText={(v) => {
                                if (/^([0-9](\.\d?)?|10)?$/.test(v))
                                  set(
                                    n,
                                    building ? { targetRpe: v } : { rpe: v },
                                  )
                              }}
                            />
                            {!building && (
                              <>
                                <Label>RIR</Label>
                                <Field
                                  keyboardType="number-pad"
                                  style={{ flex: 1 }}
                                  value={s.rir}
                                  onChangeText={(v) =>
                                    set(n, { rir: v.replace(/\D/g, '') })
                                  }
                                />
                              </>
                            )}
                          </Row>
                          <Field
                            placeholder="Tempo · e.g. 3-1-1"
                            value={s.tempo ?? ''}
                            onChangeText={(tempo) => set(n, { tempo })}
                          />
                          <Field
                            placeholder="Technique tags"
                            value={s.tags ?? ''}
                            onChangeText={(tags) => set(n, { tags })}
                          />
                          <Field
                            placeholder="Set note"
                            value={s.note ?? ''}
                            onChangeText={(note) => set(n, { note })}
                          />
                          <Chips
                            values={kinds}
                            value={s.kind}
                            select={(kind) => set(n, { kind })}
                          />
                          <Row>
                            <Button
                              small
                              label="Failure"
                              primary={s.failure}
                              onPress={() => set(n, { failure: !s.failure })}
                            />
                            <Button
                              small
                              label={s.skip ? 'Unskip' : 'Skip'}
                              onPress={() =>
                                set(n, { skip: !s.skip, done: false })
                              }
                            />
                            <Button
                              small
                              label="Copy above"
                              disabled={!n}
                              onPress={() => copy(i.sets[n - 1]!)}
                            />
                            <Button
                              small
                              label="Delete"
                              icon="trash-outline"
                              onPress={() => {
                                edit(index, {
                                  sets: i.sets.filter((_, k) => k !== n),
                                })
                                setSelected('')
                              }}
                            />
                          </Row>
                          <Row>
                            <Label>Rest (s)</Label>
                            <Field
                              style={{ flex: 1 }}
                              keyboardType="number-pad"
                              placeholder={String(i.rest ?? data.rest)}
                              value={s.rest === undefined ? '' : String(s.rest)}
                              onChangeText={(v) =>
                                set(n, {
                                  rest: v
                                    ? Number(v.replace(/\D/g, ''))
                                    : undefined,
                                })
                              }
                            />
                            {hasWeight && (
                              <Button
                                small
                                label="Reduce weight"
                                icon="remove"
                                onPress={() =>
                                  set(n, {
                                    weight: String(
                                      Math.max(0, Number(s.weight) - data.step),
                                    ),
                                  })
                                }
                              />
                            )}
                            {hasWeight && (
                              <Button
                                small
                                label="Add weight"
                                icon="add"
                                onPress={() =>
                                  set(n, {
                                    weight: String(
                                      Number(s.weight) + data.step,
                                    ),
                                  })
                                }
                              />
                            )}
                          </Row>
                        </>
                      )}
                      {!expanded && !building && !timed && data.effort && (
                        <Row>
                          <Label>Actual RIR</Label>
                          <Field
                            style={{ flex: 1 }}
                            keyboardType="number-pad"
                            value={s.rir}
                            onChangeText={(rir) =>
                              set(n, { rir: rir.replace(/\D/g, '') })
                            }
                          />
                        </Row>
                      )}
                    </View>
                  )
                })}
                {(!focus || selected === i.id) && (
                  <Button
                    label="Add set"
                    icon="add"
                    onPress={() =>
                      edit(index, {
                        sets: [
                          ...i.sets,
                          {
                            ...(i.sets.at(-1) ?? lift()),
                            rir: '',
                            rpe: undefined,
                            loggedAt: undefined,
                            suggestion: undefined,
                            failure: false,
                            done: false,
                            skip: false,
                          },
                        ],
                      })
                    }
                  />
                )}
              </>
            )}
          </Card>
        )
      })}
      <Button
        label="Add exercise"
        icon="add-circle-outline"
        primary
        onPress={() => pick()}
      />
      {focus && !w.note && !showNotes && (
        <Button small label="Add note" onPress={() => setShowNotes(true)} />
      )}
      {(!focus || w.note || showNotes) && (
        <Field
          multiline
          placeholder="Workout notes"
          value={w.note}
          onChangeText={(note) => patch({ note })}
        />
      )}
      {!live && <Button label={saveLabel} onPress={finish} />}
    </>
  )
}
