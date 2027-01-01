import { writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

// 僅公開本次建置的 Git 提交編號，供自訂網域切換與回復時核對。
let commit = process.env.CF_PAGES_COMMIT_SHA
if (!commit) {
  try {
    commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  } catch {
    commit = 'local'
  }
}
if (!/^(?:[0-9a-f]{40}|local)$/.test(commit)) throw new Error('提交編號格式錯誤')
writeFileSync('dist/version.json', JSON.stringify({ commit }) + '\n')
