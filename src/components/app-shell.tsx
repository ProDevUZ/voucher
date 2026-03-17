import type { ReactNode } from "react";
import Link from "next/link";
import { Role } from "@prisma/client";

import { logoutAction } from "@/app/actions/auth";
import { cn } from "@/lib/utils";

type AppShellProps = {
  children: ReactNode;
  role: Role;
  userName: string;
  merchantName?: string | null;
};

const NAV_BY_ROLE: Record<Role, Array<{ href: string; label: string }>> = {
  ADMIN: [{ href: "/admin", label: "Admin Panel" }],
  MERCHANT: [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/vouchers/new", label: "Create Voucher" },
    { href: "/vouchers", label: "Voucher List" }
  ],
  STAFF: [{ href: "/scan", label: "Scan & Redeem" }]
};

export function AppShell({ children, role, userName, merchantName }: AppShellProps) {
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="stack-lg">
          <div className="brand-card">
            <p className="brand-mark">Voucher MVP</p>
            <h1>{merchantName ?? "Control Center"}</h1>
            <p className="muted">
              {userName}
              <span className="pill">{role}</span>
            </p>
          </div>

          <nav className="nav">
            {NAV_BY_ROLE[role].map((item) => (
              <Link key={item.href} href={item.href} className={cn("nav-link")}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <form action={logoutAction}>
          <button className="button button-ghost button-block" type="submit">
            Logout
          </button>
        </form>
      </aside>

      <main className="content">{children}</main>
    </div>
  );
}
