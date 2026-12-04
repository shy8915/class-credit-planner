'use client';
import PaymentEntry from './payment-entry';
import {coverage} from './coverage';
import FeeSummary from './fee-summary';
const money=(n:number)=>n.toLocaleString('ko-KR')+'원';
function DateLabel({date,empty}:{date?:string|null,empty:string}){if(!date)return <strong className="date-empty">{empty}</strong>;const [y,m,d]=date.split('-');return <span className="date-display"><small>{y}년</small><strong>{Number(m)}월 {Number(d)}일</strong></span>}
export default function CoveragePanel({data,c,today,onDate,onPay,onEditPayment,onTogglePayment}:{data:any,c:any,today:string,onDate:(date:string)=>void,onPay:()=>void,onEditPayment:(p:any)=>void,onTogglePayment:(p:any)=>void}){
 if(c.kind==='trial')return <div className="coverage-box trial-info"><div className="coverage-heading"><div><span className="child-label">{c.child}이</span><strong>{c.name}</strong></div></div><span className="trial-label">1회 체험</span><p>{c.start} · {c.time||'시간 미정'}{c.endTime?'–'+c.endTime:''}</p><p>체험 후 정식 수강 여부를 결정해요.</p></div>;
 if(c.mode!=='회차')return <div className="coverage-box"><div className="coverage-heading"><span className="child-label">{c.child}이</span><strong>{c.name}</strong></div><FeeSummary c={c}/><p className="coverage-intro">{c.mode==='월정액'?'월별 결제 내역은 장부에서 확인하세요.':'결제 방식을 설정하면 잔여 수업을 확인할 수 있어요.'}</p></div>;
 const b=coverage(data,c,today);
 return <section className="coverage-box"><div className="coverage-heading"><div><span className="child-label">{c.child}이</span><strong>{c.name}</strong></div><span className="credit-badge">{b.left}회 남음</span></div>
 <FeeSummary c={c}/><div className="coverage-dates"><div><small>{c.paidUntilDate?'직접 지정한 결제 기한':'결제분 마지막 수업'}</small><DateLabel date={b.last} empty="결제 기록 필요"/></div><div><small>다음 결제 수업</small><DateLabel date={b.next?.date} empty="일정 확인 필요"/></div></div>
 <div className="credit-counts"><span>결제 <b>{b.purchased}회</b></span><span>사용 <b>{b.used}회</b></span><span>이월 <b>{b.carried.length}건</b></span></div>
 {b.covered.length>0&&<div className="session-chips">{b.covered.slice(0,60).map((x:any,i:number)=><button key={x.key} onClick={()=>onDate(x.date)} title={x.date+' 결제 회차 배정'}><b>{b.used+i+1}회</b><span>{x.date.slice(5).replace('-','/')}</span>{x.extra&&<small>보강</small>}</button>)}</div>}
 {b.left<0&&<p className="coverage-warning">결제 취소 등으로 사용 횟수가 결제보다 많아요. 장부를 확인해주세요.</p>}{c.end&&b.truncated&&<p className="coverage-warning">수강 종료일이 {c.end}로 설정되어 남은 {Math.max(0,b.left-b.covered.length)}회를 이후 달력에 배정하지 못했어요. 계속 다니면 수업 수정에서 ‘종료일 지우고 계속 반복하기’를 눌러주세요.</p>}{b.pending>0&&<p className="coverage-warning">지난 수업 {b.pending}건의 출결을 확인해주세요. 예상 날짜가 달라질 수 있어요.</p>}
 <details className="calculation-help"><summary>예상 날짜 계산 기준</summary><p>{c.paidUntilDate?'직접 지정한 날짜에 따라 표시한 수업이에요. 결제 금액과 남은 횟수는 별도로 유지돼요.':'초록 칸은 남은 회차를 배정한 수업이에요.'} 결석·이월과 휴강을 기록하면 예상 소진일이 뒤로 밀립니다.</p><p>학원에서 정한 사용기한은 별도 확인이 필요해요.{b.truncated?' 현재 일정으로 전체 회차를 배정하지 못했어요.':''}</p></details>
 <details><summary>결제 내역 <span className="detail-count">{b.payments.length}건</span></summary>{b.payments.map((p:any)=><PaymentEntry key={p.id} p={p} c={c} onEdit={()=>onEditPayment(p)} onToggle={()=>onTogglePayment(p)}/>)}</details>
 {b.carried.length>0&&<details open><summary>이월 내역 <span className="detail-count">{b.carried.length}건</span></summary>{b.carried.map((r:any)=><button className="record" key={r.key} onClick={()=>onDate(r.date)}><span>{r.date}<small>{r.note||'사유 미입력'} · 차감 없음</small></span></button>)}</details>}
 <button className="secondary" onClick={onPay}>결제 추가하기</button></section>;
}
