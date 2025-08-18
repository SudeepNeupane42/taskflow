import { ActivityLog, Notification } from '@/types/activity';
import { mockUsers } from './mockData';

export const mockActivityLogs: ActivityLog[] = [
  {
    id: 'a1',
    type: 'task_created',
    description: 'Created task "Implement User Authentication"',
    entityId: '1',
    entityType: 'task',
    userId: '2',
    userName: 'Sarah Manager',
    createdAt: new Date('2024-12-10T09:00:00'),
  },
  {
    id: 'a2',
    type: 'task_assigned',
    description: 'Assigned task "Implement User Authentication" to Mike Employee',
    entityId: '1',
    entityType: 'task',
    userId: '2',
    userName: 'Sarah Manager',
    metadata: { assignedTo: 'Mike Employee' },
    createdAt: new Date('2024-12-10T09:15:00'),
  },
  {
    id: 'a3',
    type: 'task_commented',
    description: 'Added comment to "Implement User Authentication"',
    entityId: '1',
    entityType: 'task',
    userId: '2',
    userName: 'Sarah Manager',
    createdAt: new Date('2024-12-14T14:30:00'),
  },
  {
    id: 'a4',
    type: 'task_completed',
    description: 'Completed task "Design System Implementation"',
    entityId: '2',
    entityType: 'task',
    userId: '5',
    userName: 'Tom Designer',
    createdAt: new Date('2024-12-18T16:45:00'),
  },
  {
    id: 'a5',
    type: 'user_created',
    description: 'Created new user account for Anna Developer',
    entityId: '4',
    entityType: 'user',
    userId: '1',
    userName: 'John Admin',
    createdAt: new Date('2024-12-05T11:20:00'),
  },
  {
    id: 'a6',
    type: 'task_updated',
    description: 'Updated task priority for "Database Migration"',
    entityId: '3',
    entityType: 'task',
    userId: '2',
    userName: 'Sarah Manager',
    metadata: { oldPriority: 'medium', newPriority: 'high' },
    createdAt: new Date('2024-12-16T10:15:00'),
  },
  {
    id: 'a7',
    type: 'login',
    description: 'User logged into the system',
    entityId: '3',
    entityType: 'user',
    userId: '3',
    userName: 'Mike Employee',
    createdAt: new Date('2024-12-18T08:30:00'),
  },
];

export const mockNotifications: Notification[] = [
  {
    id: 'n1',
    type: 'task_assigned',
    title: 'New Task Assigned',
    message: 'You have been assigned to "Implement User Authentication"',
    userId: '3',
    isRead: false,
    priority: 'high',
    actionUrl: '/tasks/1',
    createdAt: new Date('2024-12-10T09:15:00'),
  },
  {
    id: 'n2',
    type: 'task_due_soon',
    title: 'Task Due Tomorrow',
    message: 'Task "Design System Implementation" is due tomorrow',
    userId: '5',
    isRead: true,
    priority: 'medium',
    actionUrl: '/tasks/2',
    createdAt: new Date('2024-12-19T09:00:00'),
    readAt: new Date('2024-12-19T09:30:00'),
  },
  {
    id: 'n3',
    type: 'task_overdue',
    title: 'Overdue Task',
    message: 'Task "API Documentation" is now overdue',
    userId: '3',
    isRead: false,
    priority: 'high',
    actionUrl: '/tasks/4',
    createdAt: new Date('2024-12-17T00:00:00'),
  },
  {
    id: 'n4',
    type: 'task_comment',
    title: 'New Comment',
    message: 'Sarah Manager commented on your task "Implement User Authentication"',
    userId: '3',
    isRead: true,
    priority: 'low',
    actionUrl: '/tasks/1',
    createdAt: new Date('2024-12-14T14:30:00'),
    readAt: new Date('2024-12-14T15:00:00'),
  },
  {
    id: 'n5',
    type: 'system_announcement',
    title: 'System Maintenance',
    message: 'Scheduled maintenance will occur this weekend from 2-4 AM',
    userId: '1',
    isRead: false,
    priority: 'medium',
    createdAt: new Date('2024-12-15T12:00:00'),
  },
  {
    id: 'n6',
    type: 'deadline_reminder',
    title: 'Deadline Reminder',
    message: 'Don\'t forget: "Database Migration" is due in 3 days',
    userId: '4',
    isRead: false,
    priority: 'medium',
    actionUrl: '/tasks/3',
    createdAt: new Date('2024-12-17T10:00:00'),
  },
  {
    id: 'n7',
    type: 'task_completed',
    title: 'Task Completed',
    message: 'Tom Designer completed "Performance Optimization"',
    userId: '2',
    isRead: true,
    priority: 'low',
    actionUrl: '/tasks/6',
    createdAt: new Date('2024-12-20T16:45:00'),
    readAt: new Date('2024-12-20T17:00:00'),
  },
];

export const getNotificationsByUser = (userId: string): Notification[] => {
  return mockNotifications.filter(notification => notification.userId === userId);
};

export const getUnreadNotificationsCount = (userId: string): number => {
  return mockNotifications.filter(n => n.userId === userId && !n.isRead).length;
};

export const getRecentActivity = (limit: number = 10): ActivityLog[] => {
  return mockActivityLogs
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
};

export const getActivityByEntity = (entityId: string, entityType: string): ActivityLog[] => {
  return mockActivityLogs.filter(log => log.entityId === entityId && log.entityType === entityType);
};