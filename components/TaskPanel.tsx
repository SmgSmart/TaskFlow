"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Menu, Plus } from "lucide-react";
import type { ListWithCounts, TaskFilter, TodoTask } from "@/lib/types/database";
import { TASK_TEXT_MAX_LENGTH, validateTaskText } from "@/lib/validation";
import { TaskItem } from "@/components/TaskItem";

interface TaskPanelProps {
  activeList: ListWithCounts | null;
  tasks: TodoTask[];
  filter: TaskFilter;
  onChangeFilter: (filter: TaskFilter) => void;
  onOpenMobileSidebar: () => void;
  onAddTask: (listId: string, text: string, dueDate?: string | null) => Promise<string | null>;
  onToggleTask: (taskId: string, completed: boolean) => Promise<void>;
  onEditTask: (taskId: string, text: string, dueDate?: string | null) => Promise<string | null>;
  onDeleteTask: (taskId: string) => Promise<void>;
  onClearCompleted: (listId: string) => Promise<void>;
  onCreateFirstList: (name: string) => Promise<string | null>;
}

export function TaskPanel({
  activeList,
  tasks,
  filter,
  onChangeFilter,
  onOpenMobileSidebar,
  onAddTask,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onClearCompleted,
  onCreateFirstList,
}: TaskPanelProps) {
  const [newTaskText, setNewTaskText] = useState("");
  const [newTaskDueDate, setNewTaskDueDate] = useState("");
  const [taskError, setTaskError] = useState<string | null>(null);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [isClearingCompleted, setIsClearingCompleted] = useState(false);

  const [quickListName, setQuickListName] = useState("");
  const [quickListError, setQuickListError] = useState<string | null>(null);
  const [isCreatingFirstList, setIsCreatingFirstList] = useState(false);

  async function handleAddTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeList) return;

    const { value, error: validationError } = validateTaskText(newTaskText);
    if (validationError) {
      setTaskError(validationError);
      return;
    }

    setTaskError(null);
    setIsAddingTask(true);
    const serverError = await onAddTask(activeList.id, value, newTaskDueDate || null);
    setIsAddingTask(false);

    if (serverError) {
      setTaskError(serverError);
      return;
    }

    setNewTaskText("");
    setNewTaskDueDate("");
  }

  async function handleQuickListSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!quickListName.trim()) {
      setQuickListError("Please enter a name for your first list.");
      return;
    }
    setQuickListError(null);
    setIsCreatingFirstList(true);
    const serverError = await onCreateFirstList(quickListName);
    setIsCreatingFirstList(false);
    if (serverError) {
      setQuickListError(serverError);
    } else {
      setQuickListName("");
    }
  }

  async function handleClearCompleted() {
    if (!activeList || isClearingCompleted) return;
    setIsClearingCompleted(true);
    await onClearCompleted(activeList.id);
    setIsClearingCompleted(false);
  }

  const filteredTasks = tasks.filter((task) => {
    if (filter === "open") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });

  return (
    <main className="flex min-w-0 flex-1 flex-col bg-white dark:bg-black">
      {/* Sticky translucent Apple-style header */}
      <header className="sticky top-0 z-10 border-b border-black/[0.06] bg-white/85 px-4 py-4 backdrop-blur-xl dark:border-white/[0.08] dark:bg-black/80 sm:px-8 sm:py-5">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onOpenMobileSidebar}
              aria-label="Open lists menu"
              className="rounded-lg p-2 text-apple-blue hover:bg-apple-blue/10 focus:outline-none focus:ring-2 focus:ring-apple-blue dark:text-[#0A84FF] dark:hover:bg-[#0A84FF]/15 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="min-w-0">
              <h1 className="truncate text-[26px] font-bold tracking-[-0.025em] text-apple-label dark:text-[#F5F5F7] sm:text-[30px]">
                {activeList ? activeList.name : "Reminders"}
              </h1>
              {activeList && (
                <p className="mt-0.5 text-[13px] font-medium text-apple-secondary tabular-nums dark:text-[#98989D]">
                  {activeList.open_count} open · {activeList.completed_count} completed
                </p>
              )}
            </div>
          </div>

          {activeList && activeList.completed_count > 0 && (
            <button
              type="button"
              onClick={handleClearCompleted}
              disabled={isClearingCompleted}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium text-apple-blue transition-colors hover:bg-apple-blue/10 disabled:opacity-60 dark:text-[#0A84FF] dark:hover:bg-[#0A84FF]/15"
            >
              {isClearingCompleted && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              )}
              Clear Completed
            </button>
          )}
        </div>
      </header>

      {/* Main workspace */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
        <div className="mx-auto max-w-3xl">
          {!activeList ? (
            <div className="rounded-2xl bg-apple-bg p-8 text-center dark:bg-[#1C1C1E] sm:p-12">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-apple-blue/10 text-apple-blue dark:bg-[#0A84FF]/15 dark:text-[#0A84FF]">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="text-[19px] font-semibold tracking-[-0.015em] text-apple-label dark:text-[#F5F5F7]">
                Create your first list
              </h2>
              <p className="mx-auto mt-1.5 max-w-sm text-[14px] text-apple-secondary dark:text-[#98989D]">
                Group tasks into clean, focused lists that stay synced across all your devices.
              </p>

              <form
                onSubmit={handleQuickListSubmit}
                className="mx-auto mt-6 flex max-w-sm flex-col gap-2.5 sm:flex-row"
              >
                <label htmlFor="first-list-name" className="sr-only">
                  First list name
                </label>
                <input
                  id="first-list-name"
                  type="text"
                  value={quickListName}
                  onChange={(e) => setQuickListName(e.target.value)}
                  disabled={isCreatingFirstList}
                  placeholder="e.g. Today"
                  className="flex-1 rounded-[10px] border border-black/[0.12] bg-white px-3.5 py-2.5 text-[15px] text-apple-label placeholder:text-apple-tertiary focus:border-apple-blue focus:outline-none focus:ring-2 focus:ring-apple-blue/20 dark:border-white/[0.12] dark:bg-[#2C2C2E] dark:text-[#F5F5F7] dark:placeholder:text-[#636366]"
                />
                <button
                  type="submit"
                  disabled={isCreatingFirstList}
                  className="inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-apple-blue px-4 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-apple-blue-hover focus:outline-none focus:ring-2 focus:ring-apple-blue focus:ring-offset-2 disabled:opacity-60 dark:bg-[#0A84FF]"
                >
                  {isCreatingFirstList ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  )}
                  New List
                </button>
              </form>
              {quickListError && (
                <p role="alert" className="mt-2.5 text-[12px] text-apple-red dark:text-[#FF453A]">
                  {quickListError}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              {/* Segmented control */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div
                  role="tablist"
                  aria-label="Filter tasks"
                  className="inline-grid w-full grid-cols-3 rounded-[10px] bg-apple-grouped p-0.5 dark:bg-[#1C1C1E] sm:w-auto sm:min-w-[260px]"
                >
                  {(
                    [
                      { key: "all", label: "All", count: tasks.length },
                      { key: "open", label: "Open", count: activeList.open_count },
                      { key: "completed", label: "Done", count: activeList.completed_count },
                    ] as const
                  ).map((tab) => {
                    const isSelected = filter === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => onChangeFilter(tab.key)}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-[8px] px-3 py-1.5 text-[13px] font-medium transition-all ${
                          isSelected
                            ? "bg-white text-apple-label shadow-[0_1px_3px_rgba(0,0,0,0.1)] dark:bg-[#2C2C2E] dark:text-[#F5F5F7]"
                            : "text-apple-secondary hover:text-apple-label dark:text-[#98989D] dark:hover:text-[#F5F5F7]"
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span className="text-[11px] text-apple-tertiary tabular-nums dark:text-[#636366]">
                          {tab.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Add task input + optional due date */}
              <form onSubmit={handleAddTask} className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-black/[0.1] bg-apple-bg/60 px-3.5 py-2 transition-colors focus-within:border-apple-blue focus-within:bg-white focus-within:ring-2 focus-within:ring-apple-blue/15 dark:border-white/[0.1] dark:bg-[#1C1C1E] dark:focus-within:border-[#0A84FF] dark:focus-within:bg-[#2C2C2E]">
                  <Plus
                    className="h-5 w-5 shrink-0 text-apple-blue dark:text-[#0A84FF]"
                    aria-hidden="true"
                  />
                  <label htmlFor="new-task-input" className="sr-only">
                    Add a new task to {activeList.name}
                  </label>
                  <input
                    id="new-task-input"
                    type="text"
                    maxLength={TASK_TEXT_MAX_LENGTH}
                    value={newTaskText}
                    onChange={(e) => {
                      setNewTaskText(e.target.value);
                      if (taskError) setTaskError(null);
                    }}
                    disabled={isAddingTask}
                    placeholder="New reminder..."
                    className="min-w-[160px] flex-1 bg-transparent py-1 text-[15px] text-apple-label placeholder:text-apple-tertiary focus:outline-none dark:text-[#F5F5F7] dark:placeholder:text-[#636366]"
                  />

                  <div className="flex items-center gap-2">
                    <label htmlFor="new-task-due-date" className="sr-only">
                      Due date (optional)
                    </label>
                    <input
                      id="new-task-due-date"
                      type="date"
                      value={newTaskDueDate}
                      onChange={(e) => setNewTaskDueDate(e.target.value)}
                      disabled={isAddingTask}
                      title="Optional due date"
                      className="rounded-lg border border-black/[0.1] bg-white px-2.5 py-1 text-[12px] text-apple-secondary focus:border-apple-blue focus:outline-none dark:border-white/[0.12] dark:bg-[#1C1C1E] dark:text-[#98989D]"
                    />

                    <button
                      type="submit"
                      disabled={isAddingTask}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-apple-blue px-3 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-apple-blue-hover focus:outline-none focus:ring-2 focus:ring-apple-blue disabled:opacity-60 dark:bg-[#0A84FF]"
                    >
                      {isAddingTask && (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      )}
                      Add
                    </button>
                  </div>
                </div>
                {taskError && (
                  <p role="alert" className="px-1 text-[12px] text-apple-red dark:text-[#FF453A]">
                    {taskError}
                  </p>
                )}
              </form>

              {/* Hairline-divided Apple-style task list */}
              {filteredTasks.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-[15px] font-medium text-apple-secondary dark:text-[#98989D]">
                    {tasks.length === 0
                      ? "No reminders yet"
                      : filter === "open"
                      ? "No open reminders"
                      : "No completed reminders"}
                  </p>
                  <p className="mt-1 text-[13px] text-apple-tertiary dark:text-[#636366]">
                    {tasks.length === 0
                      ? "Type above to add your first task to this list."
                      : filter === "open"
                      ? "Everything in this list is complete."
                      : "Check off a task to see it here."}
                  </p>
                </div>
              ) : (
                <ul
                  className="divide-y divide-black/[0.06] overflow-hidden rounded-2xl border border-black/[0.07] bg-white dark:divide-white/[0.08] dark:border-white/[0.08] dark:bg-[#1C1C1E]"
                  aria-label={`Tasks in ${activeList.name}`}
                >
                  {filteredTasks.map((task) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      onToggle={onToggleTask}
                      onEdit={onEditTask}
                      onDelete={onDeleteTask}
                    />
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
