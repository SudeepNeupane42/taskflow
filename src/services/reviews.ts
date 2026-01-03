import { supabase } from '@/integrations/supabase/client';
import { PerformanceReview, ReviewCycle, ReviewResponse } from '@/types/performance';
import { handleSupabaseError } from './errors';

/**
 * Performance Reviews Service
 */
export const reviewsService = {
    /**
     * Get all review cycles
     */
    async getReviewCycles(): Promise<ReviewCycle[]> {
        const { data, error } = await supabase
            .from('review_cycles')
            .select('*')
            .order('start_date', { ascending: false });

        if (error) {
            handleSupabaseError(error, { operation: 'getReviewCycles' });
        }

        return data || [];
    },

    /**
     * Get reviews for an employee
     */
    async getEmployeeReviews(employeeId: string): Promise<PerformanceReview[]> {
        const { data, error } = await supabase
            .from('performance_reviews')
            .select(`
        *,
        cycle:review_cycles(*),
        review_responses(
          *,
          question:review_questions(*)
        )
      `)
            .eq('employee_id', employeeId)
            .order('created_at', { ascending: false });

        if (error) {
            handleSupabaseError(error, { operation: 'getEmployeeReviews', employeeId });
        }

        return data || [];
    },

    /**
     * Get pending reviews for an employee
     */
    async getPendingReviews(employeeId: string): Promise<PerformanceReview[]> {
        const { data, error } = await supabase
            .from('performance_reviews')
            .select(`
        *,
        cycle:review_cycles(*)
      `)
            .eq('employee_id', employeeId)
            .in('status', ['pending', 'self_assessment'])
            .order('due_date', { ascending: true });

        if (error) {
            handleSupabaseError(error, { operation: 'getPendingReviews', employeeId });
        }

        return data || [];
    },

    /**
     * Submit self-assessment
     */
    async submitSelfAssessment(
        reviewId: string,
        responses: Array<{ questionId: string; score?: number; comments?: string }>
    ): Promise<void> {
        // Insert all responses
        const responseData = responses.map((r) => ({
            review_id: reviewId,
            question_id: r.questionId,
            response_type: 'self' as const,
            score: r.score,
            comments: r.comments,
        }));

        const { error: insertError } = await supabase
            .from('review_responses')
            .upsert(responseData);

        if (insertError) {
            handleSupabaseError(insertError, { operation: 'submitSelfAssessment' });
        }

        // Update review status
        const { error: updateError } = await supabase
            .from('performance_reviews')
            .update({
                status: 'manager_review',
                self_assessment_completed_at: new Date().toISOString(),
            })
            .eq('id', reviewId);

        if (updateError) {
            handleSupabaseError(updateError, { operation: 'submitSelfAssessment - update' });
        }
    },

    /**
     * Submit manager review
     */
    async submitManagerReview(
        reviewId: string,
        responses: Array<{ questionId: string; score?: number; comments?: string }>,
        finalRating: number,
        overallComments?: string,
        strengths?: string,
        areasForImprovement?: string
    ): Promise<void> {
        // Insert all responses
        const responseData = responses.map((r) => ({
            review_id: reviewId,
            question_id: r.questionId,
            response_type: 'manager' as const,
            score: r.score,
            comments: r.comments,
        }));

        const { error: insertError } = await supabase
            .from('review_responses')
            .upsert(responseData);

        if (insertError) {
            handleSupabaseError(insertError, { operation: 'submitManagerReview' });
        }

        // Update review with final rating
        const { error: updateError } = await supabase
            .from('performance_reviews')
            .update({
                status: 'completed',
                manager_review_completed_at: new Date().toISOString(),
                final_rating: finalRating,
                overall_comments: overallComments,
                strengths,
                areas_for_improvement: areasForImprovement,
            })
            .eq('id', reviewId);

        if (updateError) {
            handleSupabaseError(updateError, { operation: 'submitManagerReview - update' });
        }
    },
};
