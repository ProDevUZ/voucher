import { PrismaClient, VoucherStatus } from "@prisma/client";
import { randomInt } from "node:crypto";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function buildCode() {
  let suffix = "";

  for (let index = 0; index < 6; index += 1) {
    suffix += CODE_ALPHABET[randomInt(0, CODE_ALPHABET.length)];
  }

  return `VCH-${suffix}`;
}

export async function generateVoucherCodes(prisma: PrismaClient, quantity: number) {
  const codes = new Set<string>();

  while (codes.size < quantity) {
    const attempts = Array.from({ length: (quantity - codes.size) * 2 }, () => buildCode());
    const existing = await prisma.voucher.findMany({
      where: {
        code: {
          in: attempts
        }
      },
      select: {
        code: true
      }
    });

    const existingCodes = new Set(existing.map((voucher) => voucher.code));

    for (const code of attempts) {
      if (!existingCodes.has(code)) {
        codes.add(code);
      }

      if (codes.size === quantity) {
        break;
      }
    }
  }

  return Array.from(codes);
}

export function resolveVoucherStatus(status: VoucherStatus, expiresAt: Date) {
  if (status === VoucherStatus.USED) {
    return "USED" as const;
  }

  return expiresAt.getTime() <= Date.now() ? ("EXPIRED" as const) : ("ACTIVE" as const);
}
