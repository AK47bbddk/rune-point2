"use client";
import { useState } from "react";
import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then((r) => r.json());
interface User { id: string; studentId: string | null; displayName: string; username: string | null; points: number; }

export default function UsersPage() {
  const { data: users, mutate } = useSWR<User[]>("/api/admin/users", fetcher);
  const [form, setForm] = useState({ id: "", displayName: "", pin: "" });
  const [creating, setCreating] = useState(false);
  const [createErr, setCreateErr] = useState("");
  const [bonusState, setBonusState] = useState<Record<string, { delta: string; msg: string }>>({});

  async function createUser() {
    setCreating(true); setCreateErr("");
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (res.ok) { setForm({ id: "", displayName: "", pin: "" }); mutate(); }
    else setCreateErr(data.error ?? "エラー");
    setCreating(false);
  }

  async function grantBonus(userId: string) {
    const delta = parseInt(bonusState[userId]?.delta ?? "0");
    if (!delta) return;
    const res = await fetch(`/api/admin/users/${userId}/points`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ delta, reason: "BONUS" }),
    });
    const msg = res.ok ? `${delta > 0 ? "+" : ""}${delta} pt 付与しました` : (await res.json()).error;
    setBonusState((prev) => ({ ...prev, [userId]: { delta: "", msg } }));
    mutate();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">👥 学生管理</h1>

      {/* 講師による手動追加フォーム */}
      <div className="bg-white rounded-xl p-4 border shadow-sm space-y-3">
        <h2 className="font-semibold">学生を手動追加（講師用）</h2>
        <div className="grid grid-cols-3 gap-2">
          {(["id", "displayName", "pin"] as const).map((key) => (
            <input key={key} value={form[key]}
              onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
              placeholder={{ id: "ID (例: s01)", displayName: "表示名", pin: "PIN (6桁)" }[key]}
              className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
          ))}
        </div>
        {createErr && <p className="text-red-500 text-sm">{createErr}</p>}
        <button onClick={createUser} disabled={creating}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm disabled:opacity-40 hover:bg-indigo-700">
          追加
        </button>
      </div>

      {/* 学生一覧テーブル */}
      <div className="bg-white rounded-xl border shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-3 py-3 text-left font-medium text-gray-600">学籍番号</th>
              <th className="px-3 py-3 text-left font-medium text-gray-600">本名</th>
              <th className="px-3 py-3 text-left font-medium text-gray-600">ユーザーネーム</th>
              <th className="px-3 py-3 text-right font-medium text-gray-600">ポイント</th>
              <th className="px-3 py-3 text-center font-medium text-gray-600">ポイント付与</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users?.map((u) => {
              const bs = bonusState[u.id];
              return (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-3 py-3 text-gray-500 text-xs">{u.studentId ?? "—"}</td>
                  <td className="px-3 py-3 font-medium">{u.displayName}</td>
                  <td className="px-3 py-3 text-gray-500">{u.username ?? "—"}</td>
                  <td className="px-3 py-3 text-right font-bold text-amber-600">{u.points.toLocaleString()}</td>
                  <td className="px-3 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <input type="number" value={bs?.delta ?? ""}
                        onChange={(e) => setBonusState((prev) => ({ ...prev, [u.id]: { delta: e.target.value, msg: "" } }))}
                        placeholder="±pt" className="w-20 border rounded px-2 py-1 text-xs text-center" />
                      <button onClick={() => grantBonus(u.id)}
                        className="bg-green-600 text-white px-2 py-1 rounded text-xs hover:bg-green-700">
                        付与
                      </button>
                      {bs?.msg && <span className={`text-xs ${bs.msg.includes("エラー") ? "text-red-500" : "text-green-600"}`}>{bs.msg}</span>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}