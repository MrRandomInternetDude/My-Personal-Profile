import test from 'node:test'
import assert from 'node:assert/strict'
import {neutralThumb,thumbInput} from './thumb.js'
import {fresh,advance} from './drive.js'

test('holding the screen drives straight with a small dead zone',()=>{
  assert.deepEqual(thumbInput(4,-3),{...neutralThumb,forward:1})
})
test('drag distance steers progressively to either side',()=>{
  const left=thumbInput(-25,0),right=thumbInput(25,-7)
  assert.ok(left.left>0&&left.left<1)
  assert.equal(left.left,right.right)
  assert.equal(left.right,0)
  assert.equal(right.brake,false)
})
test('wide sideways drag engages drift, but pulling down does not',()=>{
  assert.equal(thumbInput(57,11).brake,true)
  assert.equal(thumbInput(57,47).brake,false)
  assert.equal(thumbInput(57,47).forward,0)
  assert.equal(thumbInput(57,47).back,17/26)
  assert.equal(thumbInput(-200,100).back,1)
})
test('invalid offsets are neutral and releasing has no throttle or steering',()=>{
  assert.deepEqual(thumbInput(NaN,0),neutralThumb)
  assert.deepEqual(Object.values(neutralThumb),[0,0,0,0,false])
})
test('one-thumb steering can score a drift without any keyboard input',()=>{
  const car=fresh()
  for(let i=0;i<75;i++)advance(car,thumbInput(0,0),1/60)
  const heading=car.heading
  for(let i=0;i<42;i++)advance(car,thumbInput(68,0),1/60)
  assert.ok(car.heading>heading)
  assert.ok(car.points>0)
  const speed=Math.hypot(car.vx,car.vz)
  for(let i=0;i<48;i++)advance(car,neutralThumb,1/60)
  assert.ok(Math.hypot(car.vx,car.vz)<speed)
})
