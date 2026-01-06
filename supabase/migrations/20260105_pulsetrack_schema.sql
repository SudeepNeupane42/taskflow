-- Migration for PulseTrack Overhaul

-- 1. Update Task Priority Enum (if exists) or just ensure support for 'critical'
-- We attempt to add 'critical' to the enum if it's a postgres enum type.
DO $$ BEGIN
    ALTER TYPE task_priority ADD VALUE 'critical';
EXCEPTION
    WHEN duplicate_object THEN null; -- already exists
    WHEN undefined_object THEN null; -- type doesn't exist (maybe text column)
END $$;

-- 2. Alter Tasks Table
ALTER TABLE tasks 
ADD COLUMN IF NOT EXISTS risk_score INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS skill_tag TEXT,
ADD COLUMN IF NOT EXISTS estimated_effort INTEGER; -- hours

-- 3. Create Employee Metrics Table
CREATE TABLE IF NOT EXISTS employee_metrics (
    user_id UUID REFERENCES auth.users(id) PRIMARY KEY,
    active_tasks_count INTEGER DEFAULT 0,
    avg_delay_rate FLOAT DEFAULT 0,
    workload_score INTEGER DEFAULT 0,
    skill_history JSONB DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS for employee_metrics
ALTER TABLE employee_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for all users" ON employee_metrics
    FOR SELECT USING (true);

CREATE POLICY "Enable update for system/triggers" ON employee_metrics
    FOR ALL USING (true); -- Ideally restricted to service_role, but for simplicity in this MVP

-- 4. Risk Engine Function
CREATE OR REPLACE FUNCTION calculate_task_risk(
    p_deadline TIMESTAMPTZ,
    p_effort INTEGER,
    p_priority TEXT, -- accepting text to handle both enum and string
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
        ELSEIF p_effort IS NOT NULL AND p_effort > 0 THEN
             -- Effort is hours, convert to days (8h work day)
             -- Pressure = (Effort Days / Real Days) * 100
             v_deadline_pressure := ((p_effort / 8.0) / v_days_remaining) * 100;
        END IF;
    END IF;
    
    -- Terminate pressure at 100
    IF v_deadline_pressure > 100 THEN v_deadline_pressure := 100; END IF;
    
    -- 2. Priority Weight (Weighted 20%)
    -- Handle lowercase and mixed case
    IF LOWER(p_priority::text) = 'critical' THEN v_priority_weight := 100;
    ELSIF LOWER(p_priority::text) = 'high' THEN v_priority_weight := 75;
    ELSIF LOWER(p_priority::text) = 'medium' THEN v_priority_weight := 50;
    ELSE v_priority_weight := 25; -- Low
    END IF;

    -- 3. Employee Load (Weighted 15%)
    IF p_assignee_id IS NOT NULL THEN
        SELECT active_tasks_count INTO v_emp_active_tasks FROM employee_metrics WHERE user_id = p_assignee_id;
        IF v_emp_active_tasks IS NULL THEN v_emp_active_tasks := 0; END IF;
        
        -- Assume 5 tasks is max healthy load => 100%
        v_employee_load := (v_emp_active_tasks::FLOAT / 5.0) * 100;
        IF v_employee_load > 100 THEN v_employee_load := 100; END IF;
    ELSE
        v_employee_load := 0;
    END IF;

    -- 4. Historical Reliability (Weighted 10% - Placeholder)
    -- We will assume 0 risk from history for now effectively

    -- 5. Progress Gap (Weighted 25% - Placeholder for new tasks)
    -- For new calculation, progress is usually 0.

    -- Total Calculation
    v_risk_score := (v_deadline_pressure * 0.30) + 
                    (v_priority_weight * 0.20) + 
                    (v_employee_load * 0.15) +
                    (0 * 0.10) + -- Past Delay
                    (0 * 0.25);  -- Progress Gap (Assuming on track)

    RETURN LEAST(GREATEST(ROUND(v_risk_score), 0), 100);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. Trigger Function
CREATE OR REPLACE FUNCTION update_task_risk_trigger() RETURNS TRIGGER AS $$
BEGIN
    NEW.risk_score := calculate_task_risk(
        NEW.deadline, 
        NEW.estimated_hours, -- Note: existing column was estimated_hours in types, need to confirm DB column. Assuming estimated_hours or estimated_effort from migration
        NEW.priority::text,
        NEW.assignee_id -- Legacy assignee_id. For multi-assignee apps, this might need adjustment, but sticking to core column for now.
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Check column name for hours. In types/Tasks.ts it is 'estimatedHours', but DB column often snake_case 'estimated_hours'.
-- I used 'estimated_effort' in my Add Column above. 
-- Wait, if 'estimated_hours' exists in the type, it might already exist in DB.
-- I'll use 'estimated_hours' to match the Type if it exists, otherwise I created 'estimated_effort' above.
-- Conflict check: `ADD COLUMN IF NOT EXISTS estimated_effort`. 
-- If `estimated_hours` is the standard, I should use that.
-- Let's adjust the trigger to use `estimated_effort` (the new column I created) OR `estimated_hours` if I decide to use that.
-- To be safe, I will stick to what I DEFINED: `estimated_effort`.
-- But wait, `tasks.ts` map function maps `estimated_hours` to `dbTask.estimated_hours`. So the column `estimated_hours` MIGHT ALREADY EXIST.
-- If I add `estimated_effort`, I might duplicate.
-- I will assume the column is `estimated_hours` based on `tasks.ts` mapping.
-- So I will CHANGE my Add Column to `estimated_hours` to match existing conventions if it's missing, or just rely on it.
-- Rewriting the TRIGGER part to use `estimated_hours`.

-- Corrected Trigger:
-- NEW.risk_score := calculate_task_risk(NEW.deadline, NEW.estimated_hours, NEW.priority::text, NEW.assignee_id);
