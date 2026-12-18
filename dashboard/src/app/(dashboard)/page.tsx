import { OverviewView } from "@/features/overview";
import { PERMISSIONS, RequirePermission } from "@/permissions";

export default function OverviewPage() {
  return (
    <RequirePermission permission={PERMISSIONS.DASHBOARD_ACCESS}>
      <OverviewView />
    </RequirePermission>
  );
}
