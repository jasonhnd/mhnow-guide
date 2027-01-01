import assert from 'node:assert/strict'

const valid = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/

export function checkVersion(previous, version, lock, log) {
  assert.ok(valid.test(version), '請使用三段式版號')
  assert.equal(lock.version, version, '鎖定檔版號不一致')
  assert.equal(lock.packages[''].version, version, '根套件版號不一致')
  if (previous) {
    const [x, y, z] = previous.split('.').map(Number)
    const next = [[x+1,0,0], [x,y+1,0], [x,y,z+1]].map(n => n.join('.'))
    assert.ok(next.includes(version), '必須從主分支遞增一個主版、次版或修訂版')
  } else {
    assert.equal(version, '0.1.0', '首版應為 0.1.0')
  }
  const sections = log.split(/^## /m).slice(1)
  const [heading, ...lines] = (sections[0] || '').split('\n')
  const prefix = '[' + version + '] - '
  assert.ok(heading.startsWith(prefix), '最新變更紀錄須對應版號')
  const date = heading.slice(prefix.length)
  assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(date) && new Date(date).toISOString().slice(0,10) === date, '日期格式錯誤')
  assert.ok(!sections.slice(1).some(s => s.startsWith(prefix)), '版號重複')
  const notes = lines.join('\n').trim()
  assert.match(notes, /^- \S/m, '請列出具體變動')
  return notes
}

export function linkedIssue(body, notes) {
  const match = body?.replace(/<!--[^]*?-->/g, '').match(/^Closes #([1-9]\d*)[ \t]*\r?$/im)
  assert.ok(match, '請另起一行填寫 Closes #編號')
  const number = Number(match[1])
  assert.ok([...notes.matchAll(/#(\d+)\b/g)].some(m => Number(m[1]) === number), '變更紀錄缺少對應 Issue')
  return number
}

export function checkIssue(issue, number) {
  assert.ok(issue.number === number && !issue.pull_request && issue.state === 'open', '請連結本庫尚未結案的 Issue')
}

export function checkStability(version, issue, checklist) {
  if (version !== '1.0.0') return
  assert.ok(issue.labels.some(label => label.name === 'stable-approved'), '穩定版須先由維護者確認驗收並標記 Issue')
  const gates = [...checklist.matchAll(/^- \[([ xX])\] (G\d+) /gm)]
  assert.deepEqual(gates.map(g => g[2]), ['G1','G2','G3','G4','G5','G6'], '穩定版缺少驗收項目')
  assert.ok(gates.every(g => g[1].toLowerCase() === 'x'), '穩定版仍有未完成的驗收')
}
