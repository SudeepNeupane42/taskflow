import { supabase } from '@/integrations/supabase/client';
import { Objective, KeyResult, GoalUpdate } from '@/types/performance';
import { handleSupabaseError } from './errors';

/**
 * Goals and OKRs Service
 */
export const goalsService = {
    /**
     * Get all objectives for a user
     */
    async getUserObjectives(userId: string): Promise<Objective[]> {
        const { data, error } = await supabase
            .from('objectives')
            .select(`
        *,
        key_results(*)
      `)
            .eq('owner_id', userId)
            .order('created_at', { ascending: false });

        if (error) {
            handleSupabaseError(error, { operation: 'getUserObjectives', userId });
        }

        return data || [];
    },

    /**
     * Create a new objective
     */
    async createObjective(
        title: string,
        description: string,
        startDate: string,
        endDate: string,
        ownerId: string
    ): Promise<Objective> {
        const { data, error } = await supabase
            .from('objectives')
            .insert({
                title,
                description,
                start_date: startDate,
                end_date: endDate,
                owner_id: ownerId,
                status: 'active',
                progress: 0,
            })
            .select()
            .single();

        if (error) {
            handleSupabaseError(error, { operation: 'createObjective' });
        }

        if (!data) {
            throw new Error('Failed to create objective');
        }

        return data;
    },

    /**
     * Add key result to objective
     */
    async addKeyResult(
        objectiveId: string,
        description: string,
        targetValue: number,
        unit?: string
    ): Promise<KeyResult> {
        const { data, error } = await supabase
            .from('key_results')
            .insert({
                objective_id: objectiveId,
                description,
                target_value: targetValue,
                current_value: 0,
                unit,
            })
            .select()
            .single();

        if (error) {
            handleSupabaseError(error, { operation: 'addKeyResult', objectiveId });
        }

        if (!data) {
            throw new Error('Failed to add key result');
        }

        return data;
    },

    /**
     * Update key result progress
     */
    async updateKeyResultProgress(
        keyResultId: string,
        newValue: number,
        notes?: string,
        updatedBy?: string
    ): Promise<void> {
        // Get current value
        const { data: keyResult } = await supabase
            .from('key_results')
            .select('current_value')
            .eq('id', keyResultId)
            .single();

        const previousValue = keyResult?.current_value || 0;

        // Update key result
        const { error: updateError } = await supabase
            .from('key_results')
            .update({ current_value: newValue })
            .eq('id', keyResultId);

        if (updateError) {
            handleSupabaseError(updateError, { operation: 'updateKeyResultProgress' });
        }

        // Log the update
        const { error: logError } = await supabase
            .from('goal_updates')
            .insert({
                key_result_id: keyResultId,
                previous_value: previousValue,
                new_value: newValue,
                notes,
                updated_by: updatedBy || (await supabase.auth.getUser()).data.user?.id || '',
            });

        if (logError) {
            handleSupabaseError(logError, { operation: 'updateKeyResultProgress - log' });
        }

        // Update objective progress
        await goalsService.updateObjectiveProgress(keyResultId);
    },

    /**
     * Update objective progress based on key results
     */
    async updateObjectiveProgress(keyResultId: string): Promise<void> {
        // Get objective ID from key result
        const { data: keyResult } = await supabase
            .from('key_results')
            .select('objective_id')
            .eq('id', keyResultId)
            .single();

        if (!keyResult) return;

        // Get all key results for this objective
        const { data: keyResults } = await supabase
            .from('key_results')
            .select('*')
            .eq('objective_id', keyResult.objective_id);

        if (!keyResults || keyResults.length === 0) return;

        // Calculate average progress
        const totalProgress = keyResults.reduce((sum, kr) => {
            const target = kr.target_value || 1; // Prevent divide by zero
            const progress = Math.min((kr.current_value / target) * 100, 100);
            return sum + progress;
        }, 0);

        const averageProgress = Math.round(totalProgress / keyResults.length);

        // Update objective
        const { error } = await supabase
            .from('objectives')
            .update({ progress: averageProgress })
            .eq('id', keyResult.objective_id);

        if (error) {
            handleSupabaseError(error, { operation: 'updateObjectiveProgress' });
        }
    },

    /**
     * Complete an objective
     */
    async completeObjective(objectiveId: string): Promise<void> {
        const { error } = await supabase
            .from('objectives')
            .update({ status: 'completed', progress: 100 })
            .eq('id', objectiveId);

        if (error) {
            handleSupabaseError(error, { operation: 'completeObjective', objectiveId });
        }
    },

    /**
     * Delete an objective
     */
    async deleteObjective(objectiveId: string): Promise<void> {
        const { error } = await supabase
            .from('objectives')
            .delete()
            .eq('id', objectiveId);

        if (error) {
            handleSupabaseError(error, { operation: 'deleteObjective', objectiveId });
        }
    },
};
