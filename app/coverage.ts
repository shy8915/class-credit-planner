import {paymentMarks} from './payment-marks';
export function coverage(data:any,c:any,today:string){
 const payments=data.payments.filter((p:any)=>p.classId===c.id&&!p.cancelledAt);
 const entries=Object.entries(data.records).filter(([k,r]:any)=>k.startsWith(c.id+'@')||r.classId===c.id).map(([key,r]:any)=>({key,date:r.date||key.split('@')[1],...r}));
 const purchased=payments.reduce((n:number,p:any)=>n+p.count,0);
 const used=entries.filter((r:any)=>['출석','결석·차감'].includes(r.status)).length;
 const carried=entries.filter((r:any)=>r.status==='결석·이월');
 const extras=entries.filter((r:any)=>r.extra);
 const dates:any[]=[];let pending=0;
 const start=c.start>today?c.start:today;
 const effective=payments.map((p:any)=>p.coverageStart||p.date||c.start).sort()[0]||c.start;
 const startDate=new Date((c.start>effective?c.start:effective)+'T12:00:00Z');
 for(let i=0;i<3653;i++){
  const date=startDate.toISOString().slice(0,10);
  if(c.end&&date>c.end)break;
  if(c.days.includes(startDate.getUTCDay())){
   const key=c.id+'@'+date;const r=data.records[key];
   if(!r||r.status==='예정'){if(date<today)pending++;else if(date>=start)dates.push({key,date,time:c.time});}
  }
  startDate.setUTCDate(startDate.getUTCDate()+1);
 }
 for(const r of extras)if(!r.status||r.status==='예정'){if(r.date<today)pending++;else dates.push({key:r.key,date:r.date,time:r.time,extra:true});}
 dates.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 const left=purchased-used;const marks=paymentMarks(data,c);const covered=dates.filter(e=>marks.has(e.key));
 const next=dates.find(e=>!marks.has(e.key));
 const paidDates=[...marks].map(key=>data.records[key]?.date||key.split('@')[1]).filter(date=>/^\d{4}-\d{2}-\d{2}$/.test(date)).sort();
 return {payments,purchased,used,left,carried,pending,covered,next,last:c.paidUntilDate||paidDates.at(-1)||null,truncated:!c.paidUntilDate&&left>covered.length};
}
