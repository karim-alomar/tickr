import "server-only";
import { prisma } from "@/lib/prisma";
import { mergeGuestSchema } from "@/schemas/user";

export async function mergeGuestIntoUser(
  guestId: string,
  userId: string,
): Promise<void> {
  const ids = mergeGuestSchema.parse({ guestId, userId });

  await prisma.$transaction(async (tx) => {
    const owned = await tx.watchlistItem.findMany({
      where: { userId: ids.userId },
      select: { symbol: true },
    });
    await tx.watchlistItem.deleteMany({
      where: {
        userId: ids.guestId,
        symbol: { in: owned.map((item) => item.symbol) },
      },
    });
    await tx.watchlistItem.updateMany({
      where: { userId: ids.guestId },
      data: { userId: ids.userId },
    });
    await tx.user.deleteMany({
      where: { id: ids.guestId, isAnonymous: true },
    });
  });
}
