import { db } from "./db";
import { PointReason } from "@prisma/client";

export class InsufficientPointsError extends Error {
  constructor() {
    super("残高が不足しています");
    this.name = "InsufficientPointsError";
  }
}

export async function changePoints(
  userId: string,
  delta: number,
  reason: PointReason,
  refId?: string,
  byUserId?: string
): Promise<void> {
  await db.$transaction(async (tx) => {
    const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
    const next = user.points + delta;
    if (next < 0) throw new InsufficientPointsError();
    await tx.user.update({ where: { id: userId }, data: { points: next } });
    await tx.pointTransaction.create({
      data: { userId, delta, reason, refId, byUserId },
    });
  });
}
