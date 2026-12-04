export function lessonHasEnded(date:string,time:string,endTime?:string,now=new Date()){
 const start=Date.parse(`${date}T${time}:00+09:00`);
 const end=endTime?Date.parse(`${date}T${endTime}:00+09:00`):start+60*60*1000;
 return Number.isFinite(end)&&end<=now.getTime();
}
export function applyDefaultAttendance(data:any,now=new Date()){
 const first=!data.attendanceDefaultsApplied;
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
 const records={...data.records};let changes=0;
 function mark(key:string,date:string,c:any,old:any={}){
  if(!lessonHasEnded(date,old.time||c.time,old.endTime||c.endTime,now)||old.makeupKey)return;
  if(old.manualRecorded)return;
  if(!first&&old.status&&old.status!=='예정')return;
  if(old.status==='출석')return;
  records[key]={...old,status:'출석',autoRecorded:true,recordedAt:now.toISOString()};changes++;
 }
 for(const c of data.classes){
  if(c.kind==='trial')continue;
  const d=new Date(c.start+'T12:00:00Z');
  for(let i=0;i<36525;i++){
   const date=d.toISOString().slice(0,10);if(date>today||c.end&&date>c.end)break;
   if(c.days.includes(d.getUTCDay())){const key=c.id+'@'+date;mark(key,date,c,records[key]);}
   d.setUTCDate(d.getUTCDate()+1);
  }
 }
 for(const [key,r] of Object.entries(records) as any[]){
  const c=data.classes.find((x:any)=>x.id===(r.classId||key.split('@')[0]));
  if(c&&r.extra)mark(key,r.date,c,r);
 }
 if(!first&&!changes)return data;
 return {...data,records,attendanceDefaultsApplied:true,
  ...(first?{attendanceBeforeDefault:data.records}:{}),
  history:[{at:now.toISOString(),by:'기본 출석 기록',label:first?`지난 수업 ${changes}건 일괄 출석 · 이후 수업은 종료 후 기본 출석`:`수업 종료 후 ${changes}건 기본 출석`},...(data.history||[])].slice(0,150)};
}
