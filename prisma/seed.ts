import { PrismaClient, Role, VoucherStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { addDays, addHours } from "date-fns";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("demo12345", 10);

  const merchant = await prisma.merchant.upsert({
    where: {
      phone: "+998900000100"
    },
    update: {
      name: "Orbit Market",
      subscriptionEndsAt: addDays(new Date(), 30)
    },
    create: {
      name: "Orbit Market",
      phone: "+998900000100",
      subscriptionEndsAt: addDays(new Date(), 30)
    }
  });

  const [adminUser, merchantUser, staffUser] = await Promise.all([
    prisma.user.upsert({
      where: {
        phone: "+998900000001"
      },
      update: {
        name: "Platform Admin",
        passwordHash,
        role: Role.ADMIN,
        merchantId: null
      },
      create: {
        name: "Platform Admin",
        phone: "+998900000001",
        passwordHash,
        role: Role.ADMIN
      }
    }),
    prisma.user.upsert({
      where: {
        phone: "+998900000002"
      },
      update: {
        name: "Orbit Merchant",
        passwordHash,
        role: Role.MERCHANT,
        merchantId: merchant.id
      },
      create: {
        name: "Orbit Merchant",
        phone: "+998900000002",
        passwordHash,
        role: Role.MERCHANT,
        merchantId: merchant.id
      }
    }),
    prisma.user.upsert({
      where: {
        phone: "+998900000003"
      },
      update: {
        name: "Orbit Staff",
        passwordHash,
        role: Role.STAFF,
        merchantId: merchant.id
      },
      create: {
        name: "Orbit Staff",
        phone: "+998900000003",
        passwordHash,
        role: Role.STAFF,
        merchantId: merchant.id
      }
    })
  ]);

  await prisma.voucher.upsert({
    where: {
      code: "VCH-DEMO01"
    },
    update: {
      amount: "15.00",
      status: VoucherStatus.ACTIVE,
      expiresAt: addDays(new Date(), 10),
      merchantId: merchant.id,
      createdById: merchantUser.id,
      redeemedAt: null,
      redeemedById: null
    },
    create: {
      code: "VCH-DEMO01",
      amount: "15.00",
      status: VoucherStatus.ACTIVE,
      expiresAt: addDays(new Date(), 10),
      merchantId: merchant.id,
      createdById: merchantUser.id
    }
  });

  await prisma.voucher.upsert({
    where: {
      code: "VCH-DEMO02"
    },
    update: {
      amount: "25.00",
      status: VoucherStatus.USED,
      expiresAt: addDays(new Date(), 14),
      merchantId: merchant.id,
      createdById: merchantUser.id,
      redeemedAt: addHours(new Date(), -6),
      redeemedById: staffUser.id
    },
    create: {
      code: "VCH-DEMO02",
      amount: "25.00",
      status: VoucherStatus.USED,
      expiresAt: addDays(new Date(), 14),
      merchantId: merchant.id,
      createdById: merchantUser.id,
      redeemedAt: addHours(new Date(), -6),
      redeemedById: staffUser.id
    }
  });

  await prisma.voucher.upsert({
    where: {
      code: "VCH-DEMO03"
    },
    update: {
      amount: "40.00",
      status: VoucherStatus.ACTIVE,
      expiresAt: addHours(new Date(), -1),
      merchantId: merchant.id,
      createdById: merchantUser.id,
      redeemedAt: null,
      redeemedById: null
    },
    create: {
      code: "VCH-DEMO03",
      amount: "40.00",
      status: VoucherStatus.ACTIVE,
      expiresAt: addHours(new Date(), -1),
      merchantId: merchant.id,
      createdById: merchantUser.id
    }
  });

  console.log(
    JSON.stringify(
      {
        admin: adminUser.phone,
        merchant: merchantUser.phone,
        staff: staffUser.phone,
        password: "demo12345"
      },
      null,
      2
    )
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
