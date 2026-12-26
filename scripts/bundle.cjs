const { execFileSync } = require('node:child_process')
const { mkdirSync } = require('node:fs')
for (const platform of ['android', 'ios']) {
  const dir = 'build/' + platform
  mkdirSync(dir, { recursive: true })
  execFileSync(
    process.execPath,
    [
      'node_modules/react-native/cli.js',
      'bundle',
      '--platform',
      platform,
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
}
