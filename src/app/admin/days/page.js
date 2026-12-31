import { AdminOnly } from "@/components/admin/AdminOnly";
import { AdminDays } from "@/components/admin/AdminDays";

export const metadata = { title: "Quiz days" };

export default function AdminDaysPage() {
  return (
    <AdminOnly>
      <AdminDays />
    </AdminOnly>
  );
}
