import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { plan } from '../src/schedule.mjs';
const sample = () => JSON.parse(readFileSync(new URL('../samples/demo.json',import.meta.url),'utf8'));
const course = (input,from,to,id='science') => plan(input,from,to).classes.find(c=>c.id===id);
const statuses = c => Object.fromEntries(c.events.map(e=>[e.date,e.state]));

test('연말 이후에도 반복하며 휴강과 이월은 차감하지 않는다',()=>{
  const c=course(sample());
  assert.deepEqual([c.purchased,c.used,c.remaining],[3,2,1]);
  assert.deepEqual(statuses(c),{
    '2026-12-23':'charged-absence','2026-12-30':'carryover','2027-01-06':'cancelled',
    '2027-01-13':'covered','2027-01-20':'unpaid','2027-01-27':'unpaid',
  });
});
test('조회 범위를 늦춰도 이미 배정된 수강권을 다시 배정하지 않는다',()=>{
  assert.deepEqual(statuses(course(sample(),'2027-01-20','2027-01-31')),
    {'2027-01-20':'unpaid','2027-01-27':'unpaid'});
});
test('명시적 종료일은 포함하며 그 이후 반복은 생성하지 않는다',()=>{
  assert.deepEqual(statuses(course(sample(),'2027-01-01','2027-01-31','art')),
    {'2027-01-02':'covered','2027-01-09':'covered','2027-01-16':'unpaid'});
});
test('기준일 이전 미기록 일정은 결제 횟수를 차감하지 않는다',()=>{
  const d=sample(); d.classes[0].records.shift();
  const c=course(d,'2026-12-16','2027-01-31');
  assert.equal(statuses(c)['2026-12-16'],'unrecorded'); assert.equal(c.remaining,2);
});
test('과다 차감은 음수 잔여 대신 초과 횟수로 표시한다',()=>{
  const d=sample(); d.classes[0].credits=1;
  const c=course(d);
  assert.equal(c.remaining,0);assert.equal(c.overused,1);assert.equal(statuses(c)['2027-01-13'],'unpaid');
});
test('잘못된 날짜와 중복 출석 기록을 거부한다',()=>{
  assert.throws(()=>plan(sample(),'2027-02-29','2027-03-01'),/존재하지 않는 날짜/);
  const d=sample();d.classes[0].records.push(d.classes[0].records[0]);
  assert.throws(()=>plan(d),/중복 기록/);
});
