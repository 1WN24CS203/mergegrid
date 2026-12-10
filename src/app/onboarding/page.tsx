'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  User,
  AtSign,
  Building2,
  Briefcase,
  Code2,
  ArrowRight,
  Check,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { Github } from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { createClient } from '@/lib/supabase/client';

const POPULAR_COLLEGES = [
  'BMS College of Engineering (BMSCE)',
  'RV College of Engineering (RVCE)',
  'MS Ramaiah Institute of Technology',
  'PES University',
  'IIIT Bangalore',
  'NIT Surathkal',
  'IIT Bombay',
  'Working Professional / Independent',
];

const POPULAR_SKILLS = [
  'TypeScript',
  'Python',
  'C++',
  'Java',
  'React',
  'Next.js',
  'Node.js',
  'Go',
  'PostgreSQL',
  'System Design',
];

function getSafeRedirect(rawRedirect: string | null): string {
  if (!rawRedirect) return '/dashboard';
  if (rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') && !rawRedirect.startsWith('/onboarding')) {
    return rawRedirect;
  }
  return '/dashboard';
}

function OnboardingForm() {
  const searchParams = useSearchParams();
  const redirectTo = getSafeRedirect(searchParams.get('redirect'));
  const { toast } = useToast();

  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isDemoMode, setIsDemoMode] = useState(false);
  const [userId, setUserId] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [avatarUrl, setAvatarUrl] = useState<string>('');
  const [displayName, setDisplayName] = useState<string>('');
  const [username, setUsername] = useState<string>('');
  const [college, setCollege] = useState<string>('');
  const [headline, setHeadline] = useState<string>('Full-Stack Developer & Algorithm Practitioner');
  const [bio, setBio] = useState<string>('');
  const [githubUrl, setGithubUrl] = useState<string>('');
  const [skills, setSkills] = useState<string[]>(['TypeScript', 'Python', 'C++']);
  const [usernameError, setUsernameError] = useState<string>('');

  useEffect(() => {
    let active = true;

    async function loadInitialUser() {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        const hasDemoCookie = document.cookie
          .split(';')
          .some((c) => c.trim().startsWith('mergegrid_demo_session='));

        if (!user && !hasDemoCookie) {
          window.location.assign('/login');
          return;
        }

        if (!user && hasDemoCookie) {
          if (!active) return;
          setIsDemoMode(true);
          try {
            const rawSaved = localStorage.getItem('mergegrid_user_profile');
            if (rawSaved) {
              const p = JSON.parse(rawSaved);
              if (p.displayName) setDisplayName(p.displayName);
              if (p.username) setUsername(p.username);
              if (p.college && p.college !== 'Engineering Guild') setCollege(p.college);
              if (p.headline) setHeadline(p.headline);
              if (p.bio) setBio(p.bio);
              if (p.githubUrl) setGithubUrl(p.githubUrl);
              if (Array.isArray(p.skills) && p.skills.length > 0) setSkills(p.skills);
            } else {
              setDisplayName('Developer');
              setUsername('developer');
            }
          } catch {
            // Ignore
          }
          return;
        }

        const authUser = user!;
        const { data: existingProfile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .maybeSingle();

        // Already completed onboarding previously -> skip straight to workspace
        if (
          authUser.user_metadata?.onboarded === true &&
          authUser.user_metadata?.account_deleted !== true &&
          existingProfile?.college &&
          existingProfile.college !== 'Engineering Guild'
        ) {
          document.cookie = `mergegrid_onboarded_uid=${authUser.id}; path=/; max-age=31536000; SameSite=Lax`;
          window.location.assign(redirectTo);
          return;
        }

        if (!active) return;

        const ghHandle =
          existingProfile?.username ||
          authUser.user_metadata?.user_name ||
          authUser.user_metadata?.preferred_username ||
          authUser.email?.split('@')[0] ||
          `dev_${authUser.id.slice(0, 6)}`;

        const cleanDefaultUsername = String(ghHandle)
          .toLowerCase()
          .replace(/[^a-z0-9_-]/g, '')
          .slice(0, 28);

        const defaultName =
          existingProfile?.display_name ||
          authUser.user_metadata?.full_name ||
          authUser.user_metadata?.name ||
          authUser.user_metadata?.display_name ||
          cleanDefaultUsername;

        const defaultAvatar =
          existingProfile?.avatar_url ||
          authUser.user_metadata?.avatar_url ||
          authUser.user_metadata?.picture ||
          '';

        const existingCollege = existingProfile?.college;
        const defaultCollege =
          existingCollege && existingCollege !== 'Engineering Guild'
            ? existingCollege
            : authUser.user_metadata?.college || '';

        const defaultBio =
          existingProfile?.bio && !existingProfile.bio.startsWith('Student engineer practicing algorithms')
            ? existingProfile.bio
            : `Building algorithms and projects on MergeGrid as @${cleanDefaultUsername}.`;

        setUserId(authUser.id);
        setEmail(authUser.email || '');
        setAvatarUrl(defaultAvatar);
        setDisplayName(defaultName);
        setUsername(cleanDefaultUsername);
        setCollege(defaultCollege);
        setHeadline(existingProfile?.headline || 'Full-Stack Developer & Algorithm Practitioner');
        setBio(defaultBio);
        setGithubUrl(
          existingProfile?.github_url ||
            (authUser.user_metadata?.user_name ? `https://github.com/${authUser.user_metadata.user_name}` : '')
        );
        if (Array.isArray(existingProfile?.skills) && existingProfile.skills.length > 0) {
          setSkills(existingProfile.skills);
        }
      } catch {
        // Ignore
      } finally {
        if (active) setIsLoadingUser(false);
      }
    }

    loadInitialUser();
    return () => {
      active = false;
    };
  }, [redirectTo]);

  const toggleSkill = (skill: string) => {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill].slice(0, 8)
    );
  };

  const handleCompleteSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanName = displayName.trim();
    const cleanUsername = username.trim().toLowerCase();
    const cleanCollege = college.trim();

    if (!cleanName) {
      toast({ type: 'error', title: 'Full / Display Name Required' });
      return;
    }

    if (!/^[a-z0-9_-]{3,28}$/.test(cleanUsername)) {
      setUsernameError('Username must be 3–28 lowercase letters, numbers, _ or -.');
      toast({
        type: 'error',
        title: 'Invalid Username',
        message: 'Use 3–28 lowercase letters, numbers, underscores, or hyphens.',
      });
      return;
    }

    if (!cleanCollege) {
      toast({
        type: 'error',
        title: 'College / Organization Required',
        message: 'Enter your college, university, or organization name.',
      });
      return;
    }

    setUsernameError('');
    setIsSubmitting(true);

    try {
      const finalHeadline = headline.trim() || 'Full-Stack Developer & Algorithm Practitioner';
      const finalBio = bio.trim() || `Developer at ${cleanCollege} building on MergeGrid.`;
      const finalGithub = githubUrl.trim() || `https://github.com/${cleanUsername}`;

      // Demo Mode onboarding path
      if (isDemoMode) {
        const finalAvatar =
          avatarUrl ||
          `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(cleanName)}`;
        localStorage.setItem(
          'mergegrid_user_profile',
          JSON.stringify({
            id: 'demo-user-id',
            displayName: cleanName,
            username: cleanUsername,
            headline: finalHeadline,
            avatarUrl: finalAvatar,
            college: cleanCollege,
            identityKey: `MG-${cleanUsername.toUpperCase().slice(0, 4)}-DEMO`,
            bio: finalBio,
            skills,
            githubUrl: finalGithub,
          })
        );
        document.cookie = `mergegrid_demo_session=${encodeURIComponent(cleanUsername)}; path=/; max-age=31536000; SameSite=Lax`;
        document.cookie = 'mergegrid_demo_onboarded=1; path=/; max-age=31536000; SameSite=Lax';
        toast({
          type: 'success',
          title: `Welcome to MergeGrid, ${cleanName}!`,
          message: 'Your demo developer profile is ready.',
        });
        window.location.assign(redirectTo);
        return;
      }

      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        window.location.assign('/login');
        return;
      }

      // Check username availability
      const { data: conflict } = await supabase
        .from('profiles')
        .select('id')
        .ilike('username', cleanUsername)
        .neq('id', user.id)
        .maybeSingle();

      if (conflict?.id) {
        setUsernameError(`@${cleanUsername} is already taken. Try adding numbers or initials.`);
        toast({
          type: 'error',
          title: 'Username Unavailable',
          message: `@${cleanUsername} is already registered to another developer.`,
        });
        setIsSubmitting(false);
        return;
      }

      const finalAvatar =
        avatarUrl ||
        `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(cleanName)}`;
      const identityKey = `MG-${cleanUsername.toUpperCase().slice(0, 4)}-${user.id.slice(0, 4).toUpperCase()}`;

      // 1. Save full profile to public.profiles
      const { error: profileErr } = await supabase.from('profiles').upsert(
        {
          id: user.id,
          username: cleanUsername,
          display_name: cleanName,
          avatar_url: finalAvatar,
          headline: finalHeadline,
          college: cleanCollege,
          bio: finalBio,
          github_url: finalGithub,
          skills: skills.length > 0 ? skills : ['TypeScript', 'Python'],
          identity_key: identityKey,
          reputation_points: 120,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );

      if (profileErr) {
        throw new Error(profileErr.message || 'Could not save your profile details.');
      }

      // 2. Ensure preferences record exists
      await supabase
        .from('user_preferences')
        .upsert({ user_id: user.id }, { onConflict: 'user_id' })
        .then(() => {}, () => {});

      // 3. Persist onboarded flag + clear any previous account_deleted marker + refresh JWT session
      await supabase.auth.updateUser({
        data: {
          onboarded: true,
          account_deleted: false,
          display_name: cleanName,
          full_name: cleanName,
          user_name: cleanUsername,
          college: cleanCollege,
        },
      });
      await supabase.auth.refreshSession().catch(() => {});

      // 4. Mark onboarded cookie + sync local cache
      document.cookie = `mergegrid_onboarded_uid=${user.id}; path=/; max-age=31536000; SameSite=Lax`;
      try {
        localStorage.setItem(
          'mergegrid_user_profile',
          JSON.stringify({
            id: user.id,
            displayName: cleanName,
            username: cleanUsername,
            headline: finalHeadline,
            avatarUrl: finalAvatar,
            college: cleanCollege,
            identityKey,
            bio: finalBio,
            skills,
            githubUrl: finalGithub,
          })
        );
      } catch {
        // Ignore
      }

      toast({
        type: 'success',
        title: `Welcome to MergeGrid, ${cleanName}!`,
        message: 'Your developer profile and campus setup are complete.',
      });

      window.location.assign(redirectTo);
    } catch (err: any) {
      toast({
        type: 'error',
        title: 'Setup Failed',
        message: err?.message || 'Unable to complete onboarding setup. Please try again.',
      });
      setIsSubmitting(false);
    }
  };

  const handleSwitchAccount = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore
    }
    document.cookie = 'mergegrid_demo_session=; path=/; max-age=0';
    document.cookie = 'mergegrid_demo_onboarded=; path=/; max-age=0';
    document.cookie = 'mergegrid_onboarded_uid=; path=/; max-age=0';
    window.location.assign('/login');
  };

  if (isLoadingUser) {
    return (
      <div className="min-h-screen bg-neutral-50 dark:bg-[#141414] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-9 h-9 rounded-full border-2 border-brand-600 border-t-transparent animate-spin" />
          <p className="text-xs text-neutral-500 font-medium">Loading your GitHub profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-[#141414] flex items-center justify-center p-4 py-10">
      <div className="w-full max-w-2xl bg-white dark:bg-[#202020] rounded-2xl border border-neutral-200 dark:border-[#323232] shadow-xl p-6 sm:p-8 space-y-6">
        {/* Top Brand + Connected Account Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-100 dark:border-[#2e2e2e] pb-5">
          <div className="flex items-center gap-3.5">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName || 'Developer'}
                className="w-12 h-12 rounded-xl object-cover border-2 border-brand-500"
              />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-brand-600 text-white font-bold text-lg flex items-center justify-center">
                {(displayName || 'M').slice(0, 1).toUpperCase()}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-neutral-900 dark:text-[#eff1f6]">
                  Complete Your Profile Setup
                </h1>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300 border border-brand-200 dark:border-brand-900/40">
                  <Sparkles className="w-3 h-3" /> First-Time Setup
                </span>
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                Signed in {email ? `as ${email}` : 'with GitHub'} — confirm your username, college, and profile details.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSwitchAccount}
            className="text-xs text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 flex items-center gap-1.5 self-start sm:self-center cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Switch account
          </button>
        </div>

        <form onSubmit={handleCompleteSetup} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full / Display Name"
              type="text"
              placeholder="e.g. Prathyush Sharma"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              icon={<User className="w-4 h-4" />}
              required
            />

            <div>
              <Input
                label="Unique Username"
                type="text"
                placeholder="e.g. prathyush_dev"
                value={username}
                onChange={(e) => {
                  setUsernameError('');
                  setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''));
                }}
                icon={<AtSign className="w-4 h-4" />}
                required
              />
              {usernameError ? (
                <p className="text-[11px] text-rose-500 mt-1">{usernameError}</p>
              ) : (
                <p className="text-[11px] text-neutral-400 mt-1">
                  Shown on leaderboards, groups &amp; contest results (@{username || 'username'})
                </p>
              )}
            </div>
          </div>

          {/* College / University Selection */}
          <div className="space-y-2">
            <Input
              label="College / University / Organization"
              type="text"
              placeholder="Enter your college or institution name"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              icon={<Building2 className="w-4 h-4" />}
              required
            />
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_COLLEGES.map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => setCollege(col)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                    college === col
                      ? 'bg-brand-600 text-white border-brand-600'
                      : 'bg-neutral-50 dark:bg-[#282828] text-neutral-600 dark:text-neutral-300 border-neutral-200 dark:border-[#383838] hover:border-brand-400'
                  }`}
                >
                  {col}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Headline / Role"
              type="text"
              placeholder="e.g. CS Undergrad • Backend & DSA"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              icon={<Briefcase className="w-4 h-4" />}
            />

            <Input
              label="GitHub Profile URL"
              type="url"
              placeholder="https://github.com/username"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              icon={<Github className="w-4 h-4" />}
            />
          </div>

          {/* Primary Skills */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5">
              <Code2 className="w-3.5 h-3.5 text-brand-500" /> Primary Languages &amp; Skills
            </label>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_SKILLS.map((skill) => {
                const selected = skills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                      selected
                        ? 'bg-brand-600 text-white border-brand-600 shadow-xs'
                        : 'bg-neutral-50 dark:bg-[#282828] text-neutral-600 dark:text-neutral-300 border-neutral-200 dark:border-[#383838] hover:border-brand-400'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3" />}
                    {skill}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">
              Short Developer Bio
            </label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="What are you building or practicing?"
              className="w-full rounded-xl border border-neutral-300 dark:border-[#383838] bg-white dark:bg-[#1a1a1a] px-3 py-2 text-xs text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="pt-2 flex items-center justify-end border-t border-neutral-100 dark:border-[#2e2e2e]">
            <Button
              type="submit"
              loading={isSubmitting}
              className="bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6"
              icon={<ArrowRight className="w-4 h-4" />}
            >
              Complete Setup &amp; Enter Workspace
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-neutral-50 dark:bg-[#141414] flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
        </div>
      }
    >
      <OnboardingForm />
    </Suspense>
  );
}
