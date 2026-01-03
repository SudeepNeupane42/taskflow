import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.76.1';
import { corsHeaders } from '../_shared/cors.ts';

// Input validation schema
interface NotificationInput {
    userId: string;
    type: 'info' | 'warning' | 'error' | 'success' | 'task_assigned' | 'task_updated' | 'comment_added';
    title: string;
    message: string;
    link?: string;
}

function validateNotificationInput(data: any): NotificationInput {
    const errors: string[] = [];

    // Validate userId
    if (!data.userId || typeof data.userId !== 'string') {
        errors.push('userId is required and must be a string');
    } else if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(data.userId)) {
        errors.push('userId must be a valid UUID');
    }

    // Validate type
    const validTypes = ['info', 'warning', 'error', 'success', 'task_assigned', 'task_updated', 'comment_added'];
    if (!data.type || !validTypes.includes(data.type)) {
        errors.push(`type must be one of: ${validTypes.join(', ')}`);
    }

    // Validate title
    if (!data.title || typeof data.title !== 'string') {
        errors.push('title is required and must be a string');
    } else {
        const trimmedTitle = data.title.trim();
        if (trimmedTitle.length === 0) {
            errors.push('title cannot be empty');
        } else if (trimmedTitle.length > 100) {
            errors.push('title must be 100 characters or less');
        }
    }

    // Validate message
    if (!data.message || typeof data.message !== 'string') {
        errors.push('message is required and must be a string');
    } else {
        const trimmedMessage = data.message.trim();
        if (trimmedMessage.length === 0) {
            errors.push('message cannot be empty');
        } else if (trimmedMessage.length > 500) {
            errors.push('message must be 500 characters or less');
        }
    }

    // Validate link (optional)
    if (data.link !== undefined && data.link !== null) {
        if (typeof data.link !== 'string') {
            errors.push('link must be a string');
        } else if (data.link.trim().length > 0) {
            try {
                new URL(data.link);
            } catch {
                errors.push('link must be a valid URL');
            }
        }
    }

    if (errors.length > 0) {
        throw new Error(`Validation failed: ${errors.join(', ')}`);
    }

    return {
        userId: data.userId,
        type: data.type,
        title: data.title.trim(),
        message: data.message.trim(),
        link: data.link?.trim() || undefined,
    };
}

Deno.serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response(null, { headers: corsHeaders });
    }

    try {
        const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
        const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        // Verify authentication
        const authHeader = req.headers.get('Authorization');
        if (!authHeader) {
            return new Response(
                JSON.stringify({ error: 'Missing authorization header' }),
                { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
        }

        const token = authHeader.replace('Bearer ', '');
        const { data: { user }, error: authError } = await supabase.auth.getUser(token);

        if (authError || !user) {
            return new Response(
                JSON.stringify({ error: 'Unauthorized' }),
                { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
        }

        // Check if user is admin or manager (only they can create notifications)
        const { data: roleData } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', user.id)
            .single();

        if (!roleData || (roleData.role !== 'admin' && roleData.role !== 'manager')) {
            return new Response(
                JSON.stringify({ error: 'Only admins and managers can create notifications' }),
                { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
        }

        // Validate and sanitize input
        const body = await req.json();
        const validated = validateNotificationInput(body);

        // Create notification
        const { data, error } = await supabase
            .from('notifications')
            .insert({
                user_id: validated.userId,
                type: validated.type,
                title: validated.title,
                message: validated.message,
                link: validated.link,
                read: false,
            })
            .select()
            .single();

        if (error) {
            console.error('Database error:', error);
            throw error;
        }

        return new Response(
            JSON.stringify({ success: true, notification: data }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    } catch (error: any) {
        console.error('Error in create-notification:', error);
        return new Response(
            JSON.stringify({ error: error.message }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }
});
