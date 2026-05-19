import { cn } from "@/lib/utils";
import type { RoomStatus, RentStatus, IssueStatus } from "@/lib/mock-data";

const map: Record<string, string> = {
  Available: "bg-success/15 text-success border-success/30",
  Occupied: "bg-destructive/15 text-destructive border-destructive/30",
  Maintenance: "bg-warning/20 text-warning-foreground border-warning/40",
  Paid: "bg-success/15 text-success border-success/30",
  Unpaid: "bg-warning/20 text-warning-foreground border-warning/40",
  Overdue: "bg-destructive/15 text-destructive border-destructive/30",
  Pending: "bg-warning/20 text-warning-foreground border-warning/40",
  Ongoing: "bg-info/15 text-info border-info/30",
  Resolved: "bg-success/15 text-success border-success/30",
};

export function StatusBadge({
  status,
  className,
}: {
  status: RoomStatus | RentStatus | IssueStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        map[status] || "bg-muted text-muted-foreground border-border",
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}
