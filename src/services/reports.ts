import { supabase } from '@/integrations/supabase/client';
import { Task } from '@/types/task';

export const reportsService = {
  // Get task statistics
  async getTaskStats() {
    const { data: tasks, error } = await supabase
      .from('tasks')
      .select('status, deadline');

    if (error) throw error;

    const total = tasks?.length || 0;
    const completed = tasks?.filter(task => task.status === 'completed').length || 0;
    const inProgress = tasks?.filter(task => task.status === 'in_progress').length || 0;
    const todo = tasks?.filter(task => task.status === 'todo').length || 0;
    const overdue = tasks?.filter(task => 
      new Date(task.deadline) < new Date() && task.status !== 'completed'
    ).length || 0;

    return { total, completed, inProgress, todo, overdue };
  },

  // Get priority statistics
  async getPriorityStats() {
    const { data: tasks, error } = await supabase
      .from('tasks')
      .select('priority');

    if (error) throw error;

    const high = tasks?.filter(task => task.priority === 'high').length || 0;
    const medium = tasks?.filter(task => task.priority === 'medium').length || 0;
    const low = tasks?.filter(task => task.priority === 'low').length || 0;

    return { high, medium, low };
  },

  // Get top performers
  async getTopPerformers() {
    const { data: profiles, error: profileError } = await supabase
      .from('profiles')
      .select('id, name, email');

    if (profileError) throw profileError;

    const { data: userRoles, error: roleError } = await supabase
      .from('user_roles')
      .select('user_id, role')
      .eq('role', 'employee');

    if (roleError) throw roleError;

    const employeeIds = userRoles?.map(ur => ur.user_id) || [];

    const { data: tasks, error: taskError } = await supabase
      .from('tasks')
      .select('assignee_id, status')
      .in('assignee_id', employeeIds);

    if (taskError) throw taskError;

    const performers = profiles
      ?.filter(profile => employeeIds.includes(profile.id))
      .map(profile => {
        const userTasks = tasks?.filter(task => task.assignee_id === profile.id) || [];
        const completedTasks = userTasks.filter(task => task.status === 'completed').length;
        return {
          id: profile.id,
          name: profile.name,
          completedTasks,
          totalTasks: userTasks.length,
          completionRate: userTasks.length ? Math.round((completedTasks / userTasks.length) * 100) : 0,
        };
      })
      .sort((a, b) => b.completedTasks - a.completedTasks) || [];

    return performers;
  },

  // Get recent completed tasks
  async getRecentCompletedTasks(limit = 5) {
    const { data: tasks, error } = await supabase
      .from('tasks')
      .select(`
        id,
        title,
        status,
        updated_at,
        assignee:profiles!tasks_assignee_id_fkey(name)
      `)
      .eq('status', 'completed')
      .order('updated_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    return tasks?.map(task => ({
      id: task.id,
      title: task.title,
      status: task.status,
      assigneeName: task.assignee?.name || 'Unknown',
      updatedAt: new Date(task.updated_at),
    })) || [];
  },

  // Get upcoming deadlines
  async getUpcomingDeadlines(limit = 5) {
    const { data: tasks, error } = await supabase
      .from('tasks')
      .select(`
        id,
        title,
        status,
        deadline,
        assignee:profiles!tasks_assignee_id_fkey(name)
      `)
      .neq('status', 'completed')
      .order('deadline', { ascending: true })
      .limit(limit);

    if (error) throw error;

    return tasks?.map(task => ({
      id: task.id,
      title: task.title,
      status: task.status,
      assigneeName: task.assignee?.name || 'Unknown',
      deadline: new Date(task.deadline),
    })) || [];
  },

  // Get task count for user (for sidebar badge)
  async getUserTaskCount(userId: string) {
    const { count, error } = await supabase
      .from('tasks')
      .select('*', { count: 'exact', head: true })
      .eq('assignee_id', userId)
      .neq('status', 'completed');

    if (error) throw error;

    return count || 0;
  },

  // Get all tasks count (for admin/manager)
  async getAllTasksCount() {
    const { count, error } = await supabase
      .from('tasks')
      .select('*', { count: 'exact', head: true });

    if (error) throw error;

    return count || 0;
  },
};
