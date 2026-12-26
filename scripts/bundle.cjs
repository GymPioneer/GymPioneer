const { execFileSync } = require('node:child_process')
const { mkdirSync } = require('node:fs')
const dir = 'build/ios'
mkdirSync(dir, { recursive: true })
execFileSync(
  process.execPath,
  [
    'node_modules/react-native/cli.js',
    'bundle',
    '--platform',
    'ios',
    '--dev',
    'false',
    '--entry-file',
    'index.js',
    '--bundle-output',
    dir + '/index.jsbundle',
    '--assets-dest',
    dir,
    '--max-workers',
    '2',
  ],
  { stdio: 'inherit' },
)
