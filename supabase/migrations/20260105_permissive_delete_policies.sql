-- Migration: Permissive DELETE policies + Default column values
-- Anyone with Supabase project access can delete rows
-- IDs and timestamps are auto-generated for easier inserts

-- ============================================================================
-- PERMISSIVE DELETE POLICIES
-- ============================================================================

-- TASKS TABLE
DROP POLICY IF EXISTS "Anyone can delete tasks" ON tasks;
DROP POLICY IF EXISTS "Admins can delete tasks" ON tasks;
CREATE POLICY "Anyone can delete tasks" ON tasks
  FOR DELETE TO authenticated
  USING (true);

-- SUBTASKS TABLE
DROP POLICY IF EXISTS "Anyone can delete subtasks" ON subtasks;
DROP POLICY IF EXISTS "Admins can delete subtasks" ON subtasks;
CREATE POLICY "Anyone can delete subtasks" ON subtasks
  FOR DELETE TO authenticated
  USING (true);

-- TASK_COMMENTS TABLE
DROP POLICY IF EXISTS "Anyone can delete task_comments" ON task_comments;
DROP POLICY IF EXISTS "Admins can delete task_comments" ON task_comments;
CREATE POLICY "Anyone can delete task_comments" ON task_comments
  FOR DELETE TO authenticated
  USING (true);

-- TASK_ATTACHMENTS TABLE
DROP POLICY IF EXISTS "Anyone can delete task_attachments" ON task_attachments;
DROP POLICY IF EXISTS "Admins can delete task_attachments" ON task_attachments;
CREATE POLICY "Anyone can delete task_attachments" ON task_attachments
  FOR DELETE TO authenticated
  USING (true);

-- TASK_ASSIGNEES TABLE
DROP POLICY IF EXISTS "Anyone can delete task_assignees" ON task_assignees;
DROP POLICY IF EXISTS "Admins can delete task_assignees" ON task_assignees;
CREATE POLICY "Anyone can delete task_assignees" ON task_assignees
  FOR DELETE TO authenticated
  USING (true);

-- PROFILES TABLE
DROP POLICY IF EXISTS "Anyone can delete profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can delete profiles" ON profiles;
CREATE POLICY "Anyone can delete profiles" ON profiles
  FOR DELETE TO authenticated
  USING (true);

-- USER_ROLES TABLE
DROP POLICY IF EXISTS "Anyone can delete user_roles" ON user_roles;
DROP POLICY IF EXISTS "Admins can delete user_roles" ON user_roles;
CREATE POLICY "Anyone can delete user_roles" ON user_roles
  FOR DELETE TO authenticated
  USING (true);

-- NOTIFICATIONS TABLE
DROP POLICY IF EXISTS "Anyone can delete notifications" ON notifications;
DROP POLICY IF EXISTS "Admins can delete notifications" ON notifications;
CREATE POLICY "Anyone can delete notifications" ON notifications
  FOR DELETE TO authenticated
  USING (true);

-- Dynamic tables (if exist)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'performance_evaluations') THEN
    EXECUTE 'DROP POLICY IF EXISTS "Anyone can delete performance_evaluations" ON performance_evaluations';
    EXECUTE 'DROP POLICY IF EXISTS "Admins can delete performance_evaluations" ON performance_evaluations';
    EXECUTE 'CREATE POLICY "Anyone can delete performance_evaluations" ON performance_evaluations FOR DELETE TO authenticated USING (true)';
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'activity_logs') THEN
    EXECUTE 'DROP POLICY IF EXISTS "Anyone can delete activity_logs" ON activity_logs';
    EXECUTE 'DROP POLICY IF EXISTS "Admins can delete activity_logs" ON activity_logs';
    EXECUTE 'CREATE POLICY "Anyone can delete activity_logs" ON activity_logs FOR DELETE TO authenticated USING (true)';
  END IF;
END $$;


-- ============================================================================
-- DEFAULT VALUES FOR EASIER INSERTS
-- Auto-generate UUIDs and timestamps so you don't have to specify them
-- ============================================================================

-- TASKS: Default ID and timestamps
ALTER TABLE tasks 
  ALTER COLUMN id SET DEFAULT gen_random_uuid(),
  ALTER COLUMN created_at SET DEFAULT now(),
  ALTER COLUMN updated_at SET DEFAULT now();

-- SUBTASKS: Default ID
ALTER TABLE subtasks 
  ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- TASK_COMMENTS: Default ID and timestamp
ALTER TABLE task_comments 
  ALTER COLUMN id SET DEFAULT gen_random_uuid(),
  ALTER COLUMN created_at SET DEFAULT now();

-- TASK_ATTACHMENTS: Default ID and timestamp  
ALTER TABLE task_attachments 
  ALTER COLUMN id SET DEFAULT gen_random_uuid(),
  ALTER COLUMN uploaded_at SET DEFAULT now();

-- TASK_ASSIGNEES: Default ID (if has id column)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'task_assignees' AND column_name = 'id'
  ) THEN
    EXECUTE 'ALTER TABLE task_assignees ALTER COLUMN id SET DEFAULT gen_random_uuid()';
  END IF;
END $$;

-- PROFILES: NO default ID - it must match auth.users (foreign key constraint)
-- Profile IDs are automatically set when a user signs up via trigger

-- USER_ROLES: Default ID
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_roles' AND column_name = 'id'
  ) THEN
    EXECUTE 'ALTER TABLE user_roles ALTER COLUMN id SET DEFAULT gen_random_uuid()';
  END IF;
END $$;

-- NOTIFICATIONS: Default ID and timestamp
ALTER TABLE notifications 
  ALTER COLUMN id SET DEFAULT gen_random_uuid(),
  ALTER COLUMN created_at SET DEFAULT now();

-- Performance evaluations (if exists)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'performance_evaluations') THEN
    EXECUTE 'ALTER TABLE performance_evaluations ALTER COLUMN id SET DEFAULT gen_random_uuid()';
    IF EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_name = 'performance_evaluations' AND column_name = 'created_at'
    ) THEN
      EXECUTE 'ALTER TABLE performance_evaluations ALTER COLUMN created_at SET DEFAULT now()';
    END IF;
  END IF;
END $$;


-- ============================================================================
-- ALSO ADD PERMISSIVE INSERT POLICIES FOR EASIER DATA ENTRY
-- ============================================================================

-- TASKS
DROP POLICY IF EXISTS "Anyone can insert tasks" ON tasks;
CREATE POLICY "Anyone can insert tasks" ON tasks
  FOR INSERT TO authenticated
  WITH CHECK (true);

-- SUBTASKS
DROP POLICY IF EXISTS "Anyone can insert subtasks" ON subtasks;
CREATE POLICY "Anyone can insert subtasks" ON subtasks
  FOR INSERT TO authenticated
  WITH CHECK (true);

-- TASK_COMMENTS
DROP POLICY IF EXISTS "Anyone can insert task_comments" ON task_comments;
CREATE POLICY "Anyone can insert task_comments" ON task_comments
  FOR INSERT TO authenticated
  WITH CHECK (true);

-- TASK_ATTACHMENTS
DROP POLICY IF EXISTS "Anyone can insert task_attachments" ON task_attachments;
CREATE POLICY "Anyone can insert task_attachments" ON task_attachments
  FOR INSERT TO authenticated
  WITH CHECK (true);

-- TASK_ASSIGNEES
DROP POLICY IF EXISTS "Anyone can insert task_assignees" ON task_assignees;
CREATE POLICY "Anyone can insert task_assignees" ON task_assignees
  FOR INSERT TO authenticated
  WITH CHECK (true);

-- USER_ROLES
DROP POLICY IF EXISTS "Anyone can insert user_roles" ON user_roles;
CREATE POLICY "Anyone can insert user_roles" ON user_roles
  FOR INSERT TO authenticated
  WITH CHECK (true);

-- NOTIFICATIONS
DROP POLICY IF EXISTS "Anyone can insert notifications" ON notifications;
CREATE POLICY "Anyone can insert notifications" ON notifications
  FOR INSERT TO authenticated
  WITH CHECK (true);
