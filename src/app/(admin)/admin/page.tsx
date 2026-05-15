import { db } from "@/lib/db";
import Link from "next/link";

export default async function AdminDashboard() {
  const [studentCount, pendingRedemptions, openBets, todaySessions] = await Promise.all([
    db.user.count({ where: { role: "STUDENT" } }),
    db.prizeRedemption.count({ where: { status: "PENDING" } }),
    db.bettingEvent.count({ where: { status: { in: ["OPEN", "LOCKED"] } } }),
    db.classSession.findMany({
      where: { createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } },
      include: { _count: { select: { attendanceRecords: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const cards = [
    { label: "学生数", value: studentCount, href: "/admin/users", icon: "👥" },
    { label: "交換待ち", value: pendingRedemptions, href: "/admin/redemptions", icon: "📦", alert: pendingRedemptions > 0 },
    { label: "進行中ベット", value: openBets, href: "/admin/bets", icon: "🎲" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">📊 管理ダッシュボード</h1>
      <div className="grid grid-cols-3 gap-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href}>
            <div className={`bg-white rounded-xl p-5 shadow-sm border hover:border-indigo-300 transition ${c.alert ? "border-yellow-400 bg-yellow-50" : ""}`}>
              <div className="text-3xl">{c.icon}</div>
              <div className="text-3xl font-bold mt-2">{c.value}</div>
              <div className="text-sm text-gray-500 mt-1">{c.label}</div>
            </div>
          </Link>
        ))}
      </div>
      <div>
        <div className="flex justify-between items-center mb-2">
          <h2 className="font-bold text-gray-700">📅 本日のセッション</h2>
          <Link href="/admin/sessions" className="text-sm text-indigo-600 hover:underline">セッション管理 →</Link>
        </div>
        {todaySessions.length === 0 ? (
          <p className="text-gray-400 text-sm">本日のセッションはありません</p>
        ) : (
          <div className="space-y-2">
            {todaySessions.map((s) => (
              <div key={s.id} className="bg-white rounded-xl p-4 border flex justify-between items-center">
                <div>
                  <p className="font-medium">{s.name}</p>
                  <p className="text-xs text-gray-400">出席: {s._count.attendanceRecords} 人</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${s.attendanceOpen ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                  {s.attendanceOpen ? "受付中" : "受付終了"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}