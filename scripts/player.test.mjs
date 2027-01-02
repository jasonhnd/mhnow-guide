import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {searchHunt,huntView,recentHunts,matchBuild} from '../player.mjs'
import {targets} from '../combat.js'
import {makeSets} from '../coverage.mjs'

const read=name=>JSON.parse(readFileSync(name+'.json','utf8'))
const db=read('gear'), mobs=read('monsters').filter(m=>!m.small), plans=read('matchups')
const map=read('searchMap')
const norm=s=>[...s].map(c=>map[c]||c).join('')
const search=s=>searchHunt(s,norm,mobs,db.types)

test('每種大型魔物與武器都能從首頁直達，起手部位來自對應肉質表',()=>{
 for(const m of mobs)for(const type of db.types){
  const result=search(m.name+' '+type)
  assert.equal(result.type,type)
  assert.equal(result.matches[0].id,m.id)
  assert.ok(m.zones.includes(targets(m,plans[m.id],type).first))
 }
})
test('搜尋順序、空格、近似魔物與單一武器',()=>{
 for(const q of ['操蟲棍 獄狼龍','獄狼龍操蟲棍','獄狼龍　操蟲棍']){
  assert.equal(search(q).matches[0].id,'stygianzinogre')
 }
 assert.equal(search('火龍 弓').matches[0].name,'火龍')
 assert.ok(search('火龍 弓').matches.length>1)
 assert.equal(search('太刀').type,'太刀')
 assert.equal(search('龍玉碎片').type,undefined)
})
test('舊場次、新分頁與裝備重新載入時的優先順序',()=>{
 const view=(s,h='')=>huntView(new URLSearchParams(s),h)
 assert.equal(view('monster=a','#runs'),'runs')
 assert.equal(view('run=0&fight=弓'),'runs')
 assert.equal(view('run=311&view=loot&item=123','#detail'),'loot')
 assert.equal(view('view=parts'),'parts')
 assert.equal(view('view=unknown'),'fight')
})
test('最近目標只留五隻，再次查詢移到最前面',()=>{
 const ids=['a','b','c','d','e']
 assert.deepEqual(recentHunts(ids,'b'),['b','a','c','d','e'])
 assert.deepEqual(recentHunts(ids,'f'),['f','a','b','c','d'])
})
test('每套可依武器找到，保留來源與風格的獨立連結',()=>{
 const sets=makeSets(db,read('rental-data'))
 assert.equal(new Set(sets.map(s=>s.href)).size,sets.length)
 for(const s of sets)assert.ok(matchBuild(s,text=>text.includes(s.type)))
 const bows=sets.filter(s=>matchBuild(s,text=>text.includes('禮物包裝弓')))
 assert.ok(bows.some(s=>s.kind==='官網範例'))
 assert.equal(bows.filter(s=>s.kind==='體驗組合').length,2)
})
