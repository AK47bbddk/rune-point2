"use client";
import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then((r) => r.json());
interface Redemption { id: string; status: string; requestedAt: string; user: { displayName: string }; prize: { name: string; cost: number }; }

export default function AdminRedemptionsPage() {
  const { data: redemptions, mutate } = useSWR<Redemption[]>("/api/admin/redemptions", fetcher, { refreshInterval: 5000 });

  async function deliver(id: string) {
    await fetch(`/api/admin/redemptions/${id}/deliver`, { method: "POST" });
    mutate();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">📦 景品交換受領確認</h1>
      <p className="text-sm text-gray-500">学生が交換申請した景品の受領確定を行います。学生にアプリの交換履歴を見せてもらって確認してください。</p>
      {redemptions?.length === 0 && (
        <div className="text-center py-8 text-gray-400">
          <p className="text-3xl">✅</p>
          <p className="mt-2">受領待ちの交換申請はありません</p>
        </div>
      )}
      <div className="space-y-3">
        {redemptions?.map((r) => (
          <div key={r.id} className="bg-white rounded-xl p-4 border shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-bold text-lg">{r.prize.name}</p>
                <p className="text-sm text-gray-600">👤 {r.user.displayName}</p>
                <p className="text-xs text-gray-400 mt-1">申請: {new Date(r.requestedAt).toLocaleString("ja-JP")}</p>
                <p className="text-xs text-gray-300 mt-0.5 break-all">ID: {r.id}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-indigo-600">{r.prize.cost.toLocaleString()} pt</p>
                <button onClick={() => deliver(r.id)}
                  className="mt-2 bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700 font-semibold">
                  ✅ 受領確定
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}