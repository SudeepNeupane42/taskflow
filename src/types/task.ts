export type TaskStatus = 'todo' | 'in_progress' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface TaskComment {
  id: string;
  content: string;
  author: string;
  createdAt: Date;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string;
  assigneeName: string;
  createdBy: string;
  deadline: Date;
  createdAt: Date;
  updatedAt: Date;
  subtasks: Subtask[];
  comments: TaskComment[];
  completionPercentage: number;
  attachments?: Attachment[];
  tags?: string[];
  estimatedHours?: number;
  actualHours?: number;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  size: number;
  type: string;
  uploadedBy: string;
  uploadedAt: Date;
}