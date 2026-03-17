"use server";

import { Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isSubscriptionActive } from "@/lib/utils";
import { generateVoucherCodes } from "@/lib/vouchers";

export type VoucherFormState = {
  error?: string;
};

const createVoucherSchema = z.object({
  amount: z.coerce.number().positive("Amount must be greater than zero."),
  expiresAt: z.string().min(1, "Expiry date is required."),
  quantity: z.coerce
    .number()
    .int("Quantity must be a whole number.")
    .min(1, "Quantity must be at least 1.")
    .max(100, "Quantity must be 100 or less.")
});

export async function createVoucherAction(_: VoucherFormState, formData: FormData) {
  const user = await requireRole([Role.MERCHANT]);

  if (!user.merchantId || !isSubscriptionActive(user.merchant?.subscriptionEndsAt)) {
    return {
      error: "Activate the merchant subscription before creating vouchers."
    };
  }

  const parsed = createVoucherSchema.safeParse({
    amount: formData.get("amount"),
    expiresAt: formData.get("expiresAt"),
    quantity: formData.get("quantity")
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid voucher data."
    };
  }

  const expiresAt = new Date(parsed.data.expiresAt);

  if (Number.isNaN(expiresAt.getTime()) || expiresAt.getTime() <= Date.now()) {
    return {
      error: "Expiry must be set to a future date."
    };
  }

  const codes = await generateVoucherCodes(prisma, parsed.data.quantity);

  await prisma.$transaction(async (tx) => {
    await tx.voucher.createMany({
      data: codes.map((code) => ({
        code,
        amount: parsed.data.amount,
        expiresAt,
        merchantId: user.merchantId!,
        createdById: user.id
      }))
    });
  });

  revalidatePath("/dashboard");
  revalidatePath("/vouchers");
  redirect("/vouchers");
}
