// 僅合併已確認為同一件的圖鑑別名。配裝仍保留來源原文。
export const gearAlias={'薔薇棘棍（圖鑑生產名）':'薔薇棘棍','琥珀曲棍‧改':'琥珀曲棍','禮物包裝弓':'包裝禮物弓'}
export const materialName=n=>n==='毒狗龍王的優質骨'?'毒狗龍的優質骨':n
export const gearName=i=>i.key==='winter-25'?'禮物包裝弓':i.base||i.name
export const winterStyle={'【冬日祭2026～2027】風格強化素材':615,'【冬日祭2026～2027】風格開放素材':420}
export const gatheringURL='https://scopelyexplore.helpshift.com/hc/zh-hant/15-monster-hunter-now/faq/2469-gathering-points/'
const minerals=['鐵礦石','燕雀石','輝龍石','大地結晶']
const bones=['龍骨【小】','龍骨【中】','龍骨【大】','上龍骨']
const places=[
 ['沼澤 · 礦脈',minerals],['沙漠 · 骨塚',bones],['火山 · 大石',[...minerals,...bones]],
 ['森林 · 植物',['火炎草','流水草','霜降草','眠草','屠龍果實','黏著黑蟻']],
 ['雪原 · 倒樹',['麻痺菇','毒菇','爆炸菇','雷光蟲','不死蟲','黏著黑蟻']]
]
export function connections(db,mobs,sets,rows){
 const gear=new Map(),materials=new Map()
 const material=n=>{
  const name=materialName(n)
  if(!materials.has(name))materials.set(name,{name,hunts:[],places:[],usage:new Map()})
  return materials.get(name)
 }
 for(const m of mobs)for(const [name] of m.mats)material(name).hunts.push(m)
 for(const [place,names] of places)for(const name of names)material(name).places.push(place)
 for(const i of Object.values(db.items)){
  const mats=new Set()
  gear.set(i.id,{i,mats,sets:[],runs:[]})
  function add(cost,at){
   for(const [key,qty] of Object.entries(cost||{})){
    if(key==='ZENY'||!(qty>0))continue
    const mat=material(key)
    if(mats.has(mat.name))continue
    mats.add(mat.name)
    mat.usage.set(i.id,{i,at,qty})
   }
  }
  const costs=db.recipes[i.recipe]||i.history?.steps||[]
  costs.forEach(add)
  if(i.history)add(i.qty,'活動合計')
  if(i.event&&i.key!=='halloween-25')add(winterStyle,'風格')
 }
 for(const s of sets)for(const name of new Set(s.items.filter(Boolean))){
  const i=db.items[gearAlias[name]||name]
  if(i)gear.get(i.id).sets.push(s)
 }
 for(const [index,r] of rows.entries()){
  if(r.duplicateOf!=null)continue
  for(const id of new Set(r.pieces))gear.get(id)?.runs.push(index)
 }
 for(const m of materials.values()){
  m.category=m.hunts.length?'魔物':m.places.length?'採集':m.name.includes('精鍊素材')?'精鍊':'活動與其他'
  m.keywords=[m.name,...m.hunts.map(h=>h.name),...m.places,m.name==='毒狗龍的優質骨'?'毒狗龍王的優質骨':'',m.name==='火炎草'?'火藥草':''].join(' ')
 }
 return {gear,materials}
}
export function usageText({i,at,qty}){
 if(typeof at==='string')return at+' × '+qty
 const step=at===0?'生產':'G'+(i.start+Math.floor(at/5))+' Lv'+(at%5+1)
 return (i.history?'活動 · ':'')+step+' × '+qty
}
export function materialLink(name,ctx){
 const p=new URLSearchParams({material:materialName(name)})
 if(ctx){
  p.set('via',ctx.i.id)
  p.set('viaFrom',ctx.from)
  p.set('viaTo',ctx.to)
 }
 return '?'+p
}
export function readTrial(p,i,via=false){
 const a=p.get(via?'viaFrom':'from'),b=p.get(via?'viaTo':'to')
 if(!/^-?\d+$/.test(a)||!/^\d+$/.test(b))return null
 const from=Number(a),to=Number(b)
 const count=i.levels?.length??(11-i.start)*5
 if(Number.isInteger(from)&&Number.isInteger(to)&&from>=-1&&to>=Math.max(from,0)&&to<count)return {id:i.id,from,to}
 return null
}
