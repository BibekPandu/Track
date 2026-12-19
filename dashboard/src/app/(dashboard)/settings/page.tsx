import { SettingsView } from "@/features/settings";
import { PERMISSIONS, RequirePermission } from "@/permissions";

export default function SettingsPage() {
  return (
    <RequirePermission permission={PERMISSIONS.DASHBOARD_ACCESS}>
      <SettingsView />
    </RequirePermission>
  );
}
