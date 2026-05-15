"use client";
import useSWR, { mutate } from "swr";
import { useState } from "react";

const fetcher = (url: string) => fetch(url).then((r) => r.json());
interface Prize { id: string; name: string; description?: string; cost: number; stock: number; }
interface Me { points: number; }

export default function PrizesPage() {
  const { data: prizes } = useSWR<Prize[]>("/api/prizes", fetcher);
  const { data: me, mutate: mutateMe } = useSWR<Me>("/api/auth/me", fetcher);
  const [msg, setMsg] = useState<{ id: string; text: string; ok: boolean } | null>(null);
  const [loading, setLoading] = useState<string | null>(null);

  async function redeem(prizeId: string) {
    setLoading(prizeId); setMsg(null);
    const res = await fetch(`/api/prizes/${prizeId}/redeem`, { method: "POST" });
    const data = await res.json();
    if (res.ok) {
      setMsg({ id: prizeId, text: "交換しました！交換履歴から講師に見せてください", ok: true });
      mutate("/api/prizes"); mutateMe();
    } else {
      setMsg({ id: prizeId, text: data.error ?? "エラー", ok: false });
    }
    setLoading(null);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">🎀 景品一覧</h1>
      <p className="text-sm text-gray-500">現在のポイント: <span className="font-bold text-amber-600">{me?.points?.toLocaleString() ?? "..."} pt</span></p>
      <div className="grid gap-3">
        {prizes?.map((p) => {
          const canAfford = (me?.points ?? 0) >= p.cost;
          return (
            <div key={p.id} className="bg-white rounded-xl p-4 shadow-sm border">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="font-semibold">{p.name}</h2>
                  {p.description && <p className="text-xs text-gray-500 mt-0.5">{p.description}</p>}
                  <p className="text-sm text-gray-400 mt-1">残り {p.stock} 個</p>
                </div>
                <span className="font-bold text-indigo-600 text-lg">{p.cost.toLocaleString()} pt</span>
              </div>
              {msg?.id === p.id && (
                <p className={`text-sm mt-2 ${msg.ok ? "text-green-600" : "text-red-500"}`}>{msg.text}</p>
              )}
              <button onClick={() => redeem(p.id)} disabled={!canAfford || p.stock === 0 || loading === p.id}
                className="mt-3 w-full py-2 rounded-lg font-semibold text-sm transition bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed">
                {p.stock === 0 ? "在庫なし" : !canAfford ? "ポイント不足" : loading === p.id ? "処理中..." : "交換する"}
              </button>
            </div>
          );
        })}
        {prizes?.length === 0 && <p className="text-center text-gray-400 py-8">景品がありません</p>}
      </div>
    </div>
  );
}