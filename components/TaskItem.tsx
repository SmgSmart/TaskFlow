"use client";

import { useState, type FormEvent } from "react";
import { Calendar, Check, Loader2, Pencil, Trash2, X } from "lucide-react";
import type { TodoTask } from "@/lib/types/database";
import { TASK_TEXT_MAX_LENGTH, validateTaskText } from "@/lib/validation";
import { formatDueDateLabel, isTaskOverdue } from "@/lib/dates";

interface TaskItemProps {
  task: TodoTask;
  onToggle: (taskId: string, completed: boolean) => Promise<void>;
  onEdit: (taskId: string, text: string, dueDate?: string | null) => Promise<string | null>;
  onDelete: (taskId: string) => Promise<void>;
}

export function TaskItem({ task, onToggle, onEdit, onDelete }: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(task.text);
  const [editDueDate, setEditDueDate] = useState(task.due_date ?? "");
  const [editError, setEditError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const overdue = isTaskOverdue(task.due_date, task.completed);

  async function handleToggle() {
    if (isToggling || isDeleting) return;
    setIsToggling(true);
    await onToggle(task.id, !task.completed);
    setIsToggling(false);
  }

  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { value, error: validationError } = validateTaskText(editText);
    if (validationError) {
      setEditError(validationError);
      return;
    }

    setEditError(null);
    setIsSaving(true);
    const serverError = await onEdit(task.id, value, editDueDate || null);
    setIsSaving(false);

    if (serverError) {
      setEditError(serverError);
      return;
    }

    setIsEditing(false);
  }

  async function handleDelete() {
    if (isDeleting) return;
    setIsDeleting(true);
    await onDelete(task.id);
    setIsDeleting(false);
  }

  if (isEditing) {
    return (
      <li className="bg-apple-bg/60 px-4 py-3 dark:bg-[#1C1C1E]">
        <form onSubmit={handleEditSubmit} className="space-y-2.5">
          <label htmlFor={`edit-task-${task.id}`} className="sr-only">
            Edit task description
          </label>
          <input
            id={`edit-task-${task.id}`}
            type="text"
            autoFocus
            maxLength={TASK_TEXT_MAX_LENGTH}
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setIsEditing(false);
                setEditText(task.text);
                setEditDueDate(task.due_date ?? "");
                setEditError(null);
              }
            }}
            disabled={isSaving}
            className="w-full rounded-[10px] border border-apple-blue bg-white px-3 py-2 text-[15px] text-apple-label focus:outline-none focus:ring-2 focus:ring-apple-blue/20 dark:border-[#0A84FF] dark:bg-[#2C2C2E] dark:text-[#F5F5F7]"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <label
                htmlFor={`edit-date-${task.id}`}
                className="text-[12px] font-medium text-apple-secondary dark:text-[#98989D]"
              >
                Due date:
              </label>
              <input
                id={`edit-date-${task.id}`}
                type="date"
                value={editDueDate}
                onChange={(e) => setEditDueDate(e.target.value)}
                disabled={isSaving}
                className="rounded-lg border border-black/[0.12] bg-white px-2.5 py-1 text-[12px] text-apple-label focus:border-apple-blue focus:outline-none dark:border-white/[0.12] dark:bg-[#2C2C2E] dark:text-[#F5F5F7]"
              />
              {editDueDate && (
                <button
                  type="button"
                  onClick={() => setEditDueDate("")}
                  className="text-[12px] text-apple-secondary hover:text-apple-label dark:text-[#98989D] dark:hover:text-[#F5F5F7]"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => {
                  setIsEditing(false);
                  setEditText(task.text);
                  setEditDueDate(task.due_date ?? "");
                  setEditError(null);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-[13px] font-medium text-apple-label ring-1 ring-black/[0.08] hover:bg-black/[0.03] dark:bg-[#2C2C2E] dark:text-[#F5F5F7] dark:ring-white/[0.08] dark:hover:bg-[#3A3A3C]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-1 rounded-lg bg-apple-blue px-3 py-1.5 text-[13px] font-medium text-white hover:bg-apple-blue-hover disabled:opacity-60 dark:bg-[#0A84FF]"
              >
                {isSaving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                Save
              </button>
            </div>
          </div>

          {editError && (
            <p role="alert" className="text-[12px] text-apple-red dark:text-[#FF453A]">
              {editError}
            </p>
          )}
        </form>
      </li>
    );
  }

  return (
    <li className="group flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-apple-bg/50 dark:hover:bg-white/[0.03]">
      <div className="flex min-w-0 flex-1 items-start gap-3.5">
        <button
          type="button"
          role="checkbox"
          aria-checked={task.completed}
          aria-label={
            task.completed
              ? `Mark "${task.text}" as open`
              : `Mark "${task.text}" as completed`
          }
          disabled={isToggling || isDeleting}
          onClick={handleToggle}
          className={`mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-[1.5px] transition-all focus:outline-none focus:ring-2 focus:ring-apple-blue focus:ring-offset-2 dark:focus:ring-offset-black ${
            task.completed
              ? "border-apple-blue bg-apple-blue text-white dark:border-[#0A84FF] dark:bg-[#0A84FF]"
              : "border-black/[0.22] bg-white text-transparent hover:border-apple-blue dark:border-white/[0.25] dark:bg-transparent dark:hover:border-[#0A84FF]"
          }`}
        >
          {isToggling ? (
            <Loader2 className="h-3 w-3 animate-spin text-current" aria-hidden="true" />
          ) : (
            <Check className="h-3.5 w-3.5 stroke-[2.75]" aria-hidden="true" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <span
            className={`block break-words text-[15px] leading-snug transition-colors ${
              task.completed
                ? "text-apple-tertiary line-through dark:text-[#636366]"
                : "text-apple-label dark:text-[#F5F5F7]"
            }`}
          >
            {task.text}
          </span>

          {task.due_date && (
            <span
              className={`mt-1 inline-flex items-center gap-1 text-[12px] font-medium ${
                overdue
                  ? "text-apple-red dark:text-[#FF453A]"
                  : task.completed
                  ? "text-apple-tertiary dark:text-[#636366]"
                  : "text-apple-secondary dark:text-[#98989D]"
              }`}
            >
              <Calendar className="h-3 w-3" aria-hidden="true" />
              {overdue ? `Overdue · ${formatDueDateLabel(task.due_date)}` : formatDueDateLabel(task.due_date)}
            </span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-0.5">
        <button
          type="button"
          onClick={() => {
            setEditText(task.text);
            setEditDueDate(task.due_date ?? "");
            setEditError(null);
            setIsEditing(true);
          }}
          disabled={isDeleting}
          aria-label={`Edit "${task.text}"`}
          className="rounded-lg p-1.5 text-apple-secondary opacity-100 transition-opacity hover:bg-black/[0.06] hover:text-apple-label focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-apple-blue dark:text-[#98989D] dark:hover:bg-white/[0.08] dark:hover:text-[#F5F5F7] lg:opacity-0 lg:group-hover:opacity-100"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleDelete}
          disabled={isDeleting}
          aria-label={`Delete "${task.text}"`}
          className="rounded-lg p-1.5 text-apple-secondary opacity-100 transition-opacity hover:bg-apple-red/10 hover:text-apple-red focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-apple-red dark:text-[#98989D] dark:hover:bg-[#FF453A]/15 dark:hover:text-[#FF453A] lg:opacity-0 lg:group-hover:opacity-100"
        >
          {isDeleting ? (
            <Loader2 className="h-4 w-4 animate-spin text-apple-red dark:text-[#FF453A]" aria-hidden="true" />
          ) : (
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </li>
  );
}
