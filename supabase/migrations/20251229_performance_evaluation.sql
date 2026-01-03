-- Performance Evaluation System Migration
-- Creates tables for KPIs, Goals, Reviews, and Competencies

-- ============================================
-- KPI (Key Performance Indicators) Tables
-- ============================================

-- KPI Definitions
CREATE TABLE public.kpis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  measurement_type TEXT NOT NULL CHECK (measurement_type IN ('percentage', 'number', 'currency', 'time', 'boolean')),
  target_value DECIMAL(10,2),
  role app_role, -- null means applies to all roles
  category TEXT NOT NULL, -- productivity, quality, efficiency, collaboration
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Employee KPI Assignments
CREATE TABLE public.employee_kpis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kpi_id UUID NOT NULL REFERENCES public.kpis(id) ON DELETE CASCADE,
  target_value DECIMAL(10,2) NOT NULL,
  current_value DECIMAL(10,2) DEFAULT 0,
  period TEXT NOT NULL, -- Q1-2024, Q2-2024, 2024, etc.
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(employee_id, kpi_id, period)
);

-- KPI History for tracking changes over time
CREATE TABLE public.kpi_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_kpi_id UUID NOT NULL REFERENCES public.employee_kpis(id) ON DELETE CASCADE,
  value DECIMAL(10,2) NOT NULL,
  notes TEXT,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- Goals and Objectives (OKRs)
-- ============================================

-- Objectives
CREATE TABLE public.objectives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES public.objectives(id) ON DELETE SET NULL, -- for hierarchical goals
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status TEXT DEFAULT 'active' CHECK (status IN ('draft', 'active', 'completed', 'cancelled')),
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Key Results
CREATE TABLE public.key_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  objective_id UUID NOT NULL REFERENCES public.objectives(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  target_value DECIMAL(10,2) NOT NULL,
  current_value DECIMAL(10,2) DEFAULT 0,
  unit TEXT, -- %, count, hours, etc.
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Goal Updates/Progress Logs
CREATE TABLE public.goal_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key_result_id UUID NOT NULL REFERENCES public.key_results(id) ON DELETE CASCADE,
  previous_value DECIMAL(10,2),
  new_value DECIMAL(10,2) NOT NULL,
  notes TEXT,
  updated_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- Performance Review System
-- ============================================

-- Review Cycles (Quarterly, Annual, etc.)
CREATE TABLE public.review_cycles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'completed', 'cancelled')),
  created_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Performance Reviews
CREATE TABLE public.performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cycle_id UUID NOT NULL REFERENCES public.review_cycles(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'self_assessment', 'manager_review', 'completed', 'cancelled')),
  self_assessment_completed_at TIMESTAMPTZ,
  manager_review_completed_at TIMESTAMPTZ,
  final_rating DECIMAL(3,2), -- e.g., 4.5 out of 5
  overall_comments TEXT,
  strengths TEXT,
  areas_for_improvement TEXT,
  development_plan TEXT,
  due_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(cycle_id, employee_id)
);

-- Review Questions/Criteria
CREATE TABLE public.review_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cycle_id UUID NOT NULL REFERENCES public.review_cycles(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  category TEXT NOT NULL, -- technical_skills, communication, teamwork, etc.
  weight DECIMAL(3,2) DEFAULT 1.0, -- for weighted scoring
  max_score INTEGER DEFAULT 5,
  is_required BOOLEAN DEFAULT true,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Review Responses
CREATE TABLE public.review_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id UUID NOT NULL REFERENCES public.performance_reviews(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.review_questions(id) ON DELETE CASCADE,
  response_type TEXT NOT NULL CHECK (response_type IN ('self', 'manager')),
  score INTEGER,
  comments TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(review_id, question_id, response_type)
);

-- ============================================
-- Competency Framework
-- ============================================

-- Competency Definitions
CREATE TABLE public.competencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL, -- technical, soft_skills, leadership, domain_knowledge
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Role Competency Requirements
CREATE TABLE public.role_competencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role app_role NOT NULL,
  competency_id UUID NOT NULL REFERENCES public.competencies(id) ON DELETE CASCADE,
  required_level INTEGER NOT NULL CHECK (required_level >= 1 AND required_level <= 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(role, competency_id)
);

-- Employee Competency Assessments
CREATE TABLE public.employee_competencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  competency_id UUID NOT NULL REFERENCES public.competencies(id) ON DELETE CASCADE,
  current_level INTEGER CHECK (current_level >= 1 AND current_level <= 5),
  target_level INTEGER CHECK (target_level >= 1 AND target_level <= 5),
  assessed_at TIMESTAMPTZ,
  assessed_by UUID REFERENCES auth.users(id),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(employee_id, competency_id)
);

-- ============================================
-- 360-Degree Feedback
-- ============================================

-- Feedback Requests
CREATE TABLE public.feedback_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id UUID REFERENCES public.performance_reviews(id) ON DELETE CASCADE,
  requestor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  respondent_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  feedback_type TEXT NOT NULL CHECK (feedback_type IN ('peer', 'upward', 'self', 'manager')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'declined')),
  anonymous BOOLEAN DEFAULT false,
  due_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- Feedback Responses
CREATE TABLE public.feedback_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES public.feedback_requests(id) ON DELETE CASCADE,
  ratings JSONB, -- {communication: 4, teamwork: 5, problem_solving: 4, ...}
  strengths TEXT,
  areas_for_improvement TEXT,
  additional_comments TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- Indexes for Performance
-- ============================================

CREATE INDEX idx_employee_kpis_employee ON public.employee_kpis(employee_id);
CREATE INDEX idx_employee_kpis_period ON public.employee_kpis(period);
CREATE INDEX idx_kpi_history_employee_kpi ON public.kpi_history(employee_kpi_id);

CREATE INDEX idx_objectives_owner ON public.objectives(owner_id);
CREATE INDEX idx_objectives_status ON public.objectives(status);
CREATE INDEX idx_objectives_dates ON public.objectives(start_date, end_date);
CREATE INDEX idx_key_results_objective ON public.key_results(objective_id);

CREATE INDEX idx_performance_reviews_employee ON public.performance_reviews(employee_id);
CREATE INDEX idx_performance_reviews_reviewer ON public.performance_reviews(reviewer_id);
CREATE INDEX idx_performance_reviews_cycle ON public.performance_reviews(cycle_id);
CREATE INDEX idx_performance_reviews_status ON public.performance_reviews(status);

CREATE INDEX idx_review_responses_review ON public.review_responses(review_id);
CREATE INDEX idx_employee_competencies_employee ON public.employee_competencies(employee_id);
CREATE INDEX idx_feedback_requests_respondent ON public.feedback_requests(respondent_id);

-- ============================================
-- Row Level Security Policies
-- ============================================

-- Enable RLS
ALTER TABLE public.kpis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_kpis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kpi_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.objectives ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.key_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goal_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_cycles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.performance_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_competencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_competencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback_responses ENABLE ROW LEVEL SECURITY;

-- KPI Policies
CREATE POLICY "Users can view all KPIs"
  ON public.kpis FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage KPIs"
  ON public.kpis FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Employee KPI Policies
CREATE POLICY "Users can view own KPIs"
  ON public.employee_kpis FOR SELECT
  TO authenticated
  USING (
    employee_id = auth.uid() 
    OR public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'manager')
  );

CREATE POLICY "Managers and admins can manage KPIs"
  ON public.employee_kpis FOR ALL
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'manager')
  );

-- Objectives Policies
CREATE POLICY "Users can view own and team objectives"
  ON public.objectives FOR SELECT
  TO authenticated
  USING (
    owner_id = auth.uid()
    OR public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'manager')
  );

CREATE POLICY "Users can create own objectives"
  ON public.objectives FOR INSERT
  TO authenticated
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Users can update own objectives"
  ON public.objectives FOR UPDATE
  TO authenticated
  USING (
    owner_id = auth.uid()
    OR public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'manager')
  );

-- Performance Review Policies
CREATE POLICY "Users can view own reviews"
  ON public.performance_reviews FOR SELECT
  TO authenticated
  USING (
    employee_id = auth.uid()
    OR reviewer_id = auth.uid()
    OR public.has_role(auth.uid(), 'admin')
  );

CREATE POLICY "Managers and admins can create reviews"
  ON public.performance_reviews FOR INSERT
  TO authenticated
  WITH CHECK (
    public.has_role(auth.uid(), 'admin')
    OR public.has_role(auth.uid(), 'manager')
  );

CREATE POLICY "Reviewers can update reviews"
  ON public.performance_reviews FOR UPDATE
  TO authenticated
  USING (
    reviewer_id = auth.uid()
    OR employee_id = auth.uid()
    OR public.has_role(auth.uid(), 'admin')
  );

-- Feedback Policies
CREATE POLICY "Users can view own feedback requests"
  ON public.feedback_requests FOR SELECT
  TO authenticated
  USING (
    requestor_id = auth.uid()
    OR respondent_id = auth.uid()
    OR public.has_role(auth.uid(), 'admin')
  );

CREATE POLICY "Users can respond to feedback requests"
  ON public.feedback_responses FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.feedback_requests
      WHERE id = request_id AND respondent_id = auth.uid()
    )
  );

-- ============================================
-- Triggers for updated_at
-- ============================================

CREATE TRIGGER update_kpis_updated_at
  BEFORE UPDATE ON public.kpis
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_employee_kpis_updated_at
  BEFORE UPDATE ON public.employee_kpis
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_objectives_updated_at
  BEFORE UPDATE ON public.objectives
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_key_results_updated_at
  BEFORE UPDATE ON public.key_results
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_review_cycles_updated_at
  BEFORE UPDATE ON public.review_cycles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_performance_reviews_updated_at
  BEFORE UPDATE ON public.performance_reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_review_responses_updated_at
  BEFORE UPDATE ON public.review_responses
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_employee_competencies_updated_at
  BEFORE UPDATE ON public.employee_competencies
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();
