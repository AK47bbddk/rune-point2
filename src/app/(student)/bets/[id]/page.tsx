"use client";
import { use, useState } from "react";
import useSWR from "swr";
import { useRouter } from "next/navigation";
import BetOddsBar from "@/components/BetOddsBar";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

interface EventDetail {
  id: string; title: string; description?: string;
  optionALabel: string; optionBLabel: string;
  status: string; totalA: number; totalB: number;
  myBet: { option: string; amount: number } | null;
}

export default function BetDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: event, mutate } = useSWR<EventDetail>(`/api/bets/${id}`, fetcher, { refreshInterval: 2000 });
  const [option, setOption] = useState<"A" | "B" | "">("");
  const [amount, setAmount] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function placeBet() {
    if (!option || !amount) return;
    setLoading(true); setMsg("");
    const res = await fetch(`/api/bets/${id}/place`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ option, amount: parseInt(amount) }),
    });
    const data = await res.json();
    if (res.ok) { setMsg("賭けました！"); setAmount(""); mutate(); }
    else setMsg(data.error ?? "エラー");
    setLoading(false);
  }

  if (!event) return <p className="text-center p-8 text-gray-400">読込中...</p>;

  const canBet = event.status === "OPEN";

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <div className="bg-white rounded-2xl p-6 shadow-sm border">
        <div className="flex justify-between mb-2">
          <h1 className="text-lg font-bold">{event.title}</h1>
          <span className={`text-xs px-2 py-0.5 rounded-full ${canBet ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
            {canBet ? "受付中" : "締切済"}
          </span>
        </div>
        {event.description && <p className="text-sm text-gray-500 mb-4">{event.description}</p>}
        <BetOddsBar labelA={event.optionALabel} labelB={event.optionBLabel} totalA={event.totalA} totalB={event.totalB} />
      </div>

      {event.myBet && (
        <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
          <p className="text-sm font-medium text-amber-700">
            あなたの賭け: {event.myBet.option === "A" ? event.optionALabel : event.optionBLabel} に {event.myBet.amount} pt
          </p>
        </div>
      )}

      {canBet && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border space-y-4">
          <h2 className="font-bold text-gray-700">賭ける</h2>
          <div className="grid grid-cols-2 gap-3">
            {(["A", "B"] as const).map((opt) => {
              const label = opt === "A" ? event.optionALabel : event.optionBLabel;
              const disabled = !!event.myBet && event.myBet.option !== opt;
              return (
                <button
                  key={opt}
                  onClick={() => !disabled && setOption(opt)}
                  disabled={disabled}
                  className={`py-3 rounded-xl font-semibold border-2 transition ${
                    option === opt ? (opt === "A" ? "bg-blue-500 text-white border-blue-500" : "bg-red-500 text-white border-red-500")
                    : disabled ? "opacity-30 cursor-not-allowed border-gray-200"
                    : (opt === "A" ? "border-blue-300 text-blue-600 hover:bg-blue-50" : "border-red-300 text-red-600 hover:bg-red-50")
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="賭けるpt"
              className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              min={1}
            />
            <button
              onClick={placeBet}
              disabled={!option || !amount || loading}
              className="bg-indigo-600 text-white px-5 rounded-lg font-semibold disabled:opacity-40 hover:bg-indigo-700"
            >
              賭ける
            </button>
          </div>
          {msg && <p className={`text-sm ${msg.includes("エラー") || msg.includes("不足") ? "text-red-500" : "text-green-600"}`}>{msg}</p>}
        </div>
      )}
    </div>
  );
}