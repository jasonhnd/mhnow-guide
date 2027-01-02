// 各版本獨立記錄，舊分頁不會覆蓋較新的已讀狀態。
const readKey = id => 'mh-release-read:' + id
const stores = ['localStorage', 'sessionStorage']

export function hasReadRelease(id, browser = window) {
  return stores.some(name => {
    try { return browser[name].getItem(readKey(id)) === '1' }
    catch { return false }
  })
}

function markRead(id, browser) {
  for (const name of stores) {
    try {
      browser[name].setItem(readKey(id), '1')
      return
    } catch { /* 儲存被封鎖或已滿時，改用分頁暫存。 */ }
  }
}

export function subscribeToReads(refresh) {
  // 瀏覽器返回時可能直接還原舊的首頁，沒有重新掛載元件。
  window.addEventListener('pageshow', refresh)
  window.addEventListener('storage', refresh)
  return () => {
    window.removeEventListener('pageshow', refresh)
    window.removeEventListener('storage', refresh)
  }
}

export function observeLatestRelease(article, browser = window) {
  const { document } = browser
  const firstChange = article.querySelector('li')
  if (!firstChange || hasReadRelease(article.id, browser) || !browser.IntersectionObserver) return

  // 先定位版本，再等最新一版的第一項改動出現在前景。只看到標題不算已讀。
  const observer = new browser.IntersectionObserver(entries => {
    const last = entries.at(-1)
    if (document.visibilityState !== 'visible' || !last.isIntersecting || last.intersectionRatio < 0.5) return
    markRead(article.id, browser)
    observer.disconnect()
    document.removeEventListener('visibilitychange', watch)
  }, { threshold:0.5, rootMargin:'-64px 0px 0px' })

  function watch() {
    observer.disconnect()
    if (document.visibilityState === 'visible') observer.observe(firstChange)
  }
  document.addEventListener('visibilitychange', watch)
  watch()
}
