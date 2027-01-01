import React from 'react'
import Playbook from './Playbook.jsx'
import plans from './weaponPlans.json'

import rentalData from './rental-data.json'
export const winterKeys=rentalData.winterKeys
export default function WeaponTactics({code}){
 const tone=({drill:'ice',rush:'ice',spiral:'green',beast:'green',bow:'gold',power:'gold'})[code]||(code.startsWith('r')?'green':'gold')
 return <Playbook key={code} plan={plans[code]} kind={tone}/>
}
