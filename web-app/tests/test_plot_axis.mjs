import test from 'node:test';
import assert from 'node:assert/strict';
import {makeAxis,tickLabel} from '../dist/plot-axis.mjs';
test('automatic axes include zero and cover positive, negative, mixed and constant data',()=>{
 for(const values of [[21,33],[-33,-21],[-.003,.004],[0,0],[5,5],[1e-10,2e-10]]){
  const a=makeAxis(values);assert(a.min<=Math.min(...values));assert(a.max>=Math.max(...values));if(Math.min(...values)<=0&&Math.max(...values)>=0)assert(a.ticks.includes(0));assert(a.ticks.length<=101);assert(a.max>a.min);
 }
});
test('manual ranges and steps retain exact ticks',()=>{
 assert.deepEqual(makeAxis([2,8],{min:-5,max:10,step:5}).ticks,[-5,0,5,10]);
 assert.equal(tickLabel(.00002),'0.00002');
 for(const settings of [{max:-1},{min:0,max:0},{step:0},{step:-2},{step:.000001}])assert.throws(()=>makeAxis([2,8],settings));
});

test('one-sided data can exclude zero while zero-spanning data cannot',()=>{
 assert(makeAxis([21,33]).min>0);
 assert(makeAxis([-33,-21]).max<0);
 assert.equal(makeAxis([21,33],{min:20,max:40,step:5}).min,20);
 assert.equal(makeAxis([-33,-21],{min:-40,max:-20,step:5}).max,-20);
 for(const values of [[-2,8],[0,8],[-2,0]]){
  assert(makeAxis(values).ticks.includes(0));
  assert.throws(()=>makeAxis(values,{min:1,max:10}));
  assert.throws(()=>makeAxis(values,{min:-10,max:-1}));
 }
});
