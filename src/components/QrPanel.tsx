"use client";
import { useState } from "react";

interface Props { sessionId: string; sessionName: string; baseUrl: string; }

export default function QrPanel({ sessionId, sessionName, baseUrl }: Props) {
  const [fullscreen, setFullscreen] = useState(false);
  const url = `${baseUrl}/attend?code=${sessionId}`;

  return (
    <>
      <div className="cursor-pointer hover:opacity-80 transition" onClick={() => setFullscreen(true)} title="クリックで全画面">
        <QrImage url={url} size={160} />
      </div>
      <p className="text-xs text-gray-500 mt-1 text-center break-all">{url}</p>
      {fullscreen && (
        <div className="fixed inset-0 bg-white z-50 flex flex-col items-center justify-center gap-6" onClick={() => setFullscreen(false)}>
          <h2 className="text-3xl font-bold text-indigo-700">{sessionName}</h2>
          <QrImage url={url} size={320} />
          <p className="text-gray-400 text-sm">タップで閉じる</p>
        </div>
      )}
    </>
  );
}

function QrImage({ url, size }: { url: string; size: number }) {
  const src = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(url)}&margin=10`;
  return <img src={src} width={size} height={size} alt="QRコード" className="rounded-lg shadow" />;
}