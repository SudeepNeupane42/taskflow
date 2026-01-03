import { supabase } from '@/integrations/supabase/client';
import { KPI, EmployeeKPI, KPIHistory, PerformanceMetrics } from '@/types/performance';
import { DatabaseError, handleSupabaseError, AuthenticationError } from './errors';

/**
 * KPI Service for managing Key Performance Indicators
 */
export const kpiService = {
    /**
     * Get all active KPIs
     */
    async getAllKPIs(): Promise<KPI[]> {
        const { data, error } = await supabase
            .from('kpis')
            .select('*')
            .eq('is_active', true)
            .order('category', { ascending: true });

        if (error) {
            handleSupabaseError(error, { operation: 'getAllKPIs' });
        }

        return data || [];
    },

    /**
     * Get KPIs assigned to a specific employee
     */
    async getEmployeeKPIs(employeeId: string, period?: string): Promise<EmployeeKPI[]> {
        let query = supabase
            .from('employee_kpis')
            .select(`
        *,
        kpi:kpis(*)
      `)
            .eq('employee_id', employeeId)
            .eq('status', 'active');

        if (period) {
            query = query.eq('period', period);
        }

        const { data, error } = await query;

        if (error) {
            handleSupabaseError(error, { operation: 'getEmployeeKPIs', employeeId, period });
        }

        return data || [];
    },

    /**
     * Assign KPI to employee
     */
    async assignKPI(
        employeeId: string,
        kpiId: string,
        targetValue: number,
        period: string
    ): Promise<EmployeeKPI> {
        const { data, error } = await supabase
            .from('employee_kpis')
            .insert({
                employee_id: employeeId,
                kpi_id: kpiId,
                target_value: targetValue,
                period: period,
                current_value: 0,
                status: 'active'
            })
            .select(`
        *,
        kpi:kpis(*)
      `)
            .single();

        if (error) {
            handleSupabaseError(error, { operation: 'assignKPI', employeeId, kpiId });
        }

        if (!data) {
            throw new DatabaseError('Failed to assign KPI');
        }

        return data;
    },

    /**
     * Update KPI value
     */
    async updateKPIValue(
        employeeKpiId: string,
        newValue: number,
        notes?: string
    ): Promise<void> {
        // Update current value
        const { error: updateError } = await supabase
            .from('employee_kpis')
            .update({ current_value: newValue })
            .eq('id', employeeKpiId);

        if (updateError) {
            handleSupabaseError(updateError, { operation: 'updateKPIValue', employeeKpiId });
        }

        // Record in history
        const { error: historyError } = await supabase
            .from('kpi_history')
            .insert({
                employee_kpi_id: employeeKpiId,
                value: newValue,
                notes: notes
            });

        if (historyError) {
            handleSupabaseError(historyError, { operation: 'updateKPIValue - history' });
        }
    },

    /**
     * Get KPI history
     */
    async getKPIHistory(employeeKpiId: string): Promise<KPIHistory[]> {
        const { data, error } = await supabase
            .from('kpi_history')
            .select('*')
            .eq('employee_kpi_id', employeeKpiId)
            .order('recorded_at', { ascending: true });

        if (error) {
            handleSupabaseError(error, { operation: 'getKPIHistory', employeeKpiId });
        }

        return data || [];
    },

    /**
     * Calculate performance metrics from task data
     */
    async calculatePerformanceMetrics(employeeId: string, period?: string): Promise<PerformanceMetrics> {
        // Get tasks for the employee
        const { data: tasks, error } = await supabase
            .from('tasks')
            .select('*')
            .eq('assignee_id', employeeId);

        if (error) {
            handleSupabaseError(error, { operation: 'calculatePerformanceMetrics', employeeId });
        }

        if (!tasks || tasks.length === 0) {
            return {
                task_completion_rate: 0,
                on_time_delivery_rate: 0,
                average_task_duration: 0,
                quality_score: 0,
                kpi_achievement_rate: 0,
                goal_completion_rate: 0
            };
        }

        // Calculate metrics
        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(t => t.status === 'completed').length;
        const onTimeTasks = tasks.filter(t =>
            t.status === 'completed' && new Date(t.updated_at) <= new Date(t.deadline)
        ).length;

        // Calculate average duration for completed tasks
        const completedTasksWithTime = tasks.filter(t =>
            t.status === 'completed' && t.actual_hours
        );
        const avgDuration = completedTasksWithTime.length > 0
            ? completedTasksWithTime.reduce((sum, t) => sum + (t.actual_hours || 0), 0) / completedTasksWithTime.length
            : 0;

        // Get KPI achievement rate
        const kpis = await this.getEmployeeKPIs(employeeId, period);
        const achievedKPIs = kpis.filter(kpi =>
            kpi.current_value >= kpi.target_value
        ).length;
        const kpiAchievementRate = kpis.length > 0 ? (achievedKPIs / kpis.length) * 100 : 0;

        return {
            task_completion_rate: (completedTasks / totalTasks) * 100,
            on_time_delivery_rate: totalTasks > 0 ? (onTimeTasks / totalTasks) * 100 : 0,
            average_task_duration: avgDuration,
            quality_score: 85, // Placeholder - would need quality tracking
            kpi_achievement_rate: kpiAchievementRate,
            goal_completion_rate: 0 // Placeholder - will implement with goals
        };
    },

    /**
     * Auto-calculate and update KPIs from task data
     */
    async autoUpdateKPIsFromTasks(employeeId: string, period: string): Promise<void> {
        const kpis = await this.getEmployeeKPIs(employeeId, period);
        const metrics = await this.calculatePerformanceMetrics(employeeId, period);

        for (const employeeKpi of kpis) {
            if (!employeeKpi.kpi) continue;

            let newValue = employeeKpi.current_value;

            // Map KPI to calculated metric
            switch (employeeKpi.kpi.name) {
                case 'Task Completion Rate':
                    newValue = metrics.task_completion_rate;
                    break;
                case 'On-Time Delivery Rate':
                    newValue = metrics.on_time_delivery_rate;
                    break;
                case 'Average Task Duration':
                    newValue = metrics.average_task_duration;
                    break;
                // Add more mappings as needed
            }

            if (newValue !== employeeKpi.current_value) {
                await this.updateKPIValue(employeeKpi.id, newValue, 'Auto-calculated from task data');
            }
        }
    }
};
