// Keep an occurrence's attendance and funding position when its date changes.
export function moveLesson(data:any,event:any,date:string) {
 const parsed=new Date(date+'T12:00:00Z');
 if(!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==date)throw Error('옮길 날짜를 확인해주세요.');
 if(date===event.date)return null;
 const c=data.classes.find((item:any)=>item.id===event.c.id);
 if(!c)throw Error('수업이 변경됐어요. 최신 일정을 확인해주세요.');
 const old=data.records[event.key]||{};
 if(old.rescheduledTo)throw Error('이미 이동한 수업이에요. 최신 일정을 확인해주세요.');
 if(old.makeupKey)throw Error('보강이 연결된 수업이에요. 연결된 보강 수업을 옮겨주세요.');
 const key=c.id+'@'+date;const target=data.records[key];
 const regular=c.kind!=='trial'&&date>=c.start&&(!c.end||date<=c.end)&&c.days.includes(parsed.getUTCDay());
 if(target&&!target.rescheduledTo||regular&&!target?.rescheduledTo)throw Error('그 날짜에 같은 수업이 있어요. 다른 날짜로 옮겨주세요.');
 const records={...data.records};
 const moved={...old,classId:c.id,date,time:event.time||'',endTime:event.endTime||'',status:old.status||event.status||'예정',extra:!regular&&c.kind!=='trial',rescheduledFrom:event.date,fundingSourceDate:old.fundingSourceDate||event.date};
 delete moved.rescheduledTo;delete moved.makeupKey;delete moved.rescheduleOriginalRecord;
 records[event.key]={...old,extra:false,status:'휴강',manualRecorded:true,autoRecorded:false,rescheduledTo:date,makeupKey:key};
 records[key]=moved;
 const classes=c.kind==='trial'?data.classes.map((item:any)=>item.id===c.id?{...item,start:date,end:date,days:[parsed.getUTCDay()]}:item):data.classes;
 const undo={before:{[event.key]:data.records[event.key], [key]:target},after:{[event.key]:records[event.key],[key]:records[key]},classBefore:c,classAfter:classes.find((item:any)=>item.id===c.id)};
 return {data:{...data,classes,records},undo};
}

export function undoLessonMove(data:any,undo:any) {
 const equal=(a:any,b:any)=>JSON.stringify(a)===JSON.stringify(b);
 if(!Object.entries(undo.after).every(([key,value])=>equal(data.records[key],value))||!equal(data.classes.find((c:any)=>c.id===undo.classAfter.id),undo.classAfter))throw Error('이 수업에 새 기록이 있어요. 최신 일정에서 날짜를 다시 옮겨주세요.');
 const records={...data.records};
 for(const [key,value] of Object.entries(undo.before)){if(value===undefined)delete records[key];else records[key]=value;}
 return {...data,records,classes:data.classes.map((c:any)=>c.id===undo.classBefore.id?undo.classBefore:c)};
}
