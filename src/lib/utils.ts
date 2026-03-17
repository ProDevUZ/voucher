import { Role, VoucherStatus } from "@prisma/client";
import { clsx } from "clsx";
import { format } from "date-fns";

export type VoucherViewStatus = VoucherStatus | "EXPIRED";

export function cn(...values: Array<string | false | null | undefined>) {
  return clsx(values);
}

export function getDefaultRoute(role: Role) {
  switch (role) {
    case Role.ADMIN:
      return "/admin";
    case Role.STAFF:
      return "/scan";
    case Role.MERCHANT:
    default:
      return "/dashboard";
  }
}

export function formatCurrency(amount: number | string) {
  const value = typeof amount === "number" ? amount : Number(amount);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2
  }).format(value);
}

export function formatDate(value: Date | string) {
  const date = typeof value === "string" ? new Date(value) : value;
  return format(date, "dd MMM yyyy, HH:mm");
}

export function getVoucherViewStatus(status: VoucherStatus, expiresAt: Date): VoucherViewStatus {
  if (status === VoucherStatus.USED) {
    return "USED";
  }

  if (expiresAt.getTime() <= Date.now()) {
    return "EXPIRED";
  }

  return "ACTIVE";
}

export function isSubscriptionActive(subscriptionEndsAt: Date | null | undefined) {
  if (!subscriptionEndsAt) {
    return false;
  }

  return subscriptionEndsAt.getTime() > Date.now();
}
