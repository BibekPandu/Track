import { LiveMapView } from "@/features/live-map";
import { PERMISSIONS, RequirePermission } from "@/permissions";

export default function LiveMapPage() {
  return (
    <RequirePermission permission={PERMISSIONS.DASHBOARD_ACCESS}>
      <LiveMapView />
    </RequirePermission>
  );
}
