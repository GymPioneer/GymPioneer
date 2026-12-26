import { act, create } from 'react-test-renderer'
import App from '../src/App'

test('mounts an empty app', async () => {
  let root: ReturnType<typeof create> | undefined
  await act(async () => {
    root = create(<App />)
  })
  expect(root?.toJSON()).toBeNull()
  await act(async () => {
    root?.unmount()
  })
})
