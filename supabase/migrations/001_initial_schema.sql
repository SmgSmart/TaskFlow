-- TaskFlow Initial Database Schema & Row Level Security Policies
-- Run this migration in the Supabase SQL Editor or via Supabase CLI (`supabase db push`).

-- Enable pgcrypto for gen_random_uuid() if not already enabled
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. Tables
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.lists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  -- Prevent empty or overly long list names at the database layer
  CONSTRAINT lists_name_not_empty CHECK (char_length(trim(name)) BETWEEN 1 AND 100)
);

CREATE TABLE IF NOT EXISTS public.tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id uuid NOT NULL REFERENCES public.lists(id) ON DELETE CASCADE,
  text text NOT NULL,
  completed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  -- Prevent empty or overly long task descriptions at the database layer
  CONSTRAINT tasks_text_not_empty CHECK (char_length(trim(text)) BETWEEN 1 AND 500)
);

-- ============================================================================
-- 2. Indexes
-- ============================================================================

-- Speeds up fetching all lists for the authenticated user
CREATE INDEX IF NOT EXISTS idx_lists_user_id ON public.lists(user_id);

-- Speeds up fetching tasks within a list and filtering open/completed counts
CREATE INDEX IF NOT EXISTS idx_tasks_list_id ON public.tasks(list_id);
CREATE INDEX IF NOT EXISTS idx_tasks_list_completed ON public.tasks(list_id, completed);

-- ============================================================================
-- 3. Updated-at Trigger
-- ============================================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_lists_updated_at ON public.lists;
CREATE TRIGGER trg_lists_updated_at
  BEFORE UPDATE ON public.lists
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_tasks_updated_at ON public.tasks;
CREATE TRIGGER trg_tasks_updated_at
  BEFORE UPDATE ON public.tasks
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- 4. Row Level Security (RLS)
-- ============================================================================
-- Security invariant:
--   Every user can only read, create, update, and delete their own lists.
--   Task access is always derived from ownership of the parent list.
--   Direct API requests or URL manipulation cannot bypass these policies.

ALTER TABLE public.lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- Lists policies
DROP POLICY IF EXISTS "lists_select_own" ON public.lists;
CREATE POLICY "lists_select_own"
  ON public.lists
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "lists_insert_own" ON public.lists;
CREATE POLICY "lists_insert_own"
  ON public.lists
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "lists_update_own" ON public.lists;
CREATE POLICY "lists_update_own"
  ON public.lists
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "lists_delete_own" ON public.lists;
CREATE POLICY "lists_delete_own"
  ON public.lists
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Tasks policies (ownership enforced via parent lists table)
DROP POLICY IF EXISTS "tasks_select_own" ON public.tasks;
CREATE POLICY "tasks_select_own"
  ON public.tasks
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.lists
      WHERE lists.id = tasks.list_id
        AND lists.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "tasks_insert_own" ON public.tasks;
CREATE POLICY "tasks_insert_own"
  ON public.tasks
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.lists
      WHERE lists.id = tasks.list_id
        AND lists.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "tasks_update_own" ON public.tasks;
CREATE POLICY "tasks_update_own"
  ON public.tasks
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.lists
      WHERE lists.id = tasks.list_id
        AND lists.user_id = auth.uid()
    )
  )
  WITH CHECK (
    -- WITH CHECK prevents reassigning a task's list_id to another user's list
    EXISTS (
      SELECT 1
      FROM public.lists
      WHERE lists.id = tasks.list_id
        AND lists.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "tasks_delete_own" ON public.tasks;
CREATE POLICY "tasks_delete_own"
  ON public.tasks
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.lists
      WHERE lists.id = tasks.list_id
        AND lists.user_id = auth.uid()
    )
  );
