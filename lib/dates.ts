/**
 * Returns today's local date as YYYY-MM-DD so date comparisons match the user's calendar day.
 */
export function getLocalTodayIso(referenceDate: Date = new Date()): string {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, "0");
  const day = String(referenceDate.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isTaskOverdue(
  dueDate: string | null,
  completed: boolean,
  todayIso: string = getLocalTodayIso()
): boolean {
  if (!dueDate || completed) return false;
  return dueDate < todayIso;
}

export function formatDueDateLabel(
  dueDate: string,
  referenceDate: Date = new Date()
): string {
  const todayIso = getLocalTodayIso(referenceDate);
  if (dueDate === todayIso) return "Today";

  const tomorrow = new Date(referenceDate);
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (dueDate === getLocalTodayIso(tomorrow)) return "Tomorrow";

  const yesterday = new Date(referenceDate);
  yesterday.setDate(yesterday.getDate() - 1);
  if (dueDate === getLocalTodayIso(yesterday)) return "Yesterday";

  const [year, month, day] = dueDate.split("-").map(Number);
  if (!year || !month || !day) return dueDate;

  const parsed = new Date(year, month - 1, day);
  const sameYear = year === referenceDate.getFullYear();

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
  });
}
