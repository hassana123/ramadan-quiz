import { Suspense } from "react";
import { AdminOnly } from "@/components/admin/AdminOnly";
import { DayEditor } from "@/components/admin/DayEditor";

export const metadata = { title: "Edit a day" };

// The day is in the address, which is only known in the browser.
export default function AdminDayPage() {
  return (
    <AdminOnly>
      <Suspense>
        <DayEditor />
      </Suspense>
    </AdminOnly>
  );
}
