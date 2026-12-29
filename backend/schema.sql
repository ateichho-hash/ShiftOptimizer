-- Schema for Weekly Shifts and Roles feature (Supabase / PostgreSQL)
-- Note: business_id is text to allow flexible tenant isolation

-- 1. Dynamic business roles (e.g., waiter, bartender, cook)
CREATE TABLE IF NOT EXISTS public.roles (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    business_id text NOT NULL,
    name text NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE (business_id, name)
);

-- 2. Weekly shifts
CREATE TABLE IF NOT EXISTS public.shifts (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    business_id text NOT NULL,
    week_start date NOT NULL,
    day_of_week integer NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
    shift_type text NOT NULL,
    start_time time NOT NULL,
    end_time time NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Required headcount per role for each shift
CREATE TABLE IF NOT EXISTS public.shift_requirements (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    shift_id uuid NOT NULL REFERENCES public.shifts(id) ON DELETE CASCADE,
    role_id uuid NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
    required_count integer NOT NULL CHECK (required_count > 0),
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE (shift_id, role_id)
);
-- 4. Mapping between employees (profiles) and business roles (shift_role)
CREATE TABLE IF NOT EXISTS public.employee_roles (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    business_id text NOT NULL,
    profile_id uuid NOT NULL,
    role_id uuid NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE (profile_id, role_id)
);
