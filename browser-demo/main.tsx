import { createRoot } from 'react-dom/client';
import FamilyApp from '../app/family-app';
import sample from '../samples/family-demo.json';
import '../app/globals.css';
import '../app/design.css';
import '../app/family-theme.css';
import './demo.css';

const demoDate = '2026-12-04';
let data = structuredClone(sample);
let version = 0;

// The public preview uses the same client and stores its fictional state in this tab.
const demoRequest: typeof fetch = async (input, options) => {
  if (input !== '/api/state') {
    return Response.json({ error: '체험판에서 지원하지 않는 요청입니다.' }, { status: 404 });
  }
  if (options?.method === 'PUT') {
    const update = JSON.parse(String(options.body));
    if (update.version !== version) {
      return Response.json({ error: '최신 체험 장부를 다시 불러왔습니다.' }, { status: 409 });
    }
    data = {
      ...update.data,
      history: [
        { at: new Date().toISOString(), by: '체험판', label: update.label },
        ...data.history,
      ].slice(0, 150),
    };
    version += 1;
  }
  return Response.json({ data, version, user: '체험판' });
};

createRoot(document.getElementById('root')!).render(
  <>
    <aside className="demo-notice" aria-label="공개 체험판 안내">
      <div>
        <strong>공개 체험판 · 가상 샘플</strong>
        <span>이름, 일정과 결제 기록은 모두 가상입니다. 변경 내용은 이 탭에만 남습니다.</span>
      </div>
      <button type="button" onClick={() => location.reload()}>샘플 초기화</button>
    </aside>
    <FamilyApp request={demoRequest} demoDate={demoDate} homePath="./" mascotPath="./kids-bears-v2-192.png" />
  </>,
);
