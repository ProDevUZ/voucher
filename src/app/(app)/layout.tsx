import type { ReactNode } from "react";

import { AppShell } from "@/components/app-shell";
import { requireUser } from "@/lib/auth";

export default async function ProtectedLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  const user = await requireUser();

  return (
    <AppShell role={user.role} userName={user.name} merchantName={user.merchant?.name}>
      {children}
    </AppShell>
  );
}
