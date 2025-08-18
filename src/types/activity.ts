export interface ActivityLog {
  id: string;
  type: ActivityType;
  description: string;
  entityId: string;
  entityType: 'task' | 'user' | 'system';
  userId: string;
  userName: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

export type ActivityType = 
  | 'task_created'
  | 'task_updated' 
  | 'task_completed'
  | 'task_assigned'
  | 'task_commented'
  | 'task_attachment_added'
  | 'user_created'
  | 'user_updated'
  | 'user_role_changed'
  | 'login'
  | 'logout';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  userId: string;
  isRead: boolean;
  priority: 'low' | 'medium' | 'high';
  actionUrl?: string;
  createdAt: Date;
  readAt?: Date;
}

export type NotificationType = 
  | 'task_assigned'
  | 'task_due_soon'
  | 'task_overdue'
  | 'task_completed'
  | 'task_comment'
  | 'system_announcement'
  | 'deadline_reminder';