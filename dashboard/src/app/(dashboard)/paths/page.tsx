import { PathsView } from "@/features/paths";
import { PERMISSIONS, RequirePermission } from "@/permissions";

export default function PathsPage() {
  return (
    <RequirePermission permission={PERMISSIONS.DASHBOARD_ACCESS}>
      <PathsView />
    </RequirePermission>
  );
}
