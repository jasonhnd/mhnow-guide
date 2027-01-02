import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { parseLog, renderLog } from './changelog.mjs'

const { version } = JSON.parse(readFileSync('package.json','utf8'))
const text = readFileSync('CHANGELOG.md','utf8')

test('每次發佈都有相符的日期、版本目錄、唯一網址與明細', () => {
  const list = parseLog(text, version)
  const html = renderLog(text, version)
  assert.equal(list.length, text.match(/^## /gm).length)
  assert.equal(html.match(/<article /g).length, list.length)
  assert.equal(html.match(/<li>/g).length, text.match(/^- /gm).length)
  assert.equal(html.match(/<b>最新<\/b>/g).length, 1)
  for (const {number, date, related} of list) {
    assert.ok(html.includes(`id="v${number}"`))
    assert.ok(html.includes(`value="v${number}"`))
    assert.ok(html.includes(`datetime="${date}"`))
    assert.ok(html.includes(`/releases/tag/v${number}"`))
    assert.match(related, /#\d+/)
  }
  for (const [,target] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`id="${target}"`))
})

test('站內網址留在目前環境，原始文件可在本庫找到', () => {
  const html = renderLog(text, version)
  assert.ok(html.includes('href="/?materials=1"'))
  assert.ok(html.includes('href="/?coverage=runs&amp;updated=0.2.4"'))
  assert.ok(!html.includes('href="docs/'))
  for (const [,file] of html.matchAll(/\/blob\/main\/(docs\/[^"]+)/g)) assert.ok(existsSync(file),file)
})

const entry = '## [0.2.10] - 2027-01-02\n內容\n### 新增\n- 項目\n關聯 #2\n'
const render = s => renderLog(s,'0.2.10')
test('同日版本依數值排序，拒絕日期或內容錯誤', () => {
  const prev = entry.replace('0.2.10','0.2.9')
  assert.doesNotThrow(() => render(entry + prev))
  assert.throws(() => render(entry + entry))
  assert.throws(() => render(entry + prev.replace('01-02','01-03')))
  assert.throws(() => render(entry.replace('01-02','02-30')))
  assert.throws(() => render(entry.replace('- 項目','')))
  assert.throws(() => render(prev))
})

test('純文字不會當作 HTML 執行，拒絕未核對的連結', () => {
  assert.ok(render(entry.replace('項目','<script>')).includes('&lt;script&gt;'))
  assert.throws(() => render(entry.replace('項目','[項目](javascript:void)')))
  assert.throws(() => render(entry.replace('項目','[項目](https://mhnow.bnps.io//example.org)')))
})
