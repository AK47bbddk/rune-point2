"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";

function AttendContent() {
  const params = useSearchParams();
  const code = params.get("code") ?? "";
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "success" | "already" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!code) { setStatus("error"); setMessage("codeが見つかりません"); return; }
    fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    }).then(async (r) => {
      const data = await r.json();
      if (r.ok && data.alreadyRecorded) { setStatus("already"); setMessage("すでに出席済みです"); }
      else if (r.ok) { setStatus("success"); setMessage(`出席完了！ +${data.points}pt 付与されました`); }
      else { setStatus("error"); setMessage(data.error ?? "エラーが発生しました"); }
    }).catch(() => { setStatus("error"); setMessage("通信エラー"); });
  }, [code]);

  const icons: Record<string, string> = { loading: "⏳", success: "✅", already: "✅", error: "❌" };
  const colors: Record<string, string> = {
    loading: "text-gray-500", success: "text-green-600", already: "text-blue-500", error: "text-red-500",
  };

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-center">
      <div className="text-6xl">{icons[status]}</div>
      <h1 className={`text-2xl font-bold ${colors[status]}`}>{message || "出席を記録中..."}</h1>
      {status !== "loading" && (
        <button
          onClick={() => router.push("/dashboard")}
          className="mt-4 bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
        >
          ダッシュボードへ
        </button>
      )}
    </div>
  );
}

export default function AttendPage() {
  return (
    <Suspense fallback={<div className="text-center p-8 text-gray-400">読込中...</div>}>
      <AttendContent />
    </Suspense>
  );
}