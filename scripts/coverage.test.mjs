import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { makeSets,makeLedger,complete,csv,slots } from '../coverage.mjs'
const read=name=>JSON.parse(readFileSync(name+'.json','utf8'))
const [db,mobs,rows,races,rentals]=['gear','monsters','footage','race','rental-data'].map(read)
const {pairs,records,submissions}=makeLedger(db,mobs,rows,races)
const sets=makeSets(db,rentals)

test('每組魔物及武器只有一列，實戰與計時都沒有遺失',()=>{
 assert.equal(pairs.length,mobs.filter(m=>!m.small).length*db.types.length)
 assert.equal(new Set(pairs.map(p=>p.href)).size,pairs.length)
 assert.equal(pairs.flatMap(p=>p.rows).length,rows.length)
 assert.equal(submissions.length,Object.values(races).flatMap(Object.values).flat().length)
 assert.equal(new Set(submissions.map(t=>t.source)).size,submissions.length)
 for(const r of records) {
  assert.equal(complete(r),r.missing.length===0)
  assert.equal(new URLSearchParams(r.href.split('#')[0]).get('run'),String(r.index))
  assert.equal(r.gearNames.filter(Boolean).length,r.pieces.length)
  assert.ok(r.source.startsWith('https://'))
  if(r.driftSlots)assert.equal(r.driftSlots.length,5)
 }
})
test('逐件核對實戰裝備的武器類別與槽位',()=>{
 const byId=new Map(Object.values(db.items).map(i=>[i.id,i]))
 for(const r of records){
   for(const key of r.pieces){
    const item=byId.get(key)
    assert.ok(item)
    if(item.slot===0)assert.equal(item.type,r.type)
    if(r.armor?.length&&item.slot>0)assert.equal(item.series,r.armor[item.slot-1])
   }
 }
})
test('同一組不同場次不能拼成完整實戰，達標時限不能作為精確秒數',()=>{
 const sample=rows.find(complete)
 for(const patch of [{demo:true},{score:'50 秒內'},{score:'討伐成功'},{seen:false},{combo:''},{window:''},{driftKnown:false},{pieces:sample.pieces.slice(1)}])assert.equal(complete({...sample,...patch}),false)
 const ledger=makeLedger(db,mobs,[{...sample,combo:''},{...sample,driftKnown:false}],{})
 assert.ok(ledger.pairs.every(p=>p.stage!==5))
})
test('計時連結相同但時間不同時不可自動配對',()=>{
 const match=submissions.find(s=>s.linked)
 const single={ [match.id]:{[match.type]:[[match.rank,match.seconds+1,'',null,match.player,match.date,match.source]]} }
 assert.equal(makeLedger(db,mobs,[match.linked],single).submissions[0].linked,undefined)
})
test('推薦與體驗分開，風格不得共用未查明的防具',()=>{
 assert.equal(new Set(sets.map(s=>s.href)).size,sets.length)
 assert.equal(sets.filter(s=>s.kind==='官網範例').length,db.sets.length)
 assert.equal(sets.filter(s=>s.kind==='玩家轉錄').length,db.records.length+rentals.entries.length)
 assert.equal(sets.filter(s=>s.href.includes('winter=')).length,6)
 for(const s of sets){
  assert.ok(db.types.includes(s.type))
  assert.ok(s.url||s.missing.includes('公開來源'))
  for(let i=0;i<6;i++)assert.equal(s.missing.includes(slots[i]),!s.items[i])
 }
 for(const key of ['ig=fire','winter=rush','winter=bow','winter=power']){
   const row=sets.find(s=>s.href==='?'+key)
   if(!row.clip||key==='ig=fire')assert.ok(slots.slice(1).every(a=>row.missing.includes(a)))
 }
 const ice=sets.find(s=>s.href==='?ig=ice')
 assert.equal(ice.items.length,6)
 assert.ok(ice.missing.includes('逐件漂移'))
})
test('CSV 保留中文、引號及換行，防止試算表執行公式',()=>{
 assert.equal(csv([['魔物','a"b','=10','a\nb']]),'\ufeff"魔物","a""b","\'=10","a\nb"')
})

test('體驗組合按部位對照圖鑑，連到同支影片、同一武器與防具',()=>{
 for(const s of rentals.extra){
  const ids=s.items.map((name,i)=>{
   const item=db.items[name]
   assert.equal(item.slot,i)
   if(i===0)assert.equal(item.type,s.type)
   return item.id
  })
  const set=sets.find(row=>row.key===s.key)
  assert.ok(set.url.startsWith('https://'))
  if(s.key==='sleep-gs'){
   assert.equal(s.run,undefined)
   assert.match(s.action,/失敗/)
   continue
  }
  const r=rows[s.run]
  assert.equal(new URL(s.clip).searchParams.get('v'),new URL(r.video).searchParams.get('v'))
  assert.deepEqual(r.pieces,ids)
  assert.equal(r.type,s.type)
  assert.ok(!r.driftKnown)
 }
})
test('v0.2.1 逐場保留原始證據，不把未定位的鍊成或簡稱當作逐件漂移',()=>{
 const batch=records.filter(r=>r.v021)
 assert.ok(batch.length>0)
 assert.equal(new Set(batch.map(r=>r.video)).size,batch.length)
 for(const r of batch){
  assert.ok(r.seen && r.video && r.combo && r.window)
  assert.match(r.proof,/\d\d:\d\d/)
  if(r.driftKnown)assert.doesNotMatch(r.drift,/待查|待確認/)
 }
 for(const i of [6,7,304,305])assert.ok(records[i].missing.includes('逐件漂移'))
 assert.equal(records[302].driftSlots[4],'死裡逃生')
 assert.match(records[302].proof,/作者.*更正/)
 for(const i of [296,297,298,299,311])assert.equal(records[i].pieces.length,1)
 assert.equal(records[132].video,'https://www.youtube.com/watch?v=zjd3N3Y-Y3s')
})
