"use client";
import { useState } from "react";
import useSWR from "swr";
import BetOddsBar from "@/components/BetOddsBar";

const fetcher = (url: string) => fetch(url).then((r) => r.json());
interface Event { id: string; title: string; description?: string; optionALabel: string; optionBLabel: string; status: string; totalA: number; totalB: number; }

export default function AdminBetsPage() {
  const { data: events, mutate } = useSWR<Event[]>("/api/bets", fetcher, { refreshInterval: 3000 });
  const [form, setForm] = useState({ title: "", description: "", optionALabel: "A", optionBLabel: "B" });
  const [creating, setCreating] = useState(false);
  const [settling, setSettling] = useState<Record<string, string>>({});

  async function createEvent() {
    if (!form.title) return;
    setCreating(true);
    await fetch("/api/bets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ title: "", description: "", optionALabel: "A", optionBLabel: "B" });
    mutate(); setCreating(false);
  }

  async function lockEvent(id: string) {
    await fetch(`/api/admin/bets/${id}/lock`, { method: "POST" });
    mutate();
  }

  async function settleEvent(id: string, option: string) {
    setSettling((p) => ({ ...p, [id]: "loading" }));
    await fetch(`/api/admin/bets/${id}/settle`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ winningOption: option }),
    });
    setSettling((p) => ({ ...p, [id]: "done" }));
    mutate();
  }

  async function cancelEvent(id: string) {
    if (!confirm("キャンセルすると全員に返金されます。よろしいですか？")) return;
    await fetch(`/api/admin/bets/${id}/settle`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cancel: true }),
    });
    mutate();
  }

  const statusLabel: Record<string, string> = {
    OPEN: "🟢 受付中", LOCKED: "🔒 締切済", SETTLED: "✅ 確定済", CANCELED: "❌ キャンセル",
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">🎲 ベット管理</h1>
      <div className="bg-white rounded-xl p-4 border shadow-sm space-y-3">
        <h2 className="font-semibold">新しいベットを作成</h2>
        <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          placeholder="タイトル（例: 次の問題の答えは？）"
          className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        <input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          placeholder="説明（任意）"
          className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        <div className="grid grid-cols-2 gap-2">
          <input value={form.optionALabel} onChange={(e) => setForm((f) => ({ ...f, optionALabel: e.target.value }))}
            placeholder="選択肢A" className="border rounded-lg px-3 py-2 text-sm" />
          <input value={form.optionBLabel} onChange={(e) => setForm((f) => ({ ...f, optionBLabel: e.target.value }))}
            placeholder="選択肢B" className="border rounded-lg px-3 py-2 text-sm" />
        </div>
        <button onClick={createEvent} disabled={!form.title || creating}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm disabled:opacity-40 hover:bg-indigo-700">
          作成
        </button>
      </div>
      <div className="space-y-4">
        {events?.map((e) => (
          <div key={e.id} className="bg-white rounded-xl p-4 border shadow-sm space-y-3">
            <div className="flex justify-between">
              <h3 className="font-semibold">{e.title}</h3>
              <span className="text-xs text-gray-500">{statusLabel[e.status] ?? e.status}</span>
            </div>
            <BetOddsBar labelA={e.optionALabel} labelB={e.optionBLabel} totalA={e.totalA} totalB={e.totalB} />
            <div className="flex flex-wrap gap-2">
              {e.status === "OPEN" && (
                <button onClick={() => lockEvent(e.id)}
                  className="bg-yellow-500 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-yellow-600">
                  🔒 賭けを締め切る
                </button>
              )}
              {e.status === "LOCKED" && (
                <>
                  <button onClick={() => settleEvent(e.id, "A")} disabled={settling[e.id] === "loading"}
                    className="bg-blue-500 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-blue-600 disabled:opacity-40">
                    {e.optionALabel} の勝ち
                  </button>
                  <button onClick={() => settleEvent(e.id, "B")} disabled={settling[e.id] === "loading"}
                    className="bg-red-500 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-red-600 disabled:opacity-40">
                    {e.optionBLabel} の勝ち
                  </button>
                  <button onClick={() => settleEvent(e.id, "VOID")} disabled={settling[e.id] === "loading"}
                    className="bg-gray-400 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-gray-500 disabled:opacity-40">
                    引き分け（全返金）
                  </button>
                </>
              )}
              {(e.status === "OPEN" || e.status === "LOCKED") && (
                <button onClick={() => cancelEvent(e.id)}
                  className="border border-red-300 text-red-500 px-3 py-1.5 rounded-lg text-sm hover:bg-red-50">
                  キャンセル
                </button>
              )}
            </div>
          </div>
        ))}
        {events?.length === 0 && <p className="text-gray-400 text-sm text-center py-4">進行中のベットはありません</p>}
      </div>
    </div>
  );
}