import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { checkVersion, linkedIssue, checkIssue, checkStability } from './policy.mjs'

const read = path => JSON.parse(readFileSync(path, 'utf8'))
const { pull_request: pr, repository } = read(process.env.GITHUB_EVENT_PATH)
const base = JSON.parse(execFileSync('git', ['show', pr.base.sha + ':package.json'], {encoding:'utf8'}))
const notes = checkVersion(base.version, read('package.json').version, read('package-lock.json'), readFileSync('CHANGELOG.md', 'utf8'))
const number = linkedIssue(pr.body, notes)
const response = await fetch('https://api.github.com/repos/' + repository.full_name + '/issues/' + number, {
  headers: { Authorization: 'Bearer ' + process.env.GH_TOKEN }, redirect: 'error'
})
assert.ok(response.ok, '無法確認本庫 Issue #' + number + '，HTTP ' + response.status)
const issue = await response.json()
checkIssue(issue, number)
checkStability(read('package.json').version, issue, readFileSync('docs/ROADMAP.md', 'utf8'))
console.log('已核對 Issue #' + number + '、版號及變更紀錄')
