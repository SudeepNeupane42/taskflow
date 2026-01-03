import { supabase } from '@/integrations/supabase/client';
import { Task, TaskStatus, TaskPriority, Subtask, TaskComment, Attachment } from '@/types/task';
import { DbTaskWithRelations, DbSubtask, DbTaskComment, DbTaskAttachment, DbProfile } from '@/types/database';
import { DatabaseError, AuthenticationError, NotFoundError, handleSupabaseError } from './errors';
import { TASK_SELECT_QUERY } from './constants';

/**
 * Task service for managing tasks, subtasks, comments, and attachments
 */
export const tasksService = {
  /**
   * Fetch all tasks with related data (admin/manager view)
   * @returns Array of all tasks
   */
  async getAllTasks(): Promise<Task[]> {
    const { data: tasks, error } = await supabase
      .from('tasks')
      .select(TASK_SELECT_QUERY)
      .returns<DbTaskWithRelations[]>()
      .order('created_at', { ascending: false });

    if (error) {
      handleSupabaseError(error, { operation: 'getAllTasks' });
    }

    if (!tasks) {
      return [];
    }

    return tasks.map(task => this.mapTaskFromDb(task));
  },

  /**
   * Fetch tasks assigned to a specific user
   * @param userId - The assignee's user ID
   * @returns Array of tasks assigned to the user
   */
  async getTasksByAssignee(userId: string): Promise<Task[]> {
    const { data: tasks, error } = await supabase
      .from('tasks')
      .select(TASK_SELECT_QUERY)
      .returns<DbTaskWithRelations[]>()
      .eq('assignee_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      handleSupabaseError(error, { operation: 'getTasksByAssignee', userId });
    }

    if (!tasks) {
      return [];
    }

    return tasks.map(task => this.mapTaskFromDb(task));
  },

  /**
   * Fetch a single task by ID
   * @param taskId - The task's unique identifier
   * @returns Task object or null if not found
   */
  async getTaskById(taskId: string): Promise<Task | null> {
    const { data: task, error } = await supabase
      .from('tasks')
      .select(TASK_SELECT_QUERY)
      .returns<DbTaskWithRelations[]>()
      .eq('id', taskId)
      .single();

    if (error) {
      // Return null for not found, throw for other errors
      if (error.code === 'PGRST116') {
        return null;
      }
      handleSupabaseError(error, { operation: 'getTaskById', taskId });
    }

    if (!task) {
      return null;
    }

    return this.mapTaskFromDb(task);
  },

  /**
   * Create a new task
   * @param taskData - Task creation data
   * @returns The created task
   */
  async createTask(taskData: {
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    assignee_id: string;
    deadline: Date;
    estimated_hours?: number;
    tags?: string[];
  }): Promise<Task> {
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) {
      throw new AuthenticationError();
    }

    const { data: task, error } = await supabase
      .from('tasks')
      .insert({
        title: taskData.title,
        description: taskData.description,
        status: taskData.status,
        priority: taskData.priority,
        assignee_id: taskData.assignee_id,
        deadline: taskData.deadline.toISOString(),
        estimated_hours: taskData.estimated_hours,
        tags: taskData.tags,
        created_by: session.session.user.id,
      })
      .select(TASK_SELECT_QUERY)
      .returns<DbTaskWithRelations[]>()
      .single();

    if (error) {
      handleSupabaseError(error, { operation: 'createTask', taskData });
    }

    if (!task) {
      throw new DatabaseError('Failed to create task - no data returned');
    }

    return this.mapTaskFromDb(task);
  },

  /**
   * Update an existing task
   * @param taskId - The task's unique identifier
   * @param updates - Fields to update
   * @returns The updated task
   */
  async updateTask(taskId: string, updates: Partial<{
    title?: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    assignee_id?: string;
    deadline?: Date;
    completion_percentage?: number;
    estimated_hours?: number;
    actual_hours?: number;
    tags?: string[];
  }>): Promise<Task> {
    // Transform deadline to ISO string if present
    const dbUpdates: Record<string, unknown> = { ...updates };
    if (updates.deadline) {
      dbUpdates.deadline = updates.deadline.toISOString();
    }

    const { data: task, error } = await supabase
      .from('tasks')
      .update(dbUpdates)
      .eq('id', taskId)
      .select(TASK_SELECT_QUERY)
      .returns<DbTaskWithRelations[]>()
      .single();

    if (error) {
      handleSupabaseError(error, { operation: 'updateTask', taskId, updates });
    }

    if (!task) {
      throw new NotFoundError('Task', { taskId });
    }

    return this.mapTaskFromDb(task);
  },

  /**
   * Delete a task
   * @param taskId - The task's unique identifier
   */
  async deleteTask(taskId: string): Promise<void> {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId);

    if (error) {
      handleSupabaseError(error, { operation: 'deleteTask', taskId });
    }
  },

  /**
   * Create a new subtask for a task
   * @param taskId - The parent task's ID
   * @param title - Subtask title
   * @returns The created subtask
   */
  async createSubtask(taskId: string, title: string): Promise<Subtask> {
    const { data, error } = await supabase
      .from('subtasks')
      .insert({ task_id: taskId, title })
      .select()
      .returns<DbSubtask[]>()
      .single();

    if (error) {
      handleSupabaseError(error, { operation: 'createSubtask', taskId, title });
    }

    if (!data) {
      throw new DatabaseError('Failed to create subtask - no data returned');
    }

    return {
      id: data.id,
      title: data.title,
      completed: data.completed,
    };
  },

  /**
   * Update subtask completion status
   * @param subtaskId - The subtask's unique identifier
   * @param completed - Completion status
   */
  async updateSubtask(subtaskId: string, completed: boolean): Promise<void> {
    const { error } = await supabase
      .from('subtasks')
      .update({ completed })
      .eq('id', subtaskId);

    if (error) {
      handleSupabaseError(error, { operation: 'updateSubtask', subtaskId, completed });
    }
  },

  /**
   * Delete a subtask
   * @param subtaskId - The subtask's unique identifier
   */
  async deleteSubtask(subtaskId: string): Promise<void> {
    const { error } = await supabase
      .from('subtasks')
      .delete()
      .eq('id', subtaskId);

    if (error) {
      handleSupabaseError(error, { operation: 'deleteSubtask', subtaskId });
    }
  },

  /**
   * Add a comment to a task
   * @param taskId - The task's unique identifier
   * @param content - Comment content
   * @returns The created comment
   */
  async addComment(taskId: string, content: string): Promise<TaskComment> {
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) {
      throw new AuthenticationError();
    }

    const { data, error } = await supabase
      .from('task_comments')
      .insert({
        task_id: taskId,
        user_id: session.session.user.id,
        content,
      })
      .select()
      .returns<DbTaskComment[]>()
      .single();

    if (error) {
      handleSupabaseError(error, { operation: 'addComment', taskId });
    }

    if (!data) {
      throw new DatabaseError('Failed to add comment - no data returned');
    }

    // Fetch author profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('name')
      .eq('id', session.session.user.id)
      .returns<Pick<DbProfile, 'name'>[]>()
      .single();

    return {
      id: data.id,
      content: data.content,
      author: profile?.name || 'Unknown',
      createdAt: new Date(data.created_at),
    };
  },

  /**
   * Map database task to application Task type
   * @param dbTask - Task data from database with relations
   * @returns Mapped Task object
   */
  mapTaskFromDb(dbTask: DbTaskWithRelations): Task {
    return {
      id: dbTask.id,
      title: dbTask.title,
      description: dbTask.description || '',
      status: dbTask.status,
      priority: dbTask.priority,
      assigneeId: dbTask.assignee_id,
      assigneeName: dbTask.assignee?.name || 'Unknown',
      createdBy: dbTask.creator?.name || 'Unknown',
      deadline: new Date(dbTask.deadline),
      createdAt: new Date(dbTask.created_at),
      updatedAt: new Date(dbTask.updated_at),
      completionPercentage: dbTask.completion_percentage || 0,
      subtasks: (dbTask.subtasks || []).map((st: DbSubtask) => ({
        id: st.id,
        title: st.title,
        completed: st.completed,
      })),
      comments: (dbTask.task_comments || []).map((c: DbTaskComment) => ({
        id: c.id,
        content: c.content,
        author: 'User', // Will be populated by separate query if needed
        createdAt: new Date(c.created_at),
      })),
      attachments: (dbTask.task_attachments || []).map((a: DbTaskAttachment) => ({
        id: a.id,
        name: a.name,
        url: a.url,
        size: a.size,
        type: a.type,
        uploadedBy: a.uploaded_by,
        uploadedAt: new Date(a.uploaded_at),
      })),
      tags: dbTask.tags || [],
      estimatedHours: dbTask.estimated_hours || undefined,
      actualHours: dbTask.actual_hours || undefined,
    };
  },
};
