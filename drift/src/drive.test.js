import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,advance,checkpoint} from './drive.js'
import {stops} from './career.js'
const input={forward:true,back:false,left:false,right:false,brake:false}
test('forward driving reaches the first checkpoint',()=>{
  const c=fresh();let hit
  for(let i=0;i<160;i++){advance(c,input,1/60);hit ||= checkpoint(c,stops)}
  assert.equal(hit,'garage')
})
test('handbrake turning earns points; normal driving does not',()=>{
  const c=fresh()
  for(let i=0;i<120;i++)advance(c,input,1/60)
  assert.equal(c.points,0)
  for(let i=0;i<30;i++)advance(c,{...input,left:true,brake:true},1/60)
  assert.ok(c.points>0)
})
test('city boundaries keep the car on the map',()=>{
  const c=fresh()
  for(let i=0;i<1000;i++)advance(c,input,1/60)
  assert.ok(c.z>=-76&&c.z<=76)
})

test('building footprints stop the car',()=>{
  const c=fresh()
  for(let i=0;i<210;i++)advance(c,input,1/60,[{x:0,z:46,halfX:2,halfZ:3}])
  assert.ok(c.z>=49.85)
})

test('the GitHub Pit Stop is reachable along the central avenue',()=>{
  const c=fresh()
  let reached=false
  for(let i=0;i<600;i++){advance(c,input,1/60);reached ||= checkpoint(c,stops)==='github'}
  assert.ok(reached)
})
