import { Role } from "@prisma/client";

import { redeemVoucherAction } from "@/app/actions/staff";
import { ScanClient } from "@/components/scan-client";
import { StatusBadge } from "@/components/status-badge";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate, getVoucherViewStatus, isSubscriptionActive } from "@/lib/utils";

type ScanPageProps = {
  searchParams?: Promise<{
    code?: string;
  }>;
};

export default async function ScanPage({ searchParams }: ScanPageProps) {
  const user = await requireRole([Role.STAFF]);
  const params = (await searchParams) ?? {};
  const code = typeof params.code === "string" ? params.code.trim().toUpperCase() : "";

  const voucher =
    code && user.merchantId
      ? await prisma.voucher.findUnique({
          where: {
            code
          },
          include: {
            merchant: true,
            redeemedBy: true
          }
        })
      : null;

  const subscriptionActive = isSubscriptionActive(user.merchant?.subscriptionEndsAt);
  const sameMerchant = voucher ? voucher.merchantId === user.merchantId : false;
  const viewStatus = voucher && sameMerchant ? getVoucherViewStatus(voucher.status, voucher.expiresAt) : null;

  return (
    <div className="page-stack stack-xl">
      <header className="page-header">
        <div>
          <p className="eyebrow">Staff scan</p>
          <h1>Validate and redeem instantly</h1>
        </div>
      </header>

      {!subscriptionActive ? (
        <div className="notice notice-warning">
          Merchant subscription is inactive. Admin activation is required before redemption can
          continue.
        </div>
      ) : null}

      <ScanClient initialCode={code} />

      {code ? (
        <section className="card stack-lg">
          <div className="row-spread">
            <div>
              <p className="eyebrow">Validation</p>
              <h2>{code}</h2>
            </div>
            {viewStatus ? <StatusBadge status={viewStatus} /> : <StatusBadge status="EXPIRED" />}
          </div>

          {!voucher || !sameMerchant ? (
            <div className="notice notice-danger">
              Voucher not found for this merchant. Staff can only redeem their own merchant's codes.
            </div>
          ) : (
            <>
              <div className="info-row">
                <span>Amount</span>
                <strong>{formatCurrency(voucher.amount.toString())}</strong>
              </div>
              <div className="info-row">
                <span>Expiry</span>
                <strong>{formatDate(voucher.expiresAt)}</strong>
              </div>
              <div className="info-row">
                <span>Redeemed by</span>
                <strong>{voucher.redeemedBy?.name ?? "Not redeemed"}</strong>
              </div>

              {viewStatus === "ACTIVE" && subscriptionActive ? (
                <form action={redeemVoucherAction}>
                  <input type="hidden" name="code" value={voucher.code} />
                  <button className="button button-primary button-block" type="submit">
                    Redeem now
                  </button>
                </form>
              ) : null}

              {viewStatus === "USED" ? (
                <div className="notice notice-danger">This voucher has already been redeemed.</div>
              ) : null}

              {viewStatus === "EXPIRED" ? (
                <div className="notice notice-danger">This voucher has expired and cannot be redeemed.</div>
              ) : null}
            </>
          )}
        </section>
      ) : null}
    </div>
  );
}
