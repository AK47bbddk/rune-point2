"use client";
import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then((r) => r.json());
interface Redemption { id: string; status: string; requestedAt: string; prize: { name: string; cost: number }; }

const statusLabel: Record<string, { label: string; color: string }> = {
  PENDING: { label: "🕐 受領待ち", color: "bg-yellow-100 text-yellow-700" },
  DELIVERED: { label: "✅ 受領済み", color: "bg-green-100 text-green-700" },
  CANCELED: { label: "❌ キャンセル", color: "bg-gray-100 text-gray-500" },
};

export default function RedemptionsPage() {
  const { data: redemptions } = useSWR<Redemption[]>("/api/redemptions", fetcher, { refreshInterval: 5000 });
  const pending = redemptions?.filter((r) => r.status === "PENDING") ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">🎟️ 交換履歴</h1>
      {pending.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-5 space-y-3">
          <h2 className="font-bold text-yellow-800">📦 受領待ち — 講師に見せてください</h2>
          {pending.map((r) => (
            <div key={r.id} className="bg-white rounded-xl p-4 border border-yellow-300">
              <p className="text-lg font-bold">{r.prize.name}</p>
              <p className="text-sm text-gray-500">交換日: {new Date(r.requestedAt).toLocaleString("ja-JP")}</p>
              <p className="text-xs text-gray-400 mt-1 break-all">交換ID: {r.id}</p>
            </div>
          ))}
        </div>
      )}
      <div className="space-y-2">
        <h2 className="font-bold text-gray-700">全履歴</h2>
        <div className="bg-white rounded-xl shadow-sm border divide-y">
          {!redemptions && <p className="p-4 text-center text-gray-400 text-sm">読込中...</p>}
          {redemptions?.length === 0 && <p className="p-4 text-center text-gray-400 text-sm">交換履歴がありません</p>}
          {redemptions?.map((r) => {
            const s = statusLabel[r.status] ?? { label: r.status, color: "" };
            return (
              <div key={r.id} className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="font-medium text-sm">{r.prize.name}</p>
                  <p className="text-xs text-gray-400">{new Date(r.requestedAt).toLocaleString("ja-JP")}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${s.color}`}>{s.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}