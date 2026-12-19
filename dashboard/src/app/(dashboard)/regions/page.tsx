import { RegionsView } from "@/features/regions";
import { PERMISSIONS, RequirePermission } from "@/permissions";

export default function RegionsPage() {
  return (
    <RequirePermission permission={PERMISSIONS.DASHBOARD_ACCESS}>
      <RegionsView />
    </RequirePermission>
  );
}
