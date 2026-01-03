import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.76.1";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CreateUserRequest {
    email: string;
    password: string;
    name: string;
    role: 'admin' | 'manager' | 'employee';
}

serve(async (req: Request) => {
    if (req.method === "OPTIONS") {
        return new Response(null, { headers: corsHeaders });
    }

    try {
        const supabaseAdmin = createClient(
            Deno.env.get("SUPABASE_URL") ?? "",
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
            { auth: { persistSession: false } }
        );

        // Verify the requesting user is an admin
        const authHeader = req.headers.get("Authorization");
        if (!authHeader) {
            throw new Error("No authorization header");
        }

        const token = authHeader.replace("Bearer ", "");
        const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);

        if (authError || !user) {
            throw new Error("Unauthorized");
        }

        // Check if requesting user is admin
        const { data: roleData, error: roleError } = await supabaseAdmin
            .from("user_roles")
            .select("role")
            .eq("user_id", user.id)
            .single();

        if (roleError || roleData?.role !== "admin") {
            throw new Error("Only admins can create users");
        }

        const { email, password, name, role }: CreateUserRequest = await req.json();

        // Comprehensive input validation
        const errors: string[] = [];

        // Validate email
        if (!email || typeof email !== 'string') {
            errors.push('Email is required');
        } else {
            const trimmedEmail = email.trim();
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(trimmedEmail)) {
                errors.push('Invalid email format');
            }
            if (trimmedEmail.length > 255) {
                errors.push('Email must be 255 characters or less');
            }
        }

        // Validate password
        if (!password || typeof password !== 'string') {
            errors.push('Password is required');
        } else {
            if (password.length < 8) {
                errors.push('Password must be at least 8 characters');
            }
            if (password.length > 128) {
                errors.push('Password must be 128 characters or less');
            }
            if (!/[A-Z]/.test(password)) {
                errors.push('Password must contain at least one uppercase letter');
            }
            if (!/[0-9]/.test(password)) {
                errors.push('Password must contain at least one number');
            }
        }

        // Validate name
        if (!name || typeof name !== 'string') {
            errors.push('Name is required');
        } else {
            const trimmedName = name.trim();
            if (trimmedName.length === 0) {
                errors.push('Name cannot be empty');
            }
            if (trimmedName.length > 100) {
                errors.push('Name must be 100 characters or less');
            }
        }

        // Validate role
        const validRoles: Array<'admin' | 'manager' | 'employee'> = ['admin', 'manager', 'employee'];
        if (!role || !validRoles.includes(role)) {
            errors.push('Role must be one of: admin, manager, employee');
        }

        if (errors.length > 0) {
            throw new Error(`Validation failed: ${errors.join(', ')}`);
        }

        // Create the user
        const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
            user_metadata: {
                name,
                role,
            },
        });

        if (createError) {
            throw createError;
        }

        return new Response(
            JSON.stringify({
                success: true,
                user: newUser.user
            }),
            {
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                status: 200,
            }
        );
    } catch (error: any) {
        console.error("Error creating user:", error);
        return new Response(
            JSON.stringify({ error: error.message }),
            {
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                status: 400,
            }
        );
    }
});
