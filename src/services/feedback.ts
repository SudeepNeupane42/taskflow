import { supabase } from '@/integrations/supabase/client';
import { FeedbackRequest, FeedbackResponse } from '@/types/performance';
import { handleSupabaseError } from './errors';

/**
 * 360-Degree Feedback Service
 */
export const feedbackService = {
    /**
     * Get feedback requests for a user (as respondent)
     */
    async getPendingFeedbackRequests(userId: string): Promise<FeedbackRequest[]> {
        const { data, error } = await supabase
            .from('feedback_requests')
            .select('*')
            .eq('respondent_id', userId)
            .eq('status', 'pending')
            .order('created_at', { ascending: false });

        if (error) {
            handleSupabaseError(error, { operation: 'getPendingFeedbackRequests', userId });
        }

        return data || [];
    },

    /**
     * Get feedback received by a user
     */
    async getReceivedFeedback(userId: string): Promise<FeedbackResponse[]> {
        const { data, error } = await supabase
            .from('feedback_requests')
            .select(`
        *,
        feedback_responses(*)
      `)
            .eq('requestor_id', userId)
            .eq('status', 'completed')
            .order('completed_at', { ascending: false });

        if (error) {
            handleSupabaseError(error, { operation: 'getReceivedFeedback', userId });
        }

        // Flatten the responses
        const responses: FeedbackResponse[] = [];
        data?.forEach((request: any) => {
            if (request.feedback_responses) {
                const feedbackResponses = Array.isArray(request.feedback_responses)
                    ? request.feedback_responses
                    : [request.feedback_responses];

                feedbackResponses.forEach((response: FeedbackResponse) => {
                    responses.push(response);
                });
            }
        });

        return responses;
    },

    /**
     * Request feedback from someone
     */
    async requestFeedback(
        requestorId: string,
        respondentId: string,
        feedbackType: 'peer' | 'upward' | 'manager',
        reviewId?: string,
        anonymous: boolean = false
    ): Promise<FeedbackRequest> {
        const { data, error } = await supabase
            .from('feedback_requests')
            .insert({
                requestor_id: requestorId,
                respondent_id: respondentId,
                feedback_type: feedbackType,
                review_id: reviewId,
                anonymous,
                status: 'pending',
            })
            .select()
            .single();

        if (error) {
            handleSupabaseError(error, { operation: 'requestFeedback' });
        }

        if (!data) {
            throw new Error('Failed to create feedback request');
        }

        return data;
    },

    /**
     * Submit feedback response
     */
    async submitFeedback(
        requestId: string,
        ratings: Record<string, number>,
        strengths?: string,
        areasForImprovement?: string,
        additionalComments?: string
    ): Promise<void> {
        // Insert feedback response
        const { error: insertError } = await supabase
            .from('feedback_responses')
            .insert({
                request_id: requestId,
                ratings,
                strengths,
                areas_for_improvement: areasForImprovement,
                additional_comments: additionalComments,
            });

        if (insertError) {
            handleSupabaseError(insertError, { operation: 'submitFeedback' });
        }

        // Update request status
        const { error: updateError } = await supabase
            .from('feedback_requests')
            .update({
                status: 'completed',
                completed_at: new Date().toISOString(),
            })
            .eq('id', requestId);

        if (updateError) {
            handleSupabaseError(updateError, { operation: 'submitFeedback - update' });
        }
    },

    /**
     * Get aggregated feedback for a user
     */
    async getAggregatedFeedback(userId: string): Promise<{
        averageRatings: Record<string, number>;
        feedbackCount: number;
        commonStrengths: string[];
        commonImprovements: string[];
    }> {
        const responses = await feedbackService.getReceivedFeedback(userId);

        if (responses.length === 0) {
            return {
                averageRatings: {},
                feedbackCount: 0,
                commonStrengths: [],
                commonImprovements: [],
            };
        }

        // Calculate average ratings
        const ratingsSum: Record<string, number> = {};
        const ratingsCount: Record<string, number> = {};

        responses.forEach((response) => {
            if (response.ratings) {
                Object.entries(response.ratings).forEach(([key, value]) => {
                    ratingsSum[key] = (ratingsSum[key] || 0) + (value as number);
                    ratingsCount[key] = (ratingsCount[key] || 0) + 1;
                });
            }
        });

        const averageRatings: Record<string, number> = {};
        Object.keys(ratingsSum).forEach((key) => {
            averageRatings[key] = ratingsSum[key] / ratingsCount[key];
        });

        // Extract common themes (simplified - in production, use NLP)
        const strengths = responses
            .map((r) => r.strengths)
            .filter(Boolean)
            .slice(0, 5);
        const improvements = responses
            .map((r) => r.areas_for_improvement)
            .filter(Boolean)
            .slice(0, 5);

        return {
            averageRatings,
            feedbackCount: responses.length,
            commonStrengths: strengths as string[],
            commonImprovements: improvements as string[],
        };
    },
};
