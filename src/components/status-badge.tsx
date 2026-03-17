import { cn, type VoucherViewStatus } from "@/lib/utils";

type StatusBadgeProps = {
  status: VoucherViewStatus;
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "badge",
        status === "ACTIVE" && "badge-success",
        status === "USED" && "badge-muted",
        status === "EXPIRED" && "badge-danger"
      )}
    >
      {status}
    </span>
  );
}
