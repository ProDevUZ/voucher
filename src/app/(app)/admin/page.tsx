import { Role } from "@prisma/client";

import { activateSubscriptionAction, deactivateSubscriptionAction } from "@/app/actions/admin";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, isSubscriptionActive } from "@/lib/utils";

export default async function AdminPage() {
  await requireRole([Role.ADMIN]);

  const merchants = await prisma.merchant.findMany({
    include: {
      users: {
        where: {
          role: {
            in: [Role.MERCHANT, Role.STAFF]
          }
        },
        orderBy: {
          createdAt: "asc"
        }
      },
      _count: {
        select: {
          vouchers: true,
          users: true
        }
      }
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  return (
    <div className="page-stack stack-xl">
      <header className="page-header">
        <div>
          <p className="eyebrow">Admin panel</p>
          <h1>Merchants and subscriptions</h1>
        </div>
      </header>

      <section className="merchant-list">
        {merchants.map((merchant) => {
          const active = isSubscriptionActive(merchant.subscriptionEndsAt);
          const owner = merchant.users.find((user) => user.role === Role.MERCHANT);
          const staffCount = merchant.users.filter((user) => user.role === Role.STAFF).length;

          return (
            <article key={merchant.id} className="merchant-card stack-md">
              <div className="row-spread">
                <div className="stack-sm">
                  <span className="eyebrow">Merchant</span>
                  <h2>{merchant.name}</h2>
                  <span className="muted">{merchant.phone}</span>
                </div>
                <span className={`badge ${active ? "badge-success" : "badge-danger"}`}>
                  {active ? "ACTIVE" : "INACTIVE"}
                </span>
              </div>

              <div className="merchant-grid">
                <div className="card stack-sm">
                  <span className="eyebrow">Owner</span>
                  <strong>{owner?.name ?? "No merchant user"}</strong>
                  <span className="muted">{owner?.phone ?? "-"}</span>
                </div>
                <div className="card stack-sm">
                  <span className="eyebrow">Usage</span>
                  <strong>{merchant._count.vouchers} vouchers</strong>
                  <span className="muted">{staffCount} staff user(s)</span>
                </div>
              </div>

              <div className="info-row">
                <span>Subscription ends</span>
                <strong>{merchant.subscriptionEndsAt ? formatDate(merchant.subscriptionEndsAt) : "Not active"}</strong>
              </div>

              <div className="action-row">
                <form action={activateSubscriptionAction}>
                  <input type="hidden" name="merchantId" value={merchant.id} />
                  <button className="button button-primary" type="submit">
                    Activate 30 days
                  </button>
                </form>
                <form action={deactivateSubscriptionAction}>
                  <input type="hidden" name="merchantId" value={merchant.id} />
                  <button className="button button-ghost" type="submit">
                    Deactivate
                  </button>
                </form>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
