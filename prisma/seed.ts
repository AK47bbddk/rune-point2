import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import "dotenv/config";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not set");

const adapter = new PrismaPg({ connectionString });
const db = new PrismaClient({ adapter } as any);

async function main() {
  console.log("Seeding database...");

  // Instructor
  const instructorPin = await bcrypt.hash("admin123", 10);
  await db.user.upsert({
    where: { id: "teacher" },
    update: {},
    create: {
      id: "teacher",
      displayName: "講師",
      pinHash: instructorPin,
      role: "INSTRUCTOR",
    },
  });
  console.log("✓ Instructor: id=teacher, pin=admin123");

  // Students
  const students = [
    { id: "s01", name: "田中 太郎", pin: "111111" },
    { id: "s02", name: "鈴木 花子", pin: "222222" },
    { id: "s03", name: "山田 次郎", pin: "333333" },
  ];

  for (const s of students) {
    const pinHash = await bcrypt.hash(s.pin, 10);
    await db.user.upsert({
      where: { id: s.id },
      update: {},
      create: { id: s.id, displayName: s.name, pinHash, role: "STUDENT" },
    });
    console.log(`✓ Student: id=${s.id}, pin=${s.pin}`);
  }

  // Sample prizes
  const prizes = [
    { name: "コンビニコーヒー", description: "好きなドリンク1杯", cost: 50, stock: 5 },
    { name: "Amazon ギフト券 500円", description: "デジタルギフト", cost: 200, stock: 3 },
    { name: "授業追加ボーナス +20pt", description: "講師から直接ボーナスポイント", cost: 100, stock: 10 },
  ];

  for (const p of prizes) {
    const existing = await db.prize.findFirst({ where: { name: p.name } });
    if (!existing) {
      await db.prize.create({ data: p });
      console.log(`✓ Prize: ${p.name}`);
    }
  }

  console.log("\nSeed complete!");
  console.log("─────────────────────────────────");
  console.log("Instructor login: id=teacher, PIN=admin123");
  console.log("Student logins:");
  students.forEach((s) => console.log(`  id=${s.id}, PIN=${s.pin}`));
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => db.$disconnect());