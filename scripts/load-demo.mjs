import { readFile } from 'node:fs/promises';

const url = new URL(process.argv[2] ?? 'http://127.0.0.1:5173');
if (url.protocol !== 'http:' || url.hostname !== '127.0.0.1') {
  throw new Error('시연 데이터는 127.0.0.1 로컬 서버에서만 불러올 수 있습니다.');
}
const state = new URL('/api/state', url);
const cookie = { Cookie: '__sites_local_auth=1' };
const current = await fetch(state, { headers: cookie, redirect: 'error' });
if (!current.ok) throw new Error(`로컬 장부 읽기 실패 (${current.status})`);
const { data, version } = await current.json();
if (data.classes.length || data.payments.length || Object.keys(data.records).length ||
    data.archivedClasses?.length || data.archivedPayments?.length ||
    Object.keys(data.archivedRecords ?? {}).length) {
  throw new Error('시연 데이터는 빈 장부에만 추가할 수 있습니다.');
}
const sample = JSON.parse(await readFile(new URL('../samples/family-demo.json', import.meta.url), 'utf8'));
const saved = await fetch(state, {
  method: 'PUT',
  headers: { ...cookie, 'Content-Type': 'application/json' },
  redirect: 'error',
  body: JSON.stringify({ version, data: sample, label: '가상 시연 일정 추가' }),
});
if (!saved.ok) throw new Error(`시연 데이터 저장 실패 (${saved.status})`);
console.log('가상 일정을 불러왔습니다. 달력에서 2026년 12월을 열어보세요.');
