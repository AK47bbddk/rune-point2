"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface Me { displayName: string; role: "STUDENT" | "INSTRUCTOR"; points: number; }

export default function Header() {
  const [me, setMe] = useState<Me | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.ok ? r.json() : null).then(setMe);
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  const isInstructor = me?.role === "INSTRUCTOR";

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href={isInstructor ? "/admin" : "/dashboard"} className="font-bold text-indigo-700 text-lg">
          🎯 RunePoint
        </Link>
        {me && (
          <nav className="flex items-center gap-4 text-sm">
            {!isInstructor && (
              <>
                <Link href="/dashboard" className="text-gray-600 hover:text-indigo-600">ホーム</Link>
                <Link href="/bets" className="text-gray-600 hover:text-indigo-600">ベット</Link>
                <Link href="/prizes" className="text-gray-600 hover:text-indigo-600">景品</Link>
                <Link href="/redemptions" className="text-gray-600 hover:text-indigo-600">交換履歴</Link>
              </>
            )}
            {isInstructor && (
              <>
                <Link href="/admin/sessions" className="text-gray-600 hover:text-indigo-600">出席</Link>
                <Link href="/admin/users" className="text-gray-600 hover:text-indigo-600">学生</Link>
                <Link href="/admin/bets" className="text-gray-600 hover:text-indigo-600">ベット</Link>
                <Link href="/admin/prizes" className="text-gray-600 hover:text-indigo-600">景品</Link>
                <Link href="/admin/redemptions" className="text-gray-600 hover:text-indigo-600">交換</Link>
              </>
            )}
            <span className="font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
              {isInstructor ? me.displayName : `⭐ ${me.points} pt`}
            </span>
            <button onClick={logout} className="text-gray-400 hover:text-red-500 text-xs">ログアウト</button>
          </nav>
        )}
      </div>
    </header>
  );
}