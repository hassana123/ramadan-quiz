import { AdminOnly } from "@/components/admin/AdminOnly";
import { Players } from "@/components/admin/Players";

export const metadata = { title: "Players" };

export default function AdminPlayersPage() {
  return (
    <AdminOnly>
      <Players />
    </AdminOnly>
  );
}
