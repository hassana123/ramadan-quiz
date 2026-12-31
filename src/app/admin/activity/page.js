import { Activity } from "@/components/admin/Activity";
import { AdminOnly } from "@/components/admin/AdminOnly";

export const metadata = { title: "Activity" };

export default function AdminActivityPage() {
  return (
    <AdminOnly>
      <Activity />
    </AdminOnly>
  );
}
