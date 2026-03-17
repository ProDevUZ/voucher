import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { getDefaultRoute } from "@/lib/utils";

export default async function HomePage() {
  const user = await getCurrentUser();

  redirect(user ? getDefaultRoute(user.role) : "/login");
}
