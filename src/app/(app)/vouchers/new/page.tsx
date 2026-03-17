import { Role } from "@prisma/client";

import { VoucherCreateForm } from "@/components/voucher-create-form";
import { requireRole } from "@/lib/auth";
import { formatDate, isSubscriptionActive } from "@/lib/utils";

export default async function CreateVoucherPage() {
  const user = await requireRole([Role.MERCHANT]);
  const subscriptionActive = isSubscriptionActive(user.merchant?.subscriptionEndsAt);

  return (
    <div className="page-stack stack-xl">
      <header className="page-header">
        <div>
          <p className="eyebrow">Voucher creation</p>
          <h1>Spin up a new batch</h1>
        </div>
      </header>

      {subscriptionActive ? (
        <div className="notice notice-success">
          Merchant access is active until {formatDate(user.merchant?.subscriptionEndsAt ?? new Date())}.
        </div>
      ) : (
        <div className="notice notice-warning">
          Subscription is inactive. Admin activation is required before any new vouchers can be
          created.
        </div>
      )}

      <VoucherCreateForm />
    </div>
  );
}
