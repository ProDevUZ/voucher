"use server";

import { Role, VoucherStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isSubscriptionActive } from "@/lib/utils";
import { resolveVoucherStatus } from "@/lib/vouchers";

export async function redeemVoucherAction(formData: FormData) {
  const user = await requireRole([Role.STAFF]);

  const code = String(formData.get("code") ?? "").trim().toUpperCase();

  if (!code || !user.merchantId || !isSubscriptionActive(user.merchant?.subscriptionEndsAt)) {
    return;
  }

  const voucher = await prisma.voucher.findUnique({
    where: {
      code
    }
  });

  if (!voucher || voucher.merchantId !== user.merchantId) {
    return;
  }

  if (resolveVoucherStatus(voucher.status, voucher.expiresAt) !== "ACTIVE") {
    return;
  }

  const result = await prisma.voucher.updateMany({
    where: {
      id: voucher.id,
      merchantId: user.merchantId,
      status: VoucherStatus.ACTIVE,
      redeemedAt: null,
      expiresAt: {
        gt: new Date()
      }
    },
    data: {
      status: VoucherStatus.USED,
      redeemedAt: new Date(),
      redeemedById: user.id
    }
  });

  if (result.count > 0) {
    revalidatePath("/scan");
    revalidatePath("/dashboard");
    revalidatePath("/vouchers");
  }
}
