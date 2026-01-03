import { supabase } from '@/integrations/supabase/client';
import { DatabaseError, handleSupabaseError, AuthenticationError } from './errors';

export interface ActivityLog {
  id: string;
  entity_id: string;
  entity_type: string;
  action: string;
  user_id: string;
  created_at: string;
  metadata?: Record<string, unknown>;
  userName?: string;
}

/**
 * Activity logs service for tracking user actions
 */
export const activityLogsService = {
  /**
   * Fetch all activity logs with user names
   * @returns Array of activity logs
   */
  async getAllActivityLogs(): Promise<ActivityLog[]> {
    const { data: logs, error: logsError } = await supabase
      .from('activity_logs')
      .select('*')
      .order('created_at', { ascending: false });

    if (logsError) {
      handleSupabaseError(logsError, { operation: 'getAllActivityLogs' });
    }

    if (!logs || logs.length === 0) {
      return [];
    }

    // Fetch user names for all logs
    const userIds = [...new Set(logs.map(log => log.user_id))];
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id, name')
      .in('id', userIds);

    if (profilesError) {
      handleSupabaseError(profilesError, { operation: 'getAllActivityLogs - fetch profiles' });
    }

    const userMap = new Map(profiles?.map(p => [p.id, p.name]) || []);

    return logs.map(log => ({
      ...log,
      userName: userMap.get(log.user_id) || 'Unknown User',
    }));
  },

  /**
   * Create a new activity log entry
   * @param log - Activity log data
   */
  async createActivityLog(log: {
    entity_id: string;
    entity_type: string;
    action: string;
    metadata?: Record<string, unknown>;
  }): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      throw new AuthenticationError();
    }

    const { error } = await supabase
      .from('activity_logs')
      .insert({
        ...log,
        user_id: user.id,
      });

    if (error) {
      handleSupabaseError(error, { operation: 'createActivityLog', log });
    }
  },

  /**
   * Get activity logs for a specific entity
   * @param entityId - The entity's unique identifier
   * @param entityType - The type of entity
   * @returns Array of activity logs for the entity
   */
  async getActivityByEntity(entityId: string, entityType: string): Promise<ActivityLog[]> {
    const { data, error } = await supabase
      .from('activity_logs')
      .select('*')
      .eq('entity_id', entityId)
      .eq('entity_type', entityType)
      .order('created_at', { ascending: false });

    if (error) {
      handleSupabaseError(error, { operation: 'getActivityByEntity', entityId, entityType });
    }

    return data || [];
  },
};
