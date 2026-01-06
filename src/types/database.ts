/**
 * Database type definitions for Supabase responses
 * These types match the actual database schema
 */

// Profile types
export interface DbProfile {
    id: string;
    name: string;
    email: string;
    avatar: string | null;
    created_at: string;
    updated_at: string;
}

// User role types
export interface DbUserRole {
    user_id: string;
    role: 'admin' | 'manager' | 'employee';
    created_at: string;
}

// Task types
export interface DbTask {
    id: string;
    title: string;
    description: string | null;
    status: 'todo' | 'in_progress' | 'completed';
    priority: 'low' | 'medium' | 'high' | 'critical';
    risk_score: number | null;
    skill_tag: string | null;
    assignee_id: string;
    created_by: string;
    deadline: string;
    created_at: string;
    updated_at: string;
    completion_percentage: number;
    estimated_hours: number | null;
    actual_hours: number | null;
    tags: string[] | null;
    // Relations (when using select with joins)
    assignee?: DbProfile;
    creator?: DbProfile;
    subtasks?: DbSubtask[];
    task_comments?: DbTaskComment[];
    task_attachments?: DbTaskAttachment[];
    task_assignees?: {
        user_id: string;
        profiles: {
            name: string;
            avatar: string | null;
        };
    }[];
}

// Subtask types
export interface DbSubtask {
    id: string;
    task_id: string;
    title: string;
    completed: boolean;
    created_at: string;
}

// Comment types
export interface DbTaskComment {
    id: string;
    task_id: string;
    user_id: string;
    content: string;
    created_at: string;
}

// Attachment types
export interface DbTaskAttachment {
    id: string;
    task_id: string;
    name: string;
    url: string;
    size: number;
    type: string;
    uploaded_by: string;
    uploaded_at: string;
}

// Profile with role (for user queries with JOIN)
export interface DbProfileWithRole extends DbProfile {
    user_roles?: DbUserRole[];
}

// Task with all relations
export interface DbTaskWithRelations extends DbTask {
    assignee: DbProfile;
    creator: DbProfile;
    subtasks: DbSubtask[];
    task_comments: DbTaskComment[];
    task_attachments: DbTaskAttachment[];
}
