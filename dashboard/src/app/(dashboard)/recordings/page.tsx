import { RecordingsView } from "@/features/recordings";
import { PERMISSIONS, RequirePermission } from "@/permissions";

export default function RecordingsPage() {
  return (
    <RequirePermission permission={PERMISSIONS.DASHBOARD_ACCESS}>
      <RecordingsView />
    </RequirePermission>
  );
}
