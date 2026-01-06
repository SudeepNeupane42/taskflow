-- Migration: Admin function to delete users from auth.users
-- This creates an RPC function that can delete users from the auth schema
-- Updated to handle all foreign key constraints properly

-- ============================================================================
-- Delete user function (handles all FK constraints)
-- ============================================================================
CREATE OR REPLACE FUNCTION delete_user_completely(target_user_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  replacement_user_id UUID;
BEGIN
  -- Check if current user is admin
  IF NOT EXISTS (
    SELECT 1 FROM user_roles 
    WHERE user_id = auth.uid() 
    AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Only administrators can delete users';
  END IF;

  -- Prevent self-deletion
  IF target_user_id = auth.uid() THEN
    RAISE EXCEPTION 'Cannot delete your own account';
  END IF;

  -- Find a replacement user for reassigning tasks (another admin or any user)
  SELECT user_id INTO replacement_user_id 
  FROM user_roles 
  WHERE role = 'admin' AND user_id != target_user_id 
  LIMIT 1;
  
  IF replacement_user_id IS NULL THEN
    SELECT id INTO replacement_user_id 
    FROM profiles 
    WHERE id != target_user_id 
    LIMIT 1;
  END IF;

  -- Delete from review_cycles (created_by FK)
  DELETE FROM review_cycles WHERE created_by = target_user_id;

  -- Delete from task_assignees
  DELETE FROM task_assignees WHERE user_id = target_user_id;
  
  -- Nullify assignee on tasks (nullable column)
  UPDATE tasks SET assignee_id = NULL WHERE assignee_id = target_user_id;
  
  -- Reassign tasks created by this user (NOT NULL constraint)
  IF replacement_user_id IS NOT NULL THEN
    UPDATE tasks SET created_by = replacement_user_id WHERE created_by = target_user_id;
  ELSE
    -- No replacement user, delete the tasks
    DELETE FROM tasks WHERE created_by = target_user_id;
  END IF;
  
  -- Delete task comments by this user
  DELETE FROM task_comments WHERE user_id = target_user_id;
  
  -- Delete notifications for this user
  DELETE FROM notifications WHERE user_id = target_user_id;
  
  -- Delete user role
  DELETE FROM user_roles WHERE user_id = target_user_id;
  
  -- Delete profile
  DELETE FROM profiles WHERE id = target_user_id;
  
  -- Finally delete from auth.users (if exists - handles orphan profiles)
  DELETE FROM auth.users WHERE id = target_user_id;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION delete_user_completely(UUID) TO authenticated;
