import { act, create } from 'react-test-renderer'
import App from '../src/App'
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: jest.requireActual('react').Fragment,
  SafeAreaView: jest.requireActual('react-native').View,
}))
test('shows the source link', async () => {
  let tree!: ReturnType<typeof create>
  await act(async () => {
    tree = create(<App />)
  })
  expect(JSON.stringify(tree.toJSON())).toContain('Source on GitHub')
  await act(async () => tree.unmount())
})
