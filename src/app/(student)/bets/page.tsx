"use client";
import useSWR from "swr";
import Link from "next/link";
import BetOddsBar from "@/components/BetOddsBar";

const fetcher = (url: string) => fetch(url).then((r) => r.json());
interface Event { id: string; title: string; description?: string; optionALabel: string; optionBLabel: string; status: string; totalA: number; totalB: number; }

export default function BetsPage() {
  const { data: events, isLoading } = useSWR<Event[]>("/api/bets", fetcher, { refreshInterval: 3000 });
  if (isLoading) return <p className="text-center p-8 text-gray-400">読込中...</p>;
  if (!events?.length) return <p className="text-center p-8 text-gray-400">進行中のベットはありません</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">🎲 ベット一覧</h1>
      {events.map((e) => (
        <Link key={e.id} href={`/bets/${e.id}`}>
          <div className="bg-white rounded-xl p-4 shadow-sm border hover:border-indigo-300 transition space-y-3">
            <div className="flex justify-between">
              <span className="font-semibold">{e.title}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${e.status === "OPEN" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                {e.status === "OPEN" ? "受付中" : "締切済"}
              </span>
            </div>
            {e.description && <p className="text-sm text-gray-500">{e.description}</p>}
            <BetOddsBar labelA={e.optionALabel} labelB={e.optionBLabel} totalA={e.totalA} totalB={e.totalB} />
          </div>
        </Link>
      ))}
    </div>
  );
}