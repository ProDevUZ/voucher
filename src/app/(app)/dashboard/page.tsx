import Link from "next/link";
import { Role } from "@prisma/client";

import { StatusBadge } from "@/components/status-badge";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate, getVoucherViewStatus, isSubscriptionActive } from "@/lib/utils";

export default async function DashboardPage() {
  const user = await requireRole([Role.MERCHANT]);

  const merchantId = user.merchantId!;

  const [totalCount, usedCount, activeCount, latestVouchers] = await Promise.all([
    prisma.voucher.count({
      where: {
        merchantId
      }
    }),
    prisma.voucher.count({
      where: {
        merchantId,
        status: "USED"
      }
    }),
    prisma.voucher.count({
      where: {
        merchantId,
        status: "ACTIVE",
        expiresAt: {
          gt: new Date()
        }
      }
    }),
    prisma.voucher.findMany({
      where: {
        merchantId
      },
      orderBy: {
        createdAt: "desc"
      },
      take: 5
    })
  ]);

  const subscriptionActive = isSubscriptionActive(user.merchant?.subscriptionEndsAt);

  return (
    <div className="page-stack stack-xl">
      <header className="page-header">
        <div>
          <p className="eyebrow">Merchant dashboard</p>
          <h1>Voucher performance at a glance</h1>
        </div>
        <Link className="button button-primary" href="/vouchers/new">
          Create voucher batch
        </Link>
      </header>

      {!subscriptionActive ? (
        <div className="notice notice-warning">
          Subscription is inactive. Ask admin to activate this merchant before creating or redeeming
          vouchers.
        </div>
      ) : (
        <div className="notice notice-success">
          Subscription active until {formatDate(user.merchant?.subscriptionEndsAt ?? new Date())}.
        </div>
      )}

      <section className="stat-grid">
        <article className="card metric-card stack-sm">
          <p className="eyebrow">Total vouchers</p>
          <p className="metric-value">{totalCount}</p>
          <p className="muted">Every generated voucher code.</p>
        </article>
        <article className="card metric-card stack-sm">
          <p className="eyebrow">Used vouchers</p>
          <p className="metric-value">{usedCount}</p>
          <p className="muted">Successfully redeemed by staff.</p>
        </article>
        <article className="card metric-card stack-sm">
          <p className="eyebrow">Active vouchers</p>
          <p className="metric-value">{activeCount}</p>
          <p className="muted">Ready to scan and redeem.</p>
        </article>
      </section>

      <section className="card stack-lg">
        <div className="page-header">
          <div>
            <p className="eyebrow">Latest vouchers</p>
            <h2>Recent activity</h2>
          </div>
          <Link href="/vouchers" className="button button-secondary">
            Open full list
          </Link>
        </div>

        {latestVouchers.length === 0 ? (
          <div className="empty-state">
            <h3>No vouchers yet</h3>
            <p>Create the first batch to start redemptions.</p>
          </div>
        ) : (
          <div className="voucher-list">
            {latestVouchers.map((voucher) => {
              const viewStatus = getVoucherViewStatus(voucher.status, voucher.expiresAt);

              return (
                <article key={voucher.id} className="voucher-card">
                  <div className="table-row">
                    <div className="stack-sm">
                      <strong className="code">{voucher.code}</strong>
                      <span className="muted-value">{formatCurrency(voucher.amount.toString())}</span>
                    </div>
                    <StatusBadge status={viewStatus} />
                  </div>
                  <div className="info-row">
                    <span>Expiry</span>
                    <strong>{formatDate(voucher.expiresAt)}</strong>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
