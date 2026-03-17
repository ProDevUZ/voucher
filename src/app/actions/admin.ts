"use server";

import { Role } from "@prisma/client";
import { addDays } from "date-fns";
import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function activateSubscriptionAction(formData: FormData) {
  await requireRole([Role.ADMIN]);

  const merchantId = String(formData.get("merchantId") ?? "");

  if (!merchantId) {
    return;
  }

  await prisma.merchant.update({
    where: {
      id: merchantId
    },
    data: {
      subscriptionEndsAt: addDays(new Date(), 30)
    }
  });

  revalidatePath("/admin");
}

export async function deactivateSubscriptionAction(formData: FormData) {
  await requireRole([Role.ADMIN]);

  const merchantId = String(formData.get("merchantId") ?? "");

  if (!merchantId) {
    return;
  }

  await prisma.merchant.update({
    where: {
      id: merchantId
    },
    data: {
      subscriptionEndsAt: null
    }
  });

  revalidatePath("/admin");
}
