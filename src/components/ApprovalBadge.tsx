import { APPROVAL_STATUS_LABELS, type ApprovalStatus } from "@/lib/approvals";

const STATUS_STYLES: Record<ApprovalStatus, string> = {
  pending: "bg-warning-soft text-warning",
  approved: "bg-success-soft text-success",
  rejected: "bg-danger-soft text-danger",
};

export function ApprovalBadge({ status }: { status: ApprovalStatus }) {
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[status]}`}
    >
      {APPROVAL_STATUS_LABELS[status]}
    </span>
  );
}
