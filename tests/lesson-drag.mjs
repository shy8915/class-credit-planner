import fs from 'node:fs';
import ts from 'typescript';
import assert from 'node:assert/strict';
const code=ts.transpile(fs.readFileSync('app/use-lesson-drag.ts','utf8').replace(/^import .*$/gm,'').replace('export default ',''),{target:ts.ScriptTarget.ES2022});
function setup(){
 let time=0,id=0,cell=null;const timers=new Map(),listeners=new Map(),cleanup=[],moves=[],pages=[],states=[];
 const timeout=(fn,delay)=>{timers.set(++id,{fn,at:time+delay});return id;};
 const advance=ms=>{time+=ms;for(const [key,t] of [...timers])if(t.at<=time){timers.delete(key);t.fn();}};
 const hook=new Function('useEffect','useRef','useState','window','document','setTimeout','clearTimeout','Date',code+';return useLessonDrag')(
 fn=>{const end=fn();if(end)cleanup.push(end);},value=>({current:value}),value=>[value,next=>states.push(next)],
 {addEventListener:(key,fn)=>listeners.set(key,fn),removeEventListener:key=>listeners.delete(key)},
 {elementFromPoint:()=>cell},timeout,key=>timers.delete(key),{now:()=>time});
 const state=hook({onMove:(e,date)=>moves.push([e,date]),onPage:step=>pages.push(step),disabled:false});
 const e={key:'lesson',date:'2026-12-02'};
 const start=()=>state.start({isPrimary:true,button:0,pointerId:1,clientX:10,clientY:10},e);
 const move=(x=20,y=20)=>listeners.get('pointermove')({pointerId:1,clientX:x,clientY:y,preventDefault(){}});
 return {state,start,move,advance,moves,pages,states,drop:date=>{cell={closest:selector=>selector==='[data-drop-date]'?{dataset:{dropDate:date}}:null};},page:()=>{cell={closest:selector=>selector==='[data-calendar-step]'?{dataset:{calendarStep:'1'}}:null};},emit:(key,arg)=>listeners.get(key)(arg),unmount:()=>cleanup.forEach(fn=>fn())};
}
{
 const h=setup();h.start();h.advance(200);h.emit('pointerup');assert.equal(h.moves.length,0);assert(!h.state.ignoreClick());
}
{
 const h=setup();h.start();h.advance(420);h.drop('2026-12-04');h.move();h.emit('pointerup');assert.equal(h.moves[0][1],'2026-12-04');assert(h.state.ignoreClick());
}
{
 const h=setup();h.start();h.move(30,30);h.advance(1000);h.emit('pointerup');assert.equal(h.moves.length,0);
}
for(const type of ['pointercancel','blur','keydown']){
 const h=setup();h.start();h.advance(420);h.drop('2026-12-04');h.move();h.emit(type,{key:'Escape'});h.emit('pointerup');assert.equal(h.moves.length,0);
}
{
 const h=setup();h.start();h.advance(420);h.page();h.move();h.advance(650);assert.deepEqual(h.pages,[1]);h.drop('2027-01-01');h.move();h.emit('pointerup');assert.equal(h.moves[0][1],'2027-01-01');
}
{
 const h=setup();h.start();h.unmount();h.advance(1000);assert.equal(h.moves.length,0);assert.equal(h.states.length,0);
}
console.log('PASS: short tap, long press, drag/drop, movement threshold, cancel, page hover, click suppression and cleanup');
