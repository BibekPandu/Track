import { ContributorsView } from "@/features/contributors";
import { PERMISSIONS, RequirePermission } from "@/permissions";

export default function ContributorsPage() {
  return (
    <RequirePermission permission={PERMISSIONS.DASHBOARD_ACCESS}>
      <ContributorsView />
    </RequirePermission>
  );
}
