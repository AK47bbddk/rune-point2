import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { headers } from "next/headers";
import Header from "@/components/Header";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session.userId) {
    const h = await headers();
    const pathname = h.get("x-pathname") ?? "/dashboard";
    redirect(`/login?redirect=${encodeURIComponent(pathname)}`);
  }
  if (session.role === "INSTRUCTOR") redirect("/admin");
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6">{children}</main>
    </div>
  );
}