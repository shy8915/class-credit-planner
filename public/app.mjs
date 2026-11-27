import { plan } from '/schedule.mjs';
const $ = id => document.getElementById(id);
const labels = {
  attended:'출석 · 차감', 'charged-absence':'결석 · 차감', carryover:'이월 · 차감 없음',
  cancelled:'휴강 · 차감 없음', covered:'결제 배정', unpaid:'미결제', unrecorded:'기록 없음',
};
const weekday = ['일','월','화','수','목','금','토'];
let data;
const node = (tag,text,className) => {
  const item = document.createElement(tag);
  if (text != null) item.textContent = text;
  if (className) item.className = className;
  return item;
};
function render() {
  try {
    const result = plan(data,$('from').value,$('to').value);
    const visible = c => !$('class').value || c.id === $('class').value;
    $('message').className='';
    $('message').textContent='데이터 기준일: '+data.asOf;
    $('summary').replaceChildren(...result.classes.filter(visible).map(c=>{
      const item=node('article',null,'summary');
      item.append(node('h3',c.student+' · '+c.name),
        node('p',c.remaining+'회 남음','balance'),
        node('p','결제 '+c.purchased+'회 · 차감 '+c.used+'회'+(c.overused?' · 결제 초과 '+c.overused+'회':'')));
      return item;
    }));
    const rows = result.events.filter(visible).map(e=>{
      const tr=node('tr');
      const date=e.date+' ('+weekday[new Date(e.date+'T00:00:00Z').getUTCDay()]+')';
      for(const v of [date,e.time,e.student,e.name])tr.append(node('td',v));
      const state=node('td'); state.append(node('span',labels[e.state],'state '+e.state));tr.append(state);
      return tr;
    });
    if(!rows.length){const tr=node('tr');const td=node('td','조회 기간에 수업이 없습니다.');td.colSpan=5;tr.append(td);rows.push(tr);}
    $('events').replaceChildren(...rows);
  } catch (err) { showError(err); }
}
function showError(err) { $('message').className='error';$('message').textContent=err.message; }
function setData(next) {
  plan(next);
  data=next;
  $('from').value=next.view.from;$('to').value=next.view.to;
  $('class').replaceChildren(new Option('전체 수업',''),...next.classes.map(c=>new Option(c.student+' · '+c.name,c.id)));
  render();
}
$('filters').addEventListener('submit',event=>{event.preventDefault();render();});
$('class').addEventListener('change',render);
$('upload').addEventListener('change',async event=>{
  try{
    const file=event.target.files[0];
    if(!file)return;
    if(file.size>1000000)throw new Error('1 MB 이하 JSON 파일을 선택하세요.');
    setData(JSON.parse(await file.text()));
  }catch(err){showError(err);}
});
fetch('/samples/demo.json').then(response=>{
  if(!response.ok)throw new Error('기본 샘플을 불러올 수 없습니다.');
  return response.json();
}).then(setData).catch(showError);
