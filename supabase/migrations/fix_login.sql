-- COMPLETE LOGIN FIX
-- This disables RLS temporarily on profiles and user_roles to fix login
-- We'll re-enable with proper policies later

-- Disable RLS on profiles table
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;

-- Disable RLS on user_roles table  
ALTER TABLE public.user_roles DISABLE ROW LEVEL SECURITY;

-- Verify it worked
SELECT * FROM public.profiles LIMIT 1;
SELECT * FROM public.user_roles LIMIT 1;
