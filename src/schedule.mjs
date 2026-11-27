const DAY = 86400000;
export const states = ['attended', 'charged-absence', 'carryover', 'cancelled'];
const charged = new Set(['attended', 'charged-absence']);
function day(value) {
  if (typeof value !== 'string' || !/^20\d\d-\d\d-\d\d$/.test(value)) throw new Error('날짜는 2000~2099년의 YYYY-MM-DD 형식이어야 합니다.');
  const ms = Date.parse(value + 'T00:00:00Z');
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== value) throw new Error('존재하지 않는 날짜입니다: ' + value);
  return ms;
}
const iso = ms => new Date(ms).toISOString().slice(0, 10);
const cleanText = x => typeof x === 'string' && x.trim() && x.length <= 80;

export function plan(input, from = input?.view?.from, to = input?.view?.to) {
  if (!Array.isArray(input?.classes) || !input.classes.length || input.classes.length > 30) throw new Error('수업은 1~30개가 필요합니다.');
  const startView = day(from), endView = day(to), cutoff = day(input.asOf);
  if (startView > endView || endView - startView > 365 * DAY) throw new Error('조회 기간을 시작일부터 최대 366일로 지정하세요.');
  const ids = new Set();
  const classes = input.classes.map(c => {
    if (!cleanText(c?.id) || ids.has(c.id) || !cleanText(c.student) || !cleanText(c.name) ||
        !Number.isInteger(c.weekday) || c.weekday < 0 || c.weekday > 6 ||
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(c.time ?? '') ||
        !Number.isInteger(c.credits) || c.credits < 0 || c.credits > 1000 ||
        !Array.isArray(c.records) || c.records.length > 1000) throw new Error('수업 ID, 이름, 요일, 시간, 결제 횟수 또는 기록을 확인하세요.');
    ids.add(c.id);
    const start = day(c.start), end = c.end === null ? Infinity : day(c.end);
    if (end < start) throw new Error('수업 종료일은 시작일 이후여야 합니다.');
    const recorded = new Map();
    for (const record of c.records) {
      const ms = day(record?.date);
      if (recorded.has(ms) || ms < start || ms > end || new Date(ms).getUTCDay() !== c.weekday ||
          !states.includes(record.status) || (ms > cutoff && charged.has(record.status))) {
        throw new Error('중복 기록, 수업 기간·요일 불일치 또는 기준일 이후 차감 기록을 확인하세요.');
      }
      recorded.set(ms, record.status);
    }
    const used = [...recorded].filter(([, status]) => charged.has(status)).length;
    const remaining = Math.max(0, c.credits - used);
    let reserved = 0;
    const events = [];
    // Allocate future credits from the first eligible date, even when the display starts later.
    const fromDay = Math.max(start, Math.min(startView, cutoff + DAY));
    let ms = fromDay + ((c.weekday - new Date(fromDay).getUTCDay() + 7) % 7) * DAY;
    for (; ms <= Math.min(endView, end); ms += 7 * DAY) {
      const status = recorded.get(ms);
      const future = ms > cutoff;
      let state = status ?? (future ? 'unpaid' : 'unrecorded');
      if (future && !status && reserved < remaining) {
        reserved++;
        state = 'covered';
      }
      if (ms >= startView) events.push({ id:c.id, student:c.student, name:c.name, date:iso(ms), time:c.time, state });
    }
    return { id:c.id, name:c.name, student:c.student, purchased:c.credits, used, remaining, overused:Math.max(0,used-c.credits), events };
  });
  return { classes, events: classes.flatMap(c=>c.events).sort((a,b)=>(a.date+a.time+a.id).localeCompare(b.date+b.time+b.id)) };
}
