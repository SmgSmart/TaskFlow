-- Add optional due_date column to tasks for due date tracking and overdue highlighting.
-- Run this in the Supabase SQL Editor if you already ran 001_initial_schema.sql.

ALTER TABLE public.tasks
  ADD COLUMN IF NOT EXISTS due_date date;

CREATE INDEX IF NOT EXISTS idx_tasks_list_due_date
  ON public.tasks(list_id, due_date);
