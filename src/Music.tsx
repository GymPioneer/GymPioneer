import React from 'react'
import { Alert, Linking } from 'react-native'
import { Data } from './model'
import { Button, Card, Chips, Field, Heading, Label } from './ui'

export function musicUrl(data: Pick<Data, 'music' | 'playlist'>) {
  const { music } = data
  if (!music || music === 'Off') return undefined
  const link = data.playlist?.trim()
  if (!link) return music === 'Spotify' ? 'spotify:' : 'music://'
  const host = music === 'Spotify' ? 'open.spotify.com' : 'music.apple.com'
  return link.toLowerCase().startsWith('https://' + host + '/')
    ? link
    : undefined
}

export async function openMusic(data: Data) {
  const url = musicUrl(data)
  if (!url) {
    Alert.alert(
      'Check your playlist link',
      'Use a shared HTTPS link from ' +
        data.music +
        ' or clear the link in Settings.',
    )
    return
  }
  try {
    await Linking.openURL(url)
  } catch {
    Alert.alert(
      'Could not open ' + data.music,
      'Check that the app is installed or add a playlist link in Settings.',
    )
  }
}

export function MusicSettings({
  data,
  save,
}: {
  data: Data
  save: (patch: Partial<Data>) => void
}) {
  return (
    <Card>
      <Heading>Workout music</Heading>
      <Chips
        values={['Off', 'Spotify', 'Apple Music']}
        value={data.music ?? 'Off'}
        select={(value) =>
          save({ music: value as Data['music'], playlist: '' })
        }
      />
      {data.music && data.music !== 'Off' && (
        <>
          <Field
            placeholder="Playlist link (optional)"
            value={data.playlist ?? ''}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            onChangeText={(playlist) => save({ playlist })}
          />
          <Label>
            {musicUrl(data)
              ? 'The music button opens ' + data.music + ' during a workout.'
              : 'Paste a shared link from ' + data.music + '.'}
          </Label>
          <Button
            label={'Open ' + data.music}
            onPress={() => void openMusic(data)}
            disabled={!musicUrl(data)}
          />
        </>
      )}
    </Card>
  )
}
