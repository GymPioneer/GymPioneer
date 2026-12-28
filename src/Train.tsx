import React, { useState } from 'react'
import { Pressable, ScrollView, View, Text } from 'react-native'

import { CalendarDays, ChevronRight, Check } from 'lucide-react-native'
import {
  Data,
  Workout,
  blank,
  clock,
  resultText,
  elapsed,
  nextSet,
  previous,
  template,
  weekOrder,
  weekdays,
} from './model'
import {
  Button,
  Card,
  Field,
  Heading,
  Row,
  Label,
  styles,
  muted,
  accent,
} from './ui'

import { shareRoutine } from './Transfers'

type Props = {
  view: 'Dashboard' | 'Overview' | 'Routines'
  go: (
    tab: 'Routines' | 'Library' | 'History' | 'Progress' | 'Schedule',
  ) => void
  data: Data
  name: (id: string) => string
  save: (p: Partial<Data>) => void
  begin: (w: Workout) => void
  build: (w: Workout) => void
  resumeDraft: () => void
  progress: () => void
}
const dayKey = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
const sets = (w: Workout) => w.items.reduce((sum, i) => sum + i.sets.length, 0)
const completed = (w: Workout) =>
  w.items.reduce((sum, i) => sum + i.sets.filter((s) => s.done).length, 0)
export function suggestedRoutine(data: Data, day: number) {
  const list = data.routines.filter((r) => !r.archived)
  const scheduled = list.find((r) => r.id === data.schedule[day])
  if (scheduled) return scheduled
  const last = data.logs
    .map((l) => list.find((r) => r.id === l.source))
    .find(Boolean)
  if (!last) return list.find((r) => r.pin) ?? list[0]
  const split = list.filter((r) => r.folder === last.folder)
  return split[(split.indexOf(last) + 1) % split.length]
}
function lastDate(log: Workout | undefined, now: Date) {
  if (!log) return 'New'
  const days = Math.round(
    (dayKey(now) - dayKey(new Date(log.started))) / 86400000,
  )
  return days === 0
    ? 'Today'
    : days === 1
      ? 'Yesterday'
      : days > 0
        ? days + ' days ago'
        : 'Upcoming'
}
export default function Train({
  view,
  go,
  data,
  name,
  save,
  begin,
  build,
  progress,
  resumeDraft,
}: Props) {
  const [filter, setFilter] = useState(false)
  const [query, setQuery] = useState('')
  const [folder, setFolder] = useState('')
  const [sort, setSort] = useState('Pinned')
  const [archive, setArchive] = useState(false)
  const [open, setOpen] = useState('')
  const [preview, setPreview] = useState(false)
  const now = new Date()
  const today = now.getDay()
  const active = data.active
  const suggestion = suggestedRoutine(data, today)
  const featured = active ?? suggestion
  const next = featured && nextSet(featured)
  const last = (r: Workout) => data.logs.find((l) => l.source === r.id)
  const prior = next && previous(data.logs, next.item, next.index)
  const monday = new Date(now)
  monday.setDate(monday.getDate() - weekOrder.indexOf(today))
  const week = data.logs.filter(
    (l) => l.started >= dayKey(monday) && l.started <= now.getTime(),
  )
  const folders = [
    ...new Set(data.routines.map((r) => r.folder).filter(Boolean)),
  ]
  const routines = data.routines.filter(
    (r) =>
      r.archived === archive &&
      (!folder || r.folder === folder) &&
      [r.name, r.folder, ...r.items.map((i) => name(i.exercise))]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  )
  if (sort === 'Name') routines.sort((a, b) => a.name.localeCompare(b.name))
  if (sort === 'Recent')
    routines.sort((a, b) => (last(b)?.started ?? 0) - (last(a)?.started ?? 0))
  if (sort === 'Pinned') routines.sort((a, b) => Number(b.pin) - Number(a.pin))
  const change = (r: Workout, patch: Partial<Workout>) =>
    save({
      routines: data.routines.map((x) =>
        x.id === r.id ? { ...r, ...patch } : x,
      ),
    })
  return (
    <>
      {view !== 'Routines' && (
        <>
          <View
            style={{
              backgroundColor: '#19191c',
              borderRadius: 14,
              padding: 18,
              gap: 12,
              borderColor: active ? '#dc2626' : '#303036',
              borderWidth: 1,
            }}
          >
            <Row>
              <Text
                style={{
                  color: active ? '#f5f5f5' : muted,
                  fontFamily: 'InterBold',
                  fontSize: active ? 23 : 14,
                  flex: 1,
                }}
              >
                {active
                  ? 'In progress'
                  : suggestion && data.schedule[today] === suggestion.id
                    ? 'Today’s workout'
                    : suggestion
                      ? 'Up next'
                      : 'Quick start'}
              </Text>
              {featured && (
                <Label>
                  {active
                    ? completed(active) + ' / ' + sets(active) + ' sets'
                    : featured.items.length +
                      ' exercises · ' +
                      sets(featured) +
                      ' sets'}
                </Label>
              )}
            </Row>
            <Text style={[styles.title, { fontSize: active ? 27 : 25 }]}>
              {featured?.name ?? 'Freestyle'}
            </Text>
            {next ? (
              <View style={{ gap: 4 }}>
                <Text style={styles.text}>
                  {name(next.item.exercise)} · Set {next.index + 1}
                </Text>
                {prior?.done && (prior.reps || prior.weight) && (
                  <Label>
                    Last time · {resultText(prior, next.item, data.unit)}
                  </Label>
                )}
              </View>
            ) : (
              <Label>
                {active?.items.length
                  ? 'All sets logged'
                  : 'Add exercises as you go'}
              </Label>
            )}
            {active && sets(active) > 0 && (
              <View
                style={{
                  backgroundColor: '#171317',
                  height: 7,
                  borderRadius: 9,
                }}
              >
                <View
                  style={{
                    height: 7,
                    borderRadius: 9,
                    backgroundColor: accent,
                    width: (completed(active) / sets(active)) * 100 + '%',
                  }}
                />
              </View>
            )}
            <Row>
              <Button
                flex
                primary
                icon="play"
                label={active ? 'Resume workout' : 'Start workout'}
                onPress={() => begin(featured ?? blank('Freestyle'))}
              />
              {featured && !active && (
                <Button label="Preview" onPress={() => setPreview(!preview)} />
              )}
            </Row>
            {featured &&
              !active &&
              preview &&
              featured.items.map((i) => (
                <Label key={i.id}>
                  {i.sets.length} × {name(i.exercise)}
                </Label>
              ))}
          </View>

          <Pressable
            accessibilityLabel="Weekly calendar"
            accessibilityRole="button"
            onPress={() => go('Schedule')}
            style={{ gap: 10, paddingHorizontal: 4 }}
          >
            <Row>
              <Text style={[styles.text, { flex: 1 }]}>This week</Text>
              <Label>
                {week.length} {week.length === 1 ? 'workout' : 'workouts'} ·{' '}
                {week.reduce((sum, l) => sum + completed(l), 0)} sets
              </Label>
              <CalendarDays size={19} color={muted} />
            </Row>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {weekOrder.map((day, k) => {
                const d = new Date(monday)
                d.setDate(monday.getDate() + k)
                const done = week.some(
                  (l) => dayKey(new Date(l.started)) === dayKey(d),
                )
                const planned = data.routines.some(
                  (r) => !r.archived && r.id === data.schedule[day],
                )
                return (
                  <View
                    key={day}
                    style={{
                      flex: 1,
                      alignItems: 'center',
                      paddingVertical: 7,
                      borderWidth: 1,
                      borderColor: day === today ? accent : '#303034',
                      backgroundColor: done ? '#401a21' : '#18181b',
                      borderRadius: 12,
                      gap: 3,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 11,
                        color: day === today ? accent : muted,
                      }}
                    >
                      {weekdays[day]!.slice(0, 3)}
                    </Text>
                    {done ? (
                      <Check color={accent} size={18} />
                    ) : (
                      <Text
                        style={{
                          color: planned ? '#ff9398' : 'white',
                          fontWeight: '600',
                        }}
                      >
                        {d.getDate()}
                      </Text>
                    )}
                  </View>
                )
              })}
            </View>
          </Pressable>
          {view === 'Dashboard' && (
            <Row>
              <Button label="My routines" flex onPress={() => go('Routines')} />
              <Button label="Progress" flex onPress={progress} />
            </Row>
          )}
          {view === 'Overview' && (
            <Row>
              <Button
                label="Empty workout"
                flex
                disabled={!!active}
                onPress={() => begin(blank('Freestyle'))}
              />
              <Button
                label="Create routine"
                flex
                onPress={() => build(blank())}
              />
            </Row>
          )}
          {data.logs[0] && (
            <Pressable
              onPress={() => go('History')}
              style={[styles.row, { paddingVertical: 10 }]}
            >
              <View style={{ flex: 1, gap: 5 }}>
                <Label>Last workout · {lastDate(data.logs[0], now)}</Label>
                <Heading>{data.logs[0].name}</Heading>
              </View>
              <Label>{completed(data.logs[0])} sets</Label>
              <ChevronRight color={muted} size={18} />
            </Pressable>
          )}
        </>
      )}
      {data.draft && (
        <Button
          label={'Continue draft · ' + data.draft.name}
          onPress={resumeDraft}
        />
      )}
      {view === 'Routines' && (
        <>
          <Row>
            <Text style={[styles.title, { flex: 1, fontSize: 23 }]}>
              My routines
            </Text>

            <Button
              small
              label="Search and sort"
              icon="search-outline"
              primary={filter || !!query || !!folder || archive}
              onPress={() => setFilter(!filter)}
            />
            <Button
              small
              label="Create routine"
              primary
              onPress={() => build(blank())}
            />
          </Row>
          {!active && (
            <Button
              label="Empty workout"
              small
              onPress={() => begin(blank('Freestyle'))}
            />
          )}
          {filter && (
            <Card>
              <Field
                placeholder="Search routines or exercises"
                value={query}
                onChangeText={setQuery}
                clearButtonMode="while-editing"
              />
              <Row>
                {['Pinned', 'Recent', 'Name'].map((s) => (
                  <Button
                    key={s}
                    label={s}
                    small
                    primary={s === sort}
                    onPress={() => setSort(s)}
                  />
                ))}
                <Button
                  label="Archive"
                  small
                  primary={archive}
                  onPress={() => setArchive(!archive)}
                />
              </Row>
              {folders.length > 0 && (
                <ScrollView horizontal contentContainerStyle={{ gap: 8 }}>
                  {['', ...folders].map((f) => (
                    <Button
                      key={f}
                      label={f || 'All folders'}
                      small
                      primary={folder === f}
                      onPress={() => setFolder(f)}
                    />
                  ))}
                </ScrollView>
              )}
              <Button
                small
                label="Reset filters"
                onPress={() => {
                  setFolder('')
                  setQuery('')
                  setArchive(false)
                  setSort('Pinned')
                }}
              />
            </Card>
          )}
          {!routines.length && (
            <Label>
              {archive ? 'No archived routines' : 'No matching routines'}
            </Label>
          )}
          {routines.map((r) => (
            <Card key={r.id}>
              <Row>
                <Pressable
                  style={{ flex: 1, gap: 4 }}
                  onPress={() => setOpen(open === r.id ? '' : r.id)}
                >
                  <Heading>
                    {r.pin ? '★ ' : ''}
                    {r.name}
                  </Heading>
                  <Label>
                    {r.folder ? r.folder + ' · ' : ''}
                    {r.items.length} exercises · {sets(r)} sets
                  </Label>
                  <Text style={{ color: '#ff9ba0', fontSize: 13 }}>
                    {last(r)
                      ? 'Last · ' + lastDate(last(r), now)
                      : 'New routine'}
                    {last(r) ? ' · ' + clock(elapsed(last(r)!) / 1000) : ''}
                  </Text>
                </Pressable>
                <Button
                  small
                  label="Options"
                  icon={open === r.id ? 'chevron-up' : 'ellipsis-horizontal'}
                  onPress={() => setOpen(open === r.id ? '' : r.id)}
                />
                {!archive && !active && (
                  <Button
                    small
                    label="Start"
                    primary
                    icon="play"
                    onPress={() => begin(r)}
                  />
                )}
              </Row>
              {open === r.id && (
                <>
                  {r.items.map((i) => (
                    <Label key={i.id}>
                      {i.sets.length} × {name(i.exercise)}
                    </Label>
                  ))}
                  <Row>
                    <Button label="Edit" small onPress={() => build(r)} />
                    <Button
                      label="Duplicate"
                      small
                      onPress={() => build(template(r, r.name + ' copy'))}
                    />
                    <Button
                      label={r.pin ? 'Unpin' : 'Pin'}
                      small
                      onPress={() => change(r, { pin: !r.pin })}
                    />
                    <Button
                      label={archive ? 'Restore' : 'Archive'}
                      small
                      onPress={() => change(r, { archived: !archive })}
                    />
                  </Row>
                  <Button
                    label="Share routine"
                    onPress={() => shareRoutine(data, r)}
                  />
                </>
              )}
            </Card>
          ))}
        </>
      )}
    </>
  )
}
