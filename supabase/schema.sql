-- ====================================================================
-- MergeGrid Unified Database Schema for Supabase PostgreSQL
-- Project Dashboard: https://supabase.com/dashboard/project/qekvjxpfzhikqpythogw/sql
-- ====================================================================
-- INSTRUCTIONS:
-- 1. Copy the entire contents of this file.
-- 2. Open your Supabase Project SQL Editor:
--    https://supabase.com/dashboard/project/qekvjxpfzhikqpythogw/sql/new
-- 3. Paste and click "RUN" (or Ctrl + Enter).
-- ====================================================================

-- 1. Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. PROFILES Table (Publicly visible user directory)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE,
  display_name TEXT,
  headline TEXT DEFAULT 'Full-Stack Developer',
  avatar_url TEXT,
  bio TEXT DEFAULT 'Student engineer practicing algorithms and system design on MergeGrid.',
  college TEXT DEFAULT 'Engineering Guild',
  identity_key TEXT UNIQUE,
  identity_key_changed_at TIMESTAMPTZ,
  github_url TEXT,
  linkedin_url TEXT,
  portfolio_url TEXT,
  skills TEXT[] DEFAULT ARRAY['TypeScript', 'Python', 'C++', 'PostgreSQL', 'TailwindCSS'],
  role TEXT DEFAULT 'member' CHECK (role IN ('member', 'moderator', 'admin')),
  reputation_points INTEGER DEFAULT 120,
  problems_solved INTEGER DEFAULT 0,
  streak_days INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Profiles Column Migrations (safe to run on existing tables)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS headline TEXT DEFAULT 'Full-Stack Developer';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS identity_key TEXT UNIQUE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS identity_key_changed_at TIMESTAMPTZ;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS linkedin_url TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_flagged_for_ai BOOLEAN DEFAULT FALSE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS ai_flags_count INTEGER DEFAULT 0;

-- USER_ASSESSMENT_RESULTS Table (Tracks per-question 100-pt assessments)
CREATE TABLE IF NOT EXISTS public.user_assessment_results (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  contest_id TEXT NOT NULL,
  contest_title TEXT NOT NULL,
  score INTEGER NOT NULL,
  max_score INTEGER NOT NULL,
  base_score INTEGER NOT NULL,
  penalty_points INTEGER DEFAULT 0,
  passed_cases INTEGER NOT NULL,
  total_cases INTEGER NOT NULL,
  tab_violations INTEGER DEFAULT 0,
  ai_violations INTEGER DEFAULT 0,
  status TEXT DEFAULT 'completed',
  question_scores JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- PROCTOR_INCIDENTS Table (Holds flagged incidents & organizer dismissal votes)
CREATE TABLE IF NOT EXISTS public.proctor_incidents (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  contest_id TEXT NOT NULL,
  contest_title TEXT NOT NULL,
  violations JSONB DEFAULT '[]'::jsonb,
  organizers JSONB DEFAULT '[]'::jsonb,
  required_approval_percent INTEGER DEFAULT 60,
  is_dismissed BOOLEAN DEFAULT FALSE,
  dismissed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. CUSTOM_PROBLEMS Table (Community & AI-Reviewed problems saved to DB)
CREATE TABLE IF NOT EXISTS public.custom_problems (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  difficulty TEXT DEFAULT 'Medium' CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  category TEXT DEFAULT 'Arrays & Hashing',
  companies TEXT[] DEFAULT ARRAY['Community'],
  description TEXT NOT NULL,
  examples JSONB DEFAULT '[]'::jsonb,
  constraints TEXT[] DEFAULT ARRAY[]::text[],
  starter_code JSONB DEFAULT '{}'::jsonb,
  acceptance TEXT DEFAULT '54%',
  author_name TEXT DEFAULT 'Community Developer',
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  impact_score INTEGER DEFAULT 85,
  status TEXT DEFAULT 'approved',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. USER_SOLVED_PROBLEMS Table (Tracks problems completed per user)
CREATE TABLE IF NOT EXISTS public.user_solved_problems (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  problem_id TEXT NOT NULL,
  solved_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, problem_id)
);

-- 5. USER_PREFERENCES Table
CREATE TABLE IF NOT EXISTS public.user_preferences (
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE PRIMARY KEY,
  theme TEXT DEFAULT 'system',
  email_notifications BOOLEAN DEFAULT TRUE,
  contest_reminders BOOLEAN DEFAULT TRUE,
  show_college BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ====================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_solved_problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

-- Profiles: Publicly readable so registered users are visible to everyone on Leaderboard
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Public profiles are viewable by everyone"
  ON public.profiles FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Prevent non-admin authenticated users from self-modifying privileged/integrity fields
-- or bypassing the 60-day primary identity_key cooldown.
CREATE OR REPLACE FUNCTION public.guard_profile_sensitive_columns()
RETURNS TRIGGER AS $$
DECLARE
  caller_role TEXT;
BEGIN
  -- Allow server/service_role and direct postgres migrations
  IF current_setting('role', true) = 'service_role' OR auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT role INTO caller_role FROM public.profiles WHERE id = auth.uid();
  IF caller_role = 'admin' THEN
    RETURN NEW;
  END IF;

  IF NEW.role IS DISTINCT FROM OLD.role THEN
    RAISE EXCEPTION 'Cannot self-modify profile role';
  END IF;
  IF NEW.is_flagged_for_ai IS DISTINCT FROM OLD.is_flagged_for_ai
     OR NEW.ai_flags_count IS DISTINCT FROM OLD.ai_flags_count THEN
    RAISE EXCEPTION 'Cannot self-modify integrity flags';
  END IF;
  IF NEW.reputation_points IS DISTINCT FROM OLD.reputation_points
     OR NEW.problems_solved IS DISTINCT FROM OLD.problems_solved
     OR NEW.streak_days IS DISTINCT FROM OLD.streak_days THEN
    RAISE EXCEPTION 'Cannot self-modify server-calculated statistics';
  END IF;

  -- Enforce 60-day identity_key cooldown on the database level
  IF NEW.identity_key IS DISTINCT FROM OLD.identity_key THEN
    IF OLD.identity_key_changed_at IS NOT NULL
       AND OLD.identity_key_changed_at > NOW() - INTERVAL '60 days' THEN
      RAISE EXCEPTION 'identity_key is locked for 60 days after the previous change';
    END IF;
    NEW.identity_key_changed_at := NOW();
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_guard_profile_sensitive_columns ON public.profiles;
CREATE TRIGGER trg_guard_profile_sensitive_columns
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profile_sensitive_columns();

DROP POLICY IF EXISTS "Users can delete their own profile" ON public.profiles;
CREATE POLICY "Users can delete their own profile"
  ON public.profiles FOR DELETE
  USING (auth.uid() = id);

-- Custom Problems: Anyone can view, authenticated users or community can insert
DROP POLICY IF EXISTS "Custom problems are viewable by everyone" ON public.custom_problems;
CREATE POLICY "Custom problems are viewable by everyone"
  ON public.custom_problems FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Anyone can publish custom problems" ON public.custom_problems;
CREATE POLICY "Authenticated users can publish their own custom problems"
  ON public.custom_problems FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND created_by = auth.uid());

DROP POLICY IF EXISTS "Authors can update their problems" ON public.custom_problems;
CREATE POLICY "Authors can update their problems"
  ON public.custom_problems FOR UPDATE
  USING (auth.uid() = created_by);

-- Solved Problems: Private per user (public leaderboard uses aggregate columns on public.profiles)
DROP POLICY IF EXISTS "Solved records are viewable by everyone" ON public.user_solved_problems;
CREATE POLICY "Users can view their own solved problems"
  ON public.user_solved_problems FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can record their solved problems" ON public.user_solved_problems;
CREATE POLICY "Users can record their solved problems"
  ON public.user_solved_problems FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their solved records" ON public.user_solved_problems;
CREATE POLICY "Users can delete their solved records"
  ON public.user_solved_problems FOR DELETE
  USING (auth.uid() = user_id);

-- User Preferences: Private to owner
DROP POLICY IF EXISTS "Users can view their own preferences" ON public.user_preferences;
CREATE POLICY "Users can view their own preferences"
  ON public.user_preferences FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own preferences" ON public.user_preferences;
CREATE POLICY "Users can insert their own preferences"
  ON public.user_preferences FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own preferences" ON public.user_preferences;
CREATE POLICY "Users can update their own preferences"
  ON public.user_preferences FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own preferences" ON public.user_preferences;
CREATE POLICY "Users can delete their own preferences"
  ON public.user_preferences FOR DELETE
  USING (auth.uid() = user_id);

-- ====================================================================
-- AUTOMATIC TRIGGERS & FUNCTIONS
-- ====================================================================

-- Trigger Function: Automatically create profile on new user signup (Email or OAuth)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  extracted_username TEXT;
  extracted_name TEXT;
  extracted_avatar TEXT;
  extracted_college TEXT;
BEGIN
  -- Extract GitHub username or email prefix
  extracted_username := COALESCE(
    NEW.raw_user_meta_data->>'user_name',
    NEW.raw_user_meta_data->>'preferred_username',
    split_part(NEW.email, '@', 1),
    'dev_' || substr(NEW.id::text, 1, 6)
  );

  -- Extract display name
  extracted_name := COALESCE(
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'name',
    NEW.raw_user_meta_data->>'display_name',
    extracted_username,
    'Developer'
  );

  -- Extract avatar
  extracted_avatar := COALESCE(
    NEW.raw_user_meta_data->>'avatar_url',
    NEW.raw_user_meta_data->>'picture',
    'https://github.com/' || extracted_username || '.png'
  );

  -- Extract college if passed during email signup
  extracted_college := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data->>'college'), ''),
    'Engineering Guild'
  );

  -- Insert profile
  INSERT INTO public.profiles (
    id,
    username,
    display_name,
    avatar_url,
    college,
    github_url,
    reputation_points,
    problems_solved
  )
  VALUES (
    NEW.id,
    extracted_username,
    extracted_name,
    extracted_avatar,
    extracted_college,
    'https://github.com/' || extracted_username,
    120,
    0
  )
  ON CONFLICT (id) DO UPDATE SET
    display_name = COALESCE(EXCLUDED.display_name, public.profiles.display_name),
    avatar_url = COALESCE(EXCLUDED.avatar_url, public.profiles.avatar_url),
    updated_at = NOW();

  -- Insert preferences
  INSERT INTO public.user_preferences (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate trigger on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger Function: Keep problems_solved counter in sync
CREATE OR REPLACE FUNCTION public.sync_problems_solved_counter()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    UPDATE public.profiles
    SET problems_solved = problems_solved + 1,
        reputation_points = reputation_points + 50,
        updated_at = NOW()
    WHERE id = NEW.user_id;
  ELSIF (TG_OP = 'DELETE') THEN
    UPDATE public.profiles
    SET problems_solved = GREATEST(0, problems_solved - 1),
        reputation_points = GREATEST(100, reputation_points - 50),
        updated_at = NOW()
    WHERE id = OLD.user_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_problem_solved_changed ON public.user_solved_problems;
CREATE TRIGGER on_problem_solved_changed
  AFTER INSERT OR DELETE ON public.user_solved_problems
  FOR EACH ROW EXECUTE FUNCTION public.sync_problems_solved_counter();

-- Performance Indexes
CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles (username);
CREATE INDEX IF NOT EXISTS idx_profiles_problems_solved ON public.profiles (problems_solved DESC);
CREATE INDEX IF NOT EXISTS idx_custom_problems_created_at ON public.custom_problems (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_solved_problems_user ON public.user_solved_problems (user_id);

-- ====================================================================
-- 6. GROUPS Table (Friends Groups & Official Campus Guilds)
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.groups (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE,
  description TEXT,
  group_type TEXT NOT NULL DEFAULT 'friends' CHECK (group_type IN ('friends', 'official', 'guild', 'study')),
  leader_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  avatar_url TEXT,
  practice_topics TEXT[] DEFAULT ARRAY['Algorithms', 'Data Structures', 'Dynamic Programming'],
  member_count INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================================================
-- 7. GROUP_MEMBERS Table (Membership & Roles)
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.group_members (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  group_id UUID REFERENCES public.groups(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role TEXT DEFAULT 'member' CHECK (role IN ('leader', 'admin', 'member')),
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(group_id, user_id)
);

-- ====================================================================
-- 8. CONTESTS Table (Clashes, Speedruns, & Targeted Challenges)
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.contests (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  group_id UUID REFERENCES public.groups(id) ON DELETE CASCADE,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  start_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  end_time TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER DEFAULT 60,
  status TEXT DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'live', 'ended')),
  target_type TEXT DEFAULT 'all' CHECK (target_type IN ('all', 'selected_friends')),
  invited_user_ids UUID[] DEFAULT ARRAY[]::UUID[],
  problem_ids TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Enablement
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contests ENABLE ROW LEVEL SECURITY;

-- Groups Policies
DROP POLICY IF EXISTS "Groups are viewable by everyone" ON public.groups;
CREATE POLICY "Groups are viewable by everyone"
  ON public.groups FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can create groups" ON public.groups;
CREATE POLICY "Authenticated users can create groups"
  ON public.groups FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND leader_id = auth.uid());

DROP POLICY IF EXISTS "Group leaders can update their group" ON public.groups;
CREATE POLICY "Group leaders can update their group"
  ON public.groups FOR UPDATE
  USING (auth.uid() = leader_id);

DROP POLICY IF EXISTS "Group leaders can delete their group" ON public.groups;
CREATE POLICY "Group leaders can delete their group"
  ON public.groups FOR DELETE
  USING (auth.uid() = leader_id);

-- Group Members Policies
DROP POLICY IF EXISTS "Group members are viewable by everyone" ON public.group_members;
CREATE POLICY "Group members are viewable by everyone"
  ON public.group_members FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can join groups" ON public.group_members;
CREATE POLICY "Users can join groups"
  ON public.group_members FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Members can leave groups" ON public.group_members;
CREATE POLICY "Members can leave groups"
  ON public.group_members FOR DELETE
  USING (auth.uid() = user_id);

-- Contests Policies
DROP POLICY IF EXISTS "Contests are viewable by everyone" ON public.contests;
CREATE POLICY "Contests are viewable by everyone"
  ON public.contests FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Contest creation RLS" ON public.contests;
CREATE POLICY "Contest creation RLS"
  ON public.contests FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND created_by = auth.uid());

DROP POLICY IF EXISTS "Creators can update their contests" ON public.contests;
CREATE POLICY "Creators can update their contests"
  ON public.contests FOR UPDATE
  USING (auth.uid() = created_by);

DROP POLICY IF EXISTS "Creators can delete their contests" ON public.contests;
CREATE POLICY "Creators can delete their contests"
  ON public.contests FOR DELETE
  USING (auth.uid() = created_by);

-- Assessment Results Policies
ALTER TABLE public.user_assessment_results ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Assessment results are viewable by everyone" ON public.user_assessment_results;
CREATE POLICY "Users and contest organizers can view assessment results"
  ON public.user_assessment_results FOR SELECT
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.contests c
      WHERE c.id::text = contest_id AND c.created_by = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can record their own assessment results" ON public.user_assessment_results;
CREATE POLICY "Users can record their own assessment results"
  ON public.user_assessment_results FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own assessment results" ON public.user_assessment_results;
CREATE POLICY "Users can delete their own assessment results"
  ON public.user_assessment_results FOR DELETE
  USING (auth.uid() = user_id);

-- Proctor Incidents Policies (Flagged by proctoring; ONLY that contest's organizer can dismiss)
ALTER TABLE public.proctor_incidents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Proctor incidents are viewable by involved users" ON public.proctor_incidents;
CREATE POLICY "Proctor incidents are viewable by involved users"
  ON public.proctor_incidents FOR SELECT
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.contests c
      WHERE c.id::text = contest_id AND c.created_by = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Candidates record their own proctor incidents" ON public.proctor_incidents;
CREATE POLICY "Candidates record their own proctor incidents"
  ON public.proctor_incidents FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Only contest organizer can dismiss incidents" ON public.proctor_incidents;
CREATE POLICY "Only contest organizer can dismiss incidents"
  ON public.proctor_incidents FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.contests c
      WHERE c.id::text = contest_id AND c.created_by = auth.uid()
    )
  );

-- ====================================================================
-- CONTEST CREATION PERMISSION ENFORCEMENT TRIGGER
-- Rule 1: In friends group, ANY member can call for contest (even by selecting some people).
-- Rule 2: In other groups (official/guild), ONLY group leaders can create contests.
-- ====================================================================
CREATE OR REPLACE FUNCTION public.enforce_contest_creation_rules()
RETURNS TRIGGER AS $$
DECLARE
  v_group_type TEXT;
  v_leader_id UUID;
  v_is_member BOOLEAN;
BEGIN
  -- If contest is tied to a group, strictly enforce permission rules
  IF NEW.group_id IS NOT NULL THEN
    SELECT group_type, leader_id INTO v_group_type, v_leader_id
    FROM public.groups
    WHERE id = NEW.group_id;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Target group does not exist';
    END IF;

    IF v_group_type = 'friends' THEN
      -- In a friends group, ANY member of the group can call a contest
      SELECT EXISTS (
        SELECT 1 FROM public.group_members
        WHERE group_id = NEW.group_id AND user_id = NEW.created_by
      ) INTO v_is_member;

      -- If the creator is the leader or in group_members, allow
      IF NOT v_is_member AND NEW.created_by != v_leader_id THEN
        RAISE EXCEPTION 'Only members of this friends group can call a contest';
      END IF;
    ELSE
      -- In official/guild/other groups, ONLY the group leader can create contests
      IF NEW.created_by != v_leader_id THEN
        RAISE EXCEPTION 'Only the group leader can create contests in non-friends groups (% group)', v_group_type;
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_enforce_contest_creation ON public.contests;
CREATE TRIGGER trg_enforce_contest_creation
  BEFORE INSERT ON public.contests
  FOR EACH ROW EXECUTE FUNCTION public.enforce_contest_creation_rules();

-- Indexes for groups & contests
CREATE INDEX IF NOT EXISTS idx_groups_slug ON public.groups (slug);
CREATE INDEX IF NOT EXISTS idx_groups_type ON public.groups (group_type);
CREATE INDEX IF NOT EXISTS idx_group_members_group_user ON public.group_members (group_id, user_id);
CREATE INDEX IF NOT EXISTS idx_contests_group ON public.contests (group_id);
CREATE INDEX IF NOT EXISTS idx_contests_status ON public.contests (status);

-- ====================================================================
-- COMPLETE SELF-SERVICE ACCOUNT DELETION RPC (Works without service_role key)
-- Deletes all user-owned public rows AND auth.users row for auth.uid()
-- ====================================================================
CREATE OR REPLACE FUNCTION public.delete_my_account()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_auth_deleted BOOLEAN := FALSE;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  DELETE FROM public.user_solved_problems WHERE user_id = v_uid;
  DELETE FROM public.user_preferences WHERE user_id = v_uid;
  DELETE FROM public.user_assessment_results WHERE user_id = v_uid;
  DELETE FROM public.proctor_incidents WHERE user_id = v_uid;
  DELETE FROM public.group_members WHERE user_id = v_uid;
  DELETE FROM public.contests WHERE created_by = v_uid;
  DELETE FROM public.groups WHERE leader_id = v_uid;
  DELETE FROM public.course_governance_roles WHERE user_id = v_uid;
  DELETE FROM public.profiles WHERE id = v_uid;

  -- Try deleting auth.users inside a nested sub-transaction so public table deletions never roll back
  BEGIN
    DELETE FROM auth.users WHERE id = v_uid;
    v_auth_deleted := FOUND;
  EXCEPTION WHEN OTHERS THEN
    v_auth_deleted := FALSE;
  END;

  RETURN jsonb_build_object(
    'deleted', true,
    'deleted_public', true,
    'deleted_auth', v_auth_deleted,
    'user_id', v_uid
  );
END;
$$;

REVOKE ALL ON FUNCTION public.delete_my_account() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.delete_my_account() TO authenticated;

-- ====================================================================
-- 9. COMMUNITY LEADERSHIP GOVERNANCE, REPORTS & VERIFIED MICRO-COURSES
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.course_governance_roles (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  role TEXT NOT NULL,
  is_locked BOOLEAN NOT NULL DEFAULT FALSE,
  appointed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  display_name TEXT,
  username TEXT,
  term_year TEXT,
  term_start TIMESTAMPTZ,
  term_end TIMESTAMPTZ,
  claimed_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.course_governance_roles
  ADD COLUMN IF NOT EXISTS term_year TEXT,
  ADD COLUMN IF NOT EXISTS term_start TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS term_end TIMESTAMPTZ;

ALTER TABLE public.course_governance_roles
  DROP CONSTRAINT IF EXISTS course_governance_roles_role_check;

ALTER TABLE public.course_governance_roles
  ADD CONSTRAINT course_governance_roles_role_check
  CHECK (role IN ('founder', 'annual_head', 'curriculum_head', 'community_mod', 'community_mentor', 'member'));

DROP INDEX IF EXISTS public.idx_single_course_main_head;

CREATE UNIQUE INDEX IF NOT EXISTS idx_single_course_founder
  ON public.course_governance_roles (role)
  WHERE role = 'founder';

CREATE UNIQUE INDEX IF NOT EXISTS idx_single_annual_head
  ON public.course_governance_roles (role)
  WHERE role = 'annual_head';

CREATE TABLE IF NOT EXISTS public.custom_micro_courses (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  program_type TEXT NOT NULL DEFAULT 'gate' CHECK (program_type IN ('gate', 'dsa')),
  title TEXT NOT NULL,
  subject_label TEXT NOT NULL,
  description TEXT NOT NULL,
  source_url TEXT NOT NULL,
  authority_tier TEXT NOT NULL,
  topics JSONB NOT NULL DEFAULT '[]'::jsonb,
  verification_checks JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending_approval' CHECK (status IN ('pending_approval', 'approved', 'rejected')),
  submitted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  submitted_by_name TEXT,
  reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  review_note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.community_reports (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('broken_video', 'question_error', 'spam_or_fake_course', 'community_conduct', 'platform_bug')),
  target_title TEXT NOT NULL,
  details TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_review', 'resolved', 'dismissed')),
  reporter_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reporter_name TEXT NOT NULL,
  resolved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  resolved_by_name TEXT,
  resolution_note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.governance_audit_logs (
  id TEXT PRIMARY KEY,
  action TEXT NOT NULL,
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_name TEXT NOT NULL,
  target_label TEXT NOT NULL,
  details TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.course_governance_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_micro_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.governance_audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Course governance roles readable by everyone" ON public.course_governance_roles;
CREATE POLICY "Course governance roles readable by everyone"
  ON public.course_governance_roles FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "First user can claim main_head if none exists" ON public.course_governance_roles;
DROP POLICY IF EXISTS "Founder can register own locked founder row" ON public.course_governance_roles;
-- Security: Founder rows must only be assigned via service_role / SQL migration by owner.
CREATE POLICY "Deny client self-grant founder row"
  ON public.course_governance_roles FOR INSERT
  WITH CHECK (false);

DROP POLICY IF EXISTS "Main head can manage delegated heads" ON public.course_governance_roles;
DROP POLICY IF EXISTS "Founder and Annual Head can manage community roles" ON public.course_governance_roles;
CREATE POLICY "Founder and Annual Head can manage community roles"
  ON public.course_governance_roles FOR ALL
  USING (
    (
      EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = auth.uid() AND p.role = 'admin'
      )
      OR EXISTS (
        SELECT 1 FROM public.course_governance_roles g
        WHERE g.user_id = auth.uid() AND g.role IN ('founder', 'annual_head')
      )
    )
    AND role != 'founder'
  );

DROP POLICY IF EXISTS "Approved micro courses viewable by everyone" ON public.custom_micro_courses;
CREATE POLICY "Approved micro courses viewable by everyone"
  ON public.custom_micro_courses FOR SELECT
  USING (
    status = 'approved'
    OR submitted_by = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
    OR EXISTS (
      SELECT 1 FROM public.course_governance_roles g
      WHERE g.user_id = auth.uid() AND g.role IN ('founder', 'annual_head', 'curriculum_head')
    )
  );

DROP POLICY IF EXISTS "Authenticated users can submit micro courses" ON public.custom_micro_courses;
CREATE POLICY "Authenticated users can submit micro courses"
  ON public.custom_micro_courses FOR INSERT
  WITH CHECK (auth.uid() = submitted_by);

DROP POLICY IF EXISTS "Heads can review micro courses" ON public.custom_micro_courses;
CREATE POLICY "Heads can review micro courses"
  ON public.custom_micro_courses FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
    OR EXISTS (
      SELECT 1 FROM public.course_governance_roles g
      WHERE g.user_id = auth.uid() AND g.role IN ('founder', 'annual_head', 'curriculum_head')
    )
  );

DROP POLICY IF EXISTS "Community reports readable by leaders and reporter" ON public.community_reports;
CREATE POLICY "Community reports readable by leaders and reporter"
  ON public.community_reports FOR SELECT
  USING (
    reporter_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
    OR EXISTS (
      SELECT 1 FROM public.course_governance_roles g
      WHERE g.user_id = auth.uid() AND g.role IN ('founder', 'annual_head', 'curriculum_head', 'community_mod')
    )
  );

DROP POLICY IF EXISTS "Authenticated users can create reports" ON public.community_reports;
CREATE POLICY "Authenticated users can create reports"
  ON public.community_reports FOR INSERT
  WITH CHECK (auth.uid() = reporter_id);

DROP POLICY IF EXISTS "Leaders can resolve reports" ON public.community_reports;
CREATE POLICY "Leaders can resolve reports"
  ON public.community_reports FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
    OR EXISTS (
      SELECT 1 FROM public.course_governance_roles g
      WHERE g.user_id = auth.uid() AND g.role IN ('founder', 'annual_head', 'curriculum_head', 'community_mod')
    )
  );

-- ====================================================================
-- 10. PROTECTED HIDDEN TEST CASES & OFFICIAL SOLUTIONS (SERVER-ONLY)
-- No anon/authenticated policies -> RLS denies ALL client reads/writes.
-- Only trusted server/service_role judge workers may read or manage these.
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.problem_hidden_tests (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  problem_slug TEXT NOT NULL,
  case_order INTEGER NOT NULL DEFAULT 0,
  input_json JSONB NOT NULL,
  expected_json JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.problem_solutions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  problem_slug TEXT NOT NULL,
  language TEXT NOT NULL,
  source_code TEXT NOT NULL,
  complexity_note TEXT,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(problem_slug, language)
);

ALTER TABLE public.problem_hidden_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.problem_solutions ENABLE ROW LEVEL SECURITY;

-- Explicitly revoke direct public/authenticated privileges on sensitive judge tables
REVOKE ALL ON TABLE public.problem_hidden_tests FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.problem_solutions FROM PUBLIC, anon, authenticated;

-- Explicitly deny any direct access via policies (service_role bypasses RLS safely on server)
DROP POLICY IF EXISTS "Deny public hidden tests" ON public.problem_hidden_tests;
CREATE POLICY "Deny public hidden tests"
  ON public.problem_hidden_tests FOR ALL
  USING (false)
  WITH CHECK (false);

DROP POLICY IF EXISTS "Deny public unpublished solutions" ON public.problem_solutions;
CREATE POLICY "Deny public unpublished solutions"
  ON public.problem_solutions FOR ALL
  USING (false)
  WITH CHECK (false);

-- Optional safe RPC for public aggregate counts (never exposes individual solved rows)
CREATE OR REPLACE FUNCTION public.get_user_public_solved_count(target_user_id UUID)
RETURNS INTEGER
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT COALESCE(problems_solved, 0) FROM public.profiles WHERE id = target_user_id;
$$;

DROP POLICY IF EXISTS "Leaders can read and append audit logs" ON public.governance_audit_logs;
CREATE POLICY "Leaders can read and append audit logs"
  ON public.governance_audit_logs FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
    OR EXISTS (
      SELECT 1 FROM public.course_governance_roles g
      WHERE g.user_id = auth.uid() AND g.role IN ('founder', 'annual_head', 'curriculum_head', 'community_mod')
    )
  );

-- ====================================================================
-- 10. PROTECTED HIDDEN TEST CASES & OFFICIAL SOLUTIONS (SERVER-ONLY)
-- No anon/authenticated policies -> RLS denies ALL client reads/writes.
-- Only trusted server/service_role judge workers may read or manage these.
-- ====================================================================
CREATE TABLE IF NOT EXISTS public.problem_hidden_tests (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  problem_slug TEXT NOT NULL,
  case_order INTEGER NOT NULL DEFAULT 0,
  input_json JSONB NOT NULL,
  expected_json JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.problem_solutions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  problem_slug TEXT NOT NULL,
  language TEXT NOT NULL,
  source_code TEXT NOT NULL,
  complexity_note TEXT,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(problem_slug, language)
);

ALTER TABLE public.problem_hidden_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.problem_solutions ENABLE ROW LEVEL SECURITY;

-- Explicitly revoke direct public/authenticated privileges on sensitive judge tables
REVOKE ALL ON TABLE public.problem_hidden_tests FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.problem_solutions FROM PUBLIC, anon, authenticated;

-- Explicitly deny any direct access via policies (service_role bypasses RLS safely on server)
DROP POLICY IF EXISTS "Deny public hidden tests" ON public.problem_hidden_tests;
CREATE POLICY "Deny public hidden tests"
  ON public.problem_hidden_tests FOR ALL
  USING (false)
  WITH CHECK (false);

DROP POLICY IF EXISTS "Deny public unpublished solutions" ON public.problem_solutions;
CREATE POLICY "Deny public unpublished solutions"
  ON public.problem_solutions FOR ALL
  USING (false)
  WITH CHECK (false);

-- Optional safe RPC for public aggregate counts (never exposes individual solved rows)
CREATE OR REPLACE FUNCTION public.get_user_public_solved_count(target_user_id UUID)
RETURNS INTEGER
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT COALESCE(problems_solved, 0) FROM public.profiles WHERE id = target_user_id;
$$;
