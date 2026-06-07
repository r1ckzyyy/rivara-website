import { redirect } from "next/navigation";

/** Teachers authenticate via the shared staff login portal. */
export default function TeacherLoginPage() {
  redirect("/admin/login");
}
