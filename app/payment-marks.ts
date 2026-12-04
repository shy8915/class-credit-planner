// Funding and attendance are separate: a visit never implies payment.
export function paymentMarks(data:any,c:any){
 if(c.kind==='trial')return new Set<string>();
 const keys=new Set<string>();const lots=data.payments.filter((p:any)=>p.classId===c.id&&!p.cancelledAt&&p.count>0).map((p:any)=>({from:p.coverageStart||p.date||c.start,left:p.count})).sort((a:any,b:any)=>a.from.localeCompare(b.from));
 const months=new Set(data.payments.filter((p:any)=>p.classId===c.id&&!p.cancelledAt&&p.count===0&&p.month).map((p:any)=>p.month));
 const sessions=new Map<string,any>();const d=new Date(c.start+'T12:00:00Z');
 for(let i=0;i<3653;i++){
  const date=d.toISOString().slice(0,10);if(c.end&&date>c.end)break;
  if(c.days.includes(d.getUTCDay())){const key=c.id+'@'+date;sessions.set(key,{key,date,time:c.time,...data.records[key]});}
  d.setUTCDate(d.getUTCDate()+1);
 }
 for(const [key,r] of Object.entries(data.records) as any[])if(key.startsWith(c.id+'@')||r.classId===c.id){const date=r.date||key.split('@')[1];if(/^\d{4}-\d{2}-\d{2}$/.test(date))sessions.set(key,{key,date,time:c.time,...r});}
 for(const e of [...sessions.values()].sort((a,b)=>((a.fundingSourceDate||a.date)+a.time).localeCompare((b.fundingSourceDate||b.date)+b.time))){
  if(['결석·이월','휴강'].includes(e.status)||e.makeupKey)continue;
  const fundingDate=e.fundingSourceDate||e.date;
  if(c.paidUntilDate){if(fundingDate<=c.paidUntilDate)keys.add(e.key);continue;}
  const month=fundingDate.slice(0,7);
  if(months.has(month)||c.paidThroughMonth&&month<=c.paidThroughMonth){keys.add(e.key);continue;}
  const lot=lots.find((p:any)=>p.left>0&&p.from<=fundingDate);if(lot){lot.left--;keys.add(e.key);}
 }
 for(const e of sessions.values()){
  if(['결석·이월','휴강'].includes(e.status)||e.makeupKey){keys.delete(e.key);continue;}
  if(e.paymentMark==='결제됨 (직접 체크)')keys.add(e.key);
  if(e.paymentMark==='미결제 (체크 해제)')keys.delete(e.key);
 }
 return keys;
}
export function savePayment(data:any,p:any,automatic=true){
 return {...data,payments:data.payments.some((x:any)=>x.id===p.id)?data.payments.map((x:any)=>x.id===p.id?p:x):[...data.payments,p],classes:automatic?data.classes.map((c:any)=>c.id===p.classId?{...c,paidUntilDate:''}:c):data.classes};
}
export function togglePayment(data:any,id:string,at=new Date().toISOString()){
 return {...data,payments:data.payments.map((p:any)=>p.id===id?{...p,cancelledAt:p.cancelledAt?'':at}:p)};
}
