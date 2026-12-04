type TrialFieldsProps = {
  value: any;
  today: string;
  onChange: (value: any) => void;
};

export default function TrialFields({value, today, onChange}: TrialFieldsProps) {
  const yesterday = new Date(today + 'T12:00:00Z');
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const setField = (key: string, next: string) => onChange({...value, [key]: next});

  return <div className="trial-fields">
    <p className="hint">선택한 날짜에 한 번만 표시돼요.</p>
    <label>체험 날짜<input type="date" required value={value.start} onChange={event => setField('start', event.target.value)}/></label>
    <div className="trial-date-shortcuts">
      <button type="button" onClick={() => setField('start', yesterday.toISOString().slice(0, 10))}>어제</button>
      <button type="button" onClick={() => setField('start', today)}>오늘</button>
    </div>
    <div className="form-grid">
      <label>시작 시간 (선택)<input type="time" value={value.time || ''} onChange={event => setField('time', event.target.value)}/></label>
      <label>종료 시간 (선택)<input type="time" value={value.endTime || ''} onChange={event => setField('endTime', event.target.value)}/></label>
    </div>
    <label>체험 상태<select value={value.trialStatus || '예정'} onChange={event => setField('trialStatus', event.target.value)}>
      <option>예정</option><option>출석</option><option>결석·이월</option><option>휴강</option>
    </select></label>
    <label>메모 (선택)<input value={value.note || ''} onChange={event => setField('note', event.target.value)}/></label>
  </div>;
}
