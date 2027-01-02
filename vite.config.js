import { readFileSync } from 'node:fs'
import { renderLog } from './scripts/changelog.mjs'

export default {
  build: { rolldownOptions: { input: ['index.html', 'changelog/index.html'] } },
  plugins: [{
    name: 'handbook-changelog',
    transformIndexHtml(html) {
      if (!html.includes('<!--releases-->')) return html
      const source = readFileSync('CHANGELOG.md', 'utf8')
      const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
      return html.replace('<!--releases-->', () => renderLog(source, version))
    }
  }]
}
