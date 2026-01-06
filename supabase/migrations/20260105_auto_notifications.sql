-- Automatic Notification Triggers
-- This migration creates database triggers to automatically create notifications for task events

-- Function: Create notification for task assignment
CREATE OR REPLACE FUNCTION public.notify_task_assigned()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  creator_name TEXT;
  task_title TEXT;
BEGIN
  -- Only trigger on INSERT or when assignee changes
  IF TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND OLD.assignee_id IS DISTINCT FROM NEW.assignee_id) THEN
    -- Don't notify if assigning to self
    IF NEW.assignee_id != NEW.created_by THEN
      -- Get creator name
      SELECT name INTO creator_name FROM public.profiles WHERE id = NEW.created_by;
      
      -- Create notification for the assignee
      INSERT INTO public.notifications (user_id, type, title, message, link, read)
      VALUES (
        NEW.assignee_id,
        'task_assigned',
        'New Task Assigned',
        'You have been assigned to "' || NEW.title || '" by ' || COALESCE(creator_name, 'a team member'),
        '/tasks/' || NEW.id,
        false
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Function: Create notification for task completion
CREATE OR REPLACE FUNCTION public.notify_task_completed()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  assignee_name TEXT;
BEGIN
  -- Only trigger when status changes to 'completed'
  IF TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status AND NEW.status = 'completed' THEN
    -- Don't notify if creator completed their own task
    IF NEW.created_by != NEW.assignee_id THEN
      -- Get assignee name
      SELECT name INTO assignee_name FROM public.profiles WHERE id = NEW.assignee_id;
      
      -- Notify task creator
      INSERT INTO public.notifications (user_id, type, title, message, link, read)
      VALUES (
        NEW.created_by,
        'task_completed',
        'Task Completed',
        '"' || NEW.title || '" has been completed by ' || COALESCE(assignee_name, 'the assignee'),
        '/tasks/' || NEW.id,
        false
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Function: Create notification for task updates (priority, deadline, description)
CREATE OR REPLACE FUNCTION public.notify_task_updated()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  updater_id UUID;
  changes TEXT := '';
BEGIN
  -- Get the current user (updater)
  updater_id := auth.uid();
  
  -- Only notify assignee if they didn't make the update themselves
  IF updater_id IS DISTINCT FROM NEW.assignee_id THEN
    -- Check what changed
    IF OLD.priority IS DISTINCT FROM NEW.priority THEN
      changes := changes || 'priority changed to ' || NEW.priority || ', ';
    END IF;
    
    IF OLD.deadline IS DISTINCT FROM NEW.deadline THEN
      changes := changes || 'deadline updated, ';
    END IF;
    
    IF OLD.description IS DISTINCT FROM NEW.description THEN
      changes := changes || 'description updated, ';
    END IF;
    
    -- Only create notification if there are relevant changes
    IF length(changes) > 0 THEN
      -- Remove trailing comma and space
      changes := rtrim(changes, ', ');
      
      INSERT INTO public.notifications (user_id, type, title, message, link, read)
      VALUES (
        NEW.assignee_id,
        'task_updated',
        'Task Updated',
        '"' || NEW.title || '" has been updated: ' || changes,
        '/tasks/' || NEW.id,
        false
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Function: Create notification for new comments
CREATE OR REPLACE FUNCTION public.notify_comment_added()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  commenter_name TEXT;
  task_record RECORD;
  notify_user_id UUID;
BEGIN
  -- Get commenter name
  SELECT name INTO commenter_name FROM public.profiles WHERE id = NEW.user_id;
  
  -- Get task details
  SELECT id, title, assignee_id, created_by INTO task_record 
  FROM public.tasks WHERE id = NEW.task_id;
  
  -- Notify task assignee (if they didn't make the comment)
  IF task_record.assignee_id IS DISTINCT FROM NEW.user_id THEN
    INSERT INTO public.notifications (user_id, type, title, message, link, read)
    VALUES (
      task_record.assignee_id,
      'comment_added',
      'New Comment',
      COALESCE(commenter_name, 'Someone') || ' commented on "' || task_record.title || '"',
      '/tasks/' || task_record.id,
      false
    );
  END IF;
  
  -- Notify task creator (if they didn't make the comment and are different from assignee)
  IF task_record.created_by IS DISTINCT FROM NEW.user_id 
     AND task_record.created_by IS DISTINCT FROM task_record.assignee_id THEN
    INSERT INTO public.notifications (user_id, type, title, message, link, read)
    VALUES (
      task_record.created_by,
      'comment_added',
      'New Comment',
      COALESCE(commenter_name, 'Someone') || ' commented on "' || task_record.title || '"',
      '/tasks/' || task_record.id,
      false
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create triggers

-- Trigger for task assignment (on INSERT and UPDATE)
DROP TRIGGER IF EXISTS trigger_notify_task_assigned ON public.tasks;
CREATE TRIGGER trigger_notify_task_assigned
  AFTER INSERT OR UPDATE OF assignee_id ON public.tasks
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_task_assigned();

-- Trigger for task completion (on UPDATE)
DROP TRIGGER IF EXISTS trigger_notify_task_completed ON public.tasks;
CREATE TRIGGER trigger_notify_task_completed
  AFTER UPDATE OF status ON public.tasks
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_task_completed();

-- Trigger for task updates (on UPDATE)
DROP TRIGGER IF EXISTS trigger_notify_task_updated ON public.tasks;
CREATE TRIGGER trigger_notify_task_updated
  AFTER UPDATE OF priority, deadline, description ON public.tasks
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_task_updated();

-- Trigger for new comments (on INSERT)
DROP TRIGGER IF EXISTS trigger_notify_comment_added ON public.task_comments;
CREATE TRIGGER trigger_notify_comment_added
  AFTER INSERT ON public.task_comments
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_comment_added();
