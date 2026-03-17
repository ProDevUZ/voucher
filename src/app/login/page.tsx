import { redirect } from "next/navigation";

import { LoginForm } from "@/components/login-form";
import { getCurrentUser } from "@/lib/auth";
import { getDefaultRoute } from "@/lib/utils";

export default async function LoginPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect(getDefaultRoute(user.role));
  }

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <section className="hero-panel">
          <div className="stack-xl">
            <div>
              <p className="eyebrow">Voucher SaaS MVP</p>
              <h1>Issue fast. Scan faster.</h1>
            </div>

            <p>
              Minimal voucher operations for merchants, staff, and admin teams. Designed for
              mobile-first redemption with almost no training overhead.
            </p>
          </div>

          <div className="card stack-md">
            <div>
              <p className="eyebrow">Demo access</p>
              <h2>Seeded users</h2>
            </div>
            <p className="muted">Password for all demo users: `demo12345`</p>
            <div className="stack-sm">
              <div className="info-row">
                <span>Admin</span>
                <strong>+998900000001</strong>
              </div>
              <div className="info-row">
                <span>Merchant</span>
                <strong>+998900000002</strong>
              </div>
              <div className="info-row">
                <span>Staff</span>
                <strong>+998900000003</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="card auth-card stack-lg">
          <div>
            <p className="eyebrow">Login</p>
            <h2>Phone + password</h2>
          </div>
          <LoginForm />
        </section>
      </div>
    </div>
  );
}
