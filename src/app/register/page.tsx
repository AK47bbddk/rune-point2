"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const [form, setForm] = useState({ studentId: "", realName: "", username: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) {
      setError("パスワードが一致しません"); return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: form.studentId,
          realName: form.realName,
          username: form.username,
          password: form.password,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "登録に失敗しました"); return; }
      // 登録 + 自動ログイン済み → そのままダッシュボードへ
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50 py-8">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm">
        <h1 className="text-2xl font-bold text-center mb-2 text-indigo-700">🎯 RunePoint</h1>
        <p className="text-center text-gray-500 text-sm mb-1">新規登録</p>
        <p className="text-center text-xs text-indigo-500 mb-6">✨ 登録ボーナス 500pt プレゼント！</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              学籍番号 <span className="text-gray-400 font-normal">（任意）</span>
            </label>
            <input type="text" value={form.studentId} onChange={(e) => update("studentId", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              placeholder="例: 2024001" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              本名 <span className="text-red-400">*</span>
            </label>
            <input type="text" value={form.realName} onChange={(e) => update("realName", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              placeholder="例: 田中 太郎" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ユーザーネーム <span className="text-red-400">*</span>
            </label>
            <input type="text" value={form.username} onChange={(e) => update("username", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              placeholder="例: taro2024" autoComplete="username" required />
            <p className="text-xs text-gray-400 mt-1">ログイン時に使います</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              パスワード <span className="text-red-400">*</span>
            </label>
            <input type="password" value={form.password} onChange={(e) => update("password", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              placeholder="4文字以上" autoComplete="new-password" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              パスワード（確認） <span className="text-red-400">*</span>
            </label>
            <input type="password" value={form.confirm} onChange={(e) => update("confirm", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              placeholder="もう一度入力" autoComplete="new-password" required />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button type="submit" disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg disabled:opacity-50 transition">
            {loading ? "登録中..." : "登録してはじめる"}
          </button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-4">
          すでにアカウントをお持ちの方は{" "}
          <Link href="/login" className="text-indigo-600 hover:underline font-medium">
            ログイン
          </Link>
        </p>
      </div>
    </div>
  );
}