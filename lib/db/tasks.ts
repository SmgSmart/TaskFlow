import type { SupabaseClient } from "@supabase/supabase-js";
import type { TodoTask } from "@/lib/types/database";
import type { DbResult } from "@/lib/db/lists";
import { normalizeDueDate, validateTaskText } from "@/lib/validation";

const TASK_COLUMNS = "id, list_id, text, completed, due_date, created_at, updated_at";

function isSessionError(message: string, status?: number): boolean {
  return (
    status === 401 ||
    message.toLowerCase().includes("jwt") ||
    message.toLowerCase().includes("not authenticated") ||
    message.toLowerCase().includes("session")
  );
}

/**
 * Fetches all tasks belonging to lists owned by the current user.
 * RLS enforces ownership via the parent `lists` table.
 */
export async function fetchAllUserTasks(
  supabase: SupabaseClient
): Promise<DbResult<TodoTask[]>> {
  const { data, error, status } = await supabase
    .from("tasks")
    .select(TASK_COLUMNS)
    .order("created_at", { ascending: true });

  if (error) {
    return {
      data: null,
      error: "Unable to load your tasks. Please try again.",
      isAuthError: isSessionError(error.message, status),
    };
  }

  return { data: (data ?? []) as TodoTask[], error: null };
}

/**
 * Adds a new open task to a specific list. RLS verifies list ownership.
 */
export async function createTask(
  supabase: SupabaseClient,
  listId: string,
  rawText: string,
  rawDueDate?: string | null
): Promise<DbResult<TodoTask>> {
  const { value: text, error: validationError } = validateTaskText(rawText);
  if (validationError) {
    return { data: null, error: validationError };
  }

  const due_date = normalizeDueDate(rawDueDate);

  const { data, error, status } = await supabase
    .from("tasks")
    .insert({ list_id: listId, text, completed: false, due_date })
    .select(TASK_COLUMNS)
    .single();

  if (error) {
    return {
      data: null,
      error: "Unable to add task. Please try again.",
      isAuthError: isSessionError(error.message, status),
    };
  }

  return { data: data as TodoTask, error: null };
}

/**
 * Updates a task's text and optional due date. RLS verifies ownership through the parent list.
 */
export async function updateTask(
  supabase: SupabaseClient,
  taskId: string,
  rawText: string,
  rawDueDate?: string | null
): Promise<DbResult<TodoTask>> {
  const { value: text, error: validationError } = validateTaskText(rawText);
  if (validationError) {
    return { data: null, error: validationError };
  }

  const due_date = normalizeDueDate(rawDueDate);

  const { data, error, status } = await supabase
    .from("tasks")
    .update({ text, due_date })
    .eq("id", taskId)
    .select(TASK_COLUMNS)
    .single();

  if (error) {
    return {
      data: null,
      error: "Unable to update task. Please try again.",
      isAuthError: isSessionError(error.message, status),
    };
  }

  return { data: data as TodoTask, error: null };
}

/**
 * Toggles a task's completed state. RLS verifies ownership through the parent list.
 */
export async function toggleTaskCompleted(
  supabase: SupabaseClient,
  taskId: string,
  completed: boolean
): Promise<DbResult<TodoTask>> {
  const { data, error, status } = await supabase
    .from("tasks")
    .update({ completed })
    .eq("id", taskId)
    .select(TASK_COLUMNS)
    .single();

  if (error) {
    return {
      data: null,
      error: "Unable to update task status. Please try again.",
      isAuthError: isSessionError(error.message, status),
    };
  }

  return { data: data as TodoTask, error: null };
}

/**
 * Deletes a task. RLS verifies ownership through the parent list.
 */
export async function deleteTask(
  supabase: SupabaseClient,
  taskId: string
): Promise<DbResult<null>> {
  const { error, status } = await supabase.from("tasks").delete().eq("id", taskId);

  if (error) {
    return {
      data: null,
      error: "Unable to delete task. Please try again.",
      isAuthError: isSessionError(error.message, status),
    };
  }

  return { data: null, error: null };
}

/**
 * Deletes all completed tasks within a single list. RLS verifies ownership.
 */
export async function clearCompletedTasks(
  supabase: SupabaseClient,
  listId: string
): Promise<DbResult<null>> {
  const { error, status } = await supabase
    .from("tasks")
    .delete()
    .eq("list_id", listId)
    .eq("completed", true);

  if (error) {
    return {
      data: null,
      error: "Unable to clear completed tasks. Please try again.",
      isAuthError: isSessionError(error.message, status),
    };
  }

  return { data: null, error: null };
}
