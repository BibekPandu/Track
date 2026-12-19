import { ReviewQueueView } from "@/features/review-queue";
import { PERMISSIONS, RequirePermission } from "@/permissions";

export default function ReviewQueuePage() {
  return (
    <RequirePermission permission={PERMISSIONS.DASHBOARD_ACCESS}>
      <ReviewQueueView />
    </RequirePermission>
  );
}
