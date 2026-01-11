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
   * Helper to fetch assignees for a list of tasks
   */
  async fetchTaskAssignees(taskIds: string[]) {
    if (taskIds.length === 0) return [];

    const { data, error } = await (supabase as any)
      .from('task_assignees')
      .select('task_id, user_id, profiles(name, avatar)')
      .in('task_id', taskIds);

    if (error) {
      console.error('Error fetching task assignees:', error);
      return [];
    }

    return data || [];
  },

  /**
   * Fetch all tasks with related data (admin/manager view)
   * @returns Array of all tasks
   */
  async getAllTasks(): Promise<Task[]> {
    // Temporarily omit to handle manual join
    const { data: tasks, error } = await supabase
      .from('tasks')
      .select(TASK_SELECT_QUERY)
      .order('created_at', { ascending: false })
      .returns<Omit<DbTaskWithRelations, 'task_assignees'>[]>();

    if (error) {
      handleSupabaseError(error, { operation: 'getAllTasks' });
    }

    if (!tasks || tasks.length === 0) {
      return [];
    }

    // Manually fetch assignees
    const taskIds = tasks.map(t => t.id);
    const assignees = await this.fetchTaskAssignees(taskIds);

    // Join manually
    const tasksWithAssignees = tasks.map(task => {
      const taskAssignees = assignees.filter((a: any) => a.task_id === task.id);

      // Fallback to legacy assignee if no junction table entries found
      // This ensures data is visible even if migration didn't run
      const finalAssignees = taskAssignees.length > 0
        ? taskAssignees
        : (task.assignee ? [{ user_id: task.assignee_id, profiles: task.assignee }] : []);

      return {
        ...task,
        task_assignees: finalAssignees
      } as DbTaskWithRelations;
    });

    return tasksWithAssignees.map(task => this.mapTaskFromDb(task));
  },

  /**
   * Fetch tasks assigned to a specific user
   * @param userId - The assignee's user ID
   * @returns Array of tasks assigned to the user
   */
  async getTasksByAssignee(userId: string): Promise<Task[]> {
    // First try to find task IDs using the new junction table
    const { data: assignments, error: assignmentError } = await (supabase as any)
      .from('task_assignees')
      .select('task_id')
      .eq('user_id', userId);

    // If table doesn't exist or error, fall back to legacy assignee_id
    if (assignmentError) {
      console.warn('Error fetching task_assignees (possibly missing migration), falling back to legacy assignee_id:', assignmentError);

      const { data: legacyTasks, error: legacyError } = await supabase
        .from('tasks')
        .select(TASK_SELECT_QUERY)
        .eq('assignee_id', userId)
        .order('created_at', { ascending: false })
        .returns<Omit<DbTaskWithRelations, 'task_assignees'>[]>();

      if (legacyError) {
        handleSupabaseError(legacyError, { operation: 'getTasksByAssignee_Legacy', userId });
      }

      if (!legacyTasks) return [];

      // Manually augment with task_assignees based on the legacy assignee field
      // This is imperfect (doesn't support multiple) but keeps the app working
      const tasksWithLegacyAssignee = legacyTasks.map(task => ({
        ...task,
        task_assignees: task.assignee ? [{
          user_id: userId,
          profiles: task.assignee
        }] : []
      }));

      return tasksWithLegacyAssignee.map(task => this.mapTaskFromDb(task as any));
    }

    const taskIds = (assignments || []).map(a => a.task_id);

    if (taskIds.length === 0) {
      return [];
    }

    const { data: tasks, error } = await supabase
      .from('tasks')
      .select(TASK_SELECT_QUERY)
      .in('id', taskIds)
      .order('created_at', { ascending: false })
      .returns<Omit<DbTaskWithRelations, 'task_assignees'>[]>();

    if (error) {
      handleSupabaseError(error, { operation: 'getTasksByAssignee', userId });
    }

    if (!tasks) {
      return [];
    }

    // Manually fetch all assignees for these tasks (to show co-assignees)
    const allAssignees = await this.fetchTaskAssignees(taskIds);

    const tasksWithAssignees = tasks.map(task => {
      const taskAssignees = allAssignees.filter((a: any) => a.task_id === task.id);
      return {
        ...task,
        task_assignees: taskAssignees
      } as DbTaskWithRelations;
    });

    return tasksWithAssignees.map(task => this.mapTaskFromDb(task));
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
      .eq('id', taskId)
      .single()
      .returns<Omit<DbTaskWithRelations, 'task_assignees'>>();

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

    // Manually fetch assignees
    const assignees = await this.fetchTaskAssignees([taskId]);

    const taskWithAssignees = {
      ...task,
      task_assignees: assignees
    } as DbTaskWithRelations;

    return this.mapTaskFromDb(taskWithAssignees);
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
    assigneeIds: string[];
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
        priority: taskData.priority as any,
        assignee_id: (taskData.assigneeIds && taskData.assigneeIds.length > 0) ? taskData.assigneeIds[0] : session.session.user.id,
        deadline: taskData.deadline.toISOString(),
        estimated_hours: taskData.estimated_hours,
        tags: taskData.tags,
        created_by: session.session.user.id,
      })
      .select('id')
      .single();

    if (error) {
      handleSupabaseError(error, { operation: 'createTask', taskData });
    }

    if (!task) {
      throw new DatabaseError('Failed to create task - no ID returned');
    }

    // Insert assignees
    if (taskData.assigneeIds && taskData.assigneeIds.length > 0) {
      const assigneeRows = taskData.assigneeIds.map(userId => ({
        task_id: task.id,
        user_id: userId
      }));

      const { error: assigneeError } = await (supabase as any)
        .from('task_assignees')
        .insert(assigneeRows);

      if (assigneeError) {
        console.error('Error adding assignees:', assigneeError);
        // We don't throw here to avoid failing the whole task creation, 
        // but robust apps might want to handle this better (transaction)
      }
    }

    // Fetch the complete task with relations
    const { data: completeTask, error: fetchError } = await supabase
      .from('tasks')
      .select(TASK_SELECT_QUERY)
      .eq('id', task.id)
      .single()
      .returns<Omit<DbTaskWithRelations, 'task_assignees'>>();

    if (fetchError || !completeTask) {
      throw new DatabaseError('Failed to fetch created task');
    }

    // Manually fetch assignees
    const assignees = await this.fetchTaskAssignees([task.id]);

    const taskWithAssignees = {
      ...completeTask,
      task_assignees: assignees
    } as DbTaskWithRelations;

    return this.mapTaskFromDb(taskWithAssignees);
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
    assigneeIds?: string[];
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
    // Remove assigneeIds from direct update to tasks table
    delete dbUpdates.assigneeIds;

    if (updates.assigneeIds) {
      // Delete existing
      await (supabase as any).from('task_assignees').delete().eq('task_id', taskId);

      // Insert new
      if (updates.assigneeIds.length > 0) {
        const assigneeRows = updates.assigneeIds.map(userId => ({
          task_id: taskId,
          user_id: userId
        }));
        await (supabase as any).from('task_assignees').insert(assigneeRows);
      }
    }

    const { data: task, error } = await supabase
      .from('tasks')
      .update(dbUpdates)
      .eq('id', taskId)
      .select(TASK_SELECT_QUERY)
      .single()
      .returns<Omit<DbTaskWithRelations, 'task_assignees'>>();

    if (error) {
      handleSupabaseError(error, { operation: 'updateTask', taskId, updates });
    }

    if (!task) {
      throw new NotFoundError('Task', { taskId });
    }

    // Manually fetch assignees
    const assignees = await this.fetchTaskAssignees([taskId]);

    const taskWithAssignees = {
      ...task,
      task_assignees: assignees
    } as DbTaskWithRelations;

    return this.mapTaskFromDb(taskWithAssignees);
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
      assignees: (dbTask.task_assignees || []).map((ta: any) => ({
        id: ta.user_id,
        name: ta.profiles?.name || 'Unknown',
        avatar: ta.profiles?.avatar || undefined
      })),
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
      comments: (dbTask.task_comments || []).map((c: any) => ({
        id: c.id,
        content: c.content,
        author: c.profiles?.name || 'Unknown',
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
      riskScore: dbTask.risk_score || 0,
      skillTag: dbTask.skill_tag || undefined,
    };
  },

  /**
   * Get task count for user (for sidebar badge)
   * @param userId - The user's unique identifier
   * @returns Count of incomplete tasks assigned to the user
   */
  async getUserTaskCount(userId: string): Promise<number> {
    const { count, error } = await supabase
      .from('tasks')
      .select('*', { count: 'exact', head: true })
      .eq('assignee_id', userId)
      .neq('status', 'completed');

    if (error) throw error;

    return count || 0;
  },

  /**
   * Get all tasks count (for admin/manager)
   * @returns Total count of all tasks
   */
  async getAllTasksCount(): Promise<number> {
    const { count, error } = await supabase
      .from('tasks')
      .select('*', { count: 'exact', head: true });

    if (error) throw error;

    return count || 0;
  },
};
