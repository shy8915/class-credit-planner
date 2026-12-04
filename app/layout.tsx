import './globals.css';
import './design.css';
import './family-theme.css';
export const metadata={title:'아이하루 · 우리 아이 일정과 수업장부',description:'아이의 하루는 가볍게, 수업과 결제는 꼼꼼하게.'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="ko"><head><link rel="manifest" href="/kids-days-v2.webmanifest" crossOrigin="use-credentials"/><link rel="apple-touch-icon" href="/kids-bears-v2-192.png"/><link rel="icon" type="image/png" sizes="192x192" href="/kids-bears-v2-192.png"/><link rel="shortcut icon" href="/favicon.ico?v=2"/><meta name="theme-color" content="#153a66"/><meta name="mobile-web-app-capable" content="yes"/><meta name="apple-mobile-web-app-capable" content="yes"/><meta name="apple-mobile-web-app-title" content="아이하루"/></head><body>{children}</body></html>}
