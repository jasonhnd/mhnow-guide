import { readFileSync } from 'node:fs'
import { latestNotice, renderLog } from './scripts/changelog.mjs'

const source = readFileSync('CHANGELOG.md', 'utf8')
const { version } = JSON.parse(readFileSync('package.json', 'utf8'))

export default {
  define: { __HANDBOOK_UPDATE__: JSON.stringify(latestNotice(source, version)) },
  build: { rolldownOptions: { input: ['index.html', 'changelog/index.html'] } },
  plugins: [{
    name: 'handbook-changelog',
    transformIndexHtml(html) {
      if (!html.includes('<!--releases-->')) return html
      return html.replace('<!--releases-->', () => renderLog(source, version))
    }
  }]
}
