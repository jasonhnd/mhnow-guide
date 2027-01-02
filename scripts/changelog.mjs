import assert from 'node:assert/strict'

const repo = 'https://github.com/jasonhnd/mhnow-guide'
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

// 僅接受手冊、專案與已追蹤文件的連結。將內部連結保留在目前的部署站。
function inline(text) {
  return escape(text).replace(/`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)|#(\d+)\b/g,
    (_, code, label, link, issue) => {
      if (code) return `<code>${code}</code>`
      if (issue) return `<a href="${repo}/issues/${issue}">#${issue}</a>`
      let href = link
      if (link.startsWith('https://mhnow.bnps.io/changelog/#')) href = link.slice(link.indexOf('#'))
      else if (link.startsWith('https://mhnow.bnps.io/')) href = link.slice('https://mhnow.bnps.io'.length)
      else if (/^docs\/[\w./-]+\.md$/.test(link)) href = repo + '/blob/main/' + link
      else assert.ok(link.startsWith(repo + '/'), '請核對更新紀錄連結 ' + link)
      assert.ok(!href.startsWith('//') && !href.includes('\\'), '網址格式錯誤')
      return `<a href="${href}">${label}</a>`
    })
}

export function parseLog(source, version) {
  const releases = []
  for (const block of source.replaceAll('\r', '').split(/^## /m).slice(1)) {
    const [heading, title, ...lines] = block.split('\n').map(s => s.trim()).filter(Boolean)
    const match = heading.match(/^\[(\d+\.\d+\.\d+)\] - (\d{4}-\d{2}-\d{2})$/)
    assert.ok(match, '版本標題格式錯誤 ' + heading)
    const [, number, date] = match
    assert.ok(Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0,10) === date, '日期無效 ' + date)
    const prev = releases.at(-1)
    if (prev) {
      assert.ok(prev.number.localeCompare(number, 'en', { numeric:true }) > 0, '版本須由新到舊且不重複')
      assert.ok(prev.date >= date, '發佈日期順序錯誤')
    }
    assert.ok(title && !/^(#|- )/.test(title), number + ' 缺少更新摘要')
    const groups = []
    let related = ''
    for (const line of lines) {
      if (line.startsWith('### ')) groups.push({ name:line.slice(4), items:[] })
      else if (line.startsWith('- ') && groups.length) groups.at(-1).items.push(line.slice(2))
      else if (line.startsWith('關聯 ') && !related) related = line
      else throw new Error('無法辨識更新紀錄 ' + line)
    }
    assert.ok(groups.length && groups.every(g => g.items.length), number + ' 缺少分類或變更內容')
    releases.push({ number, date, title, groups, related, series:number.slice(0, number.lastIndexOf('.')) })
  }
  assert.equal(releases[0]?.number, version, '最新更新紀錄與套件版號不符')
  return releases
}

// 首頁只需要純文字摘要，連結指向該版，其餘內容留在更新頁。
export function latestNotice(source, version) {
  const [{ number, title }] = parseLog(source, version)
  const summary = title.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replaceAll('`', '')
  return { id:'v' + number, summary }
}

function article({ number, date, title, groups, related }, latest) {
  const [y,m,d] = date.split('-').map(Number)
  return `<article id="v${number}" tabindex="-1">
    <div class="meta">
      <a class="version" href="#v${number}" aria-label="v${number} 永久連結">v${number}</a>
      ${latest ? '<b>最新</b>' : ''}
      <time datetime="${date}">${y} 年 ${m} 月 ${d} 日</time>
    </div>
    <h2>${inline(title)}</h2>
    ${groups.map(g => `<h3>${escape(g.name)}</h3><ul>${g.items.map(s => `<li>${inline(s)}</li>`).join('')}</ul>`).join('')}
    <div class="refs"><span>${inline(related)}</span><a href="${repo}/releases/tag/v${number}">發佈詳情 ↗</a></div>
  </article>`
}

export function renderLog(source, version) {
  const list = parseLog(source, version)
  const series = new Map()
  for (const r of list) {
    if (!series.has(r.series)) series.set(r.series, [])
    series.get(r.series).push(r)
  }
  return `<div class="tools" hidden>
    <input type="search" aria-label="搜尋更新紀錄" placeholder="搜尋版本或關鍵字">
    <select aria-label="跳至版本"><option value="">跳至版本</option>
      ${[...series].map(([k, rows]) => `<optgroup label="v${k} 系列">${rows.map(r =>
        `<option value="v${r.number}">v${r.number}</option>`).join('')}</optgroup>`).join('')}
    </select>
  </div>
  <div class="summary"><output aria-live="polite">共 ${list.length} 個版本</output>
    <button hidden>清除搜尋</button><span>日期採用世界協調時間</span>
  </div>
  <div class="timeline">
    <nav aria-label="版本目錄">${[...series].map(([k, rows]) =>
      `<div><strong>v${k} 系列</strong>${rows.map(r =>
        `<a href="#v${r.number}">v${r.number}</a>`).join('')}</div>`).join('')}
    </nav>
    <div class="entries">${list.map((r, i) => article(r, !i)).join('')}</div>
  </div>`
}
