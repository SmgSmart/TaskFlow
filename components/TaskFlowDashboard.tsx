"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { createList, deleteList, renameList } from "@/lib/db/lists";
import {
  clearCompletedTasks,
  createTask,
  deleteTask,
  toggleTaskCompleted,
  updateTask,
} from "@/lib/db/tasks";
import type {
  AuthUserSummary,
  ListWithCounts,
  TaskFilter,
  TodoList,
  TodoTask,
} from "@/lib/types/database";
import { Sidebar } from "@/components/Sidebar";
import { TaskPanel } from "@/components/TaskPanel";
import { ConfirmDialog } from "@/components/ConfirmDialog";

interface TaskFlowDashboardProps {
  user: AuthUserSummary;
  initialLists: TodoList[];
  initialTasks: TodoTask[];
}

export function TaskFlowDashboard({
  user,
  initialLists,
  initialTasks,
}: TaskFlowDashboardProps) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [lists, setLists] = useState<TodoList[]>(initialLists);
  const [tasks, setTasks] = useState<TodoTask[]>(initialTasks);
  const [activeListId, setActiveListId] = useState<string | null>(
    initialLists[0]?.id ?? null
  );
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const [listToDelete, setListToDelete] = useState<ListWithCounts | null>(null);
  const [isDeletingList, setIsDeletingList] = useState(false);

  // Derive open and completed counts per list from current tasks state
  const listsWithCounts = useMemo<ListWithCounts[]>(() => {
    const countsByList = new Map<string, { open: number; completed: number }>();

    for (const task of tasks) {
      const current = countsByList.get(task.list_id) ?? { open: 0, completed: 0 };
      if (task.completed) {
        current.completed += 1;
      } else {
        current.open += 1;
      }
      countsByList.set(task.list_id, current);
    }

    return lists.map((list) => {
      const counts = countsByList.get(list.id) ?? { open: 0, completed: 0 };
      return {
        ...list,
        open_count: counts.open,
        completed_count: counts.completed,
      };
    });
  }, [lists, tasks]);

  const activeList = useMemo(
    () => listsWithCounts.find((l) => l.id === activeListId) ?? null,
    [listsWithCounts, activeListId]
  );

  const activeListTasks = useMemo(
    () => (activeListId ? tasks.filter((t) => t.list_id === activeListId) : []),
    [tasks, activeListId]
  );

  function handleAuthRedirectIfNeeded(isAuthError?: boolean): boolean {
    if (isAuthError) {
      router.push("/login?reason=session_expired");
      router.refresh();
      return true;
    }
    return false;
  }

  async function handleCreateList(name: string): Promise<string | null> {
    const result = await createList(supabase, user.id, name);
    if (handleAuthRedirectIfNeeded(result.isAuthError)) return "Session expired.";
    if (result.error || !result.data) {
      return result.error ?? "Unable to create list.";
    }

    const created = result.data;
    setLists((prev) => [...prev, created]);
    setActiveListId(created.id);
    setFilter("all");
    return null;
  }

  async function handleRenameList(listId: string, name: string): Promise<string | null> {
    const result = await renameList(supabase, listId, name);
    if (handleAuthRedirectIfNeeded(result.isAuthError)) return "Session expired.";
    if (result.error || !result.data) {
      return result.error ?? "Unable to rename list.";
    }

    const updated = result.data;
    setLists((prev) => prev.map((l) => (l.id === listId ? updated : l)));
    return null;
  }

  async function handleConfirmDeleteList() {
    if (!listToDelete) return;
    setIsDeletingList(true);

    const result = await deleteList(supabase, listToDelete.id);
    setIsDeletingList(false);

    if (handleAuthRedirectIfNeeded(result.isAuthError)) return;
    if (result.error) {
      setErrorBanner(result.error);
      setListToDelete(null);
      return;
    }

    const deletedId = listToDelete.id;
    const remainingLists = lists.filter((l) => l.id !== deletedId);
    setLists(remainingLists);
    setTasks((prev) => prev.filter((t) => t.list_id !== deletedId));

    if (activeListId === deletedId) {
      setActiveListId(remainingLists[0]?.id ?? null);
    }

    setListToDelete(null);
  }

  async function handleAddTask(
    listId: string,
    text: string,
    dueDate?: string | null
  ): Promise<string | null> {
    const result = await createTask(supabase, listId, text, dueDate);
    if (handleAuthRedirectIfNeeded(result.isAuthError)) return "Session expired.";
    if (result.error || !result.data) {
      return result.error ?? "Unable to add task.";
    }

    setTasks((prev) => [...prev, result.data!]);
    return null;
  }

  async function handleToggleTask(taskId: string, completed: boolean) {
    const result = await toggleTaskCompleted(supabase, taskId, completed);
    if (handleAuthRedirectIfNeeded(result.isAuthError)) return;
    if (result.error || !result.data) {
      setErrorBanner(result.error ?? "Unable to update task status.");
      return;
    }

    setTasks((prev) => prev.map((t) => (t.id === taskId ? result.data! : t)));
  }

  async function handleEditTask(
    taskId: string,
    text: string,
    dueDate?: string | null
  ): Promise<string | null> {
    const result = await updateTask(supabase, taskId, text, dueDate);
    if (handleAuthRedirectIfNeeded(result.isAuthError)) return "Session expired.";
    if (result.error || !result.data) {
      return result.error ?? "Unable to update task.";
    }

    setTasks((prev) => prev.map((t) => (t.id === taskId ? result.data! : t)));
    return null;
  }

  async function handleDeleteTask(taskId: string) {
    const result = await deleteTask(supabase, taskId);
    if (handleAuthRedirectIfNeeded(result.isAuthError)) return;
    if (result.error) {
      setErrorBanner(result.error);
      return;
    }

    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  }

  async function handleClearCompleted(listId: string) {
    const result = await clearCompletedTasks(supabase, listId);
    if (handleAuthRedirectIfNeeded(result.isAuthError)) return;
    if (result.error) {
      setErrorBanner(result.error);
      return;
    }

    setTasks((prev) => prev.filter((t) => !(t.list_id === listId && t.completed)));
  }

  async function handleSignOut() {
    setIsSigningOut(true);
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen bg-white dark:bg-black">
      <Sidebar
        userEmail={user.email}
        lists={listsWithCounts}
        activeListId={activeListId}
        isOpenMobile={isMobileSidebarOpen}
        isSigningOut={isSigningOut}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onSelectList={(id) => {
          setActiveListId(id);
          setErrorBanner(null);
        }}
        onCreateList={handleCreateList}
        onRenameList={handleRenameList}
        onRequestDeleteList={(list) => setListToDelete(list)}
        onSignOut={handleSignOut}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {errorBanner && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 border-b border-apple-red/20 bg-apple-red/10 px-4 py-2.5 text-[13px] text-[#B3261E] sm:px-8"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-apple-red" aria-hidden="true" />
              <span>{errorBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorBanner(null)}
              aria-label="Dismiss error"
              className="rounded p-1 text-apple-red hover:bg-apple-red/10"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        <TaskPanel
          activeList={activeList}
          tasks={activeListTasks}
          filter={filter}
          onChangeFilter={setFilter}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onAddTask={handleAddTask}
          onToggleTask={handleToggleTask}
          onEditTask={handleEditTask}
          onDeleteTask={handleDeleteTask}
          onClearCompleted={handleClearCompleted}
          onCreateFirstList={handleCreateList}
        />
      </div>

      <ConfirmDialog
        isOpen={listToDelete !== null}
        title={listToDelete ? `Delete "${listToDelete.name}"?` : "Delete list?"}
        description="This will permanently delete the list and all tasks inside it. This action cannot be undone."
        confirmLabel="Delete list"
        isLoading={isDeletingList}
        onConfirm={handleConfirmDeleteList}
        onCancel={() => setListToDelete(null)}
      />
    </div>
  );
}
