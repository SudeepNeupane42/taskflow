import { supabase } from '@/integrations/supabase/client';
import { User, UserRole } from '@/types/auth';

export const usersService = {
  async getAllUsers(): Promise<User[]> {
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('*');

    if (profilesError) throw profilesError;

    const { data: roles, error: rolesError } = await supabase
      .from('user_roles')
      .select('*');

    if (rolesError) throw rolesError;

    return profiles.map(profile => {
      const userRole = roles.find(r => r.user_id === profile.id);
      return {
        id: profile.id,
        name: profile.name,
        email: profile.email,
        role: (userRole?.role || 'employee') as UserRole,
        avatar: profile.avatar || undefined,
      };
    });
  },

  async getUserById(userId: string): Promise<User | null> {
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (profileError) return null;

    const { data: roleData, error: roleError } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .single();

    if (roleError) return null;

    return {
      id: profile.id,
      name: profile.name,
      email: profile.email,
      role: roleData.role as UserRole,
      avatar: profile.avatar || undefined,
    };
  },

  async getUserStats(userId: string) {
    const { data: tasks, error } = await supabase
      .from('tasks')
      .select('status')
      .eq('assignee_id', userId);

    if (error) throw error;

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const completionRate = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return {
      totalTasks,
      completedTasks,
      completionRate,
    };
  },
};
