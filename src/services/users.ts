import { supabase } from '@/integrations/supabase/client';
import { User, UserRole } from '@/types/auth';
import { DbProfileWithRole } from '@/types/database';
import { DatabaseError, NotFoundError, handleSupabaseError } from './errors';
import { USER_WITH_ROLE_QUERY } from './constants';

/**
 * User service for managing user profiles and roles
 */
export const usersService = {
  /**
   * Fetch all users with their roles
   * Uses a single JOIN query for optimal performance
   */
  async getAllUsers(): Promise<User[]> {
    const { data, error } = await supabase
      .from('profiles')
      .select(USER_WITH_ROLE_QUERY);

    if (error) {
      handleSupabaseError(error, { operation: 'getAllUsers' });
    }

    if (!data) {
      return [];
    }

    return data.map((profile: any) => ({
      id: profile.id,
      name: profile.name,
      email: profile.email,
      role: (profile.user_roles?.[0]?.role || 'employee') as UserRole,
      avatar: profile.avatar || undefined,
    }));
  },

  /**
   * Fetch a single user by ID with their role
   * @param userId - The user's unique identifier
   * @returns User object or null if not found
   */
  async getUserById(userId: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select(USER_WITH_ROLE_QUERY)
      .eq('id', userId)
      .single();

    if (error) {
      // Return null for not found, throw for other errors
      if (error.code === 'PGRST116') {
        return null;
      }
      handleSupabaseError(error, { operation: 'getUserById', userId });
    }

    if (!data) {
      return null;
    }

    const profile = data as any;

    return {
      id: profile.id,
      name: profile.name,
      email: profile.email,
      role: (profile.user_roles?.[0]?.role || 'employee') as UserRole,
      avatar: profile.avatar || undefined,
    };
  },

  /**
   * Get statistics for a specific user
   * @param userId - The user's unique identifier
   * @returns Object containing task statistics
   */
  async getUserStats(userId: string): Promise<{
    totalTasks: number;
    completedTasks: number;
    completionRate: number;
  }> {
    const { data: tasks, error } = await supabase
      .from('tasks')
      .select('status')
      .eq('assignee_id', userId);

    if (error) {
      handleSupabaseError(error, { operation: 'getUserStats', userId });
    }

    const totalTasks = tasks?.length || 0;
    const completedTasks = tasks?.filter(t => t.status === 'completed').length || 0;
    const completionRate = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return {
      totalTasks,
      completedTasks,
      completionRate,
    };
  },

  /**
   * Update user profile information
   * @param userId - The user's unique identifier
   * @param updates - Profile fields to update
   * @returns Updated profile data
   */
  async updateProfile(
    userId: string,
    updates: { name?: string; email?: string; avatar?: string }
  ): Promise<DbProfileWithRole> {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      handleSupabaseError(error, { operation: 'updateProfile', userId, updates });
    }

    if (!data) {
      throw new NotFoundError('User profile', { userId });
    }

    return data;
  },

  /**
   * Upload user avatar to storage
   * @param userId - The user's unique identifier
   * @param file - Avatar image file
   * @returns Public URL of the uploaded avatar
   */
  async uploadAvatar(userId: string, file: File): Promise<string> {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: true
      });

    if (uploadError) {
      console.error('Upload error details:', uploadError);
      throw uploadError;
    }

    const { data } = supabase.storage
      .from('avatars')
      .getPublicUrl(fileName);

    return data.publicUrl;
  },

  /**
   * Delete a user completely (including from auth.users)
   * Uses a database RPC function with elevated permissions
   */
  async deleteUser(userId: string): Promise<void> {
    // Call the RPC function that handles all deletions including auth.users
    const { error } = await (supabase as any).rpc('delete_user_completely', {
      target_user_id: userId
    });

    if (error) {
      handleSupabaseError(error, { operation: 'deleteUser', userId });
    }
  },

  /**
   * Update a user's role
   */
  async updateUserRole(userId: string, role: UserRole): Promise<void> {
    // Check if role exists
    const { data: existingRole } = await supabase
      .from('user_roles')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (existingRole) {
      const { error } = await supabase
        .from('user_roles')
        .update({ role })
        .eq('user_id', userId);

      if (error) handleSupabaseError(error, { operation: 'updateUserRole', userId });
    } else {
      const { error } = await supabase
        .from('user_roles')
        .insert({ user_id: userId, role });

      if (error) handleSupabaseError(error, { operation: 'insertUserRole', userId });
    }
  }
};
