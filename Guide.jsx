import React,{useState,useEffect,useRef} from 'react'
import {Compass,Timer,Target,Bug,Pickaxe,BookOpen,ClipboardList,ChevronDown,MapPin,Swords,Shield,RefreshCw} from 'lucide-react'
import {ice,icePanel,iceSkills,igName} from './Rental.jsx'
import db from './gear.json'
import './guide.css'

const faq='https://scopelyexplore.helpshift.com/hc/zh-hant/15-monster-hunter-now/faq/'
const hunt=faq+'2331-tips-slay-monster/'
const glaive=faq+'2282-insect-glaive/'
const chapters=[
 ['hunt','從出門到下一場狩獵',Compass],
 ['time','75 秒內，能打多久？',Timer],
 ['skills','技能搭配與弱點會心',Target],
 ['kinsect','操蟲棍的強化循環',Bug],
 ['growth','素材、配裝與狩獵目標',Pickaxe],
 ['rental','官方為什麼提供體驗組合？',BookOpen],
 ['study','怎麼讀懂一套操蟲棍配裝',ClipboardList]
]
const times=[75,65,55,45,35]
const needed=t=>Math.ceil(1000000/t).toLocaleString('zh-TW')
function TimeDemo(){
 const [seconds,set]=useState(55)
 return <>
  <div className="trial">
   <label htmlFor="seconds">有效攻擊時間 <b>{seconds} 秒</b></label>
   <input id="seconds" type="range" min="1" max="75" value={seconds} onChange={e=>set(Number(e.target.value))} aria-valuetext={seconds+' 秒'}/>
   <div className="meterEnds"><span>1 秒</span><span>75 秒</span></div>
   <div className="guideResult"><span>每秒至少需打出</span><output htmlFor="seconds">{needed(seconds)}</output></div>
  </div>
  <table className="timeTable"><thead><tr><th>有效攻擊時間</th><th>每秒所需傷害</th></tr></thead>
  <tbody>{times.map(t=><tr key={t} className={t===seconds?'highlight':''}><td>{t} 秒</td><td>{needed(t)}</td></tr>)}</tbody></table>
  <small>假設體力為 100 萬，將每秒最低需求無條件進位至整數。實際體力會因魔物及狩獵條件而異。</small>
 </>
}
function CritDemo(){
 const [weak,set]=useState(true)
 const chance=parseInt(icePanel[2][1],10)+(weak?30:0)
 const factor=(1+chance/200).toFixed(3)
 return <div className="trial">
  <div className="groupTabs" role="group" aria-label="攻擊部位">{['命中弱點','未命中弱點'].map((t,i)=><button key={t} aria-pressed={weak===(i===0)} onClick={()=>set(i===0)}>{t}</button>)}</div>
  <div className="affinity"><b>面板 {icePanel[2][1]}</b><b>弱點特效 +{weak?30:0}%</b></div>
  <div className="critBar" aria-hidden="true"><i style={{width:icePanel[2][1]}}/><i style={{width:weak?'30%':'0'}}/></div>
  <div className="guideResult"><span>會心率 {chance}%</span><output aria-label="會心期望倍率">{factor} 倍</output></div>
  <p>{chance}% × 1.5 ＋ {100-chance}% × 1 ＝ {factor}</p>
 </div>
}
function Pairs({rows}){
 return <dl className="guidePairs">{rows.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
}
function Chapter({index,children}){
 const [id,title,Icon]=chapters[index]
 return <section className="chapter" tabIndex={-1} id={'guide-'+id}>
  <h2><Icon size={22}/>{title}</h2>
  {children}
 </section>
}
function Example({open,Art,Stats,Ext}){
 return <>
  <h3>三週年體驗組合 · 冰牙龍操蟲棍</h3>
  <p>風格為「覺蟲擊」。點選六件裝備可查圖鑑和強化素材。防具以體驗選單圖示比對，逐件漂移仍待核實。</p>
  <div className="guideKit">{ice.map((n,j)=>{
   const i=db.items[n]
   return <button key={n} onClick={()=>open(i)}><span className="mini"><Art i={i}/></span><span><small>{['武器','頭部','身體','腕部','腰部','腳部'][j]}</small><strong>{j?n:igName(i,10)}</strong></span></button>
  })}</div>
  <Stats pairs={icePanel}/>
  <div className="tags">{iceSkills.map(t=><span key={t}>{t}</span>)}</div>
  <h3 tabIndex={-1} id="guide-crit">為什麼要瞄準弱點？</h3>
  <p>弱點特效 Lv3 在命中弱點時增加 30 個百分點的會心率。超會心 Lv5 讓會心攻擊打出平常的 150% 傷害。前者讓會心更常出現，後者讓每次會心更有價值。</p>
  <CritDemo/>
  <p>這裡只算可發生會心的傷害，假設沒有其他會心修正。兩種情況各自以該部位的非會心傷害為基準，未計入肉質、屬性與其他技能。1.455 倍不能直接當成整場傷害倍率。</p>
  <p>即使武器相同，換掉一件防具也可能改變會心率、會心倍率、技能條件和漂移。比較實戰前，先把這些差異逐項核對。</p>
  <div className="links"><a href="?ig=ice">三週年原裝紀錄</a><Ext to="https://monsterhunternow.com/zh/skills/weakness_exploit">弱點特效</Ext><Ext to="https://monsterhunternow.com/zh/skills/critical_boost">超會心</Ext><Ext to="https://monsterhunternow.com/zh/skills/sneak_attack">奇襲</Ext><Ext to="https://monsterhunternow.com/zh/skills/guts">毅力</Ext></div>
 </>
}
export default function Guide(props){
 const {Ext}=props
 const top=useRef(null)
 function jump(key){
  const el=key==='top'?top.current:document.getElementById('guide-'+key)
  if(!el)return
  const url=new URL(location.href)
  url.searchParams.set('guide',key==='top'?'hunt':key)
  history.replaceState(history.state,'',url)
  if(key==='top')window.scrollTo(0,0)
  else el.scrollIntoView({block:'start'})
  el.focus({preventScroll:true})
 }
 useEffect(()=>{
  const key=new URLSearchParams(location.search).get('guide')
  if(key&&key!=='hunt'&&(key==='crit'||chapters.some(c=>c[0]===key)))jump(key)
 },[])
 return <article className="guide">
  <div className="guideTitle" ref={top} tabIndex={-1}>
   <span>狩獵指南　／　設計理念與核心機制</span>
   <h2>從找魔物到打出傷害</h2>
   <p>走出去找素材，用素材打造一套有明確打法的裝備，再靠操作把傷害打出來。這三件事，串起了《魔物獵人 Now》的每一場狩獵。</p>
  </div>
  <div className="guideMenu"><BookOpen size={19}/><select aria-label="跳至章節" value="" onChange={e=>jump(e.target.value)}><option value="" disabled>章節選單 · 共七節</option>{chapters.map(([id,t])=><option value={id} key={id}>{t}</option>)}<option value="top">回到指南開頭</option></select><ChevronDown size={18}/></div>
  <Chapter index={0}>
   <p>製作人辻本良三談到，系列的核心循環一直是狩獵魔物、收集素材，再用素材製作裝備。在手機版裡，從你出門尋找魔物的那一刻，任務就已經開始了。</p>
   <ol className="huntLoop">{[[MapPin,'探索原野','找到目標魔物，查看牠的弱點。'],[Shield,'選擇配裝','依目標挑選武器、防具和風格。'],[Swords,'限時狩獵','抓住破綻，攻擊弱點或破壞指定部位。'],[Pickaxe,'取得素材','製作、強化裝備，透過漂移鍊成補充技能。'],[RefreshCw,'挑戰更強的魔物','帶著新裝備回到原野，開始下一場狩獵。']].map(([I,t,s])=><li key={t}><I size={20}/><div><b>{t}</b><p>{s}</p></div></li>)}</ol>
   <p>開發團隊測試過 5 分鐘、3 分鐘和 2 分鐘的戰鬥。考量戶外停留時間和手機在日照下發熱等問題，最後把一般大型魔物的交鋒濃縮到 75 秒。附近獵人也能透過邀請快速加入，打完就各自繼續行程。</p>
   <div className="links"><Ext to="https://dengekionline.com/articles/203119/">開發團隊訪談（日文）</Ext><Ext to="https://www.digitaltrends.com/gaming/monster-hunter-now-interview-75-second-fights/">辻本良三訪談（英文）</Ext></div>
  </Chapter>
  <Chapter index={1}>
   <p>假設魔物有 100 萬體力，追趕和起身花了 20 秒，真正能攻擊的時間就只剩 55 秒。拖動滑桿，看看每秒需要打出多少傷害。</p>
   <TimeDemo/>
   <h3>看面板時容易漏掉的時間</h3>
   <p>被擊飛後起身、追趕魔物、攻擊落空，都會吃掉時間。即使命中了，打偏弱點、技能還沒發動，或獵蟲尚未完成強化，也會讓同一秒打出的傷害變少。</p>
   <p>這就是為什麼面板較低的配置有時反而討伐得更快。只要能更常打中弱點、少中斷幾次，整場的有效傷害就可能更高。</p>
   <div className="links"><Ext to={hunt}>官方討伐技巧</Ext></div>
  </Chapter>
  <Chapter index={2}>
   <p>讀配裝時，先找出主要的傷害來源，再看其餘技能如何配合。以下依用途分成六類，方便比較同一套裝備裡每個技能的作用。</p>
   <Pairs rows={[
    ['基礎攻擊','攻擊、各屬性攻擊強化，提升基礎攻擊或屬性能力。'],
    ['會心','看破、弱點特效、超會心，搭配提高會心機率和傷害倍率。'],
    ['條件增傷','連擊、奇襲、鬥氣活性，要滿足各自的發動條件才有收益。'],
    ['蓄力與 SP','集中、SP計量表加速。依武器特性縮短準備時間，或增加施放 SP 技能的機會。'],
    ['操作輔助','鎖定、迴避距離UP，幫助瞄準指定部位或調整站位。'],
    ['生存防禦','精靈加護、毅力、防禦性能，降低受擊的代價。']
   ]}/>
   <Example {...props}/>
  </Chapter>
  <Chapter index={3}>
   <p>操蟲棍有兩個要分開看的計量表。獵蟲耐力決定牠能連續出擊多久，萃取液則決定你何時能進入強化狀態。</p>
   <h3>先累積耐力，再收回萃取液</h3>
   <p>開場時獵蟲耐力為空。獵人攻擊命中或完美迴避都能增加耐力，「集中」也能提高耐力增加量。特定攻擊命中會讓獵蟲自動出擊，每次命中都採集一次萃取液。</p>
   <p>獵蟲耗盡耐力後回到右肩，採集成果才會計入萃取液計量表。顏色依白、紅、橙的順序累積，打不同部位不會改變顏色。</p>
   <div className="extracts">{[['白','完美迴避的時機稍微放寬，跳躍更高、更遠。'],['紅','獵蟲耐力開始持續增加。'],['橙','地面攻擊獲得後仰無效，並小幅減輕風壓【小】。']].map(([k,v])=><div key={k}><b>{k}</b><span>{v}</span></div>)}</div>
   <h3>強化期間，把握連擊和追擊</h3>
   <p>集滿後連擊會改變，獵蟲也會配合動作追擊。此時萃取液逐漸消耗，通常無法再採集。耗盡後強化結束，便要重新累積。</p>
   <p>獵蟲若命中弱點，回到右肩後還能讓獵人的 SP 計量表持續增加一段時間。不同棍配備的獵蟲，攻擊動作和切斷、打擊特性也有差異。兩把面板接近的棍，適合的防具和節奏可能不同。</p>
   <h3>下一場可以觀察的六件事</h3>
   <ol className="studyList"><li>開場幾秒後第一次進入強化？</li><li>整場累計強化了多久？</li><li>獵蟲的追擊造成多少傷害？</li><li>獵蟲能否持續命中弱點？</li><li>一場能施放幾次 SP 技能？</li><li>風格動作能否配合獵蟲的出擊與回收？</li></ol>
   <div className="links"><a href="?weapon=操蟲棍">看操蟲棍打法</a><Ext to={glaive}>操蟲棍操作說明</Ext><Ext to="https://monsterhunternow.com/zh/news/insectglaivetraining">獵蟲與武器特性</Ext></div>
  </Chapter>
  <Chapter index={4}>
   <p>需要哪種素材，會改變你挑哪隻魔物、打哪個部位，以及願意花多少時間追著牠跑。</p>
   <Pairs rows={[[ '武器強化','提高攻擊力與屬性能力。'],['防具強化','提高防禦力，解放裝備技能。'],['漂移鍊成','替防具增加技能與能力值。'],['風格強化','改變武器動作與戰鬥方式。'],['部位破壞','取得對應部位的額外報酬。'],['限定活動','集中收集活動裝備與稀有資源。'],['個人組合','保存不同目標的裝備，狩獵前快速切換。']]}/>
   <h3>同一隻魔物，五種不同目標</h3>
   <Pairs rows={[[ '高星挑戰','看能否在限時內打出足夠的總傷害。'],['日常連戰','比較討伐速度和受傷頻率。'],['稀有素材','看指定部位的破壞成功率。'],['多人狩獵','看團隊輸出、控制和創造攻擊機會的能力。'],['極限競速','追求最短討伐時間。']]}/>
   <p>例如你今天只缺尾部素材，就值得考慮花時間繞到身後。破壞部位會多一次相應的報酬機會，但掉落隨機，並不保證取得指定素材。</p>
   <div className="links"><a href="?materials=1">查素材來源與用途</a><a href="?library=1">試算強化</a><Ext to={hunt}>部位破壞與報酬</Ext><Ext to={faq+'2265-driftsmelting/'}>漂移鍊成說明</Ext></div>
  </Chapter>
  <Chapter index={5}>
   <p>官方預先準備了整套裝備，讓獵人暫時試用尚未持有或不熟悉的武器。租借前可查看武器、防具、裝備技能與風格。部分組合還包含漂移鍊成或風格強化。體驗數值固定，不套用活動加成。</p>
   <h3>從玩家角度看，試用有四個用途</h3>
   <Pairs rows={[[ '學習操作','先試武器的主要動作與攻擊節奏。'],['看懂搭配','觀察多個技能同時發動時，實際能打出什麼效果。'],['減少試錯','先體驗，再決定是否投入稀有素材。'],['安排成長','找出值得優先製作的裝備，規劃下一次狩獵。']]}/>
   <p>歷次體驗組合放在一起，可以看出官方如何示範不同打法。它們是有來源的配裝範本，官方沒有承諾每一套都能打出當前版本的最高傷害。</p>
   <div className="links"><a href="?builds=1&source=體驗組合">查體驗組合</a><Ext to={faq+'2583-rental-sets/'}>官方體驗組合說明</Ext></div>
  </Chapter>
  <Chapter index={6}>
   <p>先照遊戲畫面保留原裝，再分開分析它的打法。讀一套配裝時，可以依序問六個問題。</p>
   <Pairs rows={[[ '武器','攻擊力、屬性、會心率與內建技能各是多少？'],['獵蟲','攻擊方式、力量、速度和追擊特性適合哪種節奏？'],['防具','五件防具合在一起，哪些技能相互配合？'],['漂移','每個部位額外提供了哪些技能和能力值？'],['風格','動作改變後，何時出擊、收蟲或施放 SP？'],['實戰','弱點命中率、強化時間、SP 次數與討伐時間如何變化？']]}/>
   <p className="takeaway">回到三週年那套裝備，先觀察自己有多少次打中弱點，再看獵蟲回收和強化時機。能解釋傷害從哪裡來，才知道下一場要練什麼。</p>
   <p>裝備簿將原裝紀錄與機制分析分開保存。未確認的部位和漂移會留空，試算不會改動任何裝備。</p>
   <div className="links"><a href="?ig=ice">查看三週年體驗組合</a><button onClick={()=>jump('top')}>回到指南開頭</button></div>
  </Chapter>
 </article>
}
