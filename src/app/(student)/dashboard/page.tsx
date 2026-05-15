"use client";
import useSWR from "swr";
import Link from "next/link";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

interface Tx { id: string; delta: number; reason: string; createdAt: string; }
interface Event { id: string; title: string; status: string; }
interface Me { displayName: string; points: number; }

const reasonLabel: Record<string, string> = {
  ATTENDANCE: "📅 出席", BONUS: "🎁 ボーナス", BET_PLACED: "🎲 賭け",
  BET_PAYOUT: "🏆 払戻", BET_REFUND: "↩️ 返金", PRIZE_REDEEM: "🎀 景品交換", ADJUST: "🔧 調整",
};

export default function DashboardPage() {
  const { data: me } = useSWR<Me>("/api/auth/me", fetcher, { refreshInterval: 5000 });
  const { data: txs } = useSWR<Tx[]>("/api/transactions", fetcher, { refreshInterval: 10000 });
  const { data: bets } = useSWR<Event[]>("/api/bets", fetcher, { refreshInterval: 3000 });

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-6 text-white">
        <p className="text-sm opacity-80">こんにちは、{me?.displayName ?? "..."}さん</p>
        <p className="text-5xl font-bold mt-1">{me?.points?.toLocaleString() ?? "..."}</p>
        <p className="text-sm opacity-80 mt-1">ポイント</p>
      </div>

      {bets && bets.length > 0 && (
        <div>
          <h2 className="font-bold text-gray-700 mb-2">🎲 進行中のベット</h2>
          <div className="space-y-2">
            {bets.slice(0, 3).map((e) => (
              <Link key={e.id} href={`/bets/${e.id}`}
                className="block bg-white rounded-xl p-4 shadow-sm border hover:border-indigo-300 transition">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-sm">{e.title}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${e.status === "OPEN" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                    {e.status === "OPEN" ? "受付中" : "締切"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Link href="/prizes" className="bg-white rounded-xl p-4 shadow-sm border text-center hover:border-indigo-300 transition">
          <div className="text-2xl">🎀</div>
          <div className="text-sm font-medium mt-1">景品交換</div>
        </Link>
        <Link href="/bets" className="bg-white rounded-xl p-4 shadow-sm border text-center hover:border-indigo-300 transition">
          <div className="text-2xl">🎲</div>
          <div className="text-sm font-medium mt-1">ベット</div>
        </Link>
      </div>

      <div>
        <h2 className="font-bold text-gray-700 mb-2">📋 最近の履歴</h2>
        <div className="bg-white rounded-xl shadow-sm border divide-y">
          {!txs && <p className="p-4 text-gray-400 text-sm text-center">読込中...</p>}
          {txs?.length === 0 && <p className="p-4 text-gray-400 text-sm text-center">履歴がありません</p>}
          {txs?.map((tx) => (
            <div key={tx.id} className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="text-sm font-medium">{reasonLabel[tx.reason] ?? tx.reason}</p>
                <p className="text-xs text-gray-400">{new Date(tx.createdAt).toLocaleString("ja-JP")}</p>
              </div>
              <span className={`font-bold ${tx.delta > 0 ? "text-green-600" : "text-red-500"}`}>
                {tx.delta > 0 ? "+" : ""}{tx.delta}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}