-- Seed Data for Performance Evaluation System
-- Inserts default KPIs and competencies

-- ============================================
-- Default KPIs
-- ============================================

INSERT INTO public.kpis (name, description, measurement_type, target_value, role, category) VALUES
-- Productivity KPIs
('Task Completion Rate', 'Percentage of assigned tasks completed on time', 'percentage', 90, 'employee', 'productivity'),
('Tasks Completed Per Month', 'Number of tasks completed in a month', 'number', 15, 'employee', 'productivity'),
('Average Task Duration', 'Average time taken to complete tasks (in hours)', 'time', 8, 'employee', 'efficiency'),

-- Quality KPIs
('First-Time Quality Rate', 'Percentage of tasks completed without revisions', 'percentage', 85, 'employee', 'quality'),
('Rework Rate', 'Percentage of tasks requiring rework', 'percentage', 10, 'employee', 'quality'),

-- Timeliness KPIs
('On-Time Delivery Rate', 'Percentage of tasks delivered by deadline', 'percentage', 95, 'employee', 'timeliness'),
('Overdue Tasks', 'Number of currently overdue tasks', 'number', 0, 'employee', 'timeliness'),

-- Collaboration KPIs
('Peer Feedback Score', 'Average rating from peer reviews', 'number', 4, 'employee', 'collaboration'),
('Team Contribution', 'Number of collaborative tasks participated in', 'number', 10, 'employee', 'collaboration'),

-- Manager-specific KPIs
('Team Task Completion Rate', 'Percentage of team tasks completed on time', 'percentage', 90, 'manager', 'team_performance'),
('Team Member Satisfaction', 'Average satisfaction score from team members', 'number', 4, 'manager', 'leadership'),
('Goal Achievement Rate', 'Percentage of team goals achieved', 'percentage', 85, 'manager', 'goal_management');

-- ============================================
-- Default Competencies
-- ============================================

INSERT INTO public.competencies (name, description, category) VALUES
-- Technical Competencies
('Technical Proficiency', 'Mastery of required technical skills and tools', 'technical'),
('Problem Solving', 'Ability to identify and resolve complex problems', 'technical'),
('Attention to Detail', 'Accuracy and thoroughness in work', 'technical'),
('Time Management', 'Ability to prioritize and manage time effectively', 'technical'),

-- Soft Skills
('Communication', 'Clear and effective verbal and written communication', 'soft_skills'),
('Teamwork', 'Ability to collaborate effectively with others', 'soft_skills'),
('Adaptability', 'Flexibility in handling change and new situations', 'soft_skills'),
('Initiative', 'Proactive approach to work and problem-solving', 'soft_skills'),

-- Leadership (for managers)
('Team Leadership', 'Ability to lead, motivate, and develop team members', 'leadership'),
('Decision Making', 'Sound judgment in making timely decisions', 'leadership'),
('Conflict Resolution', 'Ability to mediate and resolve team conflicts', 'leadership'),
('Strategic Thinking', 'Long-term planning and strategic vision', 'leadership'),

-- Domain Knowledge
('Industry Knowledge', 'Understanding of industry trends and best practices', 'domain_knowledge'),
('Process Knowledge', 'Understanding of company processes and procedures', 'domain_knowledge');

-- ============================================
-- Role Competency Requirements
-- ============================================

-- Employee competencies
INSERT INTO public.role_competencies (role, competency_id, required_level) 
SELECT 'employee', id, 3 FROM public.competencies 
WHERE category IN ('technical', 'soft_skills', 'domain_knowledge');

-- Manager competencies (includes all employee competencies plus leadership)
INSERT INTO public.role_competencies (role, competency_id, required_level)
SELECT 'manager', id, 4 FROM public.competencies
WHERE category IN ('technical', 'soft_skills', 'leadership', 'domain_knowledge');

-- Admin competencies
INSERT INTO public.role_competencies (role, competency_id, required_level)
SELECT 'admin', id, 4 FROM public.competencies
WHERE category IN ('technical', 'soft_skills', 'leadership', 'domain_knowledge');

-- ============================================
-- Sample Review Cycle (Optional - for testing)
-- ============================================

-- Get the first admin user ID for created_by
DO $$
DECLARE
  admin_user_id UUID;
BEGIN
  SELECT id INTO admin_user_id 
  FROM auth.users 
  LIMIT 1;

  IF admin_user_id IS NOT NULL THEN
    -- Create Q1 2025 Review Cycle
    INSERT INTO public.review_cycles (name, description, start_date, end_date, status, created_by) VALUES
    ('Q1 2025 Performance Review', 'First quarter performance review for 2025', '2025-01-01', '2025-03-31', 'draft', admin_user_id);
  END IF;
END $$;

-- ============================================
-- Sample Review Questions Template
-- ============================================

-- Get the review cycle ID and insert questions
DO $$
DECLARE
  cycle_id_var UUID;
BEGIN
  SELECT id INTO cycle_id_var 
  FROM public.review_cycles 
  WHERE name = 'Q1 2025 Performance Review'
  LIMIT 1;

  IF cycle_id_var IS NOT NULL THEN
    INSERT INTO public.review_questions (cycle_id, question_text, category, weight, max_score, order_index) VALUES
    -- Technical Skills
    (cycle_id_var, 'Demonstrates strong technical skills required for the role', 'technical_skills', 1.0, 5, 1),
    (cycle_id_var, 'Effectively solves complex problems', 'technical_skills', 1.0, 5, 2),
    (cycle_id_var, 'Maintains high quality standards in work', 'technical_skills', 1.0, 5, 3),
    
    -- Communication
    (cycle_id_var, 'Communicates clearly and effectively with team members', 'communication', 1.0, 5, 4),
    (cycle_id_var, 'Provides constructive feedback to peers', 'communication', 0.8, 5, 5),
    
    -- Teamwork
    (cycle_id_var, 'Collaborates effectively with team members', 'teamwork', 1.0, 5, 6),
    (cycle_id_var, 'Supports team goals and objectives', 'teamwork', 1.0, 5, 7),
    
    -- Productivity
    (cycle_id_var, 'Completes tasks on time and meets deadlines', 'productivity', 1.2, 5, 8),
    (cycle_id_var, 'Manages time and priorities effectively', 'productivity', 1.0, 5, 9),
    
    -- Initiative
    (cycle_id_var, 'Takes initiative to improve processes', 'initiative', 0.8, 5, 10),
    (cycle_id_var, 'Proactively identifies and addresses issues', 'initiative', 0.8, 5, 11);
  END IF;
END $$;
