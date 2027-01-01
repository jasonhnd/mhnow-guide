import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'

const commit = process.argv[2] || execFileSync('git', ['rev-parse', 'HEAD'], {encoding:'utf8'}).trim()
assert.match(commit, /^[0-9a-f]{40}$/)
const {version} = JSON.parse(readFileSync('package.json', 'utf8'))
const results = await Promise.allSettled(['mhnow.bnps.io', 'mhnow-guide.pages.dev'].map(async host => {
  const res = await fetch('https://' + host + '/version.json?check=' + commit, {
    signal: AbortSignal.timeout(8000), redirect: 'error', headers: {'Cache-Control':'no-cache'}
  })
  assert.ok(res.ok, host + ' HTTP ' + res.status)
  const deployed = await res.json()
  console.log(host, deployed.version, deployed.commit)
  assert.equal(deployed.version, version)
  assert.equal(deployed.commit, commit)
}))
for (const result of results) {
  if (result.status === 'rejected') {
    console.error(result.reason.message)
    process.exitCode = 1
  }
}
