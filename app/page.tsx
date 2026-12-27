import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { fetchLists } from "@/lib/db/lists";
import { fetchAllUserTasks } from "@/lib/db/tasks";
import { TaskFlowDashboard } from "@/components/TaskFlowDashboard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const [listsResult, tasksResult] = await Promise.all([
    fetchLists(supabase),
    fetchAllUserTasks(supabase),
  ]);

  if (listsResult.isAuthError || tasksResult.isAuthError) {
    redirect("/login?reason=session_expired");
  }

  return (
    <TaskFlowDashboard
      user={{
        id: user.id,
        email: user.email ?? "Signed-in user",
      }}
      initialLists={listsResult.data ?? []}
      initialTasks={tasksResult.data ?? []}
    />
  );
}
