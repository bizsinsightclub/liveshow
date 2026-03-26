import { headers } from 'next/headers';
import QrDisplay from './QrDisplay';

/**
 * QR 코드 표시 페이지 — 행사 시작 시 스크린에 띄워 참여 유도
 * - 현재 서버 URL을 자동으로 감지하여 QR 코드 생성
 * - /admin/qr 접속 시 전체화면 QR 코드 표시
 */
export default async function QrPage() {
  const headersList = await headers();
  const host = headersList.get('host') ?? 'localhost:3000';
  const protocol = host.startsWith('localhost') ? 'http' : 'https';
  const participantUrl = `${protocol}://${host}`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 to-violet-950 flex flex-col items-center justify-center gap-8 p-8">
      {/* 안내 텍스트 */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-white mb-2">Live Board</h1>
        <p className="text-indigo-300 text-lg">QR 코드를 스캔하여 참여하세요</p>
      </div>

      {/* QR 코드 */}
      <QrDisplay url={participantUrl} />

      {/* URL 텍스트 표시 */}
      <div className="bg-white/10 rounded-2xl px-6 py-3 backdrop-blur">
        <p className="text-white font-mono text-sm text-center">{participantUrl}</p>
      </div>

      {/* 뒤로 가기 */}
      <a
        href="/admin"
        className="text-indigo-400 hover:text-indigo-300 text-sm transition-colors"
      >
        ← 관리자 화면으로 돌아가기
      </a>
    </div>
  );
}
