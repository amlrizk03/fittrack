import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const source=fs.readFileSync(new URL('../hooks/useWorkout.js',import.meta.url),'utf8');
const calcURL='data:text/javascript;base64,'+Buffer.from(fs.readFileSync(new URL('../utils/calculations.js',import.meta.url),'utf8')).toString('base64');
let sequence=0;
async function harness({delayedPermission=false,delayedWatch=false}={}) {
  let state,refIndex=0,effectIndex=0;
  const refs=[],effects=[],gps=[],steps=[],timers=new Set();
  let appState,resolvePermission,resolveWatch;
  const React={useState:initial=>{state??=typeof initial==='function'?initial():initial;return [state,next=>{state=typeof next==='function'?next(state):next;}];},useRef:initial=>{const i=refIndex++;return refs[i]??=( {current:initial} );},useCallback:fn=>fn,useEffect:fn=>{const i=effectIndex++;if(!(i in effects))effects[i]=fn();}};
  const Location={Accuracy:{High:4},requestForegroundPermissionsAsync:()=>delayedPermission?new Promise(resolve=>{resolvePermission=resolve;}):Promise.resolve({granted:true}),hasServicesEnabledAsync:async()=>true,watchPositionAsync:async(options,callback)=>{const sub={callback,removed:false,remove(){this.removed=true;}};gps.push(sub);if(delayedWatch)await new Promise(resolve=>{resolveWatch=resolve;});return sub;}};
  const Pedometer={isAvailableAsync:async()=>true,requestPermissionsAsync:async()=>({granted:true}),watchStepCount:callback=>{const sub={callback,removed:false,remove(){this.removed=true;}};steps.push(sub);return sub;}};
  const id='__workoutTest'+sequence++;
  globalThis[id]={React,Location,Pedometer,AppState:{currentState:'active',addEventListener:(event,fn)=>{appState=fn;return {remove(){appState=null;}};}},Platform:{OS:'ios'},Constants:{appOwnership:'standalone'},setInterval:fn=>{timers.add(fn);return fn;},clearInterval:fn=>timers.delete(fn)};
  let code=source.replace(/^import .* from 'react';$/m,`const {useCallback,useEffect,useRef,useState}=globalThis.${id}.React;`)
    .replace(/^import .* from 'react-native';$/m,`const {AppState,Platform}=globalThis.${id};`)
    .replace(/^import Constants .*;$/m,`const {Constants}=globalThis.${id};`)
    .replace(/^import \* as Location .*;$/m,`const {Location}=globalThis.${id};`)
    .replace(/^import .* from 'expo-sensors';$/m,`const {Pedometer}=globalThis.${id};`)
    .replace("'../utils/calculations'",JSON.stringify(calcURL));
  code=`const {setInterval,clearInterval}=globalThis.${id};\n`+code;
  const {useWorkout}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
  const render=()=>{refIndex=0;effectIndex=0;return useWorkout();};
  return {render,gps,steps,timers,background:()=>appState('background'),allow:()=>resolvePermission({granted:true}),watchReady:()=>resolveWatch(),dispose:()=>{effects.forEach(fn=>fn?.());delete globalThis[id];}};
}
test('pause/resume removes subscriptions and never bridges GPS segments',async()=>{
  const h=await harness();try{
    await h.render().start('Yürüyüş');
    h.gps[0].callback({coords:{latitude:0,longitude:0,accuracy:5},timestamp:1000});
    h.gps[0].callback({coords:{latitude:0.0001,longitude:0,accuracy:5},timestamp:5000});
    h.steps[0].callback({steps:20});
    const distance=h.render().distance;
    h.render().pause();assert.equal(h.gps[0].removed,true);assert.equal(h.steps[0].removed,true);assert.equal(h.timers.size,0);
    await h.render().start('Yürüyüş');h.gps[1].callback({coords:{latitude:40,longitude:30,accuracy:5},timestamp:10000});h.steps[1].callback({steps:5});
    assert.equal(h.render().distance,distance);assert.equal(h.render().steps,25);assert.deepEqual(h.render().route.map(p=>p.segment),[1,1,2]);
  }finally{h.dispose();}
});
test('background pauses tracking and stale callbacks cannot add points',async()=>{const h=await harness();try{await h.render().start('Yürüyüş');h.background();assert.equal(h.render().status,'paused');h.gps[0].callback({coords:{latitude:0,longitude:0,accuracy:5},timestamp:1000});assert.equal(h.render().route.length,0);assert.equal(h.timers.size,0);}finally{h.dispose();}});
test('cancel during permission prompt cannot start sensors later',async()=>{const h=await harness({delayedPermission:true});try{const pending=h.render().start('Yürüyüş');h.render().pause();h.allow();await pending;assert.equal(h.render().status,'paused');assert.equal(h.gps.length,0);assert.equal(h.timers.size,0);}finally{h.dispose();}});
test('late GPS subscription is removed after pause',async()=>{const h=await harness({delayedWatch:true});try{const pending=h.render().start('Yürüyüş');await new Promise(resolve=>setImmediate(resolve));h.render().pause();h.watchReady();await pending;assert.equal(h.gps[0].removed,true);assert.equal(h.steps.length,0);}finally{h.dispose();}});
test('cycling skips steps and reset clears accumulated route',async()=>{const h=await harness();try{await h.render().start('Bisiklet');assert.equal(h.steps.length,0);h.render().finish();assert.equal(h.render().status,'finished');h.render().reset();assert.equal(h.render().status,'ready');assert.equal(h.render().distance,0);assert.equal(h.render().route.length,0);}finally{h.dispose();}});
