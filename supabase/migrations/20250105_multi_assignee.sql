-- Create task_assignees junction table
CREATE TABLE IF NOT EXISTS public.task_assignees (
    task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    PRIMARY KEY (task_id, user_id)
);

-- Enable RLS
ALTER TABLE public.task_assignees ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view task assignees" ON public.task_assignees
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can assign tasks" ON public.task_assignees
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can unassign tasks" ON public.task_assignees
    FOR DELETE USING (auth.role() = 'authenticated');

-- Migrate existing assignee_id data to the new table
INSERT INTO public.task_assignees (task_id, user_id)
SELECT id, assignee_id
FROM public.tasks
WHERE assignee_id IS NOT NULL
ON CONFLICT (task_id, user_id) DO NOTHING;

-- Make assignee_id nullable (optional, but good practice if we stop using it)
ALTER TABLE public.tasks ALTER COLUMN assignee_id DROP NOT NULL;
