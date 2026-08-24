import { ApplicationStatus } from "@/lib/api";

const STYLES: Record<ApplicationStatus, string> = {
  applied: "bg-blue-50 text-blue-700 border-blue-200",
  online_test: "bg-purple-50 text-purple-700 border-purple-200",
  interview: "bg-amber-50 text-amber-700 border-amber-200",
  offer: "bg-green-50 text-green-700 border-green-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  withdrawn: "bg-neutral-100 text-neutral-500 border-neutral-200",
};

const LABELS: Record<ApplicationStatus, string> = {
  applied: "Applied",
  online_test: "Online Test",
  interview: "Interview",
  offer: "Offer",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
};

export default function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STYLES[status]}`}
    >
      {LABELS[status]}
    </span>
  );
}
