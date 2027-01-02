import {observeLatestRelease} from '../releaseRead.mjs'
import map from '../searchMap.json'

const search = document.querySelector('input')
const jump = document.querySelector('select')
const clear = document.querySelector('.summary button')
const count = document.querySelector('output')
const aliases = {...map, 錄:'录', 佈:'布'}
const normalize = text => [...text.toLowerCase()].map(c => aliases[c] || c).join('').replace(/\s+/g,'')
const entries = [...document.querySelectorAll('article')].map(node => ({
  node, text:normalize(node.textContent + ' ' + node.querySelector('time').dateTime),
  anchor:document.querySelector('nav a[href="#' + node.id + '"]')
}))

function filter() {
  const words = search.value.trim().split(/\s+/).map(normalize)
  let visible = 0
  for (const {node, text, anchor} of entries) {
    node.hidden = anchor.hidden = !words.every(w => text.includes(w))
    if (!node.hidden) visible++
  }
  for (const group of document.querySelectorAll('nav div')) {
    group.hidden = !group.querySelector('a:not([hidden])')
  }
  clear.hidden = !search.value
  count.value = visible ? (clear.hidden ? '共 ' : '符合 ') + visible + ' 個版本' : '找不到符合的版本，請換個關鍵字。'
  document.querySelector('.timeline').hidden = !visible
}

function focusVersion() {
  const id = location.hash.slice(1)
  const entry = entries.find(e => e.node.id === id)
  if (entry?.node.hidden) {
    search.value = ''
    filter()
  }
  for (const {node, anchor} of entries) {
    if (node.id === id) anchor.setAttribute('aria-current','location')
    else anchor.removeAttribute('aria-current')
  }
  if (entry) entry.node.scrollIntoView()
}

document.querySelector('.tools').hidden = false
search.addEventListener('input', () => {
  if (location.hash) history.replaceState(null,'',location.pathname)
  filter()
  focusVersion()
  window.scrollTo(0,0)
})
clear.addEventListener('click', () => {
  search.value = ''
  if (location.hash) history.replaceState(null,'',location.pathname)
  filter()
  focusVersion()
  search.focus()
  window.scrollTo(0,0)
})
jump.addEventListener('change', () => {
  if (!jump.value) return
  if (location.hash === '#' + jump.value) focusVersion()
  else location.hash = jump.value
  jump.value = ''
})
window.addEventListener('hashchange', focusVersion)
filter()
focusVersion()
observeLatestRelease(entries[0].node)
