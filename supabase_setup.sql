-- ============================================
-- Bhoomi Bhojan - Volunteer Profile SQL Setup
-- ============================================
-- Run this in Supabase SQL Editor
-- This creates all required tables for Volunteer Profile to work
-- ============================================

-- 1. PROFILES TABLE (User base data)
-- ============================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    phone_number TEXT NOT NULL,
    display_name TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
    ON public.profiles FOR INSERT
    WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id);

-- 2. ROLES TABLE (Role definitions)
-- ============================================
CREATE TABLE IF NOT EXISTS public.roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.roles (name) VALUES
    ('donor'),
    ('volunteer'),
    ('receiver')
ON CONFLICT (name) DO NOTHING;

ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read roles"
    ON public.roles FOR SELECT
    TO PUBLIC
    USING (true);

-- 3. USER_ROLES TABLE (User-Role assignments)
-- ============================================
CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, role_id)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own roles"
    ON public.user_roles FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own roles"
    ON public.user_roles FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- 4. FOOD_ENTRIES TABLE (Donations)
-- ============================================
CREATE TABLE IF NOT EXISTS public.food_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    donor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    food_type TEXT NOT NULL CHECK (food_type IN ('cooked_meal', 'produce', 'bakery', 'dairy')),
    status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'assigned', 'delivered')),
    prepared_at TIMESTAMPTZ NOT NULL,
    storage_condition TEXT NOT NULL DEFAULT 'room_temperature',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.food_entries ENABLE ROW LEVEL SECURITY;

-- Donors can manage their entries
CREATE POLICY "Donors can insert food entries"  
    ON public.food_entries FOR INSERT
    WITH CHECK (auth.uid() = donor_id);

CREATE POLICY "Donors can read own entries"
    ON public.food_entries FOR SELECT
    USING (auth.uid() = donor_id);

CREATE POLICY "Donors can update own entries"
    ON public.food_entries FOR UPDATE
    USING (auth.uid() = donor_id);

-- All users can see available food
CREATE POLICY "Users can read available food"
    ON public.food_entries FOR SELECT
    USING (status = 'available' OR auth.uid() = donor_id);

-- Users can claim available food
CREATE POLICY "Users can claim food"
    ON public.food_entries FOR UPDATE
    USING (status = 'available');

-- ============================================
-- CLEANUP: Remove unused tables
-- ============================================
DROP TABLE IF EXISTS public.volunteers CASCADE;
DROP TABLE IF EXISTS public.donors CASCADE;
DROP TABLE IF EXISTS public.receivers CASCADE;
DROP TABLE IF EXISTS public.test_table CASCADE;

-- ============================================
-- VERIFICATION QUERIES
-- ============================================
-- Run these to verify setup:

-- Check tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- Check RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';

-- Check roles exist
SELECT * FROM public.roles;

-- Done! Volunteer Profile backend is ready
