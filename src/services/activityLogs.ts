import { supabase } from '@/integrations/supabase/client';

export interface ActivityLog {
  id: string;
  entity_id: string;
  entity_type: string;
  action: string;
  user_id: string;
  created_at: string;
  metadata?: any;
  userName?: string;
}

export const activityLogsService = {
  async getAllActivityLogs(): Promise<ActivityLog[]> {
    const { data: logs, error: logsError } = await supabase
      .from('activity_logs')
      .select('*')
      .order('created_at', { ascending: false });

    if (logsError) throw logsError;

    // Fetch user names for all logs
    const userIds = [...new Set(logs.map(log => log.user_id))];
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id, name')
      .in('id', userIds);

    if (profilesError) throw profilesError;

    const userMap = new Map(profiles.map(p => [p.id, p.name]));

    return logs.map(log => ({
      ...log,
      userName: userMap.get(log.user_id) || 'Unknown User',
    }));
  },

  async createActivityLog(log: {
    entity_id: string;
    entity_type: string;
    action: string;
    metadata?: Record<string, any>;
  }): Promise<void> {
    const { error } = await supabase
      .from('activity_logs')
      .insert({
        ...log,
        user_id: (await supabase.auth.getUser()).data.user?.id,
      });

    if (error) throw error;
  },

  async getActivityByEntity(entityId: string, entityType: string): Promise<ActivityLog[]> {
    const { data, error } = await supabase
      .from('activity_logs')
      .select('*')
      .eq('entity_id', entityId)
      .eq('entity_type', entityType)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data || [];
  },
};
