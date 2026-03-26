'use client';

import { useEffect, useRef } from 'react';
import QRCode from 'qrcode';

interface QrDisplayProps {
  url: string;
}

/** QR 코드 캔버스 렌더러 */
export default function QrDisplay({ url }: QrDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    QRCode.toCanvas(canvasRef.current, url, {
      width: 280,
      margin: 2,
      color: { dark: '#1e1b4b', light: '#f5f3ff' },
    });
  }, [url]);

  return <canvas ref={canvasRef} className="rounded-2xl shadow-xl" />;
}
