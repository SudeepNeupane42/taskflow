-- Fix the profiles policy - remove the overly permissive one
DROP POLICY IF EXISTS "Users can view public profile info" ON profiles;

-- Keep only the policy that allows users to view their own profile
-- For viewing other users (like in task assignments), we'll show only name and avatar
-- This is already handled by the existing policy structure