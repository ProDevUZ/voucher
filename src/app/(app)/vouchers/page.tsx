import Link from "next/link";
import Image from "next/image";
import { Role } from "@prisma/client";
import QRCode from "qrcode";

import { StatusBadge } from "@/components/status-badge";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cn, formatCurrency, formatDate, getVoucherViewStatus, type VoucherViewStatus } from "@/lib/utils";

type VoucherListPageProps = {
  searchParams?: Promise<{
    status?: string;
  }>;
};

function matchesFilter(status: VoucherViewStatus, filter: VoucherViewStatus | "ALL") {
  if (filter === "ALL") {
    return true;
  }

  return status === filter;
}

export default async function VoucherListPage({ searchParams }: VoucherListPageProps) {
  const user = await requireRole([Role.MERCHANT]);
  const params = (await searchParams) ?? {};
  const rawFilter = typeof params.status === "string" ? params.status.toUpperCase() : "ALL";
  const filter: VoucherViewStatus | "ALL" =
    rawFilter === "ACTIVE" || rawFilter === "USED" || rawFilter === "EXPIRED" ? rawFilter : "ALL";

  const vouchers = await prisma.voucher.findMany({
    where: {
      merchantId: user.merchantId!
    },
    orderBy: {
      createdAt: "desc"
    },
    take: 50
  });

  const visibleVouchers = vouchers
    .map((voucher) => ({
      voucher,
      viewStatus: getVoucherViewStatus(voucher.status, voucher.expiresAt)
    }))
    .filter(({ viewStatus }) => matchesFilter(viewStatus, filter));

  const qrCodes = await Promise.all(
    visibleVouchers.map(async ({ voucher }) => ({
      id: voucher.id,
      dataUrl: await QRCode.toDataURL(voucher.code, {
        margin: 1,
        width: 180
      })
    }))
  );

  const qrMap = new Map(qrCodes.map((entry) => [entry.id, entry.dataUrl]));

  return (
    <div className="page-stack stack-xl">
      <header className="page-header">
        <div>
          <p className="eyebrow">Voucher list</p>
          <h1>Track issued codes</h1>
        </div>
        <Link className="button button-primary" href="/vouchers/new">
          Create more
        </Link>
      </header>

      <div className="segmented">
        {["ALL", "ACTIVE", "USED", "EXPIRED"].map((status) => (
          <Link
            key={status}
            href={status === "ALL" ? "/vouchers" : `/vouchers?status=${status}`}
            className={cn("segment", filter === status && "segment-active")}
          >
            {status}
          </Link>
        ))}
      </div>

      <section className="voucher-list">
        {visibleVouchers.length === 0 ? (
          <div className="card empty-state">
            <h3>No vouchers in this filter</h3>
            <p>Try another status or generate a fresh batch.</p>
          </div>
        ) : (
          visibleVouchers.map(({ voucher, viewStatus }) => (
            <article key={voucher.id} className="voucher-card">
              <div className="row-spread">
                <div className="stack-sm">
                  <span className="eyebrow">Voucher code</span>
                  <strong className="code">{voucher.code}</strong>
                  <span className="muted-value">{formatCurrency(voucher.amount.toString())}</span>
                </div>
                <StatusBadge status={viewStatus} />
              </div>

              <div className="card-grid" style={{ marginTop: 18 }}>
                <div className="stack-sm">
                  <div className="info-row">
                    <span>Created</span>
                    <strong>{formatDate(voucher.createdAt)}</strong>
                  </div>
                  <div className="info-row">
                    <span>Expiry</span>
                    <strong>{formatDate(voucher.expiresAt)}</strong>
                  </div>
                  <div className="info-row">
                    <span>Redeemed</span>
                    <strong>{voucher.redeemedAt ? formatDate(voucher.redeemedAt) : "Not redeemed"}</strong>
                  </div>
                </div>

                <div>
                  <Image
                    src={qrMap.get(voucher.id) ?? ""}
                    alt={`QR for ${voucher.code}`}
                    width={180}
                    height={180}
                    unoptimized
                  />
                </div>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
