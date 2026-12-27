export const LIST_NAME_MAX_LENGTH = 100;
export const TASK_TEXT_MAX_LENGTH = 500;
export const PASSWORD_MIN_LENGTH = 8;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) {
    return "Email address is required.";
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return "Please enter a valid email address.";
  }
  return null;
}

export function validatePassword(password: string, isSignup = false): string | null {
  if (!password) {
    return "Password is required.";
  }
  if (isSignup && password.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters long.`;
  }
  return null;
}

export function validateListName(name: string): { value: string; error: string | null } {
  const trimmed = name.trim();
  if (!trimmed) {
    return { value: "", error: "List name cannot be empty." };
  }
  if (trimmed.length > LIST_NAME_MAX_LENGTH) {
    return {
      value: trimmed,
      error: `List name must be ${LIST_NAME_MAX_LENGTH} characters or fewer.`,
    };
  }
  return { value: trimmed, error: null };
}

export function validateTaskText(text: string): { value: string; error: string | null } {
  const trimmed = text.trim();
  if (!trimmed) {
    return { value: "", error: "Task description cannot be empty." };
  }
  if (trimmed.length > TASK_TEXT_MAX_LENGTH) {
    return {
      value: trimmed,
      error: `Task description must be ${TASK_TEXT_MAX_LENGTH} characters or fewer.`,
    };
  }
  return { value: trimmed, error: null };
}

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function normalizeDueDate(dueDate?: string | null): string | null {
  if (!dueDate) return null;
  const trimmed = dueDate.trim();
  if (!trimmed) return null;
  return ISO_DATE_REGEX.test(trimmed) ? trimmed : null;
}

