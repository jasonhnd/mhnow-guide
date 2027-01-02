import db from './gear.json'
import monsters from './monsters.json'
import footage from './footage.json'
import rentals from './rental-data.json'
import {makeSets} from './coverage.mjs'
import {connections} from './connections.mjs'
export const builds=makeSets(db,rentals)
export const {gear:relations,materials}=connections(db,monsters,builds,footage)
