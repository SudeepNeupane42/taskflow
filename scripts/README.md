# Create Admin User Script

This script creates an admin user with the following credentials:
- **Email**: sudeepneupane77@gmail.com
- **Password**: 1234567890
- **Role**: admin

## Prerequisites

1. You need your Supabase Service Role Key
   - Go to your Supabase project dashboard
   - Navigate to Settings → API
   - Copy the `service_role` key (NOT the anon key)

2. Create a `.env.local` file in the `6thsem` directory with:
   ```
   VITE_SUPABASE_URL=your_supabase_project_url
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   ```

## Usage

Run the script using npm:

```bash
npm run create-admin
```

Or directly with node:

```bash
node scripts/create-admin-user.js
```

## What it does

1. Creates a new admin user in Supabase Auth
2. Sets up the user profile in the `profiles` table
3. Assigns the `admin` role in the `user_roles` table
4. If the user already exists, it updates the role to admin and resets the password

## Alternative: Manual Setup via Supabase Dashboard

If you prefer to create the user manually:

1. Go to your Supabase project dashboard
2. Navigate to **Authentication** → **Users**
3. Click **Add User** → **Create new user**
4. Enter:
   - Email: `sudeepneupane77@gmail.com`
   - Password: `1234567890`
   - Auto Confirm User: ✅ (checked)
5. Click **Create User**
6. After the user is created, go to **SQL Editor** and run:

```sql
-- Update the user's role to admin
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::app_role
FROM auth.users
WHERE email = 'sudeepneupane77@gmail.com'
ON CONFLICT (user_id) DO UPDATE SET role = 'admin'::app_role;

-- Update the profile name
UPDATE public.profiles
SET name = 'Sudeep Neupane'
WHERE email = 'sudeepneupane77@gmail.com';
```

## After running

You can now login to your application with:
- Email: `sudeepneupane77@gmail.com`
- Password: `1234567890`

