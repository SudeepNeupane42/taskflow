/**
 * Custom error classes for better error handling and debugging
 */

export class AppError extends Error {
    constructor(
        message: string,
        public code: string,
        public statusCode: number = 500,
        public context?: Record<string, unknown>
    ) {
        super(message);
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
    }
}

export class DatabaseError extends AppError {
    constructor(message: string, context?: Record<string, unknown>) {
        super(message, 'DATABASE_ERROR', 500, context);
    }
}

export class ValidationError extends AppError {
    constructor(message: string, context?: Record<string, unknown>) {
        super(message, 'VALIDATION_ERROR', 400, context);
    }
}

export class AuthenticationError extends AppError {
    constructor(message: string = 'Not authenticated', context?: Record<string, unknown>) {
        super(message, 'AUTHENTICATION_ERROR', 401, context);
    }
}

export class NotFoundError extends AppError {
    constructor(resource: string, context?: Record<string, unknown>) {
        super(`${resource} not found`, 'NOT_FOUND', 404, context);
    }
}

export class AuthorizationError extends AppError {
    constructor(message: string = 'Not authorized', context?: Record<string, unknown>) {
        super(message, 'AUTHORIZATION_ERROR', 403, context);
    }
}

/**
 * Helper function to handle Supabase errors
 */
export function handleSupabaseError(error: unknown, context?: Record<string, unknown>): never {
    if (error && typeof error === 'object' && 'message' in error) {
        throw new DatabaseError(
            (error as { message: string }).message,
            { ...context, originalError: error }
        );
    }
    throw new DatabaseError('An unknown database error occurred', { ...context, originalError: error });
}
