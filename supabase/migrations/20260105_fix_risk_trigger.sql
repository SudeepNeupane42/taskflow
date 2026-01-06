-- Complete Risk Score Setup
-- This includes all necessary functions and triggers for risk calculation

-- 1. Ensure the risk_score column exists
ALTER TABLE tasks 
ADD COLUMN IF NOT EXISTS risk_score INTEGER DEFAULT 0;

-- 2. Create Employee Metrics Table (if not exists)
CREATE TABLE IF NOT EXISTS employee_metrics (
    user_id UUID REFERENCES auth.users(id) PRIMARY KEY,
    active_tasks_count INTEGER DEFAULT 0,
    avg_delay_rate FLOAT DEFAULT 0,
    workload_score INTEGER DEFAULT 0,
    skill_history JSONB DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Risk Engine Function
CREATE OR REPLACE FUNCTION calculate_task_risk(
    p_deadline TIMESTAMPTZ,
    p_effort INTEGER,
    p_priority TEXT,
    p_assignee_id UUID
) RETURNS INTEGER AS $$
DECLARE
    v_days_remaining FLOAT;
    v_deadline_pressure FLOAT := 0;
    v_priority_weight FLOAT := 0;
    v_risk_score FLOAT := 0;
    v_employee_load FLOAT := 0;
    v_emp_active_tasks INTEGER := 0;
BEGIN
    -- 1. Deadline Pressure (Weighted 30%)
    IF p_deadline IS NOT NULL THEN
        v_days_remaining := EXTRACT(EPOCH FROM (p_deadline - NOW())) / 86400;
        
        IF v_days_remaining <= 0 THEN
            v_deadline_pressure := 100;
        ELSIF p_effort IS NOT NULL AND p_effort > 0 THEN
             v_deadline_pressure := ((p_effort / 8.0) / v_days_remaining) * 100;
        END IF;
    END IF;
    
    IF v_deadline_pressure > 100 THEN v_deadline_pressure := 100; END IF;
    
    -- 2. Priority Weight (Weighted 20%)
    IF LOWER(p_priority::text) = 'critical' THEN v_priority_weight := 100;
    ELSIF LOWER(p_priority::text) = 'high' THEN v_priority_weight := 75;
    ELSIF LOWER(p_priority::text) = 'medium' THEN v_priority_weight := 50;
    ELSE v_priority_weight := 25;
    END IF;

    -- 3. Employee Load (Weighted 15%)
    IF p_assignee_id IS NOT NULL THEN
        SELECT active_tasks_count INTO v_emp_active_tasks 
        FROM employee_metrics WHERE user_id = p_assignee_id;
        
        IF v_emp_active_tasks IS NULL THEN v_emp_active_tasks := 0; END IF;
        
        v_employee_load := (v_emp_active_tasks::FLOAT / 5.0) * 100;
        IF v_employee_load > 100 THEN v_employee_load := 100; END IF;
    ELSE
        v_employee_load := 0;
    END IF;

    -- Total Calculation
    v_risk_score := (v_deadline_pressure * 0.30) + 
                    (v_priority_weight * 0.20) + 
                    (v_employee_load * 0.15) +
                    (0 * 0.10) + -- Past Delay placeholder
                    (0 * 0.25);  -- Progress Gap placeholder

    RETURN LEAST(GREATEST(ROUND(v_risk_score), 0), 100);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Trigger Function
CREATE OR REPLACE FUNCTION update_task_risk_trigger() RETURNS TRIGGER AS $$
BEGIN
    NEW.risk_score := calculate_task_risk(
        NEW.deadline, 
        NEW.estimated_hours,
        NEW.priority::text,
        NEW.assignee_id
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 5. Create the trigger
DROP TRIGGER IF EXISTS trigger_update_task_risk ON public.tasks;
CREATE TRIGGER trigger_update_task_risk
    BEFORE INSERT OR UPDATE ON public.tasks
    FOR EACH ROW
    EXECUTE FUNCTION update_task_risk_trigger();

-- 6. Update all existing tasks to calculate their risk scores
UPDATE tasks 
SET risk_score = calculate_task_risk(
    deadline, 
    estimated_hours, 
    priority::text, 
    assignee_id
);
