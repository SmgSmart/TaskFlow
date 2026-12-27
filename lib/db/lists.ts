import type { SupabaseClient } from "@supabase/supabase-js";
import type { TodoList } from "@/lib/types/database";
import { validateListName } from "@/lib/validation";

export interface DbResult<T> {
  data: T | null;
  error: string | null;
  isAuthError?: boolean;
}

function isSessionError(message: string, status?: number): boolean {
  return (
    status === 401 ||
    message.toLowerCase().includes("jwt") ||
    message.toLowerCase().includes("not authenticated") ||
    message.toLowerCase().includes("session")
  );
}

/**
 * Fetches all lists owned by the current authenticated user, ordered by creation time.
 * RLS ensures only rows where `user_id = auth.uid()` are returned.
 */
export async function fetchLists(supabase: SupabaseClient): Promise<DbResult<TodoList[]>> {
  const { data, error, status } = await supabase
    .from("lists")
    .select("id, user_id, name, created_at, updated_at")
    .order("created_at", { ascending: true });

  if (error) {
    return {
      data: null,
      error: "Unable to load your lists. Please try again.",
      isAuthError: isSessionError(error.message, status),
    };
  }

  return { data: (data ?? []) as TodoList[], error: null };
}

/**
 * Creates a new list for the authenticated user.
 */
export async function createList(
  supabase: SupabaseClient,
  userId: string,
  rawName: string
): Promise<DbResult<TodoList>> {
  const { value: name, error: validationError } = validateListName(rawName);
  if (validationError) {
    return { data: null, error: validationError };
  }

  const { data, error, status } = await supabase
    .from("lists")
    .insert({ user_id: userId, name })
    .select("id, user_id, name, created_at, updated_at")
    .single();

  if (error) {
    return {
      data: null,
      error: "Unable to create list. Please try again.",
      isAuthError: isSessionError(error.message, status),
    };
  }

  return { data: data as TodoList, error: null };
}

/**
 * Renames an existing list. RLS enforces ownership.
 */
export async function renameList(
  supabase: SupabaseClient,
  listId: string,
  rawName: string
): Promise<DbResult<TodoList>> {
  const { value: name, error: validationError } = validateListName(rawName);
  if (validationError) {
    return { data: null, error: validationError };
  }

  const { data, error, status } = await supabase
    .from("lists")
    .update({ name })
    .eq("id", listId)
    .select("id, user_id, name, created_at, updated_at")
    .single();

  if (error) {
    return {
      data: null,
      error: "Unable to rename list. Please try again.",
      isAuthError: isSessionError(error.message, status),
    };
  }

  return { data: data as TodoList, error: null };
}

/**
 * Deletes a list and all of its tasks via ON DELETE CASCADE. RLS enforces ownership.
 */
export async function deleteList(
  supabase: SupabaseClient,
  listId: string
): Promise<DbResult<null>> {
  const { error, status } = await supabase.from("lists").delete().eq("id", listId);

  if (error) {
    return {
      data: null,
      error: "Unable to delete list. Please try again.",
      isAuthError: isSessionError(error.message, status),
    };
  }

  return { data: null, error: null };
}
