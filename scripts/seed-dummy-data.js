import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

function loadEnv() {
    const envFiles = ['.env.local', '.env'];
    for (const envFile of envFiles) {
        try {
            const envPath = join(__dirname, '..', envFile);
            const envContent = readFileSync(envPath, 'utf-8');
            const envVars = {};
            envContent.split(/\r?\n/).forEach(line => {
                const match = line.match(/^\s*([^=:#\s]+)\s*=\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[^#\r\n]*?)\s*(?:#.*)?$/);
                if (match) {
                    const key = match[1].trim();
                    let value = match[2].trim();
                    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
                        value = value.substring(1, value.length - 1);
                    }
                    envVars[key] = value;
                }
            });
            Object.assign(process.env, envVars);
            console.log(`✅ Loaded environment from ${envFile}`);
            return true;
        } catch (e) {
            // Continue
        }
    }
    return false;
}

loadEnv();

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.error('❌ Error: Missing Supabase credentials');
    console.log('SUPABASE_URL:', SUPABASE_URL);
    console.log('SUPABASE_SERVICE_ROLE_KEY:', SUPABASE_SERVICE_ROLE_KEY ? '[PRESENT]' : 'undefined');
    process.exit(1);
}

const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});

const DUMMY_USERS = [
    { email: 'manager.jones@example.com', name: 'Robert Jones', role: 'manager' },
    { email: 'manager.smith@example.com', name: 'Sarah Smith', role: 'manager' },
    { email: 'emp.doe@example.com', name: 'John Doe', role: 'employee' },
    { email: 'emp.wilson@example.com', name: 'Emily Wilson', role: 'employee' },
    { email: 'emp.brown@example.com', name: 'Michael Brown', role: 'employee' },
];

const DUMMY_GOALS = [
    { title: 'Increase Sales by 20%', description: 'Q1 target for the sales team', priority: 'high' },
    { title: 'Reduce Server Latency', description: 'Optimize backend response times', priority: 'medium' },
    { title: 'Design New Homepage', description: 'Rebranding effort for the main site', priority: 'high' },
    { title: 'Launch Mobile App', description: 'Release the first version of the iOS app', priority: 'high' },
    { title: 'Update Documentation', description: 'Improve developer onboarding guides', priority: 'low' },
];

const DUMMY_TASKS = [
    { title: 'Fix Login Bug', description: 'Users report 500 errors during login', status: 'in_progress', priority: 'high' },
    { title: 'Database Migration', description: 'Upgrade PostgreSQL to version 16', status: 'todo', priority: 'medium' },
    { title: 'UI Review', description: 'Review the new dashboard mockups', status: 'completed', priority: 'low' },
    { title: 'Client Meeting', description: 'Discuss Q2 roadmap with major clients', status: 'todo', priority: 'high' },
    { title: 'Write Unit Tests', description: 'Achieve 80% coverage for the auth service', status: 'in_progress', priority: 'medium' },
    { title: 'Performance Audit', description: 'Identify bottlenecks in the API', status: 'todo', priority: 'medium' },
    { title: 'Dark Mode Support', description: 'Implement theme switching', status: 'todo', priority: 'low' },
    { title: 'API Documentation', description: 'Generate Swagger docs', status: 'completed', priority: 'low' },
    { title: 'User Feedback Survey', description: 'Send out quarterly surveys', status: 'todo', priority: 'medium' },
    { title: 'Bug Scrub', description: 'Categorize and prioritize backlog', status: 'in_progress', priority: 'high' },
];

async function seed() {
    console.log('🌱 Starting database seeding...');

    try {
        // 1. Create Users
        const createdUsers = [];
        const { data: usersData, error: listError } = await supabaseAdmin.auth.admin.listUsers();
        if (listError) throw listError;

        for (const u of DUMMY_USERS) {
            console.log(`👤 Processing user: ${u.email}...`);

            const existingUser = usersData.users.find(eu => eu.email === u.email);

            let userId;
            if (existingUser) {
                console.log(`   User already exists: ${u.email}`);
                userId = existingUser.id;
            } else {
                const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
                    email: u.email,
                    password: 'password123',
                    email_confirm: true,
                    user_metadata: { name: u.name, role: u.role }
                });

                if (createError) throw createError;
                userId = newUser.user.id;
                console.log(`   Created user: ${userId}`);
            }

            // Ensure role is set in user_roles
            await supabaseAdmin.from('user_roles').upsert({ user_id: userId, role: u.role }, { onConflict: 'user_id, role' });

            createdUsers.push({ id: userId, ...u });
        }

        // Get all profiles to include existing admin/etc
        const { data: profiles, error: pError } = await supabaseAdmin.from('profiles').select('id, name, email');
        if (pError) throw pError;

        const allUsers = profiles.map(p => {
            const u = createdUsers.find(cu => cu.id === p.id);
            return u || { id: p.id, name: p.name, email: p.email, role: 'unknown' };
        });

        // 2. Create Objectives (Goals)
        console.log('🎯 Creating goals...');
        // Fetch roles to identify managers
        const { data: roles } = await supabaseAdmin.from('user_roles').select('user_id, role');
        const managerIds = roles.filter(r => r.role === 'manager' || r.role === 'admin').map(r => r.user_id);
        const managers = allUsers.filter(u => managerIds.includes(u.id));

        if (managers.length === 0) {
            console.warn('⚠️ No managers found, using first user as owner');
            managers.push(allUsers[0]);
        }

        for (const g of DUMMY_GOALS) {
            const owner = managers[Math.floor(Math.random() * managers.length)];
            const { data: objective, error } = await supabaseAdmin.from('objectives').insert({
                title: g.title,
                description: g.description,
                owner_id: owner.id,
                start_date: new Date().toISOString(),
                end_date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
                status: 'active',
                progress: Math.floor(Math.random() * 50)
            }).select().single();

            if (error) {
                console.error(`   Error creating goal ${g.title}:`, error.message);
            } else {
                // Create Key Results for each objective
                await supabaseAdmin.from('key_results').insert([
                    { objective_id: objective.id, description: `Key Result 1 for ${g.title}`, target_value: 100, current_value: Math.floor(Math.random() * 40) },
                    { objective_id: objective.id, description: `Key Result 2 for ${g.title}`, target_value: 10, current_value: Math.floor(Math.random() * 5) }
                ]);
            }
        }

        // 3. Create Tasks
        console.log('📋 Creating tasks...');
        for (const t of DUMMY_TASKS) {
            const assignee = allUsers[Math.floor(Math.random() * allUsers.length)];
            const creator = managers[Math.floor(Math.random() * managers.length)];

            const { data: task, error } = await supabaseAdmin.from('tasks').insert({
                title: t.title,
                description: t.description,
                status: t.status,
                priority: t.priority,
                assignee_id: assignee.id,
                created_by: creator.id,
                deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                estimated_hours: Math.floor(Math.random() * 10) + 1,
                completion_percentage: t.status === 'completed' ? 100 : (t.status === 'in_progress' ? 40 : 0)
            }).select().single();

            if (error) {
                console.error(`   Error creating task ${t.title}:`, error.message);
            } else {
                // Create Subtasks
                await supabaseAdmin.from('subtasks').insert([
                    { task_id: task.id, title: 'Initial setup', completed: t.status === 'completed' },
                    { task_id: task.id, title: 'Final verification', completed: false }
                ]);
            }
        }

        // 4. Create Performance Reviews (Sample)
        console.log('⭐ Creating performance reviews...');
        const { data: cycles } = await supabaseAdmin.from('review_cycles').select('id');
        const cycle = cycles && cycles.length > 0 ? cycles[0] : null;

        if (cycle) {
            // Find employees (who are not managers/admins)
            const empIds = roles.filter(r => r.role === 'employee').map(r => r.user_id);
            const employees = allUsers.filter(u => empIds.includes(u.id));

            for (const emp of employees) {
                const reviewer = managers[Math.floor(Math.random() * managers.length)];
                const { error: rError } = await supabaseAdmin.from('performance_reviews').upsert({
                    cycle_id: cycle.id,
                    employee_id: emp.id,
                    reviewer_id: reviewer.id,
                    status: 'pending',
                    due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
                }, { onConflict: 'cycle_id, employee_id' });

                if (rError) console.error(`   Error creating review for ${emp.email}:`, rError.message);
            }
        } else {
            console.warn('⚠️ No review cycles found. Skipping reviews.');
        }

        console.log('✅ Seeding completed successfully!');

    } catch (error) {
        console.error('❌ Seeding failed:', error);
    }
}

seed();
