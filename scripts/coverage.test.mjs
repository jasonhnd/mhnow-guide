import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { makeSets,makeLedger,complete,compareRuns,csv,slots } from '../coverage.mjs'
const read=name=>JSON.parse(readFileSync(name+'.json','utf8'))
const [db,mobs,rows,races,rentals]=['gear','monsters','footage','race','rental-data'].map(read)
const {pairs,records,submissions}=makeLedger(db,mobs,rows,races)
const sets=makeSets(db,rentals)

test('每組魔物及武器只有一列，實戰與計時都沒有遺失',()=>{
 assert.equal(pairs.length,mobs.filter(m=>!m.small).length*db.types.length)
 assert.equal(new Set(pairs.map(p=>p.href)).size,pairs.length)
 assert.equal(pairs.flatMap(p=>p.rows).length,rows.filter(r=>r.duplicateOf==null).length)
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
   if(!name){
    assert.equal(s.key,'blast-hh')
    assert.equal(i,3)
    return null
   }
   const item=db.items[name]
   assert.equal(item.slot,i)
   if(i===0)assert.equal(item.type,s.type)
   return item.id
  })
  const set=sets.find(row=>row.key===s.key)
  assert.ok(set.url.startsWith('https://'))
  for(const i of s.related||[]){
   assert.equal(rows[i].type,s.type)
   if(s.key==='amatsu-ls'){
    assert.deepEqual(rows[i].pieces,ids)
    assert.equal(rows[i].video,rows[s.run].video)
    assert.notEqual(rows[i].rank,rows[s.run].rank)
    continue
   }
   assert.deepEqual(rows[i].pieces,[ids[0]])
   assert.match(rows[i].rank,/體驗組合/)
   assert.notEqual(rows[i].video,rows[s.run]?.video)
  }
  if(['blast-hh','ice-lance','guard-lance','ice-gl'].includes(s.key)){
   assert.equal(s.run,undefined)
   assert.equal(s.items.length,6)
   assert.equal(s.clip,'https://www.youtube.com/watch?v=EXPEzsO-vsQ&t=118s')
   assert.ok(set.missing.includes('逐件漂移'))
   continue
  }
  if(s.key==='barroth-sa'){
   assert.deepEqual(set.missing,['完整階級'])
   assert.deepEqual(s.drifts,['以牙還牙','連擊','連擊','連擊','變形強化'])
   assert.equal(s.run,undefined)
   continue
  }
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
 for(const i of [296,297,298,299])assert.equal(records[i].pieces.length,1)
 assert.equal(records[132].video,'https://www.youtube.com/watch?v=zjd3N3Y-Y3s')
})

test('三週年狩獵笛缺腕甲不影響腰腳，冬日祭玩家配裝獨立於租借紀錄',()=>{
 const horn=sets.find(s=>s.key==='blast-hh')
 assert.deepEqual(horn.items.slice(3),[null,'朱毒腰甲','奇怪龍護腿'])
 assert.deepEqual(horn.missing,['腕','逐件漂移','完整階級'])
 const rush=records.filter(r=>r.winterStyle==='rush')
 assert.deepEqual(rush.map(r=>r.stage),[5,4,5])
 assert.ok(rush.every(r=>r.gearNames[0]==='雪鏟'&&r.gear.includes('精準突擊')))
 assert.deepEqual(sets.find(s=>s.href==='?winter=rush').items,['雪鏟'])
})

test('v0.2.2 逐場核對時間碼、結算、重複上傳與漂移空欄',()=>{
 const batch=records.filter(r=>r.v022)
 assert.equal(batch.length,57)
 assert.equal(new Set(batch.map(r=>r.video)).size,batch.length)
 assert.ok(!records.some(r=>r.video?.includes('_dMgazUqZgs')))
 for(const r of batch){
  assert.ok(r.seen&&r.video&&r.source&&r.combo&&r.window)
  for(const field of [r.combo,r.window,r.proof]){
   assert.match(field,/\d\d:[0-5]\d/)
   assert.doesNotMatch(field,/\d\d:[6-9]\d/)
  }
  assert.match(r.proof,/結算/)
  if(r.driftKnown){
   assert.doesNotMatch(r.drift,/待查|未列/)
   assert.equal(r.driftSlots?.filter(Boolean).length,5)
  }
 }
 for(const i of [191,194,220]){
  const r=records[i]
  assert.equal(r.driftSlots[3],'無（畫面明示）')
  assert.equal(r.driftSlots[2].match(/蓄力大師/g).length,2)
  assert.ok(complete(r))
 }
 for(const i of [8,131,319])assert.deepEqual(records.find(r=>r.index===i).missing,['逐件漂移'])
})

test('v0.2.3 原片時間、逐件漂移與成績各自核對',()=>{
 const batch=records.filter(r=>r.v023)
 assert.equal(batch.length,127)
 for(const r of batch){
  assert.ok(r.video && r.source && r.seen)
  for(const s of [r.combo,r.window])assert.match(s,/\d\d:[0-5]\d/)
  if(r.driftKnown)assert.equal(r.driftSlots.filter(Boolean).length,5)
  if(r.driftSlots)assert.equal(r.armor.length,5)
 }
 for(const i of [0,2,20,21,22,321,322,323,324])assert.ok(!complete(rows[i]))
 assert.match(rows[55].driftSlots[2],/會心率 \+1%/)
 assert.match(rows[56].proof,/1,278,242 分/)
 assert.ok(!complete(rows[56]))
 assert.equal(rows[58].score,'1 分 15 秒')
 assert.match(rows[243].window,/破頭.*斷尾/)
 assert.match(rows[126].proof,/用時依投稿/)
})
test('同場重複上傳只算一次，保留原網址和後續場次的編號',()=>{
 for(const [index,r] of rows.entries()){
  if(r.duplicateOf==null)continue
  const original=records.find(x=>x.index===r.duplicateOf)
  assert.equal(original.alternateVideo,r.video)
  for(const key of ['player','score','type','id'])assert.equal(original[key],r[key])
  assert.ok(!records.some(x=>x.index===index))
 }
 assert.equal(rows[311].duplicateOf,296)
 assert.equal(records.find(r=>r.index===312).video,rows[312].video)
})

test('v0.2.4 每場十星操蟲棍都能核對結算、配裝、漂移與攻擊時機',()=>{
 const batch=records.filter(r=>r.v024)
 assert.equal(batch.length,35)
 assert.equal(new Set(batch.map(r=>r.id)).size,35)
 for(const r of batch){
  assert.ok(complete(r)&&r.type==='操蟲棍'&&r.rank.startsWith('★10'))
  assert.ok(r.tactic&&r.buildURL&&r.video&&r.gearAt>r.scoreAt&&r.scoreAt>0)
  for(const s of [r.combo,r.window])assert.match(s,/\d\d:[0-5]\d/)
  for(const t of [r.gearAt,r.scoreAt])assert.ok(r.proof.includes(new Date(1000*t).toISOString().slice(14,19)))
  assert.equal(r.driftSlots.filter(Boolean).length,5)
  const same=records.filter(x=>x.id===r.id&&x.type===r.type)
  assert.ok(complete(same.sort(compareRuns)[0]))
 }
 assert.deepEqual(batch.filter(r=>r.buildConflict).map(r=>r.index),[333,337])
 assert.ok(rows[333].driftSlots.every(s=>s.startsWith('雙重打擊')))
 assert.ok(rows[337].driftSlots.every(s=>s.startsWith('以牙還牙')))
 for(const i of [340,344])assert.ok(rows[i].driftSlots.every(s=>s==='無（作者明示）'))
 assert.match(rows[359].driftSlots[3],/轉禍為福.*完美巧擊/)
 assert.equal(rows[359].score,'24 秒')
})
