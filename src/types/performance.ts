/**
 * Performance Evaluation Type Definitions
 */

// KPI Types
export interface KPI {
    id: string;
    name: string;
    description?: string;
    measurement_type: 'percentage' | 'number' | 'currency' | 'time' | 'boolean';
    target_value?: number;
    role?: 'admin' | 'manager' | 'employee';
    category: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface EmployeeKPI {
    id: string;
    employee_id: string;
    kpi_id: string;
    target_value: number;
    current_value: number;
    period: string;
    status: 'active' | 'archived';
    created_at: string;
    updated_at: string;
    kpi?: KPI;
}

export interface KPIHistory {
    id: string;
    employee_kpi_id: string;
    value: number;
    notes?: string;
    recorded_at: string;
}

// Goal/OKR Types
export interface Objective {
    id: string;
    title: string;
    description?: string;
    owner_id: string;
    parent_id?: string;
    start_date: string;
    end_date: string;
    status: 'draft' | 'active' | 'completed' | 'cancelled';
    progress: number;
    created_at: string;
    updated_at: string;
    key_results?: KeyResult[];
    owner_name?: string;
}

export interface KeyResult {
    id: string;
    objective_id: string;
    description: string;
    target_value: number;
    current_value: number;
    unit?: string;
    created_at: string;
    updated_at: string;
}

export interface GoalUpdate {
    id: string;
    key_result_id: string;
    previous_value?: number;
    new_value: number;
    notes?: string;
    updated_by: string;
    created_at: string;
}

// Performance Review Types
export interface ReviewCycle {
    id: string;
    name: string;
    description?: string;
    start_date: string;
    end_date: string;
    status: 'draft' | 'active' | 'completed' | 'cancelled';
    created_by: string;
    created_at: string;
    updated_at: string;
}

export interface PerformanceReview {
    id: string;
    cycle_id: string;
    employee_id: string;
    reviewer_id: string;
    status: 'pending' | 'self_assessment' | 'manager_review' | 'completed' | 'cancelled';
    self_assessment_completed_at?: string;
    manager_review_completed_at?: string;
    final_rating?: number;
    overall_comments?: string;
    strengths?: string;
    areas_for_improvement?: string;
    development_plan?: string;
    due_date?: string;
    created_at: string;
    updated_at: string;
    employee_name?: string;
    reviewer_name?: string;
    cycle?: ReviewCycle;
}

export interface ReviewQuestion {
    id: string;
    cycle_id: string;
    question_text: string;
    category: string;
    weight: number;
    max_score: number;
    is_required: boolean;
    order_index: number;
    created_at: string;
}

export interface ReviewResponse {
    id: string;
    review_id: string;
    question_id: string;
    response_type: 'self' | 'manager';
    score?: number;
    comments?: string;
    created_at: string;
    updated_at: string;
    question?: ReviewQuestion;
}

// Competency Types
export interface Competency {
    id: string;
    name: string;
    description?: string;
    category: string;
    is_active: boolean;
    created_at: string;
}

export interface RoleCompetency {
    id: string;
    role: 'admin' | 'manager' | 'employee';
    competency_id: string;
    required_level: number;
    created_at: string;
    competency?: Competency;
}

export interface EmployeeCompetency {
    id: string;
    employee_id: string;
    competency_id: string;
    current_level?: number;
    target_level?: number;
    assessed_at?: string;
    assessed_by?: string;
    notes?: string;
    created_at: string;
    updated_at: string;
    competency?: Competency;
}

// 360 Feedback Types
export interface FeedbackRequest {
    id: string;
    review_id?: string;
    requestor_id: string;
    respondent_id: string;
    feedback_type: 'peer' | 'upward' | 'self' | 'manager';
    status: 'pending' | 'completed' | 'declined';
    anonymous: boolean;
    due_date?: string;
    created_at: string;
    completed_at?: string;
    requestor_name?: string;
    respondent_name?: string;
}

export interface FeedbackResponse {
    id: string;
    request_id: string;
    ratings?: Record<string, number>;
    strengths?: string;
    areas_for_improvement?: string;
    additional_comments?: string;
    submitted_at: string;
}

// Performance Dashboard Types
export interface PerformanceMetrics {
    task_completion_rate: number;
    on_time_delivery_rate: number;
    average_task_duration: number;
    quality_score: number;
    kpi_achievement_rate: number;
    goal_completion_rate: number;
}

export interface PerformanceTrend {
    period: string;
    value: number;
    target?: number;
}
