-- Migration: Fix All Foreign Key Relationships
-- This migration updates foreign keys that currently point to auth.users(id)
-- to point to public.profiles(id) instead. This enables PostgREST to
-- automatically detect and use these relationships for joins in the public schema.

BEGIN;

-- 1. Table: tasks
ALTER TABLE public.tasks 
  DROP CONSTRAINT IF EXISTS tasks_assignee_id_fkey,
  DROP CONSTRAINT IF EXISTS tasks_created_by_fkey;

ALTER TABLE public.tasks
  ADD CONSTRAINT tasks_assignee_id_fkey 
    FOREIGN KEY (assignee_id) REFERENCES public.profiles(id) ON DELETE CASCADE,
  ADD CONSTRAINT tasks_created_by_fkey 
    FOREIGN KEY (created_by) REFERENCES public.profiles(id) ON DELETE CASCADE;

-- 2. Table: user_roles
ALTER TABLE public.user_roles
  DROP CONSTRAINT IF EXISTS user_roles_user_id_fkey;

ALTER TABLE public.user_roles
  ADD CONSTRAINT user_roles_user_id_fkey 
    FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

-- 3. Table: task_comments
ALTER TABLE public.task_comments
  DROP CONSTRAINT IF EXISTS task_comments_user_id_fkey;

ALTER TABLE public.task_comments
  ADD CONSTRAINT task_comments_user_id_fkey 
    FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

-- 4. Table: task_attachments
ALTER TABLE public.task_attachments
  DROP CONSTRAINT IF EXISTS task_attachments_uploaded_by_fkey;

ALTER TABLE public.task_attachments
  ADD CONSTRAINT task_attachments_uploaded_by_fkey 
    FOREIGN KEY (uploaded_by) REFERENCES public.profiles(id) ON DELETE CASCADE;

-- 5. Table: activity_logs
ALTER TABLE public.activity_logs
  DROP CONSTRAINT IF EXISTS activity_logs_user_id_fkey;

ALTER TABLE public.activity_logs
  ADD CONSTRAINT activity_logs_user_id_fkey 
    FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

-- 6. Table: notifications
ALTER TABLE public.notifications
  DROP CONSTRAINT IF EXISTS notifications_user_id_fkey;

ALTER TABLE public.notifications
  ADD CONSTRAINT notifications_user_id_fkey 
    FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

-- 7. Table: objectives
ALTER TABLE public.objectives
  DROP CONSTRAINT IF EXISTS objectives_owner_id_fkey;

ALTER TABLE public.objectives
  ADD CONSTRAINT objectives_owner_id_fkey 
    FOREIGN KEY (owner_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

-- 8. Table: goal_updates
ALTER TABLE public.goal_updates
  DROP CONSTRAINT IF EXISTS goal_updates_updated_by_fkey;

ALTER TABLE public.goal_updates
  ADD CONSTRAINT goal_updates_updated_by_fkey 
    FOREIGN KEY (updated_by) REFERENCES public.profiles(id);

-- 9. Table: review_cycles
ALTER TABLE public.review_cycles
  DROP CONSTRAINT IF EXISTS review_cycles_created_by_fkey;

ALTER TABLE public.review_cycles
  ADD CONSTRAINT review_cycles_created_by_fkey 
    FOREIGN KEY (created_by) REFERENCES public.profiles(id);

-- 10. Table: performance_reviews
ALTER TABLE public.performance_reviews
  DROP CONSTRAINT IF EXISTS performance_reviews_employee_id_fkey,
  DROP CONSTRAINT IF EXISTS performance_reviews_reviewer_id_fkey;

ALTER TABLE public.performance_reviews
  ADD CONSTRAINT performance_reviews_employee_id_fkey 
    FOREIGN KEY (employee_id) REFERENCES public.profiles(id) ON DELETE CASCADE,
  ADD CONSTRAINT performance_reviews_reviewer_id_fkey 
    FOREIGN KEY (reviewer_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

-- 11. Table: feedback_requests
ALTER TABLE public.feedback_requests
  DROP CONSTRAINT IF EXISTS feedback_requests_requestor_id_fkey,
  DROP CONSTRAINT IF EXISTS feedback_requests_respondent_id_fkey;

ALTER TABLE public.feedback_requests
  ADD CONSTRAINT feedback_requests_requestor_id_fkey 
    FOREIGN KEY (requestor_id) REFERENCES public.profiles(id) ON DELETE CASCADE,
  ADD CONSTRAINT feedback_requests_respondent_id_fkey 
    FOREIGN KEY (respondent_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

-- 12. Table: employee_kpis
ALTER TABLE public.employee_kpis
  DROP CONSTRAINT IF EXISTS employee_kpis_employee_id_fkey;

ALTER TABLE public.employee_kpis
  ADD CONSTRAINT employee_kpis_employee_id_fkey 
    FOREIGN KEY (employee_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

-- 13. Table: employee_competencies
ALTER TABLE public.employee_competencies
  DROP CONSTRAINT IF EXISTS employee_competencies_employee_id_fkey,
  DROP CONSTRAINT IF EXISTS employee_competencies_assessed_by_fkey;

ALTER TABLE public.employee_competencies
  ADD CONSTRAINT employee_competencies_employee_id_fkey 
    FOREIGN KEY (employee_id) REFERENCES public.profiles(id) ON DELETE CASCADE,
  ADD CONSTRAINT employee_competencies_assessed_by_fkey 
    FOREIGN KEY (assessed_by) REFERENCES public.profiles(id);

COMMIT;
