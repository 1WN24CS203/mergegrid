'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Award,
  Building2,
  Calendar,
  Code2,
  Edit,
  ExternalLink,
  Lock,
  Plus,
  Save,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  AlertOctagon,
  AlertTriangle,
  X,
} from 'lucide-react';
import { Github, Linkedin } from '@/components/ui/icons';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { DeleteAccountModal } from '@/components/ui/delete-account-modal';
import { createClient } from '@/lib/supabase/client';
import type { UserAssessmentRecord, ProctorIncident } from '@/lib/types';

const SUGGESTED_SKILLS = [
  'TypeScript',
  'Python',
  'C++',
  'Java',
  'React',
  'Next.js',
  'Node.js',
  'Go',
  'Rust',
  'PostgreSQL',
  'Docker',
  'TailwindCSS',
  'System Design',
  'Algorithms',
];

const COOLDOWN_DAYS = 60;

interface ProfileState {
  id: string;
  displayName: string;
  username: string;
  headline: string;
  avatarUrl: string | null;
  college: string;
  identityKey: string;
  identityKeyChangedAt: string | null;
  bio: string;
  skills: string[];
  githubUrl: string;
  linkedinUrl: string;
  portfolioUrl: string;
  reputationPoints: number;
  streakDays: number;
  problemsSolved: number;
  isFlaggedForAi: boolean;
  aiFlagsCount: number;
}

const EMPTY_PROFILE: ProfileState = {
  id: '',
  displayName: '',
  username: '',
  headline: '',
  avatarUrl: null,
  college: '',
  identityKey: '',
  identityKeyChangedAt: null,
  bio: '',
  skills: [],
  githubUrl: '',
  linkedinUrl: '',
  portfolioUrl: '',
  reputationPoints: 0,
  streakDays: 0,
  problemsSolved: 0,
  isFlaggedForAi: false,
  aiFlagsCount: 0,
};

function sanitizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : '';
  } catch {
    return '';
  }
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileState>(EMPTY_PROFILE);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [avatarBroken, setAvatarBroken] = useState(false);

  const [assessmentRecords, setAssessmentRecords] = useState<UserAssessmentRecord[]>([]);
  const [proctorIncidents, setProctorIncidents] = useState<ProctorIncident[]>([]);

  const [isEditing, setIsEditing] = useState(false);
  const [activeEditTab, setActiveEditTab] = useState<'info' | 'skills' | 'identity'>('info');
  const [editForm, setEditForm] = useState({
    displayName: '',
    headline: '',
    username: '',
    avatarUrl: '',
    college: '',
    bio: '',
    skills: [] as string[],
    githubUrl: '',
    linkedinUrl: '',
    portfolioUrl: '',
  });
  const [newSkillInput, setNewSkillInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [showIdentityChangeModal, setShowIdentityChangeModal] = useState(false);
  const [newIdentityKeyInput, setNewIdentityKeyInput] = useState('');
  const [identityChangeReason, setIdentityChangeReason] = useState('correction');
  const [identityConfirmPhrase, setIdentityConfirmPhrase] = useState('');
  const [isUpdatingIdentityKey, setIsUpdatingIdentityKey] = useState(false);

  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      setLoading(true);
      setLoadError(null);

      try {
        const supabase = createClient();
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (!active) return;

        if (authError || !user) {
          setIsAuthenticated(false);
          setProfile(EMPTY_PROFILE);
          setAssessmentRecords([]);
          setProctorIncidents([]);
          setLoading(false);
          return;
        }

        setIsAuthenticated(true);

        // Fetch profile strictly from Supabase for auth.uid() — never leak stale localStorage from another user
        const { data: dbProfile, error: profileErr } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();

        if (!active) return;

        if (profileErr) {
          setLoadError(`Could not load profile from database: ${profileErr.message}`);
        }

        const provider = user.app_metadata?.provider;
        const metaGithubHandle =
          provider === 'github'
            ? (user.user_metadata?.user_name as string | undefined) ||
              (user.user_metadata?.preferred_username as string | undefined) ||
              ''
            : '';

        const uname =
          dbProfile?.username ||
          metaGithubHandle ||
          user.email?.split('@')[0] ||
          'developer';

        const displayName =
          dbProfile?.display_name ||
          (user.user_metadata?.full_name as string | undefined) ||
          (user.user_metadata?.name as string | undefined) ||
          (user.user_metadata?.display_name as string | undefined) ||
          uname;

        const loadedProfile: ProfileState = {
          id: user.id,
          displayName,
          username: uname,
          headline: dbProfile?.headline || '',
          avatarUrl:
            dbProfile?.avatar_url ||
            (user.user_metadata?.avatar_url as string | undefined) ||
            (user.user_metadata?.picture as string | undefined) ||
            null,
          college: dbProfile?.college || '',
          identityKey: dbProfile?.identity_key || '',
          identityKeyChangedAt: dbProfile?.identity_key_changed_at || null,
          bio: dbProfile?.bio || '',
          skills: Array.isArray(dbProfile?.skills) ? dbProfile.skills : [],
          githubUrl:
            dbProfile?.github_url ||
            (metaGithubHandle ? `https://github.com/${metaGithubHandle}` : ''),
          linkedinUrl: dbProfile?.linkedin_url || '',
          portfolioUrl: dbProfile?.portfolio_url || '',
          reputationPoints: Number(dbProfile?.reputation_points) || 0,
          streakDays: Number(dbProfile?.streak_days) || 0,
          problemsSolved: Number(dbProfile?.problems_solved) || 0,
          isFlaggedForAi: Boolean(dbProfile?.is_flagged_for_ai),
          aiFlagsCount: Number(dbProfile?.ai_flags_count) || 0,
        };

        // Fetch real solved count, assessments, and proctor incidents from Supabase in parallel
        const [solvedRes, assessmentsRes, incidentsRes] = await Promise.all([
          supabase.from('user_solved_problems').select('problem_id').eq('user_id', user.id),
          supabase
            .from('user_assessment_results')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false }),
          supabase
            .from('proctor_incidents')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false }),
        ]);

        if (!active) return;

        const solvedLen = Array.isArray(solvedRes.data) ? solvedRes.data.length : 0;
        loadedProfile.problemsSolved = Math.max(loadedProfile.problemsSolved, solvedLen);

        setProfile(loadedProfile);
        setAvatarBroken(false);

        // Cache keyed strictly by user.id so switching accounts on a shared browser never leaks data
        try {
          localStorage.setItem(
            `mergegrid_user_profile_${user.id}`,
            JSON.stringify(loadedProfile)
          );
        } catch {
          // Ignore storage quota errors
        }

        if (Array.isArray(assessmentsRes.data)) {
          const mappedAssessments: UserAssessmentRecord[] = assessmentsRes.data.map((row) => {
            const qScores = Array.isArray(row.question_scores)
              ? (row.question_scores as unknown as UserAssessmentRecord['questionScores'])
              : [];
            const maxScore = Number(row.max_score) || 100;
            const finalScore = Number(row.score) || 0;
            return {
              id: row.id,
              contestId: row.contest_id,
              contestTitle: row.contest_title,
              userId: row.user_id || user.id,
              date: row.created_at,
              durationMinutes: 0,
              questionsCount: qScores.length || 0,
              baseScore: Number(row.base_score) || finalScore,
              penaltyPoints: Number(row.penalty_points) || 0,
              finalScore,
              maxScore,
              scorePercentage: maxScore > 0 ? Math.round((finalScore / maxScore) * 100) : 0,
              passedCases: Number(row.passed_cases) || 0,
              totalCases: Number(row.total_cases) || 0,
              tabViolations: Number(row.tab_violations) || 0,
              aiViolations: Number(row.ai_violations) || 0,
              tapTapViolations: 0,
              wasStoppedFromTest: row.status === 'terminated_for_ai',
              status:
                row.status === 'terminated_for_ai'
                  ? 'terminated_for_ai'
                  : row.status === 'flagged'
                  ? 'flagged'
                  : 'completed',
              questionScores: qScores,
            };
          });
          setAssessmentRecords(mappedAssessments);
        } else {
          setAssessmentRecords([]);
        }

        if (Array.isArray(incidentsRes.data)) {
          const mappedIncidents: ProctorIncident[] = incidentsRes.data.map((row) => {
            const rawOrgs = Array.isArray(row.organizers)
              ? (row.organizers as unknown as ProctorIncident['organizers'])
              : [];
            return {
              id: row.id,
              contestId: row.contest_id,
              contestTitle: row.contest_title,
              candidateId: row.user_id || user.id,
              candidateName: displayName,
              timestamp: row.created_at,
              violationsSummary: Array.isArray(row.violations)
                ? (row.violations as unknown as string[])
                : [],
              tabViolations: 0,
              aiViolations: 0,
              tapTapViolations: 0,
              wasStoppedFromTest: true,
              requiredApprovalPercent: Number(row.required_approval_percent) || 100,
              organizers: rawOrgs,
              isDismissed: Boolean(row.is_dismissed),
              dismissedAt: row.dismissed_at || undefined,
            };
          });
          setProctorIncidents(mappedIncidents);
        } else {
          setProctorIncidents([]);
        }
      } catch (err) {
        if (!active) return;
        console.error('[profile] Load error:', err);
        setLoadError(err instanceof Error ? err.message : 'Unable to load profile.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  const lastChangedDate = profile.identityKeyChangedAt ? new Date(profile.identityKeyChangedAt) : null;
  const daysSinceChange = lastChangedDate
    ? (Date.now() - lastChangedDate.getTime()) / (1000 * 60 * 60 * 24)
    : 999;
  const isIdentityKeyLocked = Boolean(profile.identityKeyChangedAt) && daysSinceChange < COOLDOWN_DAYS;
  const daysRemainingInCooldown = isIdentityKeyLocked ? Math.ceil(COOLDOWN_DAYS - daysSinceChange) : 0;
  const nextEligibleDate = lastChangedDate
    ? new Date(lastChangedDate.getTime() + COOLDOWN_DAYS * 24 * 60 * 60 * 1000).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : 'Now';

  const activeUnDismissedIncidents = proctorIncidents.filter((inc) => !inc.isDismissed);
  // Display flag strictly as stored on server/DB — NEVER self-clear is_flagged_for_ai from client code!
  const isProfileAiFlagged = profile.isFlaggedForAi || activeUnDismissedIncidents.length > 0;

  const handleOpenEdit = () => {
    setEditForm({
      displayName: profile.displayName,
      headline: profile.headline,
      username: profile.username,
      avatarUrl: profile.avatarUrl || '',
      college: profile.college,
      bio: profile.bio,
      skills: [...profile.skills],
      githubUrl: profile.githubUrl,
      linkedinUrl: profile.linkedinUrl,
      portfolioUrl: profile.portfolioUrl,
    });
    setActiveEditTab('info');
    setIsEditing(true);
  };

  const handleAddSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (!trimmed) return;
    if (editForm.skills.includes(trimmed)) {
      toast({ type: 'info', title: 'Skill already added', message: `"${trimmed}" is already on your list.` });
      return;
    }
    setEditForm((prev) => ({ ...prev, skills: [...prev.skills, trimmed] }));
    setNewSkillInput('');
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setEditForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    const cleanName = editForm.displayName.trim();
    const cleanUsername = editForm.username.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
    if (!cleanName || !cleanUsername) {
      toast({ type: 'error', title: 'Required fields missing', message: 'Display name and username are required.' });
      return;
    }

    setIsSaving(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast({ type: 'error', title: 'Session expired', message: 'Sign in again to save profile changes.' });
        return;
      }

      const payload = {
        id: user.id,
        display_name: cleanName,
        username: cleanUsername,
        headline: editForm.headline.trim() || null,
        avatar_url: sanitizeExternalUrl(editForm.avatarUrl) || null,
        college: editForm.college.trim() || null,
        bio: editForm.bio.trim() || null,
        skills: editForm.skills,
        github_url: sanitizeExternalUrl(editForm.githubUrl) || null,
        linkedin_url: sanitizeExternalUrl(editForm.linkedinUrl) || null,
        portfolio_url: sanitizeExternalUrl(editForm.portfolioUrl) || null,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase.from('profiles').upsert(payload, { onConflict: 'id' });

      if (error) {
        const message =
          error.code === '23505'
            ? 'That username is already taken by another account.'
            : error.message;
        toast({ type: 'error', title: 'Could not save profile', message });
        return;
      }

      const updated: ProfileState = {
        ...profile,
        displayName: cleanName,
        username: cleanUsername,
        headline: editForm.headline.trim(),
        avatarUrl: sanitizeExternalUrl(editForm.avatarUrl) || null,
        college: editForm.college.trim(),
        bio: editForm.bio.trim(),
        skills: editForm.skills,
        githubUrl: sanitizeExternalUrl(editForm.githubUrl),
        linkedinUrl: sanitizeExternalUrl(editForm.linkedinUrl),
        portfolioUrl: sanitizeExternalUrl(editForm.portfolioUrl),
      };

      setProfile(updated);
      setAvatarBroken(false);
      try {
        localStorage.setItem(`mergegrid_user_profile_${user.id}`, JSON.stringify(updated));
      } catch {
        // Ignore
      }
      toast({ type: 'success', title: 'Profile updated', message: 'Changes saved to Supabase.' });
      setIsEditing(false);
    } catch (err) {
      toast({
        type: 'error',
        title: 'Save failed',
        message: err instanceof Error ? err.message : 'Unable to reach Supabase.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateIdentityKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isUpdatingIdentityKey) return;

    if (isIdentityKeyLocked) {
      toast({
        type: 'error',
        title: 'Identity Key locked',
        message: `Changes are allowed once every 60 days. Next eligible date: ${nextEligibleDate}.`,
      });
      return;
    }

    const cleanKey = newIdentityKeyInput.trim().toUpperCase();
    if (!cleanKey) {
      toast({ type: 'error', title: 'Identifier required', message: 'Enter a valid Primary Identity Key.' });
      return;
    }

    if (identityConfirmPhrase.trim() !== 'CHANGE IDENTITY KEY') {
      toast({
        type: 'error',
        title: 'Confirmation mismatch',
        message: 'Type "CHANGE IDENTITY KEY" exactly to authorize.',
      });
      return;
    }

    setIsUpdatingIdentityKey(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast({ type: 'error', title: 'Session expired', message: 'Sign in again to update your ID.' });
        return;
      }

      const timestamp = new Date().toISOString();
      const { error } = await supabase
        .from('profiles')
        .update({
          identity_key: cleanKey,
          identity_key_changed_at: timestamp,
          updated_at: timestamp,
        })
        .eq('id', user.id);

      if (error) {
        const message =
          error.code === '23505'
            ? `Identity Key "${cleanKey}" is already bound to another account.`
            : error.message;
        toast({ type: 'error', title: 'Identity Key update rejected', message });
        return;
      }

      setProfile((prev) => ({
        ...prev,
        identityKey: cleanKey,
        identityKeyChangedAt: timestamp,
      }));
      toast({
        type: 'success',
        title: 'Identity Key updated',
        message: `Bound to "${cleanKey}". Next change locked for 60 days.`,
      });
      setShowIdentityChangeModal(false);
      setNewIdentityKeyInput('');
      setIdentityConfirmPhrase('');
    } catch (err) {
      toast({
        type: 'error',
        title: 'Update failed',
        message: err instanceof Error ? err.message : 'Unable to reach Supabase.',
      });
    } finally {
      setIsUpdatingIdentityKey(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 max-w-5xl">
        <div className="h-8 w-56 bg-[var(--surface-muted)] border border-[var(--border)]" />
        <div className="h-44 bg-[var(--surface)] border border-[var(--border)]" />
        <div className="h-24 bg-[var(--surface)] border border-[var(--border)]" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-xl space-y-4 border border-[var(--border)] bg-[var(--surface)] p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
          Authentication Required
        </p>
        <h1 className="font-display text-2xl text-[var(--text)]">Sign in to view your profile</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Profiles, identity keys, and proctored assessment records are loaded strictly from your authenticated account.
        </p>
        <Link href="/login?redirect=/profile">
          <Button variant="primary" size="sm">Sign in</Button>
        </Link>
      </div>
    );
  }

  const initials = profile.displayName
    ? profile.displayName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'MG';

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Page Eyebrow & Load Error Notice */}
      {loadError && (
        <div className="border border-[var(--mg-fail)]/50 bg-[var(--mg-fail-tint)] px-4 py-3 text-xs font-mono text-[var(--mg-fail)]">
          {loadError}
        </div>
      )}

      {/* Academic Integrity Sanction Banner (only when real DB flag / incident exists) */}
      {isProfileAiFlagged && (
        <Card className="p-5 border border-[var(--mg-fail)] bg-[var(--mg-fail-tint)] space-y-4">
          <div className="flex items-start gap-3">
            <AlertOctagon className="w-5 h-5 text-[var(--mg-fail)] shrink-0 mt-0.5" />
            <div className="space-y-1 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-base uppercase text-[var(--mg-fail)]">
                  Sanction Active: Integrity Flag
                </h2>
                <span className="font-mono text-[10px] uppercase px-2 py-0.5 border border-[var(--mg-fail)] text-[var(--mg-fail)]">
                  Organizer Review Required
                </span>
              </div>
              <p className="text-xs text-[var(--text)] leading-relaxed">
                Proctoring flagged unauthorized code injection or external assistance. Only the contest organizer can review and dismiss this sanction on <code>/contests</code>; candidates cannot self-clear flags.
              </p>
            </div>
          </div>

          {activeUnDismissedIncidents.map((inc) => {
            const organizer = inc.organizers[0];
            return (
              <div
                key={inc.id}
                className="p-4 bg-[var(--surface)] border border-[var(--border)] space-y-2 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-2">
                  <span className="font-semibold text-[var(--text)] flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-[var(--mg-fail)]" />
                    {inc.contestTitle}
                  </span>
                  <span className="font-mono text-[10px] text-[var(--text-muted)]">
                    {new Date(inc.timestamp).toLocaleDateString()} · Pending review by {organizer?.name || 'Contest Organizer'}
                  </span>
                </div>
                <div className="font-mono text-[11px] text-[var(--text-muted)]">
                  {inc.violationsSummary.join(' · ') || 'Integrity threshold breached'}
                </div>
              </div>
            );
          })}
        </Card>
      )}

      {/* Profile Header Card — Home UI Format */}
      <Card className="p-6 border border-[var(--border)] bg-[var(--surface)]">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5 min-w-0">
            {profile.avatarUrl && !avatarBroken ? (
              <img
                src={profile.avatarUrl}
                alt={profile.displayName}
                onError={() => setAvatarBroken(true)}
                className="w-20 h-20 object-cover border border-[var(--border-strong)] shrink-0"
              />
            ) : (
              <div className="w-20 h-20 bg-[var(--surface-muted)] border border-[var(--border-strong)] text-[var(--text)] font-display text-2xl flex items-center justify-center shrink-0">
                {initials}
              </div>
            )}

            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)] mb-1">
                Developer Profile{profile.headline ? ` · ${profile.headline}` : ''}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl text-[var(--text)] truncate">
                {profile.displayName}
              </h1>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 font-mono text-xs text-[var(--text-muted)]">
                <span>@{profile.username}</span>
                <span>·</span>
                <span>ID: {profile.identityKey || 'Not set'}</span>
                {profile.college && (
                  <>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5" /> {profile.college}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Single --accent primary button on /profile */}
            <Button
              size="sm"
              variant="primary"
              onClick={handleOpenEdit}
              icon={<Edit className="w-3.5 h-3.5" />}
            >
              Edit Profile
            </Button>
            <Link href="/settings">
              <Button size="sm" variant="outline">
                Settings
              </Button>
            </Link>
          </div>
        </div>

        {profile.bio && (
          <p className="text-sm text-[var(--text-muted)] mt-5 leading-relaxed max-w-3xl">
            {profile.bio}
          </p>
        )}

        <div className="mt-5 pt-4 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5 font-mono text-[11px] text-[var(--text-muted)]">
            {profile.skills.length > 0 ? (
              profile.skills.join(' · ')
            ) : (
              <span>No skills listed yet</span>
            )}
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            {profile.githubUrl && (
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--text)]"
              >
                <Github className="w-3.5 h-3.5" /> GitHub
              </a>
            )}
            {profile.linkedinUrl && (
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--text)]"
              >
                <Linkedin className="w-3.5 h-3.5" /> LinkedIn
              </a>
            )}
            {profile.portfolioUrl && (
              <a
                href={profile.portfolioUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--text)]"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Portfolio
              </a>
            )}
          </div>
        </div>
      </Card>

      {/* Real Stats Strip — 0px hairline grid, mono numbers (zero hardcoded fake numbers) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 border border-[var(--border)] bg-[var(--surface)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--border)]">
        <div className="p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Solved</p>
          <p className="font-mono text-2xl font-bold text-[var(--text)] mt-1 tabular-nums">{profile.problemsSolved}</p>
        </div>
        <div className="p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Reputation</p>
          <p className="font-mono text-2xl font-bold text-[var(--text)] mt-1 tabular-nums">{profile.reputationPoints}</p>
        </div>
        <div className="p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Streak</p>
          <p className="font-mono text-2xl font-bold text-[var(--text)] mt-1 tabular-nums">{profile.streakDays}d</p>
        </div>
        <div className="p-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Assessments</p>
          <p className="font-mono text-2xl font-bold text-[var(--text)] mt-1 tabular-nums">{assessmentRecords.length}</p>
        </div>
      </div>

      {/* Primary Identity Key Policy Card */}
      <Card className="p-5 border border-[var(--border)] bg-[var(--surface)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Shield className="w-4 h-4 text-[var(--text-muted)]" />
              <h2 className="text-sm font-bold text-[var(--text)]">
                Primary Identity Key (Academic / Student ID)
              </h2>
              <span className="font-mono text-[10px] uppercase px-2 py-0.5 border border-[var(--border-strong)] bg-[var(--surface-muted)] text-[var(--text)]">
                {isIdentityKeyLocked ? `Locked (${daysRemainingInCooldown}d)` : 'Eligible'}
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)] max-w-2xl leading-relaxed">
              Bound key: <strong className="font-mono text-[var(--text)]">{profile.identityKey || 'Not registered'}</strong>. Changes are limited to once every 60 days and must be unique across all MergeGrid accounts.
            </p>
          </div>

          <Button
            size="sm"
            variant="outline"
            disabled={isIdentityKeyLocked}
            onClick={() => {
              setNewIdentityKeyInput(profile.identityKey);
              setIdentityConfirmPhrase('');
              setShowIdentityChangeModal(true);
            }}
            icon={<Lock className="w-3.5 h-3.5" />}
          >
            {isIdentityKeyLocked ? `Locked (${daysRemainingInCooldown}d)` : 'Update Key'}
          </Button>
        </div>
      </Card>

      {/* Assessments History (Real Supabase rows only) */}
      <Card className="p-6 border border-[var(--border)] bg-[var(--surface)] space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
          <div>
            <h2 className="font-display text-base uppercase text-[var(--text)]">
              Assessments &amp; Test Results
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Official records synced from <code>user_assessment_results</code>.
            </p>
          </div>
          <Link href="/contests">
            <Button size="sm" variant="outline">Enter Arena</Button>
          </Link>
        </div>

        {assessmentRecords.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-[var(--border-strong)] bg-[var(--bg)]">
            <Code2 className="w-6 h-6 text-[var(--text-muted)] mx-auto mb-2" />
            <p className="text-xs font-semibold text-[var(--text)]">No assessments recorded yet</p>
            <p className="text-[11px] text-[var(--text-muted)] mt-1">
              Complete a proctored assessment on <code>/contests</code> to see verified scores here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)] border border-[var(--border)]">
            {assessmentRecords.map((rec) => (
              <div key={rec.id} className="p-4 bg-[var(--bg)] space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm text-[var(--text)]">{rec.contestTitle}</span>
                      <span className="font-mono text-[10px] uppercase px-1.5 py-0.5 border border-[var(--border-strong)] text-[var(--text-muted)]">
                        {rec.status === 'terminated_for_ai' ? 'Terminated' : rec.status === 'flagged' ? 'Flagged' : 'Verified'}
                      </span>
                    </div>
                    <div className="font-mono text-[11px] text-[var(--text-subtle)] mt-0.5">
                      <Calendar className="w-3 h-3 inline mr-1" />
                      {new Date(rec.date).toLocaleDateString()} · {rec.passedCases}/{rec.totalCases} cases
                    </div>
                  </div>
                  <div className="font-mono text-right">
                    <span className="text-lg font-bold text-[var(--text)] tabular-nums">
                      {rec.finalScore}/{rec.maxScore}
                    </span>
                    <span className="block text-[10px] text-[var(--text-muted)]">
                      {rec.scorePercentage}%{rec.penaltyPoints > 0 ? ` · -${rec.penaltyPoints} penalty` : ''}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Earned Milestones (Strictly data-driven — zero fake unlocked badges) */}
      <Card className="p-6 border border-[var(--border)] bg-[var(--surface)]">
        <h2 className="font-display text-base uppercase text-[var(--text)] mb-4">
          Milestones
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 border border-[var(--border)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--border)] text-center">
          {[
            {
              title: 'First Solve',
              unlocked: profile.problemsSolved > 0,
              note: profile.problemsSolved > 0 ? `${profile.problemsSolved} solved` : 'Solve 1 problem',
            },
            {
              title: '10 Solves',
              unlocked: profile.problemsSolved >= 10,
              note: `${Math.min(profile.problemsSolved, 10)}/10 solved`,
            },
            {
              title: 'Assessment Done',
              unlocked: assessmentRecords.length > 0,
              note: `${assessmentRecords.length} completed`,
            },
            {
              title: '7-Day Streak',
              unlocked: profile.streakDays >= 7,
              note: `${profile.streakDays}/7 days`,
            },
          ].map((m) => (
            <div key={m.title} className={`p-4 ${m.unlocked ? 'bg-[var(--surface-muted)]' : 'bg-[var(--bg)]'}`}>
              <Award className={`w-4 h-4 mx-auto mb-2 ${m.unlocked ? 'text-[var(--text)]' : 'text-[var(--text-subtle)]'}`} />
              <div className="text-xs font-semibold text-[var(--text)]">{m.title}</div>
              <div className="font-mono text-[10px] text-[var(--text-muted)] mt-1">{m.note}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Danger Zone (reserved destructive semantic state) */}
      <Card className="p-6 border border-[var(--mg-fail)]/40 bg-[var(--mg-fail-tint)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[var(--mg-fail)] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> Danger Zone
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-1 max-w-xl leading-relaxed">
              Permanently delete your MergeGrid account, identity key, contest standings, and solved problem records.
            </p>
          </div>
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={() => setShowDeleteAccountModal(true)}
            icon={<Trash2 className="w-4 h-4" />}
          >
            Delete Account
          </Button>
        </div>
      </Card>

      {/* Edit Profile Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[var(--surface)] border border-[var(--border-strong)] max-w-2xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <div>
                <h3 className="font-display text-base uppercase text-[var(--text)]">Edit Profile</h3>
                <p className="text-xs text-[var(--text-muted)]">Saved directly to your Supabase profile row.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="text-[var(--text-muted)] hover:text-[var(--text)] p-1 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-2 border-b border-[var(--border)] pb-2 font-mono text-xs">
              {(['info', 'skills', 'identity'] as const).map((tabKey) => (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setActiveEditTab(tabKey)}
                  className={`px-3 py-1.5 cursor-pointer border ${
                    activeEditTab === tabKey
                      ? 'border-[var(--text)] bg-[var(--surface-muted)] text-[var(--text)] font-bold'
                      : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {tabKey === 'info' ? 'Info' : tabKey === 'skills' ? 'Skills & Links' : 'Identity Key'}
                </button>
              ))}
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              {activeEditTab === 'info' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Display Name"
                      value={editForm.displayName}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, displayName: e.target.value }))}
                      required
                    />
                    <Input
                      label="Username"
                      value={editForm.username}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, username: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Headline"
                      value={editForm.headline}
                      placeholder="e.g. Systems & Algorithms"
                      onChange={(e) => setEditForm((prev) => ({ ...prev, headline: e.target.value }))}
                    />
                    <Input
                      label="College / Institution"
                      value={editForm.college}
                      placeholder="e.g. BMS College of Engineering"
                      onChange={(e) => setEditForm((prev) => ({ ...prev, college: e.target.value }))}
                    />
                  </div>
                  <Input
                    label="Avatar URL (optional)"
                    value={editForm.avatarUrl}
                    placeholder="https://..."
                    onChange={(e) => setEditForm((prev) => ({ ...prev, avatarUrl: e.target.value }))}
                  />
                  <div>
                    <label className="text-xs font-semibold text-[var(--text)] block mb-1">Bio</label>
                    <textarea
                      rows={3}
                      value={editForm.bio}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, bio: e.target.value }))}
                      className="w-full text-xs border border-[var(--border-strong)] rounded-[6px] p-2.5 bg-[var(--bg)] text-[var(--text)] focus:outline-none focus:border-[var(--text)]"
                    />
                  </div>
                </div>
              )}

              {activeEditTab === 'skills' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-1.5 p-3 border border-[var(--border)] bg-[var(--bg)] min-h-[46px]">
                    {editForm.skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 font-mono text-[11px] px-2 py-0.5 border border-[var(--border-strong)] bg-[var(--surface-muted)] text-[var(--text)]"
                      >
                        {skill}
                        <button type="button" onClick={() => handleRemoveSkill(skill)} className="cursor-pointer">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      placeholder="Add skill (e.g. Rust, GraphQL)"
                      value={newSkillInput}
                      onChange={(e) => setNewSkillInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddSkill(newSkillInput);
                        }
                      }}
                    />
                    <Button type="button" size="sm" variant="outline" onClick={() => handleAddSkill(newSkillInput)} icon={<Plus className="w-3.5 h-3.5" />}>
                      Add
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {SUGGESTED_SKILLS.filter((s) => !editForm.skills.includes(s)).slice(0, 8).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => handleAddSkill(s)}
                        className="font-mono text-[11px] px-2 py-0.5 border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                      >
                        + {s}
                      </button>
                    ))}
                  </div>
                  <div className="space-y-3 pt-2 border-t border-[var(--border)]">
                    <Input label="GitHub URL" value={editForm.githubUrl} onChange={(e) => setEditForm((prev) => ({ ...prev, githubUrl: e.target.value }))} />
                    <Input label="LinkedIn URL" value={editForm.linkedinUrl} onChange={(e) => setEditForm((prev) => ({ ...prev, linkedinUrl: e.target.value }))} />
                    <Input label="Portfolio URL" value={editForm.portfolioUrl} onChange={(e) => setEditForm((prev) => ({ ...prev, portfolioUrl: e.target.value }))} />
                  </div>
                </div>
              )}

              {activeEditTab === 'identity' && (
                <div className="space-y-3 p-4 border border-[var(--border)] bg-[var(--bg)] text-xs">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Current Key</span>
                    <span className="font-mono font-bold text-[var(--text)]">{profile.identityKey || 'Unset'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Cooldown</span>
                    <span className="font-mono text-[var(--text)]">
                      {isIdentityKeyLocked ? `Locked (${daysRemainingInCooldown}d remaining)` : 'Eligible'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Next Eligible Date</span>
                    <span className="font-mono text-[var(--text)]">{nextEligibleDate}</span>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isIdentityKeyLocked}
                    onClick={() => {
                      setNewIdentityKeyInput(profile.identityKey);
                      setIdentityConfirmPhrase('');
                      setShowIdentityChangeModal(true);
                    }}
                    className="w-full mt-2"
                    icon={<Lock className="w-3.5 h-3.5" />}
                  >
                    {isIdentityKeyLocked ? 'Locked by 60-Day Policy' : 'Request Key Modification'}
                  </Button>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--border)]">
                <Button type="button" variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
                <Button type="submit" variant="primary" loading={isSaving} icon={<Save className="w-4 h-4" />}>
                  Save Profile
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Identity Key Change Modal */}
      {showIdentityChangeModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-[var(--surface)] border border-[var(--border-strong)] max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h3 className="font-display text-base uppercase text-[var(--text)]">Update Identity Key</h3>
              <button type="button" onClick={() => setShowIdentityChangeModal(false)} className="text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Changes lock your identity key for <strong>60 days</strong>. Must be globally unique.
            </p>
            <form onSubmit={handleUpdateIdentityKey} className="space-y-4">
              <Input
                label="New Identity Key (Student ID / Roll No.)"
                value={newIdentityKeyInput}
                onChange={(e) => setNewIdentityKeyInput(e.target.value)}
                className="font-mono uppercase"
                required
              />
              <div>
                <label className="text-xs font-semibold text-[var(--text)] block mb-1">Reason</label>
                <select
                  value={identityChangeReason}
                  onChange={(e) => setIdentityChangeReason(e.target.value)}
                  className="w-full text-xs border border-[var(--border-strong)] rounded-[6px] p-2.5 bg-[var(--bg)] text-[var(--text)]"
                >
                  <option value="correction">Registration Typo Correction</option>
                  <option value="reallocation">Roll Number Reallocation</option>
                  <option value="transfer">Institution Transfer</option>
                  <option value="legal">Formal Name / ID Change</option>
                </select>
              </div>
              <Input
                label='Type "CHANGE IDENTITY KEY" to confirm'
                value={identityConfirmPhrase}
                onChange={(e) => setIdentityConfirmPhrase(e.target.value)}
                placeholder="CHANGE IDENTITY KEY"
                className="font-mono uppercase"
                required
              />
              <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border)]">
                <Button type="button" variant="ghost" onClick={() => setShowIdentityChangeModal(false)}>Cancel</Button>
                <Button
                  type="submit"
                  variant="primary"
                  loading={isUpdatingIdentityKey}
                  disabled={identityConfirmPhrase.trim() !== 'CHANGE IDENTITY KEY' || !newIdentityKeyInput.trim()}
                  icon={<ShieldCheck className="w-3.5 h-3.5" />}
                >
                  Confirm &amp; Lock
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <DeleteAccountModal
        isOpen={showDeleteAccountModal}
        onClose={() => setShowDeleteAccountModal(false)}
        username={profile.username}
        userId={profile.id}
      />
    </div>
  );
}
