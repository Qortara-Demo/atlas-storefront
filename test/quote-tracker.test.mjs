import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createQuoteTracker} from '../src/cart.mjs';
function deferred(){let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return {promise,resolve,reject};}

test('cart mutation invalidates old quotes without clearing a newer pending request',async()=>{
  const tracker=createQuoteTracker(), results=[];
  const old=deferred(), fresh=deferred();
  const first=tracker.request(()=>old.promise,x=>results.push(x));
  tracker.invalidate();
  const second=tracker.request(()=>fresh.promise,x=>results.push(x));
  old.resolve({totalCents:1800});
  await first;
  assert.equal(tracker.pending,true);
  assert.deepEqual(results,[]);
  fresh.resolve({totalCents:3600});
  await second;
  assert.equal(tracker.pending,false);
  assert.deepEqual(results,[{quote:{totalCents:3600}}]);
});

test('a stale failure cannot overwrite the current successful quote',async()=>{
  const tracker=createQuoteTracker(), results=[];
  const old=deferred(), fresh=deferred();
  const first=tracker.request(()=>old.promise,x=>results.push(x));
  tracker.invalidate();
  const second=tracker.request(()=>fresh.promise,x=>results.push(x));
  fresh.resolve({totalCents:3600});
  await second;
  old.reject(new Error('network'));
  await first;
  assert.deepEqual(results,[{quote:{totalCents:3600}}]);
});

test('current failure is reported and pending clears; duplicate requests are ignored',async()=>{
  const tracker=createQuoteTracker(), results=[];
  const current=deferred();
  const first=tracker.request(()=>current.promise,x=>results.push(x));
  let calls=0;
  await tracker.request(()=>{calls++;return Promise.resolve({});},x=>results.push(x));
  assert.equal(calls,0);
  current.reject(new Error('network'));
  await first;
  assert.equal(tracker.pending,false);
  assert.deepEqual(results,[{error:true}]);
});
