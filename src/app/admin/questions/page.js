import { AdminOnly } from "@/components/admin/AdminOnly";
import { Questions } from "@/components/admin/Questions";

export const metadata = { title: "Questions" };

export default function AdminQuestionsPage() {
  return (
    <AdminOnly>
      <Questions />
    </AdminOnly>
  );
}
