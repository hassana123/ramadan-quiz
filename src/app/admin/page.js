import { AdminOnly } from "@/components/admin/AdminOnly";
import { Overview } from "@/components/admin/Overview";

export const metadata = { title: "Overview" };

export default function AdminPage() {
  return (
    <AdminOnly>
      <Overview />
    </AdminOnly>
  );
}
