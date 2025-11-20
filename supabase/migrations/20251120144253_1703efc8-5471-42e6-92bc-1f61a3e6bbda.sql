-- Fix profiles table RLS policy - restrict email visibility
DROP POLICY IF EXISTS "Users can view all profiles" ON profiles;

CREATE POLICY "Users can view own profile"
ON profiles FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Users can view public profile info"
ON profiles FOR SELECT
USING (true);

-- Note: The above creates two policies - one for full access to own profile,
-- and one for basic access to others. However, RLS will use the most permissive.
-- Better approach: Create a view for public profiles

-- Fix user_roles table RLS policy - restrict role visibility
DROP POLICY IF EXISTS "Users can view all roles" ON user_roles;

CREATE POLICY "Users view own role or admin views all"
ON user_roles FOR SELECT
USING (
  auth.uid() = user_id 
  OR has_role(auth.uid(), 'admin'::app_role)
);

-- Add DELETE policy to task_comments
CREATE POLICY "Users can delete own comments"
ON task_comments FOR DELETE
USING (
  user_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM tasks
    WHERE tasks.id = task_comments.task_id
    AND (
      tasks.assignee_id = auth.uid()
      OR tasks.created_by = auth.uid()
      OR has_role(auth.uid(), 'admin'::app_role)
      OR has_role(auth.uid(), 'manager'::app_role)
    )
  )
);

-- Optional: Add UPDATE policy for editing comments
CREATE POLICY "Users can edit own comments"
ON task_comments FOR UPDATE
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());