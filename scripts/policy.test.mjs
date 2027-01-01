import test from 'node:test'
import assert from 'node:assert/strict'
import {checkVersion, linkedIssue, checkIssue, checkStability} from './policy.mjs'

function validate(prev, v, lock = v, log = '## [' + v + '] - 2027-01-01\n- 修正圖示 #1') {
  return checkVersion(prev, v, {version:lock,packages:{'':{version:lock}}}, log)
}
test('接受首版及三種遞增幅度', () => {
  validate(undefined, '0.1.0')
  for (const v of ['1.2.4','1.3.0','2.0.0']) validate('1.2.3', v)
})
test('拒絕舊版、跳號、格式錯誤與鎖定檔不同步', () => {
  for (const v of ['1.2.2','1.2.3','1.2.5','1.3.1','v1.2.4','1.2.04']) {
    assert.throws(() => validate('1.2.3', v))
  }
  assert.throws(() => validate('1.2.3','1.2.4','1.2.3'))
})
test('拒絕遺漏、空白或重複的變更紀錄', () => {
  const header = '## [0.1.0] - 2027-01-01\n'
  for (const log of ['', header, header+'- 測試\n'+header]) {
    assert.throws(() => validate(undefined,'0.1.0','0.1.0',log))
  }
})
test('Issue 與紀錄須相符，忽略範本註解', () => {
  assert.equal(linkedIssue('說明\r\nCloses #12\r\n', '關聯 #12'),12)
  for (const body of ['', '<!-- Closes #12 -->','Closes #1','Closes org/repo#12']) {
    assert.throws(() => linkedIssue(body, '關聯 #12'))
  }
})
test('僅接受開啟的 Issue，排除 PR', () => {
  const item = {number:1,state:'open'}
  checkIssue(item,1)
  for (const bad of [{...item,state:'closed'}, {...item,pull_request:{}}, {...item,number:2}]) {
    assert.throws(() => checkIssue(bad,1))
  }
})
test('開發版可遞增修訂版與次版，首次上線不得直接使用 1.0', () => {
  validate('0.1.0','0.1.1')
  validate('0.1.1','0.2.0')
  assert.throws(() => validate(undefined,'1.0.0'))
  assert.throws(() => validate('0.1.0','1.1.0'))
})
test('1.0 需要驗收紀錄及維護者標記', () => {
  const issue = {labels:[{name:'stable-approved'}]}
  const gates = Array.from({length:6},(_,i) => '- [x] G' + (i+1) + ' 檢查').join('\n')
  checkStability('0.2.0',{labels:[]},'')
  assert.throws(() => checkStability('1.0.0', {labels:[]}, gates))
  assert.throws(() => checkStability('1.0.0', issue, ''))
  assert.throws(() => checkStability('1.0.0', issue, gates.replace('[x]', '[ ]')))
  checkStability('1.0.0',issue,gates)
})
