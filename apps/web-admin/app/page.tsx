import { AdminShell } from "@/components/admin-shell";
import { AuthGuard } from "@/components/auth-guard";
import { LiveOpsLive } from "@/components/live-ops-live";

export default function HomePage() {
  return (
    <AuthGuard>
      <AdminShell activePath="/">
        <LiveOpsLive />
      </AdminShell>
    </AuthGuard>
  );
}
