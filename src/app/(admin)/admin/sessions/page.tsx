"use client";
import { useState } from "react";
import useSWR from "swr";
import QrPanel from "@/components/QrPanel";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

interface Session {
  id: string;
  name: string;
  attendanceOpen: boolean;
  createdAt: string;
  _count: { attendanceRecords: number };
}
interface Attendee {
  id: string;
  recordedAt: string;
  user: { id: string; username: string | null; studentId: string | null; displayName: string };
}

function AttendeeList({ sessionId }: { sessionId: string }) {
  const { data } = useSWR<Attendee[]>(`/api/admin/sessions/${sessionId}/attendance`, fetcher, { refreshInterval: 5000 });
  if (!data) return <p className="text-xs text-gray-400">読み込み中...</p>;
  if (data.length === 0) return <p className="text-xs text-gray-400">まだ出席者がいません</p>;
  return (
    <div className="mt-3">
      <p className="text-xs font-semibold text-gray-500 mb-2">出席者一覧 ({data.length}人)</p>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-gray-50 text-gray-500">
              <th className="text-left px-2 py-1">#</th>
              <th className="text-left px-2 py-1">学籍番号</th>
              <th className="text-left px-2 py-1">本名</th>
              <th className="text-left px-2 py-1">ユーザーネーム</th>
              <th className="text-left px-2 py-1">出席時刻</th>
            </tr>
          </thead>
          <tbody>
            {data.map((rec, i) => (
              <tr key={rec.id} className="border-t border-gray-100">
                <td className="px-2 py-1 text-gray-400">{i + 1}</td>
                <td className="px-2 py-1">{rec.user.studentId ?? "—"}</td>
                <td className="px-2 py-1 font-medium">{rec.user.displayName}</td>
                <td className="px-2 py-1 text-gray-500">{rec.user.username ?? "—"}</td>
                <td className="px-2 py-1 text-gray-400">{new Date(rec.recordedAt).toLocaleTimeString("ja-JP")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function SessionsPage() {
  const { data: sessions, mutate } = useSWR<Session[]>("/api/admin/sessions", fetcher);
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const [showAttendees, setShowAttendees] = useState<Record<string, boolean>>({});
  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";

  async function createSession() {
    if (!name) return;
    setCreating(true);
    await fetch("/api/admin/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    setName(""); mutate(); setCreating(false);
  }

  async function toggleOpen(id: string, current: boolean) {
    await fetch(`/api/admin/sessions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ attendanceOpen: !current }),
    });
    mutate();
  }

  function toggleAttendees(id: string) {
    setShowAttendees((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">📅 出席セッション管理</h1>
      <div className="bg-white rounded-xl p-4 border shadow-sm">
        <h2 className="font-semibold mb-3">新しいセッションを作成</h2>
        <div className="flex gap-2">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="例: 第5回授業"
            className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
          <button onClick={createSession} disabled={!name || creating}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm disabled:opacity-40 hover:bg-indigo-700">
            作成
          </button>
        </div>
      </div>
      <div className="space-y-3">
        {sessions?.map((s) => (
          <div key={s.id} className={`bg-white rounded-xl p-4 border shadow-sm ${s.attendanceOpen ? "border-green-400" : ""}`}>
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold">{s.name}</h3>
                <p className="text-xs text-gray-400">{new Date(s.createdAt).toLocaleString("ja-JP")} | 出席: {s._count.attendanceRecords}人</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => toggleAttendees(s.id)}
                  className="text-xs px-3 py-1 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-100 font-medium transition">
                  {showAttendees[s.id] ? "▲ 閉じる" : "👥 出席者一覧"}
                </button>
                <button onClick={() => toggleOpen(s.id, s.attendanceOpen)}
                  className={`text-sm px-3 py-1 rounded-full font-medium transition ${
                    s.attendanceOpen ? "bg-green-100 text-green-700 hover:bg-red-100 hover:text-red-700"
                    : "bg-gray-100 text-gray-500 hover:bg-green-100 hover:text-green-700"}`}>
                  {s.attendanceOpen ? "● 受付中（クリックで終了）" : "受付開始"}
                </button>
              </div>
            </div>
            {showAttendees[s.id] && <AttendeeList sessionId={s.id} />}
            {s.attendanceOpen && (
              <div className="mt-4 flex flex-col items-center">
                <QrPanel sessionId={s.id} sessionName={s.name} baseUrl={baseUrl} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}