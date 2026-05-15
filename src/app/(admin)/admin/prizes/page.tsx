"use client";
import { useState } from "react";
import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then((r) => r.json());
interface Prize { id: string; name: string; description?: string; cost: number; stock: number; }

export default function AdminPrizesPage() {
  const { data: prizes, mutate } = useSWR<Prize[]>("/api/prizes", fetcher);
  const [form, setForm] = useState({ name: "", description: "", cost: "", stock: "" });
  const [creating, setCreating] = useState(false);

  async function createPrize() {
    setCreating(true);
    await fetch("/api/prizes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, cost: parseInt(form.cost), stock: parseInt(form.stock) }),
    });
    setForm({ name: "", description: "", cost: "", stock: "" });
    mutate(); setCreating(false);
  }

  async function updateStock(id: string, delta: number) {
    const p = prizes?.find((x) => x.id === id);
    if (!p) return;
    await fetch(`/api/prizes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock: Math.max(0, p.stock + delta) }),
    });
    mutate();
  }

  async function deletePrize(id: string) {
    await fetch(`/api/prizes/${id}`, { method: "DELETE" });
    mutate();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">🎀 景品管理</h1>
      <div className="bg-white rounded-xl p-4 border shadow-sm space-y-3">
        <h2 className="font-semibold">景品を追加</h2>
        <div className="grid grid-cols-2 gap-2">
          <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="景品名" className="border rounded-lg px-3 py-2 text-sm col-span-2" />
          <input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            placeholder="説明（任意）" className="border rounded-lg px-3 py-2 text-sm col-span-2" />
          <input type="number" value={form.cost} onChange={(e) => setForm((f) => ({ ...f, cost: e.target.value }))}
            placeholder="必要pt" className="border rounded-lg px-3 py-2 text-sm" />
          <input type="number" value={form.stock} onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
            placeholder="在庫数" className="border rounded-lg px-3 py-2 text-sm" />
        </div>
        <button onClick={createPrize} disabled={!form.name || !form.cost || !form.stock || creating}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm disabled:opacity-40 hover:bg-indigo-700">
          追加
        </button>
      </div>
      <div className="space-y-3">
        {prizes?.map((p) => (
          <div key={p.id} className="bg-white rounded-xl p-4 border shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold">{p.name}</h3>
                {p.description && <p className="text-xs text-gray-500">{p.description}</p>}
                <p className="text-sm font-bold text-indigo-600 mt-1">{p.cost.toLocaleString()} pt</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => updateStock(p.id, -1)} className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 font-bold">-</button>
                <span className="font-bold w-8 text-center">{p.stock}</span>
                <button onClick={() => updateStock(p.id, 1)} className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 font-bold">+</button>
                <button onClick={() => deletePrize(p.id)} className="text-red-400 hover:text-red-600 text-xs ml-2">削除</button>
              </div>
            </div>
          </div>
        ))}
        {prizes?.length === 0 && <p className="text-gray-400 text-sm text-center py-4">景品がありません</p>}
      </div>
    </div>
  );
}