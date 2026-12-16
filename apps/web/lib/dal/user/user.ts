import "server-only";
import { prisma } from "@/lib/prisma";
import { mergeGuestSchema } from "@/schemas/user";

export async function mergeGuestIntoUser(
  guestId: string,
  userId: string,
): Promise<void> {
  const ids = mergeGuestSchema.parse({ guestId, userId });

  await prisma.$transaction(async (tx) => {
    await tx.user.deleteMany({
      where: { id: ids.guestId, isAnonymous: true },
    });
  });
}
