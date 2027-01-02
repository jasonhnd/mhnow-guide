import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {makeSets} from '../coverage.mjs'
import {connections,gearAlias,materialLink,materialName,readTrial,usageText,winterStyle} from '../connections.mjs'

const read=name=>JSON.parse(readFileSync(new URL('../'+name+'.json',import.meta.url),'utf8'))
const db=read('gear'),rows=read('footage'),mobs=read('monsters')
const builds=makeSets(db,read('rental-data'))
const {gear,materials}=connections(db,mobs,builds,rows)

test('素材涵蓋所有配方及掉落物，保留圖示，金幣不當作素材',()=>{
 const icons=read('materialIcons')
 assert.deepEqual(new Set(materials.keys()),new Set(Object.keys(icons).filter(k=>k!=='ZENY').map(materialName)))
 for(const m of mobs)for(const [name] of m.mats)assert.ok(materials.get(materialName(name)).hunts.includes(m))
 // 這三項尚無已核對的遊戲圖示，不能挪用其他活動的圖片。
 const pending=new Set(['冬日祭2026～2027弓強化券',...Object.keys(winterStyle)])
 for(const m of materials.values()){
  assert.ok(icons[m.name]?.[0]||pending.has(m.name),m.name)
  if(!m.usage.size)assert.ok(m.hunts.length)
 }
 assert.deepEqual(materials.get('燕雀石').places,['沼澤 · 礦脈','火山 · 大石'])
 const bone=materials.get(materialName('毒狗龍王的優質骨'))
 assert.ok(bone.hunts.some(m=>m.id==='great-wroggi')&&bone.usage.size)
})

test('用途回指實際裝備與最早有紀錄的用量，不把活動合計當成單級數字',()=>{
 for(const i of Object.values(db.items)){
  const steps=db.recipes[i.recipe]||i.history?.steps||[]
  const costs=[...steps,i.history&&i.qty,i.event&&i.key!=='halloween-25'&&winterStyle]
  const wanted=new Map()
  for(const [index,c] of costs.entries())for(const [k,v] of Object.entries(c||{})){
   const name=materialName(k)
   if(k==='ZENY'||v<=0||wanted.has(name))continue
   wanted.set(name,{i,at:index<steps.length?index:index===steps.length?'活動合計':'風格',qty:v})
  }
  assert.deepEqual(gear.get(i.id).mats,new Set(wanted.keys()))
  for(const [name,entry] of wanted)assert.deepEqual(materials.get(name).usage.get(i.id),entry)
 }
 assert.equal(usageText(materials.get('燕雀石').usage.get('zinogre_insectglaive')),'生產 × 8')
})

test('已知部位全部可開啟，未辨識部位不建立裝備連結',()=>{
 for(const s of builds){
  const expected=new Set(s.items.filter(Boolean).map(n=>db.items[gearAlias[n]||n]?.id))
  const matches=[...gear.values()].filter(r=>r.sets.includes(s))
  assert.deepEqual(new Set(matches.map(r=>r.i.id)),expected,s.href)
 }
 assert.equal(new Set(builds.map(s=>s.href)).size,builds.length)
})

test('實戰只用同場明確的裝備代號，保留原索引，排除重複投稿',()=>{
 for(const [id,ref] of gear){
  const keys=rows.flatMap((r,n)=>r.duplicateOf==null&&r.pieces.includes(id)?[n]:[])
  assert.deepEqual(ref.runs,keys)
 }
 assert.ok(gear.get('zinogre_insectglaive').runs.includes(359))
})

test('來回查素材時區分原試算與新開的裝備，拒絕越界或顛倒的階級',()=>{
 for(const {i} of gear.values()){
  const to=(i.levels?.length??(11-i.start)*5)-1
  const p=new URLSearchParams(materialLink('燕雀石',{i,from:-1,to}))
  assert.equal(p.get('via'),i.id)
  assert.equal(readTrial(p,i),null)
  p.set('from','-1')
  p.set('to','0')
  assert.deepEqual(readTrial(p,i,true),{id:i.id,from:-1,to})
  assert.deepEqual(readTrial(p,i),{id:i.id,from:-1,to:0})
  for(const [a,b] of [[-2,0],[2,1],[0,to+1],['',1],[0,0.5]]){
   assert.equal(readTrial(new URLSearchParams({from:a,to:b}),i),null)
  }
 }
})
