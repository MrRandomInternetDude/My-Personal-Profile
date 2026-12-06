import test from 'node:test'
import assert from 'node:assert/strict'
import {stops,stopForHash} from './career.js'

test('each known checkpoint resolves as a direct link',()=>{
  for(const stop of stops)assert.equal(stopForHash('#'+stop.id),stop)
})
test('missing, unknown and inherited property names do not become stops',()=>{
  for(const hash of ['', '#', '#unknown', '#constructor', '#toString', '#%ZZ', 'github', null, {}]){
    assert.equal(stopForHash(hash),null)
  }
})
