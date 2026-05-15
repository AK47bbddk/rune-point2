import { db } from "./db";
import { WinningOption } from "@prisma/client";
import { changePoints } from "./points";

export async function settleBet(
  eventId: string,
  winningOption: WinningOption,
  instructorId: string
): Promise<void> {
  await db.$transaction(async (tx) => {
    const event = await tx.bettingEvent.findUniqueOrThrow({
      where: { id: eventId },
      include: { bets: true },
    });

    if (event.status !== "LOCKED") {
      throw new Error("ロック済みのイベントのみ確定できます");
    }

    await tx.bettingEvent.update({
      where: { id: eventId },
      data: { status: "SETTLED", winningOption, settledAt: new Date() },
    });

    const totalA = event.bets
      .filter((b) => b.option === "A")
      .reduce((s, b) => s + b.amount, 0);
    const totalB = event.bets
      .filter((b) => b.option === "B")
      .reduce((s, b) => s + b.amount, 0);

    const isVoid =
      winningOption === "VOID" ||
      (winningOption === "A" && totalA === 0) ||
      (winningOption === "B" && totalB === 0);

    for (const bet of event.bets) {
      let payout = 0;

      if (isVoid) {
        payout = bet.amount;
      } else if (bet.option === winningOption) {
        const loserPool = winningOption === "A" ? totalB : totalA;
        const winnerPool = winningOption === "A" ? totalA : totalB;
        payout = bet.amount + Math.floor((bet.amount / winnerPool) * loserPool);
      }

      if (payout > 0) {
        await tx.bet.update({ where: { id: bet.id }, data: { payout } });
      }
    }
  });

  const event = await db.bettingEvent.findUniqueOrThrow({
    where: { id: eventId },
    include: { bets: true },
  });

  for (const bet of event.bets) {
    if (bet.payout > 0) {
      const reason = isVoidBet(event.winningOption) ? "BET_REFUND" : "BET_PAYOUT";
      await changePoints(bet.userId, bet.payout, reason, eventId);
    }
  }
}

function isVoidBet(winningOption: WinningOption | null): boolean {
  return winningOption === "VOID";
}

export async function cancelBet(eventId: string): Promise<void> {
  await db.$transaction(async (tx) => {
    const event = await tx.bettingEvent.findUniqueOrThrow({
      where: { id: eventId },
      include: { bets: true },
    });

    if (event.status === "SETTLED" || event.status === "CANCELED") {
      throw new Error("このイベントはキャンセルできません");
    }

    await tx.bettingEvent.update({
      where: { id: eventId },
      data: { status: "CANCELED" },
    });
  });

  const event = await db.bettingEvent.findUniqueOrThrow({
    where: { id: eventId },
    include: { bets: true },
  });

  for (const bet of event.bets) {
    await changePoints(bet.userId, bet.amount, "BET_REFUND", eventId);
  }
}
