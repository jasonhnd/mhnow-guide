import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'

const read = name => JSON.parse(readFileSync(`${name}.json`, 'utf8'))
const monsters = read('monsters')
const matchups = read('matchups')
const { types } = read('gear')
const manual = read('manual')
const footage = read('footage')
const race = read('race')
const ids = new Set(monsters.map(m => m.id))
assert.equal(ids.size, monsters.length, '魔物代號重複')
assert.ok(ids.size && types.length && footage.length && Object.keys(race).length, '缺少攻略資料')

for (const type of types) assert.ok(manual[type], `缺少武器操作說明 ${type}`)
for (const id of ids) assert.ok(statSync(`public/beasts/${id}.png`).size, `缺少圖示 ${id}`)
for (const id of Object.keys(matchups)) {
  assert.ok(ids.has(id), `未知魔物 ${id}`)
  assert.ok(statSync(`public/beasts/${id}.jpg`).size, `缺少封面 ${id}`)
}
function checkRun(id, type) {
  assert.ok(Object.hasOwn(matchups, id), `找不到對應攻略 ${id}`)
  assert.ok(types.includes(type), `未知武器 ${type}`)
}
for (const { id, type } of footage) checkRun(id, type)
let count = 0
for (const [id, groups] of Object.entries(race)) {
  for (const [type, runs] of Object.entries(groups)) {
    checkRun(id, type)
    assert.ok(Array.isArray(runs), `成績格式錯誤 ${id} ${type}`)
    count += runs.length
  }
}
console.log(`資料關聯檢查通過。魔物 ${ids.size} 種、武器 ${types.length} 類、實戰 ${footage.filter(r=>r.duplicateOf==null).length} 筆、成績 ${count} 筆。`)
