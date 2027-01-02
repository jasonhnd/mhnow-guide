import test from 'node:test'
import assert from 'node:assert/strict'
import {checkVersion, linkedIssue, checkIssue, checkMilestone, checkStability} from './policy.mjs'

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
test('開發版檢查版號遞增幅度，首次上線不得直接使用 1.0', () => {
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

const plan = {
  milestone: {title:'v0.7.0',state:'open'},
  body: [
    '### 玩家目標','玩家可保存整套配裝供下一次狩獵使用。',
    '### 交付範圍','建立、保存與重新開啟組合。',
    '### 驗收條件','- 重新整理後可以開啟原組合。','- 重新開啟時裝備與技能不變。'
  ].join('\r\n')
}
const results = '### 里程碑驗收結果\n- [x] 重新整理後開啟原組合，保存測試通過。\n- [X] 核對六件裝備與技能均一致。'
const minor = (issue, body) => checkMilestone('0.6.2','0.7.0',issue,body)

test('日常工作不必建立里程碑，分批交付沿用小版本，大版本另行驗收', () => {
  checkMilestone('0.6.0','0.6.1',{milestone:null},'功能改善')
  checkMilestone('0.6.1','0.6.2',{milestone:plan.milestone},'補錄實戰')
  checkMilestone('0.6.9','0.6.10',{},'修正文件')
  checkMilestone('0.9.8','1.0.0',{},'')
})

test('通過對應里程碑與逐項驗收的中版本，支援兩位數及穩定後的次版', () => {
  minor(plan, results + '\n## 其他檢查\n- [ ] 預覽')
  for (const [prev,next] of [['0.9.2','0.10.0'],['1.0.2','1.1.0']]) {
    validate(prev,next)
    checkMilestone(prev,next,{...plan,milestone:{title:'v'+next,state:'open'}},results)
  }
})

test('拒絕缺少、已關閉或不同版號的里程碑', () => {
  for (const milestone of [null,undefined,{...plan.milestone,state:'closed'},{...plan.milestone,title:'v0.8.0'}]) {
    assert.throws(() => minor({...plan,milestone},results),/v0.7.0 產品里程碑/)
  }
})

test('拒絕只有版號、缺欄、註解或未填的里程碑主 Issue', () => {
  const body = plan.body
  for (const invalid of [null,'v0.7.0',body.replace('### 交付範圍','### 內容'),body.replace('### 驗收條件','### 測試'),
    body.replace('玩家可保存整套配裝供下一次狩獵使用。','<!-- 待補 -->'),
    body.replace('建立、保存與重新開啟組合。','_No response_')]) {
    assert.throws(() => minor({...plan,body:invalid},results),/主 Issue/)
  }
})

test('PR 不可用空白段落、範本、未勾選項目或其他清單代替驗收', () => {
  for (const body of ['', '<!-- '+results+' -->', '```md\n'+results+'\n```',
    '### 里程碑驗收結果\n## 其他檢查\n- [x] 核對版號',
    results.replace('[X]','[ ]'),results+'\n- [x]',results+'\n- [x] 待補']) {
    assert.throws(() => minor(plan,body),/驗收/)
  }
})
