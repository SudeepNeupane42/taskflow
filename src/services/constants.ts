/**
 * Constants for database queries to avoid duplication
 */

export const TASK_SELECT_QUERY = `
  *,
  assignee:profiles!tasks_assignee_id_fkey(name, email, avatar),
  creator:profiles!tasks_created_by_fkey(name, email),
  subtasks(*),
  task_comments(id, content, created_at, user_id, profiles(name)),
  task_attachments(*)
` as const;

export const USER_WITH_ROLE_QUERY = `
  *,
  user_roles(role)
` as const;
