export interface TodoList {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface TodoTask {
  id: string;
  list_id: string;
  text: string;
  completed: boolean;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface ListWithCounts extends TodoList {
  open_count: number;
  completed_count: number;
}

export type TaskFilter = "all" | "open" | "completed";

export interface AuthUserSummary {
  id: string;
  email: string;
}
