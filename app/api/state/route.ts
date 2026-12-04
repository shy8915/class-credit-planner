import {applyDefaultAttendance} from '../../auto-attendance';
import {env} from 'cloudflare:workers';
import {getChatGPTUser} from '../../chatgpt-auth';
export const dynamic='force-dynamic';
const initial={classes:[],payments:[],records:{},history:[]};
export async function GET(){
 const user=await getChatGPTUser();if(!user)return Response.json({error:'로그인 후 이용해주세요.'},{status:401});
 await env.DB!.prepare('INSERT OR IGNORE INTO family_state(id,version,data) VALUES(1,0,?)').bind(JSON.stringify(initial)).run();
 let row:any=await env.DB!.prepare('SELECT version,data FROM family_state WHERE id=1').first();
 const previous=JSON.parse(row.data);const merged=applyDefaultAttendance(previous);
 if(merged!==previous){await env.DB!.prepare('UPDATE family_state SET data=?,version=version+1 WHERE id=1 AND version=?').bind(JSON.stringify(merged),row.version).run();row=await env.DB!.prepare('SELECT version,data FROM family_state WHERE id=1').first();}
 return Response.json({version:row.version,data:JSON.parse(row.data),user:user.displayName},{headers:{'Cache-Control':'no-store'}});
}
export async function PUT(req:Request){
 const user=await getChatGPTUser();if(!user)return Response.json({error:'로그인이 필요합니다.'},{status:401});
 if(req.headers.get('origin') && req.headers.get('origin')!==new URL(req.url).origin)return Response.json({error:'허용되지 않은 요청'},{status:403});
 try{
 const {version,data,label}:any=await req.json();
 if(!Number.isInteger(version)||!data||!Array.isArray(data.classes)||!Array.isArray(data.payments)||!data.records||typeof data.records!=='object'||Array.isArray(data.records))throw Error();
 if(data.classes.length>300||data.payments.length>10000||Object.keys(data.records).length>30000)throw Error();
 for(const c of data.classes)if(typeof c.id!=='string'||!['하준','도윤'].includes(c.child)||!['회차','월정액','일정만','결제 미설정'].includes(c.mode)||typeof c.name!=='string'||!c.name.trim()||!Array.isArray(c.days)||c.days.some((d:any)=>!Number.isInteger(d)||d<0||d>6)||!/^\d{4}-\d{2}-\d{2}$/.test(c.start)||!(c.kind==='trial'&&c.time===''||/^\d{2}:\d{2}$/.test(c.time)))throw Error();
 for(const c of data.classes){if(c.kind&&!['regular','trial'].includes(c.kind))throw Error();if(c.kind==='trial'){const day=new Date(c.start+'T12:00:00Z');if(!Number.isFinite(day.getTime())||day.toISOString().slice(0,10)!==c.start)throw Error();c.end=c.start;c.days=[day.getUTCDay()];c.mode='일정만';c.paidUntilDate='';c.paidThroughMonth='';}}
 for(const c of data.classes)if(c.paidUntilDate&&(!/^\d{4}-\d{2}-\d{2}$/.test(c.paidUntilDate)||Number.isNaN(Date.parse(c.paidUntilDate+'T12:00:00Z'))||new Date(c.paidUntilDate+'T12:00:00Z').toISOString().slice(0,10)!==c.paidUntilDate))throw Error();
 for(const r of Object.values(data.records) as any[])if(r.paymentMark&&!['자동 계산','결제됨 (직접 체크)','미결제 (체크 해제)'].includes(r.paymentMark))throw Error();
 for(const c of data.classes)if(c.paidThroughMonth&&!/^\d{4}-\d{2}$/.test(c.paidThroughMonth))throw Error();
 for(const c of data.classes)if(c.endTime&&(!c.time||!/^\d{2}:\d{2}$/.test(c.endTime)||c.endTime<=c.time))throw Error();
 for(const p of data.payments)if(!data.classes.some((c:any)=>c.id===p.classId)||(!(p.amountUnknown===true&&p.amount===null)&&(!Number.isInteger(p.amount)||p.amount<0))||!Number.isInteger(p.count)||p.count<0||(p.date!==''&&!/^\d{4}-\d{2}-\d{2}$/.test(p.date)))throw Error();
 for(const c of data.classes)for(const key of ['speechFee','playFee','lessonFee','tuitionFee','bookFee'])if(c[key]!==undefined&&c[key]!==''&&c[key]!==null&&(!Number.isSafeInteger(Number(c[key]))||Number(c[key])<0))throw Error();
 for(const p of data.payments)if(p.cancelledAt&&(typeof p.cancelledAt!=='string'||!Number.isFinite(Date.parse(p.cancelledAt))))throw Error();
 for(const p of data.payments){
 const parts=['tuitionAmount','bookAmount'].filter(key=>p[key]!==undefined&&p[key]!==''&&p[key]!==null);
 for(const key of parts)if(!Number.isSafeInteger(Number(p[key]))||Number(p[key])<0)throw Error();
 if(parts.length&&parts.reduce((n,key)=>n+Number(p[key]),0)!==p.amount)throw Error();
 }
 for(const r of Object.values(data.records) as any[])if(!['출석','결석·이월','결석·차감','휴강','예정'].includes(r.status))throw Error();
 const old:any=await env.DB!.prepare('SELECT data FROM family_state WHERE id=1').first();
 data.scheduleImports=JSON.parse(old?.data||'{}').scheduleImports||[];
 for(const key of ['archivedClasses','archivedPayments','archivedRecords','attendanceDefaultsApplied','attendanceBeforeDefault'])data[key]=JSON.parse(old?.data||'{}')[key];
 const oldRecords=JSON.parse(old?.data||'{}').records||{};
 for(const [key,r] of Object.entries(data.records) as any[])if((r.status||'예정')!==(oldRecords[key]?.status||'예정')||(r.note||'')!==(oldRecords[key]?.note||'')){r.manualRecorded=true;r.autoRecorded=false;}
 data.history=[{at:new Date().toISOString(),by:user.displayName,label:String(label||'기록 변경').slice(0,120)},...(JSON.parse(old?.data||'{}').history||[])].slice(0,150);
 const result=await env.DB!.prepare('UPDATE family_state SET data=?,version=version+1 WHERE id=1 AND version=?').bind(JSON.stringify(data),version).run();
 if(!result.meta.changes)return Response.json({error:'다른 기기에서 변경됐어요. 최신 내용을 불러왔으니 다시 저장해주세요.'},{status:409});
 return Response.json({data,version:version+1});
 }catch{return Response.json({error:'입력 내용을 확인해주세요.'},{status:400})}
}
