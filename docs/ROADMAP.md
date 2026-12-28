# Roadmap

## Planned

These are proposals for GymPioneer. The first release should let someone build a routine, train offline, and see what they lifted next time.

### First release

#### Exercise library

- Browse exercises by muscle group, equipment, and movement. Search by name or alias, such as RDL or Romanian deadlift.
- Show setup instructions, technique cues, and the muscles worked. Let users add custom exercises and favorite frequently used ones.
- Support weight and reps, bodyweight, added weight, assisted bodyweight, timed holds, and distance with duration. Show only the fields each exercise needs.

#### Workout builder

- Create, name, duplicate, rename, archive, and restore routines. Save as many as you like, with no ten-routine cap.
- Add exercises from the library, reorder them by dragging or with move buttons, and replace an exercise without rebuilding the routine.
- Set the number of sets, target reps or rep range, optional weight, and rest time per exercise. Add notes for equipment settings and form cues.
- Group exercises into supersets. Show the next exercise in the group and start the group rest timer after the last exercise in each round.
- Organize routines into folders, pin favorites, and start a workout from the routine list. Offer a blank workout for unplanned sessions.

#### Active workout

- Show elapsed time, the current exercise, and the next set. Enter actual weight and reps with a numeric keypad and mark the set complete in one tap.
- Show the matching set from the last completed workout beside the current set. For example, set 2 shows 80 kg × 8 from Tuesday. Leave it blank if there was no matching set.
- Offer a separate shortcut to copy weight and reps from the previous set in this session. Keep planned targets visible when actual results differ.
- Tag sets as warm-up, working, or drop sets. Mark any set as taken to failure and optionally record reps in reserve. Allow a failed attempt with zero completed reps.
- Add, skip, reorder, or remove sets and exercises during training. Undo accidental completions and correct logged values.
- Start a countdown when a set is completed. Pause, skip, or adjust it in 15-second steps. Keep the correct remaining time when the screen locks and offer an optional alert.
- Save progress locally after each edit. Resume an interrupted workout with its completed sets and timer state. Confirm before discarding a session.

#### Logging and history

- Finish with a summary of duration, completed sets, reps, and total load lifted for weighted exercises. Show skipped sets separately.
- Save the session once, even after repeated taps. Offer to apply changes to the routine or save the session as a new routine. Keep historical logs independent of later routine edits.
- Browse a calendar or chronological list. Filter by exercise, routine, or date. Open a session to review notes, correct entries, or repeat it.
- Log a past workout with a custom date and duration. Show each exercise's recent sets and best weight at a given rep count.
- Use kilograms or pounds. Preserve the original logged values when switching units. Keep core tracking available offline without an account.

### Next releases

#### Progress and programming

- Chart top sets, estimated one-rep max, and weekly training volume by exercise. Let users include or exclude warm-ups and compare date ranges.
- Track weekly working sets by muscle group and highlight personal bests for weight, reps, and duration.
- Schedule a repeating split, move missed sessions, and preview the next workout. Support multi-week blocks with lighter recovery weeks.
- Offer optional progression rules. When every working set reaches the top of its rep range, suggest the user's chosen weight increase for next time.
- Calculate warm-up sets and show which plates to load per side using the available equipment and bar weight.
- Save equipment profiles for different gyms and suggest substitutions when a station is busy.

#### Data and sharing

- Export workout history as CSV and back up routines, exercises, and logs in a restorable file. Preview imports and flag duplicates before saving.
- Share a routine as a file that another user can import and customize. Keep personal notes and logged weights private by default.
- Let contributors propose exercise entries with original instructions and openly licensed illustrations. Review names, equipment, and attribution before publishing.

## In Progress

## Under Review

## Completed

## Future Considerations

- Optional encrypted backup and multi-device sync with conflict resolution for edited sessions.
- Apple Watch set logging, rest alerts, and an iPhone Lock Screen timer.
- Opt-in training partners, shared plans, and private group challenges.
- Body measurements, progress photos, and workout readiness notes with user-controlled sharing.
