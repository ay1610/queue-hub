import type { Prisma } from "@prisma/client";
import { HOUSE_USER_ID } from "@/lib/guest-demo";

// Recommendations are between Members. Guests and the House account are never recipients.
// The `null` branch covers rows written before the column existed.
export const recipientFilter: Prisma.UserWhereInput = {
  id: { not: HOUSE_USER_ID },
  OR: [{ isAnonymous: false }, { isAnonymous: null }],
};
