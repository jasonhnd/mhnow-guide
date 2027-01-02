import test from 'node:test'
import assert from 'node:assert/strict'
import { latestNotice, renderLog } from './changelog.mjs'
import { hasReadRelease, observeLatestRelease } from '../releaseRead.mjs'

function fakeBrowser() {
  const document = Object.assign(new EventTarget(), {visibilityState:'visible'})
  const storage = () => {
    const data = new Map()
    return {getItem:key => data.get(key), setItem:(key, value) => data.set(key,value)}
  }
  const watching = new Map()
  class IntersectionObserver {
    constructor(callback) { this.callback = callback }
    observe(node) { watching.set(node,this.callback) }
    disconnect() {
      for (const [node,fn] of watching) if (this.callback === fn) watching.delete(node)
    }
  }
  return {
    document, IntersectionObserver, localStorage:storage(), sessionStorage:storage(),
    show(node,ratio = 1) {
      watching.get(node)?.([{ isIntersecting:ratio > 0, intersectionRatio:ratio }])
    },
    visibility(state) {
      document.visibilityState = state
      document.dispatchEvent(new Event('visibilitychange'))
    }
  }
}
const article = id => ({ id, querySelector:sel => sel === 'li' ? id : null })

test('首頁只取最新摘要純文字，版號直接對應更新頁的固定網址', () => {
  const md = '## [0.6.1] - 2027-01-02\n[武器](https://mhnow.bnps.io/?weapon=all)和 `素材` 更新\n### 新增\n- 查詢\n'
  const source = md + md.replace('0.6.1','0.6.0').replace('更新','舊版')
  const update = latestNotice(source,'0.6.1')
  assert.deepEqual(update,{ id:'v0.6.1', summary:'武器和 素材 更新' })
  assert.ok(renderLog(source,'0.6.1').includes('id="' + update.id + '"'))
})

test('首頁或舊版曝光不標記，讀完最新內容才隱藏，下次發版可再提示', () => {
  const env = fakeBrowser()
  const seen = id => hasReadRelease(id,env)
  assert.equal(seen('v0.6.0'),false)
  observeLatestRelease(article('v0.6.0'),env)
  env.show('v0.5.0')
  env.show('v0.6.0',0.1)
  assert.equal(seen('v0.6.0'),false)
  env.show('v0.6.0')
  assert.equal(seen('v0.6.0'),true)
  assert.equal(seen('v0.6.1'),false)
  observeLatestRelease(article('v0.6.1'),env)
  env.show('v0.6.1')
  assert.ok(seen('v0.6.0') && seen('v0.6.1'))
})

test('背景開啟後必須切回前景且能看到改動才算已讀', () => {
  const env = fakeBrowser()
  env.visibility('hidden')
  observeLatestRelease(article('v0.6.0'),env)
  env.show('v0.6.0')
  assert.equal(hasReadRelease('v0.6.0',env),false)
  env.visibility('visible')
  env.show('v0.6.0',0)
  assert.equal(hasReadRelease('v0.6.0',env),false)
  env.show('v0.6.0',0.6)
  assert.equal(hasReadRelease('v0.6.0',env),true)
})

test('本機儲存不可用時退回分頁暫存，兩者皆受限時仍可瀏覽', () => {
  const env = fakeBrowser()
  const blocked = {get() { throw new Error('儲存被封鎖') }}
  Object.defineProperty(env,'localStorage',blocked)
  observeLatestRelease(article('v0.6.0'),env)
  env.show('v0.6.0')
  assert.ok(hasReadRelease('v0.6.0',env))
  Object.defineProperty(env,'sessionStorage',blocked)
  observeLatestRelease(article('v0.6.1'),env)
  assert.doesNotThrow(() => env.show('v0.6.1'))
  assert.equal(hasReadRelease('v0.6.1',env),false)
})
