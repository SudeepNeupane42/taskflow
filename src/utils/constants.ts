// Application constants
export const APP_NAME = 'TaskFlow Pro';

export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
  TASKS: '/tasks',
  CREATE_TASK: '/tasks/new',
  MY_TASKS: '/my-tasks',
  USERS: '/users',
  CREATE_USER: '/users/new',
  TEAM: '/team',
  PROFILE: '/profile',
  REPORTS: '/reports',
  NOTIFICATIONS: '/notifications',
  ACTIVITY: '/activity',
} as const;

export const USER_ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager', 
  EMPLOYEE: 'employee',
} as const;

export const TASK_STATUS = {
  TODO: 'todo',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
} as const;

export const TASK_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
} as const;

export const NOTIFICATION_TYPES = {
  TASK_ASSIGNED: 'task_assigned',
  TASK_COMPLETED: 'task_completed', 
  TASK_OVERDUE: 'task_overdue',
  TASK_UPDATED: 'task_updated',
  TEAM_UPDATE: 'team_update',
} as const;

export const LOCAL_STORAGE_KEYS = {
  AUTH_TOKEN: 'taskflow_auth_token',
  USER_PREFERENCES: 'taskflow_user_preferences',
  THEME: 'taskflow_theme',
} as const;