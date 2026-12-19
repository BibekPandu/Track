import { ExportsView } from "@/features/exports";
import { PERMISSIONS, RequirePermission } from "@/permissions";

export default function ExportsPage() {
  return (
    <RequirePermission permission={PERMISSIONS.DASHBOARD_ACCESS}>
      <ExportsView />
    </RequirePermission>
  );
}
