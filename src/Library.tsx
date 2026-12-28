import { useMemo, useState } from 'react'
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { uid, type Exercise } from './model'
import { bg, Field, accent, muted, panel } from './ui'

type Props = {
  aliases: Record<string, string>
  onAlias: (id: string, text: string) => void
  recent: string[]
  alternatives?: Exercise
  onBatch?: (exercises: Exercise[]) => void
  exercises: Exercise[]
  favorites: string[]
  notes: Record<string, string>
  onFavorites: (ids: string[]) => void
  onNote: (id: string, note: string) => void
  onCreate: (exercise: Exercise) => void
  onEdit: (exercise: Exercise) => void
  onPick?: (id: string, exercise: Exercise) => void
}

const pageSize = 24
const aliases: Record<string, string> = {
  rdl: 'romanian deadlift',
  dl: 'deadlift',
  bss: 'bulgarian split squat',
  chinup: 'chin',
  pulldown: 'pull',
  db: 'dumbbell',
  bb: 'barbell',
  ohp: 'overhead press',
  abs: 'abdominals',
  quads: 'quadriceps',
}

function normalize(value: string) {
  return value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

function label(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function metadata(...values: (string | null | undefined)[]) {
  return values
    .filter((value): value is string => !!value)
    .map(label)
    .join(' · ')
}

function options(values: (string | null)[]) {
  return [...new Set(values.filter((value): value is string => !!value))].sort()
}

function Chips({
  values,
  selected,
  select,
}: {
  values: string[]
  selected: string
  select: (value: string) => void
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      keyboardShouldPersistTaps="handled"
    >
      {values.map((value) => (
        <Pressable
          key={value}
          accessibilityRole="button"
          accessibilityState={{ selected: selected === value }}
          onPress={() => select(selected === value ? '' : value)}
          style={[styles.chip, selected === value && styles.selected]}
        >
          <Text style={[styles.caption, selected === value && styles.dark]}>
            {label(value)}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  )
}

function CustomExercise({
  existing,
  exercises,
  onSave,
}: {
  existing?: Exercise
  exercises: Exercise[]
  onSave: (exercise: Exercise) => void
}) {
  const [name, setName] = useState(existing?.name ?? '')
  const [muscle, setMuscle] = useState(existing?.primaryMuscles[0] ?? '')
  const [equipment, setEquipment] = useState(existing?.equipment ?? '')
  const [instructions, setInstructions] = useState(
    existing?.instructions.join('\n') ?? '',
  )
  const duplicate = exercises.some(
    (exercise) =>
      exercise.id !== existing?.id &&
      normalize(exercise.name) === normalize(name),
  )
  const valid = !name.trim() || !duplicate

  function save() {
    if (!valid) return
    onSave({
      id: existing?.id ?? 'custom-' + uid(),
      name: name.trim() || 'Untitled exercise',
      primaryMuscles: muscle ? [muscle] : [],
      secondaryMuscles: [],
      equipment: equipment || null,
      mechanic: null,
      level: '',
      instructions: instructions
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
    })
  }

  return (
    <>
      <Text style={styles.heading}>New exercise</Text>
      <Field
        placeholder="Exercise name"
        value={name}
        onChangeText={setName}
        maxLength={100}
      />
      {duplicate && (
        <Text style={styles.caption}>
          An exercise with this name already exists.
        </Text>
      )}
      <Text style={styles.title}>Primary muscle</Text>
      <Chips
        values={options(
          exercises.flatMap((exercise) => exercise.primaryMuscles),
        )}
        selected={muscle}
        select={setMuscle}
      />
      <Text style={styles.title}>Equipment</Text>
      <Chips
        values={options(exercises.map((exercise) => exercise.equipment))}
        selected={equipment}
        select={setEquipment}
      />
      <Text style={styles.title}>Instructions</Text>
      <Field
        style={styles.notes}
        multiline
        value={instructions}
        onChangeText={setInstructions}
        placeholder="One step per line"
      />
      <Pressable
        accessibilityRole="button"
        disabled={!valid}
        onPress={save}
        style={[styles.button, !valid && styles.disabled]}
      >
        <Text style={[styles.title, styles.dark]}>Save exercise</Text>
      </Pressable>
    </>
  )
}

export default function Library({
  aliases: personalAliases,
  onAlias,
  recent,
  alternatives,
  onBatch,
  exercises,
  favorites,
  notes,
  onFavorites,
  onNote,
  onCreate,
  onEdit,
  onPick,
}: Props) {
  const [query, setQuery] = useState('')
  const [onlyFavorites, setOnlyFavorites] = useState(false)
  const [onlyCustom, setOnlyCustom] = useState(false)
  const [onlyRecent, setOnlyRecent] = useState(false)
  const [similar, setSimilar] = useState(!!alternatives)
  const [batch, setBatch] = useState<Exercise[]>([])
  const [showFilters, setShowFilters] = useState(false)
  const [muscle, setMuscle] = useState('')
  const [equipment, setEquipment] = useState('')
  const [mechanic, setMechanic] = useState('')
  const [level, setLevel] = useState('')
  const [limit, setLimit] = useState(pageSize)
  const [editing, setEditing] = useState<Exercise>()
  const [detail, setDetail] = useState<Exercise | 'new' | null>(null)
  const filters = [muscle, equipment, mechanic, level].filter(Boolean)
  const results = useMemo(() => {
    const words = normalize(query)
      .split(' ')
      .map((word) => aliases[word] ?? word)
    const matches = exercises.filter((exercise) => {
      if (onlyRecent && !recent.includes(exercise.id)) return false
      if (
        similar &&
        alternatives &&
        (exercise.id === alternatives.id ||
          !exercise.primaryMuscles.some((m) =>
            alternatives.primaryMuscles.includes(m),
          ))
      )
        return false
      if (onlyCustom && !exercise.id.startsWith('custom-')) return false
      if (onlyFavorites && !favorites.includes(exercise.id)) return false
      if (
        muscle &&
        !exercise.primaryMuscles.includes(muscle) &&
        !exercise.secondaryMuscles.includes(muscle)
      )
        return false
      if (equipment && exercise.equipment !== equipment) return false
      if (mechanic && exercise.mechanic !== mechanic) return false
      if (level && exercise.level !== level) return false
      const searchable = normalize(
        [
          exercise.name,
          personalAliases[exercise.id],
          exercise.equipment,
          ...exercise.primaryMuscles,
        ].join(' '),
      )
        .split(' ')
        .map((word) => aliases[word] ?? word)
        .join(' ')
      return words.every((word) => searchable.includes(word))
    })
    return onlyRecent
      ? matches.sort((a, b) => recent.indexOf(a.id) - recent.indexOf(b.id))
      : matches
  }, [
    personalAliases,
    recent,
    onlyRecent,
    similar,
    alternatives,
    query,
    exercises,
    favorites,
    onlyFavorites,
    onlyCustom,
    muscle,
    equipment,
    mechanic,
    level,
  ])

  function reset() {
    setQuery('')
    setOnlyFavorites(false)
    setOnlyCustom(false)
    setOnlyRecent(false)
    setSimilar(false)
    setMuscle('')
    setEquipment('')
    setLevel('')
    setMechanic('')
    setLimit(pageSize)
  }

  function star(exercise: Exercise) {
    const favorite = favorites.includes(exercise.id)
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          favorite ? 'Remove from favorites' : 'Add to favorites'
        }
        style={styles.icon}
        onPress={() =>
          onFavorites(
            favorite
              ? favorites.filter((id) => id !== exercise.id)
              : [...favorites, exercise.id],
          )
        }
      >
        <Ionicons
          name={favorite ? 'star' : 'star-outline'}
          size={21}
          color={favorite ? accent : muted}
        />
      </Pressable>
    )
  }

  function pick(exercise: Exercise) {
    Keyboard.dismiss()
    setDetail(null)
    onPick?.(exercise.id, exercise)
  }

  function open(value: Exercise | 'new') {
    Keyboard.dismiss()
    setDetail(value)
  }

  return (
    <View style={styles.stack}>
      <View style={styles.row}>
        <View style={[styles.row, styles.search]}>
          <Ionicons name="search" color={muted} size={20} />
          <TextInput
            keyboardAppearance="dark"
            value={query}
            onChangeText={(text) => {
              setQuery(text)
              setLimit(pageSize)
            }}
            style={styles.searchInput}
            placeholder="Search exercises"
            placeholderTextColor={muted}
            clearButtonMode="while-editing"
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
          />
        </View>
        <Pressable
          style={styles.icon}
          accessibilityLabel="Create custom exercise"
          accessibilityRole="button"
          onPress={() => {
            setEditing(undefined)
            open('new')
          }}
        >
          <Ionicons name="add-circle" size={31} color={accent} />
        </Pressable>
      </View>
      <View style={styles.row}>
        <Pressable
          style={[styles.chip, onlyFavorites && styles.selected]}
          accessibilityRole="button"
          accessibilityState={{ selected: onlyFavorites }}
          onPress={() => {
            setOnlyFavorites(!onlyFavorites)
            setLimit(pageSize)
          }}
        >
          <Text style={[styles.caption, onlyFavorites && styles.dark]}>
            Favorites
          </Text>
        </Pressable>
        <Pressable
          style={[styles.chip, onlyCustom && styles.selected]}
          accessibilityRole="button"
          accessibilityState={{ selected: onlyCustom }}
          onPress={() => {
            setOnlyCustom(!onlyCustom)
            setLimit(pageSize)
          }}
        >
          <Text style={[styles.caption, onlyCustom && styles.dark]}>
            Custom
          </Text>
        </Pressable>
        <Pressable
          style={[styles.chip, filters.length > 0 && styles.selected]}
          accessibilityRole="button"
          accessibilityState={{ expanded: showFilters }}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Text style={[styles.caption, filters.length > 0 && styles.dark]}>
            Filters{filters.length ? ' · ' + filters.length : ''}
          </Text>
        </Pressable>
      </View>
      {(showFilters || onlyRecent || alternatives || onBatch) && (
        <View style={[styles.row, { flexWrap: 'wrap' }]}>
          <Pressable
            style={[styles.chip, onlyRecent && styles.selected]}
            onPress={() => {
              setOnlyRecent(!onlyRecent)
              setLimit(pageSize)
            }}
          >
            <Text style={[styles.caption, onlyRecent && styles.dark]}>
              Recent
            </Text>
          </Pressable>
          {alternatives && (
            <Pressable
              style={[styles.chip, similar && styles.selected]}
              onPress={() => {
                setSimilar(!similar)
                setLimit(pageSize)
              }}
            >
              <Text style={[styles.caption, similar && styles.dark]}>
                Similar muscles
              </Text>
            </Pressable>
          )}
          {onBatch && (
            <Pressable
              style={[styles.chip, batch.length > 0 && styles.selected]}
              onPress={() => batch.length && onBatch(batch)}
            >
              <Text style={[styles.caption, batch.length > 0 && styles.dark]}>
                {batch.length
                  ? 'Add ' + batch.length + ' exercises'
                  : 'Hold + to select several'}
              </Text>
            </Pressable>
          )}
        </View>
      )}
      {showFilters && (
        <View style={styles.stack}>
          <Text style={styles.title}>Muscle</Text>
          <Chips
            values={options(
              exercises.flatMap((exercise) => exercise.primaryMuscles),
            )}
            selected={muscle}
            select={(value) => {
              setMuscle(value)
              setLimit(pageSize)
            }}
          />
          <Text style={styles.title}>Equipment</Text>
          <Chips
            values={options(exercises.map((exercise) => exercise.equipment))}
            selected={equipment}
            select={(value) => {
              setEquipment(value)
              setLimit(pageSize)
            }}
          />
          <Text style={styles.title}>Movement</Text>
          <Chips
            values={options(exercises.map((exercise) => exercise.mechanic))}
            selected={mechanic}
            select={(value) => {
              setMechanic(value)
              setLimit(pageSize)
            }}
          />
          <Text style={styles.title}>Difficulty</Text>
          <Chips
            values={options(exercises.map((exercise) => exercise.level))}
            selected={level}
            select={(value) => {
              setLevel(value)
              setLimit(pageSize)
            }}
          />
        </View>
      )}
      {filters.length > 0 && (
        <Text style={styles.caption}>{filters.map(label).join(' · ')}</Text>
      )}
      {query ||
      filters.length ||
      onlyFavorites ||
      onlyCustom ||
      onlyRecent ||
      similar ? (
        <Pressable onPress={reset} accessibilityRole="button">
          <Text style={styles.link}>Clear search and filters</Text>
        </Pressable>
      ) : null}
      {!results.length && (
        <Text style={styles.caption}>
          {onlyFavorites
            ? 'No matching favorites. Tap a star to save an exercise here.'
            : 'No matches. Try another name or create a custom exercise.'}
        </Text>
      )}
      {results.slice(0, limit).map((exercise) => (
        <View key={exercise.id} style={styles.card}>
          <Pressable
            style={styles.flex}
            accessibilityRole="button"
            onPress={() => open(exercise)}
          >
            <Text style={styles.title}>{exercise.name}</Text>
            <Text style={styles.caption}>
              {metadata(exercise.primaryMuscles[0], exercise.equipment) ||
                'Custom exercise'}
            </Text>
          </Pressable>
          {star(exercise)}
          {onPick && (
            <Pressable
              style={styles.icon}
              accessibilityLabel={'Select ' + exercise.name}
              accessibilityRole="button"
              onPress={() =>
                batch.length
                  ? setBatch(
                      batch.some((e) => e.id === exercise.id)
                        ? batch.filter((e) => e.id !== exercise.id)
                        : [...batch, exercise],
                    )
                  : pick(exercise)
              }
              onLongPress={
                onBatch
                  ? () =>
                      setBatch(
                        batch.some((e) => e.id === exercise.id)
                          ? batch.filter((e) => e.id !== exercise.id)
                          : [...batch, exercise],
                      )
                  : undefined
              }
            >
              <Ionicons
                name={
                  batch.some((e) => e.id === exercise.id)
                    ? 'checkmark-circle'
                    : 'add'
                }
                color={accent}
                size={25}
              />
            </Pressable>
          )}
        </View>
      ))}
      {limit < results.length && (
        <Pressable
          style={styles.chip}
          onPress={() => setLimit(limit + pageSize)}
          accessibilityRole="button"
        >
          <Text style={styles.link}>Show more</Text>
        </Pressable>
      )}
      <Modal
        visible={detail !== null}
        presentationStyle="pageSheet"
        animationType="slide"
        onRequestClose={() => setDetail(null)}
      >
        <KeyboardAvoidingView style={styles.sheet} behavior="padding">
          <Pressable
            style={[styles.icon, styles.right]}
            accessibilityRole="button"
            accessibilityLabel="Close"
            onPress={() => setDetail(null)}
          >
            <Ionicons name="close-circle" color={muted} size={29} />
          </Pressable>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            contentContainerStyle={styles.sheetContent}
          >
            {detail === 'new' ? (
              <CustomExercise
                existing={editing}
                exercises={exercises}
                onSave={(exercise) => {
                  if (editing) {
                    onEdit(exercise)
                    setEditing(undefined)
                    setDetail(exercise)
                    return
                  }
                  onCreate(exercise)
                  if (onPick) pick(exercise)
                  else {
                    reset()
                    setQuery(exercise.name)
                    setDetail(exercise)
                  }
                }}
              />
            ) : (
              detail && (
                <>
                  <View style={styles.row}>
                    <Text style={[styles.heading, styles.flex]}>
                      {detail.name}
                    </Text>
                    {star(detail)}
                  </View>
                  <Text style={styles.caption}>
                    {metadata(detail.equipment, detail.level, detail.mechanic)}
                  </Text>
                  {detail.primaryMuscles.length > 0 && (
                    <Text style={styles.title}>
                      Primary · {detail.primaryMuscles.join(', ')}
                    </Text>
                  )}
                  {detail.secondaryMuscles.length > 0 && (
                    <Text style={styles.caption}>
                      Secondary · {detail.secondaryMuscles.join(', ')}
                    </Text>
                  )}
                  {onPick && (
                    <Pressable
                      style={styles.button}
                      accessibilityRole="button"
                      onPress={() => pick(detail)}
                    >
                      <Text style={[styles.title, styles.dark]}>
                        Select exercise
                      </Text>
                    </Pressable>
                  )}
                  {detail.id.startsWith('custom-') && (
                    <View style={styles.row}>
                      <Pressable
                        style={styles.chip}
                        onPress={() => {
                          setEditing(detail)
                          setDetail('new')
                        }}
                      >
                        <Text style={styles.title}>Edit exercise</Text>
                      </Pressable>
                      <Pressable
                        style={styles.chip}
                        onPress={() => {
                          const copy = {
                            ...detail,
                            id: 'custom-' + uid(),
                            name: detail.name + ' copy',
                          }
                          onCreate(copy)
                          setDetail(copy)
                        }}
                      >
                        <Text style={styles.title}>Duplicate</Text>
                      </Pressable>
                    </View>
                  )}
                  <Text style={styles.title}>Personal notes</Text>
                  <Field
                    placeholder="Search aliases · e.g. incline DB"
                    value={personalAliases[detail.id] ?? ''}
                    onChangeText={(value) => onAlias(detail.id, value)}
                  />
                  <Field
                    multiline
                    style={styles.notes}
                    placeholder="Seat height, grip, cues…"
                    value={notes[detail.id] ?? ''}
                    onChangeText={(value) => onNote(detail.id, value)}
                  />
                  {detail.instructions.length > 0 && (
                    <Text style={styles.title}>Instructions</Text>
                  )}
                  {detail.instructions.map((step, index) => (
                    <View key={index} style={styles.row}>
                      <Text style={styles.link}>{index + 1}</Text>
                      <Text style={[styles.caption, styles.flex]}>{step}</Text>
                    </View>
                  ))}
                </>
              )
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  stack: { gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  right: { marginLeft: 'auto' },
  flex: { flex: 1 },
  search: {
    flex: 1,
    backgroundColor: panel,
    borderRadius: 16,
    paddingHorizontal: 14,
  },
  searchInput: { flex: 1, color: 'white', fontSize: 17, minHeight: 48 },
  chip: {
    borderRadius: 24,
    backgroundColor: panel,
    paddingHorizontal: 15,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selected: { backgroundColor: accent },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 15,
    backgroundColor: panel,
  },
  icon: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: 'white', fontSize: 17, fontWeight: '600' },
  heading: { fontSize: 28, fontWeight: '700', color: 'white' },
  caption: { color: muted, fontSize: 15, lineHeight: 22 },
  dark: { color: bg, fontWeight: '700' },
  link: { fontSize: 16, color: accent, fontWeight: '600' },
  sheet: {
    flex: 1,
    backgroundColor: bg,
    paddingHorizontal: 20,
    paddingTop: 14,
  },
  sheetContent: { gap: 16, paddingBottom: 48 },
  notes: { minHeight: 92 },
  button: {
    backgroundColor: accent,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  disabled: { opacity: 0.4 },
})
