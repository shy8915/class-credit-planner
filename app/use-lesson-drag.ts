'use client';
import {useEffect,useRef,useState} from 'react';
import type {PointerEvent as ReactPointerEvent} from 'react';

export default function useLessonDrag({onMove,onPage,disabled}:{onMove:(event:any,date:string)=>void,onPage:(step:number)=>void,disabled:boolean}) {
 const [drag,setDrag]=useState<any>(null);
 const session=useRef<any>(null);const suppress=useRef(0);
 const callbacks=useRef({onMove,onPage});callbacks.current={onMove,onPage};
 function finish(cancel=false){
  const current=session.current;if(!current)return;
  clearTimeout(current.timer);clearTimeout(current.pageTimer);session.current=null;setDrag(null);
  if(current.active){suppress.current=Date.now()+700;if(!cancel&&current.date&&current.date!==current.event.date)callbacks.current.onMove(current.event,current.date);}
 }
 useEffect(()=>{
  function move(event:PointerEvent){
   const current=session.current;if(!current||current.pointer!==event.pointerId)return;
   if(!current.active){if(Math.hypot(event.clientX-current.x,event.clientY-current.y)>9)finish(true);return;}
   event.preventDefault();
   const element=document.elementFromPoint(event.clientX,event.clientY);
   const cell=element?.closest<HTMLElement>('[data-drop-date]');
   current.date=cell?.dataset.dropDate||'';
   const step=element?.closest<HTMLElement>('[data-calendar-step]')?.dataset.calendarStep;
   if(step!==current.pageStep){clearTimeout(current.pageTimer);current.pageStep=step;if(step)current.pageTimer=setTimeout(()=>{if(session.current===current){callbacks.current.onPage(Number(step));current.date='';current.pageStep=undefined;}},650);}
   setDrag({event:current.event,x:event.clientX,y:event.clientY,date:current.date});
  }
  function up(){finish();}function cancel(){finish(true);}function key(event:KeyboardEvent){if(event.key==='Escape')cancel();}
  window.addEventListener('pointermove',move,{passive:false});window.addEventListener('pointerup',up);window.addEventListener('pointercancel',cancel);window.addEventListener('blur',cancel);window.addEventListener('keydown',key);
  return ()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',cancel);window.removeEventListener('blur',cancel);window.removeEventListener('keydown',key);const current=session.current;if(current){clearTimeout(current.timer);clearTimeout(current.pageTimer);}session.current=null;};
 },[]);
 useEffect(()=>{if(disabled)finish(true);},[disabled]);
 function start(event:ReactPointerEvent<HTMLButtonElement>,lesson:any){
  if(disabled||!event.isPrimary||event.button!==0)return;
  finish(true);
  const current:any={event:lesson,pointer:event.pointerId,x:event.clientX,y:event.clientY,date:lesson.date,active:false};
  current.timer=setTimeout(()=>{if(session.current!==current)return;current.active=true;suppress.current=Date.now()+700;setDrag({event:lesson,x:current.x,y:current.y,date:lesson.date});},420);
  session.current=current;
 }
 return {drag,start,ignoreClick:()=>Date.now()<suppress.current,cancel:()=>finish(true)};
}
