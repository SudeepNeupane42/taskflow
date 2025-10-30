import { supabase } from '@/integrations/supabase/client';
import { Task, TaskStatus, TaskPriority, Subtask, TaskComment, Attachment } from '@/types/task';

export const tasksService = {
  // Fetch all tasks (admin/manager view)
  async getAllTasks(): Promise<Task[]> {
    const { data: tasks, error } = await supabase
      .from('tasks')
      .select(`
        *,
        assignee:profiles!tasks_assignee_id_fkey(name, email, avatar),
        creator:profiles!tasks_created_by_fkey(name, email),
        subtasks(*),
        task_comments(id, content, created_at, user_id),
        task_attachments(*)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return await Promise.all(tasks.map(task => this.mapTaskFromDb(task)));
  },

  // Fetch tasks assigned to a specific user
  async getTasksByAssignee(userId: string): Promise<Task[]> {
    const { data: tasks, error } = await supabase
      .from('tasks')
      .select(`
        *,
        assignee:profiles!tasks_assignee_id_fkey(name, email, avatar),
        creator:profiles!tasks_created_by_fkey(name, email),
        subtasks(*),
        task_comments(id, content, created_at, user_id),
        task_attachments(*)
      `)
      .eq('assignee_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return await Promise.all(tasks.map(task => this.mapTaskFromDb(task)));
  },

  // Fetch single task by ID
  async getTaskById(taskId: string): Promise<Task | null> {
    const { data: task, error } = await supabase
      .from('tasks')
      .select(`
        *,
        assignee:profiles!tasks_assignee_id_fkey(name, email, avatar),
        creator:profiles!tasks_created_by_fkey(name, email),
        subtasks(*),
        task_comments(id, content, created_at, user_id),
        task_attachments(*)
      `)
      .eq('id', taskId)
      .single();

    if (error) throw error;
    if (!task) return null;

    return await this.mapTaskFromDb(task);
  },

  // Create new task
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
    if (!session.session) throw new Error('Not authenticated');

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
      .select(`
        *,
        assignee:profiles!tasks_assignee_id_fkey(name, email, avatar),
        creator:profiles!tasks_created_by_fkey(name, email),
        subtasks(*),
        task_comments(id, content, created_at, user_id),
        task_attachments(*)
      `)
      .single();

    if (error) throw error;

    return await this.mapTaskFromDb(task);
  },

  // Update task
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
    const dbUpdates: any = { ...updates };
    if (updates.deadline) {
      dbUpdates.deadline = updates.deadline.toISOString();
    }

    const { data: task, error } = await supabase
      .from('tasks')
      .update(dbUpdates)
      .eq('id', taskId)
      .select(`
        *,
        assignee:profiles!tasks_assignee_id_fkey(name, email, avatar),
        creator:profiles!tasks_created_by_fkey(name, email),
        subtasks(*),
        task_comments(id, content, created_at, user_id),
        task_attachments(*)
      `)
      .single();

    if (error) throw error;

    return await this.mapTaskFromDb(task);
  },

  // Delete task
  async deleteTask(taskId: string): Promise<void> {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId);

    if (error) throw error;
  },

  // Subtasks
  async createSubtask(taskId: string, title: string): Promise<Subtask> {
    const { data, error } = await supabase
      .from('subtasks')
      .insert({ task_id: taskId, title })
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      title: data.title,
      completed: data.completed,
    };
  },

  async updateSubtask(subtaskId: string, completed: boolean): Promise<void> {
    const { error } = await supabase
      .from('subtasks')
      .update({ completed })
      .eq('id', subtaskId);

    if (error) throw error;
  },

  async deleteSubtask(subtaskId: string): Promise<void> {
    const { error } = await supabase
      .from('subtasks')
      .delete()
      .eq('id', subtaskId);

    if (error) throw error;
  },

  // Comments
  async addComment(taskId: string, content: string): Promise<TaskComment> {
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('task_comments')
      .insert({
        task_id: taskId,
        user_id: session.session.user.id,
        content,
      })
      .select()
      .single();

    if (error) throw error;

    // Fetch author profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('name')
      .eq('id', session.session.user.id)
      .single();

    return {
      id: data.id,
      content: data.content,
      author: profile?.name || 'Unknown',
      createdAt: new Date(data.created_at),
    };
  },

  // Map database task to Task type
  async mapTaskFromDb(dbTask: any): Promise<Task> {
    // Fetch user profiles for comments
    const commentUserIds = dbTask.task_comments?.map((c: any) => c.user_id) || [];
    const profiles = new Map();
    
    if (commentUserIds.length > 0) {
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('id, name')
        .in('id', commentUserIds);
      
      profilesData?.forEach(p => profiles.set(p.id, p));
    }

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
      subtasks: dbTask.subtasks?.map((st: any) => ({
        id: st.id,
        title: st.title,
        completed: st.completed,
      })) || [],
      comments: dbTask.task_comments?.map((c: any) => ({
        id: c.id,
        content: c.content,
        author: profiles.get(c.user_id)?.name || 'Unknown',
        createdAt: new Date(c.created_at),
      })) || [],
      attachments: dbTask.task_attachments?.map((a: any) => ({
        id: a.id,
        name: a.name,
        url: a.url,
        size: a.size,
        type: a.type,
        uploadedBy: a.uploaded_by,
        uploadedAt: new Date(a.uploaded_at),
      })) || [],
      tags: dbTask.tags || [],
      estimatedHours: dbTask.estimated_hours,
      actualHours: dbTask.actual_hours,
    };
  },
};
