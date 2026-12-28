import { useState } from 'react'
import {
  Alert,
  Linking,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { accent, muted, panel } from './ui'
import type { Data } from './model'
import { weekdays as days, weekOrder, Workout } from './model'

type Gym = Data['gyms'][number]
type Props = { data: Data; save: (patch: Partial<Data>) => void }

const sections = ['Plates', 'Schedule', 'Settings'] as const
const defaultGym: Gym = {
  name: 'Main gym',
  bar: 20,
  plates: [20, 20, 20, 20, 20, 20, 20, 10, 10, 5, 2.5, 1.25],
}

function numberFrom(text: string) {
  return Number(text.trim().replace(',', '.'))
}

function format(value: number) {
  return String(Number(value.toFixed(2)))
}

// Each entry represents one pair. Find the closest load at or below the target.
function loadBar(gym: Gym, target: number) {
  const capacity = Math.round((target - gym.bar) * 500)
  // A fixed-size table bounds memory even with many unusual plate weights.
  const options = new Uint32Array(Math.max(0, capacity) + 1)
  const inventory = [...gym.plates].sort((a, b) => b - a)
  for (const [index, plate] of inventory.entries()) {
    const grams = Math.round(plate * 1000)
    // Descending totals keep a given plate from being counted twice.
    for (let next = capacity; next >= grams; next--) {
      const previous = options[next - grams] ?? 0
      if (options[next] || (!previous && next !== grams)) continue
      options[next] = previous | (1 << index)
    }
  }
  let best = Math.max(0, capacity)
  while (best && !options[best]) best--
  const mask = options[best] ?? 0
  const plates = inventory.filter((_, index) => mask & (1 << index))
  return { weight: gym.bar + best / 500, plates }
}

function Button({
  label,
  onPress,
  selected = false,
}: {
  label: string
  onPress: () => void
  selected?: boolean
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        selected && styles.selected,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.text, selected && styles.dark]}>{label}</Text>
    </Pressable>
  )
}

function Field({
  label,
  value,
  onChange,
  numeric = true,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  numeric?: boolean
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        maxLength={numeric ? 8 : 40}
        style={[styles.input, !numeric && styles.name]}
        keyboardType={numeric ? 'decimal-pad' : 'default'}
        accessibilityLabel={label}
        selectionColor={accent}
      />
    </View>
  )
}

function GymEditor({
  gym,
  unit,
  scale,
  commit,
  cancel,
}: {
  gym: Gym
  unit: string
  scale: number
  commit: (gym: Gym) => void
  cancel: () => void
}) {
  const [name, setName] = useState(gym.name)
  const [bar, setBar] = useState(format(gym.bar * scale))
  const [plates, setPlates] = useState(
    gym.plates.map((plate) => format(plate * scale)).join(', '),
  )
  function apply() {
    const weight =
      bar === format(gym.bar * scale) ? gym.bar : numberFrom(bar) / scale
    const inventory = plates.trim()
      ? plates.split(/[,\s]+/).map((value, index) => {
          const existing = gym.plates[index]
          return existing && format(existing * scale) === value
            ? existing
            : Number(value) / scale
        })
      : []
    if (
      !name.trim() ||
      !(weight > 0 && weight <= 100) ||
      inventory.length > 24 ||
      inventory.some((plate) => !(plate >= 0.1 && plate <= 100))
    ) {
      Alert.alert(
        'Check your equipment',
        'Enter a name, a bar weight up to 100 kg, and up to 24 pairs of plates weighing 0.1–100 kg each.',
      )
      return
    }
    commit({ name: name.trim(), bar: weight, plates: inventory })
  }
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Gym equipment</Text>
      <Field label="Gym name" value={name} onChange={setName} numeric={false} />
      <Field label={'Bar weight · ' + unit} value={bar} onChange={setBar} />
      <Text style={styles.label}>Plates per side · {unit}</Text>
      <TextInput
        accessibilityLabel="Plates per side"
        style={styles.inventory}
        value={plates}
        onChangeText={setPlates}
        multiline
        maxLength={240}
        selectionColor={accent}
      />
      <Text style={styles.caption}>
        List each plate once per pair. Use commas between weights and a decimal
        point for fractions.
      </Text>
      <View style={styles.wrap}>
        <Button label="Cancel" onPress={cancel} />
        <Button label="Save gym" selected onPress={apply} />
      </View>
    </View>
  )
}

function Plates({ data, save }: Props) {
  const { unit } = data
  const scale = unit === 'lb' ? 2.2046226218 : 1
  const gyms = data.gyms.length ? data.gyms : [defaultGym]
  const [index, setIndex] = useState(0)
  const [editor, setEditor] = useState<Gym | null>(null)
  const [target, setTarget] = useState(format(100 * scale))
  const gym = gyms[index] ?? defaultGym
  const desired = numberFrom(target) / scale
  const valid = desired >= gym.bar - 0.003 && desired <= 1000
  const load = valid ? loadBar(gym, desired) : null
  const display = (weight: number) => format(weight * scale)
  const warmups = load
    ? [0.4, 0.6, 0.8].map(
        (fraction) =>
          loadBar(gym, Math.max(gym.bar, load.weight * fraction)).weight,
      )
    : []
  if (editor)
    return (
      <GymEditor
        gym={editor}
        unit={unit}
        scale={scale}
        cancel={() => setEditor(null)}
        commit={(next) => {
          const updated = [...gyms]
          const position = editor === gym ? index : gyms.length
          updated[position] = next
          save({ gyms: updated })
          setIndex(position)
          setEditor(null)
        }}
      />
    )
  return (
    <>
      <View style={styles.wrap}>
        {gyms.map((item, i) => (
          <Button
            key={i}
            label={item.name}
            selected={i === index}
            onPress={() => setIndex(i)}
          />
        ))}
        <Button
          label="+ Gym"
          onPress={() => setEditor({ ...defaultGym, name: '' })}
        />
      </View>
      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.title}>
            Bar · {display(gym.bar)} {unit}
          </Text>
          <Button label="Edit gym" onPress={() => setEditor(gym)} />
        </View>
        <Field
          label={'Working weight · ' + unit}
          value={target}
          onChange={setTarget}
        />
        {load ? (
          <>
            <Text style={styles.result}>
              {display(load.weight)} {unit}
            </Text>
            <Text style={styles.label}>
              {Math.abs(load.weight - desired) * scale > 0.005
                ? 'Closest available load below target'
                : 'Total weight'}
            </Text>
            <View style={styles.rail}>
              <View style={styles.collar} />
              {load.plates.slice(0, 12).map((plate, i) => (
                <View
                  key={i}
                  style={[
                    styles.plate,
                    {
                      height: 38 + Math.min(plate, 25) * 2,
                      backgroundColor: [accent, '#fc9c9f', '#ededf0'][i % 3],
                    },
                  ]}
                />
              ))}
            </View>
            <Text style={styles.label}>Each side</Text>
            <Text style={styles.title}>
              {load.plates.length
                ? load.plates.map(display).join(' + ') + ' ' + unit
                : 'Bar only'}
            </Text>
          </>
        ) : (
          <Text style={styles.label}>
            Enter a weight between {display(gym.bar)} and {display(1000)} {unit}
            .
          </Text>
        )}
      </View>
      {load && (
        <View style={styles.card}>
          <Text style={styles.title}>Warm-up sets</Text>
          {[...new Set(warmups)]
            .filter((weight) => weight < load.weight)
            .map((weight, i) => (
              <View key={weight} style={styles.row}>
                <Text style={styles.label}>Set {i + 1}</Text>
                <Text style={styles.text}>
                  {display(weight)} {unit} × {[8, 5, 3][i]}
                </Text>
              </View>
            ))}
          <Text style={styles.caption}>
            Suggested loads rounded down to the available plates.
          </Text>
        </View>
      )}
      {gyms.length > 1 && (
        <Button
          label="Remove gym"
          onPress={() =>
            Alert.alert('Remove ' + gym.name + '?', undefined, [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Remove',
                style: 'destructive',
                onPress: () => {
                  save({ gyms: gyms.filter((_, i) => i !== index) })
                  setIndex(0)
                },
              },
            ])
          }
        />
      )}
    </>
  )
}

export function Schedule({
  data,
  save,
  create,
  start,
}: Props & { create?: (day: number) => void; start?: (w: Workout) => void }) {
  const [editing, setEditing] = useState<number | null>(null)
  const [week, setWeek] = useState(0)
  const now = new Date()
  const monday = new Date(now)
  monday.setDate(now.getDate() - weekOrder.indexOf(now.getDay()) + week * 7)
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Weekly calendar</Text>
      <View style={styles.wrap}>
        <Button
          label="Previous week"
          selected={false}
          onPress={() => setWeek(week - 1)}
        />
        <Button
          label="This week"
          selected={week === 0}
          onPress={() => setWeek(0)}
        />
        <Button
          label="Next week"
          selected={false}
          onPress={() => setWeek(week + 1)}
        />
      </View>
      <Text style={styles.caption}>Routine assignments repeat every week.</Text>
      {weekOrder.map((index) => {
        const day = days[index]!
        const date = new Date(monday)
        date.setDate(monday.getDate() + weekOrder.indexOf(index))
        const routine = data.routines.find(
          (item) => item.id === data.schedule[index] && !item.archived,
        )
        function assign(id: string) {
          save({
            schedule: days.map((_, i) =>
              i === index ? id : (data.schedule[i] ?? ''),
            ),
          })
          setEditing(null)
        }
        return (
          <View key={day}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: editing === index }}
              style={styles.day}
              onPress={() => setEditing(editing === index ? null : index)}
            >
              <Text
                style={[
                  styles.text,
                  week === 0 && now.getDay() === index && styles.accent,
                ]}
              >
                {day.slice(0, 3)}{' '}
                {date.toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                })}
              </Text>
              <Text style={styles.label}>{routine?.name ?? 'Rest'}</Text>
              <Ionicons
                name={editing === index ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={muted}
              />
            </Pressable>
            {editing === index && (
              <View style={styles.wrap}>
                {create && (
                  <Button
                    label="Create workout"
                    selected={false}
                    onPress={() => create(index)}
                  />
                )}
                {routine && start && (
                  <Button
                    label="Start workout"
                    selected={false}
                    onPress={() => start(routine)}
                  />
                )}
                <Button
                  label="Rest"
                  selected={!routine}
                  onPress={() => assign('')}
                />
                {data.routines
                  .filter((item) => !item.archived)
                  .map((item) => (
                    <Button
                      key={item.id}
                      label={item.name}
                      selected={routine?.id === item.id}
                      onPress={() => assign(item.id)}
                    />
                  ))}
              </View>
            )}
          </View>
        )
      })}
      {!data.routines.length && (
        <Text style={styles.caption}>
          Save a routine to assign it to a day.
        </Text>
      )}
    </View>
  )
}

function Settings({ data, save }: Props) {
  const scale = data.unit === 'lb' ? 2.2046226218 : 1
  const settings = [
    ['Keep screen awake', 'awake'],
    ['Rest alerts', 'alerts'],
    ['Log actual RIR', 'effort'],
    ['Dumbbell weight per hand', 'perHand'],
    ['Auto-collapse finished exercises', 'autoCollapse'],
    ['Start rest automatically', 'autoRest'],
    ['Previous sets from this routine only', 'previousRoutine'],
    ['Set completion haptics', 'haptics'],
  ] as const
  return (
    <>
      <View style={styles.card}>
        <Text style={styles.title}>Workout defaults</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Weight unit</Text>
          {['kg', 'lb'].map((unit) => (
            <Button
              key={unit}
              label={unit}
              selected={unit === data.unit}
              onPress={() => save({ unit })}
            />
          ))}
        </View>
        <Text style={styles.label}>Rest time</Text>
        <View style={styles.wrap}>
          {[30, 60, 90, 120, 180].map((rest) => (
            <Button
              key={rest}
              label={rest + 's'}
              selected={data.rest === rest}
              onPress={() => save({ rest })}
            />
          ))}
        </View>
        {(['step', 'increase'] as const).map((key) => {
          const current = Number(format(data[key] * scale))
          const choices =
            key === 'increase'
              ? [0, 0.5, 1, 1.25, 2.5, 5, 10]
              : [0.5, 1, 1.25, 2.5, 5, 10]
          return (
            <View key={key} style={styles.container}>
              <Text style={styles.label}>
                {key === 'step' ? 'Weight increment' : 'Progression increase'} ·{' '}
                {data.unit}
              </Text>
              <View style={styles.wrap}>
                {[...new Set([...choices, current])]
                  .sort((a, b) => a - b)
                  .map((value) => (
                    <Button
                      key={value}
                      label={value === 0 ? 'Off' : String(value)}
                      selected={value === current}
                      onPress={() => save({ [key]: value / scale })}
                    />
                  ))}
              </View>
            </View>
          )
        })}
        <Text style={styles.caption}>
          Suggest a heavier weight when all working sets meet their targets. For
          sets without rep targets, log actual RIR to get suggestions.
        </Text>
      </View>
      <View style={styles.card}>
        {settings.map(([label, key]) => (
          <View key={key} style={styles.row}>
            <Text style={styles.label}>{label}</Text>
            <Switch
              accessibilityLabel={label}
              trackColor={{ true: accent, false: '#414146' }}
              value={data[key] ?? key !== 'previousRoutine'}
              onValueChange={(value) => save({ [key]: value })}
            />
          </View>
        ))}
      </View>
    </>
  )
}

export default function Tools(props: Props) {
  const [section, setSection] = useState<(typeof sections)[number]>('Plates')
  return (
    <View style={styles.container}>
      <View style={styles.wrap}>
        {sections.map((label) => (
          <Button
            key={label}
            label={label}
            selected={section === label}
            onPress={() => setSection(label)}
          />
        ))}
      </View>
      {section === 'Plates' && <Plates {...props} />}
      {section === 'Schedule' && <Schedule {...props} />}
      {section === 'Settings' && <Settings {...props} />}
      <Pressable
        accessibilityRole="link"
        onPress={() =>
          Linking.openURL('https://github.com/GymPioneer/GymPioneer')
        }
        style={styles.row}
      >
        <Ionicons name="logo-github" size={20} color={muted} />
        <Text style={styles.label}>Source on GitHub</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { gap: 16 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  day: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 54,
    borderBottomWidth: 1,
    borderColor: '#353539',
  },
  card: { padding: 18, borderRadius: 22, backgroundColor: panel, gap: 14 },
  button: {
    backgroundColor: '#29292d',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 44,
    justifyContent: 'center',
  },
  selected: { backgroundColor: accent },
  pressed: { opacity: 0.7 },
  text: { color: 'white', fontSize: 15, fontWeight: '600' },
  dark: { color: '#09090b' },
  accent: { color: accent },
  title: { color: 'white', fontSize: 19, fontWeight: '700', flexShrink: 1 },
  label: { color: muted, fontSize: 15, flexShrink: 1, flexGrow: 1 },
  caption: { color: muted, fontSize: 13, lineHeight: 18 },
  input: {
    backgroundColor: '#09090b',
    color: 'white',
    fontSize: 18,
    padding: 12,
    borderRadius: 12,
    width: 100,
    textAlign: 'right',
  },
  name: { flex: 1, textAlign: 'left' },
  inventory: {
    backgroundColor: '#09090b',
    color: 'white',
    fontSize: 16,
    padding: 12,
    borderRadius: 12,
    minHeight: 72,
  },
  result: {
    fontSize: 36,
    fontWeight: '800',
    color: accent,
    fontVariant: ['tabular-nums'],
  },
  rail: { height: 92, flexDirection: 'row', alignItems: 'center', gap: 3 },
  collar: { backgroundColor: muted, width: 12, height: 42, borderRadius: 4 },
  plate: { width: 12, borderRadius: 4 },
})
