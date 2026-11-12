'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  User,
  Globe,
  Award,
  Flame,
  Code2,
  GitFork,
  Calendar,
  Building2,
  ExternalLink,
  Edit,
  Save,
  X,
  Plus,
  Shield,
  ShieldCheck,
  Lock,
  Clock,
  AlertTriangle,
  Trash2,
  Check,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  ShieldAlert,
  ThumbsUp,
  AlertOctagon,
  Layers,
  Vote,
  Trophy,
  CheckSquare,
} from 'lucide-react';
import { Github, Linkedin } from '@/components/ui/icons';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { DeleteAccountModal } from '@/components/ui/delete-account-modal';
import { createClient } from '@/lib/supabase/client';
import { UserAssessmentRecord, ProctorIncident } from '@/lib/types';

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

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=faces',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=faces',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&h=200&fit=crop&crop=faces',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&h=200&fit=crop&crop=faces',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=200&h=200&fit=crop&crop=faces',
];

const COOLDOWN_DAYS = 60; // Primary Identity Key can only be changed once every 60 days

export default function ProfilePage() {
  const [profile, setProfile] = useState({
    id: '',
    displayName: 'Developer',
    username: 'developer',
    headline: 'Full-Stack Developer & Algorithm Practitioner',
    avatarUrl: null as string | null,
    college: 'BMS College of Engineering (BMSCE)',
    identityKey: 'BMSCE-2023-CS-042',
    identityKeyChangedAt: null as string | null,
    bio: 'Student engineer building open-source tooling, full-stack systems, and practicing algorithmic challenges.',
    skills: ['TypeScript', 'Python', 'React', 'Next.js', 'PostgreSQL', 'TailwindCSS'],
    githubUrl: 'https://github.com',
    linkedinUrl: '',
    portfolioUrl: '',
    is_flagged_for_ai: false,
    ai_flags_count: 0,
  });

  const [solvedCount, setSolvedCount] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [activeEditTab, setActiveEditTab] = useState<'info' | 'identity' | 'skills'>('info');

  // Assessments History & Proctoring Incidents
  const [assessmentRecords, setAssessmentRecords] = useState<UserAssessmentRecord[]>([]);
  const [proctorIncidents, setProctorIncidents] = useState<ProctorIncident[]>([]);

  // Edit form state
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

  // Identity key change modal state
  const [showIdentityChangeModal, setShowIdentityChangeModal] = useState(false);
  const [newIdentityKeyInput, setNewIdentityKeyInput] = useState('');
  const [identityChangeReason, setIdentityChangeReason] = useState('correction');
  const [identityConfirmPhrase, setIdentityConfirmPhrase] = useState('');
  const [isUpdatingIdentityKey, setIsUpdatingIdentityKey] = useState(false);

  // Delete account modal state
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);

  const { toast } = useToast();

  // Load profile, assessments history & proctor incidents
  useEffect(() => {
    try {
      const savedSolved = localStorage.getItem('mergegrid_solved_problems');
      if (savedSolved) {
        const parsed = JSON.parse(savedSolved);
        if (Array.isArray(parsed)) setSolvedCount(parsed.length);
      }

      // Load assessment records
      const savedAssessments = localStorage.getItem('mergegrid_assessment_history');
      if (savedAssessments) {
        const parsedAssessments = JSON.parse(savedAssessments);
        if (Array.isArray(parsedAssessments)) setAssessmentRecords(parsedAssessments);
      }

      // Load proctor incidents
      const savedIncidents = localStorage.getItem('mergegrid_proctor_incidents');
      if (savedIncidents) {
        const parsedIncidents = JSON.parse(savedIncidents);
        if (Array.isArray(parsedIncidents)) setProctorIncidents(parsedIncidents);
      }

      const savedProfile = localStorage.getItem('mergegrid_user_profile');
      if (savedProfile) {
        const p = JSON.parse(savedProfile);
        setProfile((prev) => ({
          ...prev,
          displayName: p.displayName || prev.displayName,
          username: p.username || prev.username,
          headline: p.headline || prev.headline,
          avatarUrl: p.avatarUrl || prev.avatarUrl,
          college: p.college || prev.college,
          identityKey: p.identityKey || prev.identityKey,
          identityKeyChangedAt: p.identityKeyChangedAt || prev.identityKeyChangedAt,
          bio: p.bio || prev.bio,
          skills: Array.isArray(p.skills) ? p.skills : prev.skills,
          githubUrl: p.githubUrl || prev.githubUrl,
          linkedinUrl: p.linkedinUrl || prev.linkedinUrl,
          portfolioUrl: p.portfolioUrl || prev.portfolioUrl,
          is_flagged_for_ai: Boolean(p.is_flagged_for_ai),
          ai_flags_count: Number(p.ai_flags_count) || 0,
        }));
      }
    } catch {
      // Ignore
    }

    async function loadUser() {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          const { data: dbProfile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

          const name =
            dbProfile?.display_name ||
            user.user_metadata?.full_name ||
            user.user_metadata?.name ||
            user.user_metadata?.display_name ||
            user.user_metadata?.user_name ||
            user.email?.split('@')[0] ||
            'Developer';

          const uname =
            dbProfile?.username ||
            user.user_metadata?.user_name ||
            user.user_metadata?.preferred_username ||
            user.email?.split('@')[0] ||
            'developer';

          const avatar =
            dbProfile?.avatar_url ||
            user.user_metadata?.avatar_url ||
            user.user_metadata?.picture ||
            (uname ? `https://github.com/${uname}.png` : null);

          const loadedCollege = dbProfile?.college || 'BMS College of Engineering (BMSCE)';
          const loadedBio =
            dbProfile?.bio ||
            (user.user_metadata?.user_name
              ? `GitHub developer @${uname} building on MergeGrid.`
              : 'Developer and student engineer practicing algorithms on MergeGrid.');

          const loadedIdentityKey =
            dbProfile?.identity_key ||
            `MG-${uname.toUpperCase().slice(0, 4)}-${user.id.slice(0, 4).toUpperCase()}`;

          const loadedHeadline = dbProfile?.headline || 'Full-Stack Developer & Algorithm Practitioner';

          const loadedProfile = {
            id: user.id,
            displayName: name,
            username: uname,
            headline: loadedHeadline,
            avatarUrl: avatar,
            college: loadedCollege,
            identityKey: loadedIdentityKey,
            identityKeyChangedAt: dbProfile?.identity_key_changed_at || null,
            bio: loadedBio,
            skills: dbProfile?.skills?.length
              ? dbProfile.skills
              : ['TypeScript', 'Python', 'React', 'Next.js', 'PostgreSQL', 'TailwindCSS'],
            githubUrl: dbProfile?.github_url || (uname ? `https://github.com/${uname}` : 'https://github.com'),
            linkedinUrl: dbProfile?.linkedin_url || '',
            portfolioUrl: dbProfile?.portfolio_url || '',
            is_flagged_for_ai: Boolean(dbProfile?.is_flagged_for_ai),
            ai_flags_count: Number(dbProfile?.ai_flags_count) || 0,
          };

          setProfile(loadedProfile);

          // Sync cache
          try {
            localStorage.setItem('mergegrid_user_profile', JSON.stringify(loadedProfile));
          } catch {
            // Ignore
          }

          // Fetch solved problems count
          const { data: solvedRows } = await supabase
            .from('user_solved_problems')
            .select('problem_id')
            .eq('user_id', user.id);

          if (solvedRows && Array.isArray(solvedRows)) {
            setSolvedCount(solvedRows.length);
          } else if (dbProfile?.problems_solved) {
            setSolvedCount(dbProfile.problems_solved);
          }
        }
      } catch {
        // Fallback
      }
    }

    loadUser();
  }, []);

  // Compute identity key cooldown status
  const lastChangedDate = profile.identityKeyChangedAt ? new Date(profile.identityKeyChangedAt) : null;
  const daysSinceChange = lastChangedDate
    ? (Date.now() - lastChangedDate.getTime()) / (1000 * 60 * 60 * 24)
    : 999;
  const isIdentityKeyLocked = daysSinceChange < COOLDOWN_DAYS && !!profile.identityKeyChangedAt;
  const daysRemainingInCooldown = isIdentityKeyLocked ? Math.ceil(COOLDOWN_DAYS - daysSinceChange) : 0;
  const nextEligibleDate = lastChangedDate
    ? new Date(lastChangedDate.getTime() + COOLDOWN_DAYS * 24 * 60 * 60 * 1000).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : 'Now';

  // Check if profile is currently flagged for AI infractions
  const activeUnDismissedIncidents = proctorIncidents.filter((inc) => !inc.isDismissed);
  const isProfileAiFlagged = profile.is_flagged_for_ai || activeUnDismissedIncidents.length > 0;

  // Handler for Organizer Appeal Voting
  const handleVoteOrganizerDismissal = (incidentId: string, organizerId: string) => {
    const updatedIncidents = proctorIncidents.map((inc) => {
      if (inc.id !== incidentId) return inc;
      const updatedOrganizers = inc.organizers.map((org) => {
        if (org.id !== organizerId) return org;
        return {
          ...org,
          hasApprovedDismissal: !org.hasApprovedDismissal,
          votedAt: new Date().toISOString(),
        };
      });

      const approvedCount = updatedOrganizers.filter((o) => o.hasApprovedDismissal).length;
      const approvalPercent = Math.round((approvedCount / updatedOrganizers.length) * 100);
      const isDismissed = approvalPercent >= (inc.requiredApprovalPercent || 60);

      return {
        ...inc,
        organizers: updatedOrganizers,
        isDismissed,
        dismissedAt: isDismissed ? new Date().toISOString() : undefined,
      };
    });

    setProctorIncidents(updatedIncidents);
    try {
      localStorage.setItem('mergegrid_proctor_incidents', JSON.stringify(updatedIncidents));
    } catch {
      // Ignore
    }

    // Check if any un-dismissed incident remains
    const stillHasActive = updatedIncidents.some((i) => !i.isDismissed);
    if (!stillHasActive) {
      const updatedProfile = { ...profile, is_flagged_for_ai: false };
      setProfile(updatedProfile);
      try {
        localStorage.setItem('mergegrid_user_profile', JSON.stringify(updatedProfile));
      } catch {
        // Ignore
      }

      toast({
        type: 'success',
        title: 'Sanction Dismissed! ✅',
        message: 'At least 60% of contest organizers approved your appeal. Clean standing has been restored.',
      });
    } else {
      toast({
        type: 'info',
        title: 'Organizer Vote Recorded 🗳️',
        message: 'Review vote tallied. 60% organizer approval required for complete dismissal.',
      });
    }
  };

  // Open edit modal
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

  // Add / remove skill tags
  const handleAddSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (!trimmed) return;
    if (editForm.skills.includes(trimmed)) {
      toast({ type: 'info', title: 'Skill already added', message: `"${trimmed}" is already on your skills list.` });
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

  // Save profile changes
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const updatedProfile = {
      ...profile,
      displayName: editForm.displayName.trim(),
      headline: editForm.headline.trim(),
      username: editForm.username.trim(),
      avatarUrl: editForm.avatarUrl.trim() || null,
      college: editForm.college,
      bio: editForm.bio.trim(),
      skills: editForm.skills,
      githubUrl: editForm.githubUrl.trim(),
      linkedinUrl: editForm.linkedinUrl.trim(),
      portfolioUrl: editForm.portfolioUrl.trim(),
    };

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        await supabase.from('profiles').upsert(
          {
            id: user.id,
            display_name: updatedProfile.displayName,
            username: updatedProfile.username,
            headline: updatedProfile.headline,
            avatar_url: updatedProfile.avatarUrl,
            college: updatedProfile.college,
            bio: updatedProfile.bio,
            skills: updatedProfile.skills,
            github_url: updatedProfile.githubUrl,
            linkedin_url: updatedProfile.linkedinUrl,
            portfolio_url: updatedProfile.portfolioUrl,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );
      }

      setProfile(updatedProfile);
      try {
        localStorage.setItem('mergegrid_user_profile', JSON.stringify(updatedProfile));
      } catch {
        // Ignore
      }

      toast({
        type: 'success',
        title: 'Profile Updated! ✨',
        message: 'Your profile has been saved and synced across all devices.',
      });

      setIsEditing(false);
    } catch (err: any) {
      toast({
        type: 'error',
        title: 'Save Failed',
        message: err.message || 'Could not sync profile. Saved locally.',
      });
      setProfile(updatedProfile);
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Difficult & Time-Bounded Identity Key Change
  const handleUpdateIdentityKey = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isIdentityKeyLocked) {
      toast({
        type: 'error',
        title: 'Identity Key Locked 🔒',
        message: `Changes are time-bounded to once every 60 days. Next eligible date: ${nextEligibleDate}.`,
      });
      return;
    }

    if (!newIdentityKeyInput.trim()) {
      toast({ type: 'error', title: 'Identifier required', message: 'Please enter a valid Primary Identity Key.' });
      return;
    }

    if (identityConfirmPhrase.trim() !== 'CHANGE IDENTITY KEY') {
      toast({
        type: 'error',
        title: 'Confirmation Phrase Mismatch',
        message: 'You must type "CHANGE IDENTITY KEY" exactly as shown to authorize this change.',
      });
      return;
    }

    setIsUpdatingIdentityKey(true);

    try {
      const newKey = newIdentityKeyInput.trim();
      const timestamp = new Date().toISOString();

      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        await supabase.from('profiles').upsert(
          {
            id: user.id,
            identity_key: newKey,
            identity_key_changed_at: timestamp,
            updated_at: timestamp,
          },
          { onConflict: 'id' }
        );
      }

      const updated = {
        ...profile,
        identityKey: newKey,
        identityKeyChangedAt: timestamp,
      };

      setProfile(updated);
      try {
        localStorage.setItem('mergegrid_user_profile', JSON.stringify(updated));
      } catch {
        // Ignore
      }

      toast({
        type: 'success',
        title: 'Identity Key Updated! 🛡️',
        message: `Primary Identity Key changed to "${newKey}". Next change locked until ${new Date(
          Date.now() + COOLDOWN_DAYS * 24 * 60 * 60 * 1000
        ).toLocaleDateString()}.`,
      });

      setShowIdentityChangeModal(false);
      setNewIdentityKeyInput('');
      setIdentityConfirmPhrase('');
    } catch (err: any) {
      toast({
        type: 'error',
        title: 'Update Failed',
        message: err.message || 'Could not update Identity Key.',
      });
    } finally {
      setIsUpdatingIdentityKey(false);
    }
  };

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
      {/* ========================================================= */}
      {/* ACADEMIC INTEGRITY SANCTION ALERT BANNER (IF FLAGGED FOR AI) */}
      {/* ========================================================= */}
      {isProfileAiFlagged && (
        <Card className="p-5 border-2 border-rose-500 bg-rose-50/70 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 shadow-lg space-y-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <AlertOctagon className="w-6 h-6" />
            </div>
            <div className="space-y-1 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-rose-700 dark:text-rose-300">
                  Profile Flagged: Academic Dishonesty / AI Usage Detected
                </h2>
                <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-rose-600 text-white">
                  Sanction Active
                </span>
              </div>
              <p className="text-xs text-rose-950/80 dark:text-rose-300 leading-relaxed">
                Anti-cheat proctoring intercepted repeated unauthorized AI code injections (e.g. Tap Tap typing bot extension or clipboard injections). The candidate was <strong>stopped from continuing the test</strong>. Proctored contest privileges are restricted.
              </p>
              <p className="text-[11px] text-rose-800 dark:text-rose-400 font-semibold">
                ⚖️ <strong>Institutional Rule:</strong> This flag can <em>only</em> be dismissed with the approval of at least <strong>60% of the contest organizers</strong> where the incident occurred.
              </p>
            </div>
          </div>

          {/* ACTIVE FLAGGED INCIDENTS & ORGANIZER DISMISSAL VOTING */}
          {activeUnDismissedIncidents.map((inc) => {
            const approvedVotes = inc.organizers.filter((o) => o.hasApprovedDismissal).length;
            const approvalPercent = Math.round((approvedVotes / inc.organizers.length) * 100);
            const isThresholdMet = approvalPercent >= (inc.requiredApprovalPercent || 60);

            return (
              <div
                key={inc.id}
                className="p-4 rounded-xl bg-white dark:bg-[#1c1c1c] border border-rose-200 dark:border-rose-900/60 shadow-sm space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-100 dark:border-[#2e2e2e] pb-2.5">
                  <div>
                    <h4 className="text-xs font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
                      Flagged Incident: {inc.contestTitle}
                    </h4>
                    <span className="text-[11px] text-neutral-500 dark:text-neutral-400 font-mono">
                      {new Date(inc.timestamp).toLocaleDateString()} • Candidate stopped by Sandboxed Judge
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold font-mono text-neutral-800 dark:text-neutral-200">
                      Approval: {approvedVotes} / {inc.organizers.length} ({approvalPercent}%)
                    </span>
                    <span className="text-[10px] block text-neutral-500">
                      Required Threshold: {inc.requiredApprovalPercent || 60}%
                    </span>
                  </div>
                </div>

                <div className="text-xs text-neutral-600 dark:text-neutral-300 font-mono bg-neutral-50 dark:bg-[#161616] p-2.5 rounded-lg border border-neutral-200 dark:border-[#2e2e2e]">
                  <strong className="text-neutral-800 dark:text-neutral-200">Violations:</strong>{' '}
                  {inc.violationsSummary.join(' • ') || 'AI / Tap Tap typing bot & tab-switch infractions'}
                </div>

                {/* Organizer Review & Voting Committee */}
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 block mb-2">
                    Contest Organizers Dismissal Review Committee:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {inc.organizers.map((org) => (
                      <div
                        key={org.id}
                        className={`p-3 rounded-xl border flex flex-col justify-between gap-2 transition-all ${
                          org.hasApprovedDismissal
                            ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800'
                            : 'bg-neutral-50 dark:bg-[#202020] border-neutral-200 dark:border-[#2e2e2e]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <img
                            src={org.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=60&h=60&fit=crop'}
                            alt={org.name}
                            className="w-7 h-7 rounded-full object-cover border border-neutral-300 dark:border-neutral-600"
                          />
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-neutral-900 dark:text-white block truncate">
                              {org.name}
                            </span>
                            <span className="text-[10px] text-neutral-500 truncate block">
                              {org.role}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-1 border-t border-neutral-100 dark:border-[#2e2e2e]">
                          <span
                            className={`text-[10px] font-bold ${
                              org.hasApprovedDismissal ? 'text-emerald-600 dark:text-emerald-400' : 'text-neutral-400'
                            }`}
                          >
                            {org.hasApprovedDismissal ? '✓ Dismissal Approved' : 'Pending Vote'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleVoteOrganizerDismissal(inc.id, org.id)}
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded transition-all cursor-pointer ${
                              org.hasApprovedDismissal
                                ? 'bg-emerald-600 text-white'
                                : 'bg-neutral-200 hover:bg-neutral-300 dark:bg-[#333] dark:hover:bg-[#444] text-neutral-800 dark:text-neutral-200'
                            }`}
                          >
                            {org.hasApprovedDismissal ? 'Voted' : 'Vote Approve'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </Card>
      )}

      {/* ========================================================= */}
      {/* PROFILE HEADER CARD */}
      {/* ========================================================= */}
      <Card className="p-6 relative overflow-hidden bg-white dark:bg-[#202020] border border-neutral-200 dark:border-[#2e2e2e]">
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-brand-500/10 via-purple-500/5 to-transparent rounded-bl-full pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-5">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.displayName}
                className="w-20 h-20 rounded-2xl object-cover border-2 border-brand-500 shadow-md shadow-brand-500/20"
              />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 text-white font-bold text-2xl flex items-center justify-center shadow-md shadow-brand-500/20">
                {initials}
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-neutral-900 dark:text-[#eff1f6]">
                  {profile.displayName}
                </h1>
                <Badge variant="brand">{profile.headline || 'Developer'}</Badge>
                {isProfileAiFlagged && (
                  <Badge variant="error" className="bg-rose-500 text-white">
                    ⚠️ Flagged for AI
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm font-mono text-neutral-500 dark:text-neutral-400">
                  @{profile.username}
                </span>
                <span className="text-neutral-300 dark:text-neutral-700">•</span>
                {/* PRIMARY IDENTITY KEY BADGE */}
                <div
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-mono font-semibold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-900/50"
                  title="Verified Primary Identity Key (Student ID / Registration ID)"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>ID: {profile.identityKey || 'Unregistered'}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-neutral-600 dark:text-neutral-300">
                <span className="flex items-center gap-1.5 font-medium text-neutral-700 dark:text-neutral-200">
                  <Building2 className="w-3.5 h-3.5 text-neutral-400" />
                  {profile.college}
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                  Active Developer
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              size="sm"
              variant="primary"
              onClick={handleOpenEdit}
              className="bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs shadow-sm"
              icon={<Edit className="w-3.5 h-3.5" />}
            >
              Edit Profile
            </Button>
            <Link href="/settings">
              <Button size="sm" variant="outline" className="text-xs dark:bg-[#1a1a1a] dark:border-[#383838]">
                Settings
              </Button>
            </Link>
          </div>
        </div>

        {/* Bio */}
        <p className="text-sm text-neutral-700 dark:text-neutral-300 mt-5 leading-relaxed max-w-3xl">
          {profile.bio}
        </p>

        {/* Skills & Social Links Row */}
        <div className="mt-5 pt-4 border-t border-neutral-100 dark:border-[#2e2e2e] flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5">
            {profile.skills.map((skill) => (
              <span
                key={skill}
                className="text-xs px-2.5 py-1 rounded-md bg-neutral-100 dark:bg-[#2a2a2a] text-neutral-700 dark:text-neutral-300 font-medium"
              >
                {skill}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs">
            {profile.githubUrl && (
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white font-medium"
              >
                <Github className="w-3.5 h-3.5" /> GitHub
              </a>
            )}
            {profile.linkedinUrl && (
              <>
                <span className="text-neutral-300 dark:text-neutral-600">•</span>
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline font-medium"
                >
                  <Linkedin className="w-3.5 h-3.5" /> LinkedIn
                </a>
              </>
            )}
            {profile.portfolioUrl && (
              <>
                <span className="text-neutral-300 dark:text-neutral-600">•</span>
                <a
                  href={profile.portfolioUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-brand-600 dark:text-brand-400 hover:underline font-medium"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Portfolio
                </a>
              </>
            )}
          </div>
        </div>
      </Card>

      {/* ========================================================= */}
      {/* PRIMARY IDENTITY KEY STATUS & POLICY CARD */}
      {/* ========================================================= */}
      <Card className="p-5 bg-gradient-to-r from-indigo-50/50 via-white to-purple-50/40 dark:from-indigo-950/20 dark:via-[#202020] dark:to-purple-950/20 border border-indigo-200/80 dark:border-indigo-900/50">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                Primary Identity Key (Academic / Student ID)
              </h2>
              {isIdentityKeyLocked ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                  <Lock className="w-3.5 h-3.5" /> Locked ({daysRemainingInCooldown}d Cooldown)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Eligible for Update
                </span>
              )}
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-2xl leading-relaxed">
              Your Primary Identity Key ({' '}
              <strong className="text-indigo-600 dark:text-indigo-400 font-mono">
                {profile.identityKey || 'Not registered'}
              </strong>{' '}
              ) binds your verified assessments, contest trophies, and campus guild membership. To maintain institutional integrity, changes are{' '}
              <strong>strictly time-bounded to once every 60 days</strong> and require administrative confirmation.
            </p>
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              if (isIdentityKeyLocked) {
                toast({
                  type: 'error',
                  title: 'Identity Key Locked 🔒',
                  message: `Changes are restricted to once every 60 days. Next eligible change date: ${nextEligibleDate} (${daysRemainingInCooldown} days remaining).`,
                });
                return;
              }
              setNewIdentityKeyInput(profile.identityKey);
              setIdentityConfirmPhrase('');
              setShowIdentityChangeModal(true);
            }}
            className={`text-xs font-semibold shrink-0 ${
              isIdentityKeyLocked
                ? 'opacity-60 cursor-not-allowed border-neutral-300 dark:border-neutral-700'
                : 'border-indigo-300 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40'
            }`}
            icon={<Lock className="w-3.5 h-3.5" />}
          >
            {isIdentityKeyLocked ? `Locked (${daysRemainingInCooldown}d)` : 'Request Key Change'}
          </Button>
        </div>
      </Card>

      {/* ========================================================= */}
      {/* ASSESSMENTS & TEST RESULTS HISTORY (REFLECTED IN PROFILE) */}
      {/* ========================================================= */}
      <Card className="p-6 bg-white dark:bg-[#202020] border border-neutral-200 dark:border-[#2e2e2e] space-y-4">
        <div className="flex items-center justify-between border-b border-neutral-100 dark:border-[#2e2e2e] pb-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            <div>
              <h2 className="text-base font-bold text-neutral-900 dark:text-[#eff1f6]">
                Assessments &amp; Test Results
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Official proctored examination scores (100 points per question • 2 visible + 10 hidden test cases)
              </p>
            </div>
          </div>
          <Link href="/contests">
            <Button size="sm" variant="outline" className="text-xs font-semibold">
              Enter Arena
            </Button>
          </Link>
        </div>

        {assessmentRecords.length === 0 ? (
          <div className="p-8 text-center bg-neutral-50 dark:bg-[#181818] rounded-xl border border-dashed border-neutral-200 dark:border-[#2e2e2e]">
            <Code2 className="w-8 h-8 text-neutral-400 mx-auto mb-2" />
            <p className="text-xs font-bold text-neutral-700 dark:text-neutral-300">
              No Proctored Assessments Completed Yet
            </p>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
              Participate in live assessments to record verified scores, test case results, and integrity standings.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {assessmentRecords.map((rec) => (
              <div
                key={rec.id}
                className="p-4 rounded-xl bg-neutral-50 dark:bg-[#181818] border border-neutral-200 dark:border-[#2e2e2e] space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-neutral-900 dark:text-white text-sm">
                        {rec.contestTitle}
                      </span>
                      {rec.status === 'terminated_for_ai' ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-600 text-white uppercase">
                          🛑 Cheating Stopped
                        </span>
                      ) : rec.status === 'flagged' ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                          ⚠️ Flagged Deductions
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                          ✓ Clean 100% Verified
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-neutral-500 dark:text-neutral-400 font-mono">
                      {new Date(rec.date).toLocaleDateString()} • {rec.durationMinutes} mins • {rec.questionsCount} Questions
                    </span>
                  </div>

                  {/* SCORE DISPLAY (100 PTS PER QUESTION) */}
                  <div className="text-right font-mono">
                    <span className="text-lg font-bold text-neutral-900 dark:text-white">
                      {rec.finalScore} <span className="text-xs text-neutral-500">/ {rec.maxScore} Pts</span>
                    </span>
                    <span className="text-[10px] block text-brand-600 dark:text-brand-400 font-semibold">
                      {rec.scorePercentage}% Score ({rec.passedCases}/{rec.totalCases} cases passed)
                    </span>
                  </div>
                </div>

                {/* PER QUESTION SCORE BREAKDOWN */}
                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-neutral-200/80 dark:border-[#2e2e2e]">
                  {rec.questionScores?.map((qs, i) => (
                    <span
                      key={qs.problemId || i}
                      className="text-[11px] px-2.5 py-1 rounded bg-white dark:bg-[#242424] border border-neutral-200 dark:border-[#333] font-mono"
                    >
                      <strong className="text-neutral-700 dark:text-neutral-200">Q{i + 1}:</strong>{' '}
                      <span className={qs.score === 100 ? 'text-emerald-600 font-bold' : 'text-amber-600 font-bold'}>
                        {qs.score} / 100 Pts
                      </span>{' '}
                      <span className="text-[10px] text-neutral-400">({qs.passedCases}/{qs.totalCases} cases)</span>
                    </span>
                  ))}
                  {rec.penaltyPoints > 0 && (
                    <span className="text-[11px] px-2 py-1 rounded bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 font-mono font-bold ml-auto">
                      Deductions: -{rec.penaltyPoints} pts
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* ========================================================= */}
      {/* STATS OVERVIEW */}
      {/* ========================================================= */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 bg-white dark:bg-[#202020] border border-neutral-200 dark:border-[#2e2e2e]">
          <p className="text-xs font-medium text-neutral-500">Solved Problems</p>
          <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-1">{solvedCount}</p>
          <p className="text-xs text-brand-600 mt-1 font-semibold">
            {solvedCount > 0 ? 'Active Solver' : 'Ready to solve'}
          </p>
        </Card>
        <Card className="p-4 bg-white dark:bg-[#202020] border border-neutral-200 dark:border-[#2e2e2e]">
          <p className="text-xs font-medium text-neutral-500">Reputation Points</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{100 + solvedCount * 50}</p>
          <p className="text-xs text-neutral-400 mt-1">Starting level</p>
        </Card>
        <Card className="p-4 bg-white dark:bg-[#202020] border border-neutral-200 dark:border-[#2e2e2e]">
          <p className="text-xs font-medium text-neutral-500">Daily Streak</p>
          <p className="text-2xl font-bold text-rose-600 mt-1">🔥 1 Day</p>
          <p className="text-xs text-neutral-400 mt-1">Active streak</p>
        </Card>
        <Card className="p-4 bg-white dark:bg-[#202020] border border-neutral-200 dark:border-[#2e2e2e]">
          <p className="text-xs font-medium text-neutral-500">OSS Contributions</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">1 Repo</p>
          <p className="text-xs text-neutral-400 mt-1">MergeGrid</p>
        </Card>
      </div>

      {/* ========================================================= */}
      {/* BADGES & ACHIEVEMENTS */}
      {/* ========================================================= */}
      <Card className="p-6 bg-white dark:bg-[#202020] border border-neutral-200 dark:border-[#2e2e2e]">
        <h2 className="text-base font-bold text-neutral-900 dark:text-white mb-4">
          Badges &amp; Achievements
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div
            className={`p-4 rounded-xl text-center border ${
              solvedCount > 0
                ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/40 text-emerald-800 dark:text-emerald-300'
                : 'bg-neutral-50 dark:bg-[#1a1a1a] border-neutral-200 dark:border-[#2e2e2e] text-neutral-500'
            }`}
          >
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-2 ${
                solvedCount > 0
                  ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300'
                  : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-400'
              }`}
            >
              <Award className="w-5 h-5" />
            </div>
            <h3 className="text-xs font-bold text-neutral-900 dark:text-white">Arena Pioneer</h3>
            <p className="text-[10px] text-neutral-500 mt-1">
              {solvedCount > 0 ? `Unlocked: Solved ${solvedCount} challenge` : 'Locked: Solve 1 challenge'}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-neutral-50 dark:bg-[#1a1a1a] border border-neutral-200 dark:border-[#2e2e2e] text-center">
            <div className="w-10 h-10 rounded-full bg-neutral-200 dark:bg-neutral-800 text-neutral-400 flex items-center justify-center mx-auto mb-2">
              <Code2 className="w-5 h-5" />
            </div>
            <h3 className="text-xs font-bold text-neutral-900 dark:text-white">DP Virtuoso</h3>
            <p className="text-[10px] text-neutral-500 mt-1">Locked: Solve 5 DP challenges</p>
          </div>

          <div className="p-4 rounded-xl bg-purple-50/60 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900/40 text-center">
            <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 flex items-center justify-center mx-auto mb-2">
              <Flame className="w-5 h-5" />
            </div>
            <h3 className="text-xs font-bold text-neutral-900 dark:text-white">Daily Solver</h3>
            <p className="text-[10px] text-neutral-500 mt-1">Active: 1-Day Starter Streak</p>
          </div>

          <div className="p-4 rounded-xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/40 text-center">
            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 flex items-center justify-center mx-auto mb-2">
              <GitFork className="w-5 h-5" />
            </div>
            <h3 className="text-xs font-bold text-neutral-900 dark:text-white">OSS Contributor</h3>
            <p className="text-[10px] text-neutral-500 mt-1">Active: Connected to MergeGrid</p>
          </div>
        </div>
      </Card>

      {/* ========================================================= */}
      {/* DANGER ZONE (DELETE ACCOUNT) */}
      {/* ========================================================= */}
      <Card className="p-6 border-rose-200 dark:border-rose-950/80 bg-rose-50/30 dark:bg-rose-950/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-rose-600 dark:text-rose-400 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-500" /> Danger Zone
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1 max-w-xl leading-relaxed">
              Permanently delete your MergeGrid account, verified student identity key, contest rankings, and problem submissions. This action cannot be reversed.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowDeleteAccountModal(true)}
            className="border-rose-300 text-rose-600 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-400 dark:hover:bg-rose-950/40 font-semibold text-xs shrink-0"
            icon={<Trash2 className="w-4 h-4 text-rose-500" />}
          >
            Delete Account
          </Button>
        </div>
      </Card>

      {/* ========================================================= */}
      {/* FULL FEATURE-RICH EDIT PROFILE MODAL */}
      {/* ========================================================= */}
      {isEditing && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#202020] rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-neutral-200 dark:border-[#2e2e2e] space-y-5 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-[#2e2e2e] pb-3">
              <div className="flex items-center gap-2">
                <Edit className="w-5 h-5 text-brand-600" />
                <div>
                  <h3 className="font-bold text-neutral-900 dark:text-[#eff1f6] text-base">
                    Edit Public Profile &amp; Identity
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Update your public presence, tech stack, and institutional details
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsEditing(false)}
                className="text-neutral-400 hover:text-neutral-700 dark:hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation Tabs within Modal */}
            <div className="flex items-center gap-2 border-b border-neutral-100 dark:border-[#2e2e2e] pb-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveEditTab('info')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  activeEditTab === 'info'
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300 font-bold'
                    : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                Basic Information
              </button>
              <button
                type="button"
                onClick={() => setActiveEditTab('skills')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  activeEditTab === 'skills'
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300 font-bold'
                    : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                Skills &amp; Developer Links
              </button>
              <button
                type="button"
                onClick={() => setActiveEditTab('identity')}
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                  activeEditTab === 'identity'
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300 font-bold'
                    : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                <Lock className="w-3 h-3 text-indigo-500" /> Primary Identity Key
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              {/* TAB 1: BASIC INFORMATION */}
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
                      label="Professional Headline / Title"
                      value={editForm.headline}
                      placeholder="e.g. Full-Stack Engineer, AI Researcher"
                      onChange={(e) => setEditForm((prev) => ({ ...prev, headline: e.target.value }))}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">
                      Collegiate Guild / University
                    </label>
                    <select
                      value={editForm.college}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, college: e.target.value }))}
                      className="w-full text-xs border border-neutral-200 dark:border-[#383838] rounded-lg p-2.5 bg-white dark:bg-[#1a1a1a] text-neutral-800 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    >
                      <option value="BMS College of Engineering (BMSCE)">BMS College of Engineering (BMSCE)</option>
                      <option value="RV College of Engineering (RVCE)">RV College of Engineering (RVCE)</option>
                      <option value="IIT Bombay Tech Council">IIT Bombay</option>
                      <option value="PES University Ring of Code">PES University</option>
                      <option value="MS Ramaiah Institute of Technology (MSRIT)">MS Ramaiah Institute of Technology</option>
                      <option value="NIT Karnataka (NITK Surathkal)">NIT Karnataka</option>
                      <option value="Independent / Other">Independent / Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">
                      Avatar URL (or click to pick preset)
                    </label>
                    <Input
                      value={editForm.avatarUrl}
                      placeholder="https://..."
                      onChange={(e) => setEditForm((prev) => ({ ...prev, avatarUrl: e.target.value }))}
                    />
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[11px] text-neutral-400">Presets:</span>
                      {PRESET_AVATARS.map((url, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setEditForm((prev) => ({ ...prev, avatarUrl: url }))}
                          className="w-7 h-7 rounded-full overflow-hidden border border-neutral-300 dark:border-neutral-600 hover:scale-110 transition-transform"
                        >
                          <img src={url} alt={`Avatar ${i + 1}`} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">
                      Bio / Engineering Focus
                    </label>
                    <textarea
                      rows={3}
                      value={editForm.bio}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, bio: e.target.value }))}
                      className="w-full text-xs border border-neutral-200 dark:border-[#383838] rounded-lg p-2.5 bg-white dark:bg-[#1a1a1a] text-neutral-800 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: SKILLS & SOCIALS */}
              {activeEditTab === 'skills' && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1.5">
                      Technical Skills &amp; Stack
                    </label>
                    <div className="flex flex-wrap gap-1.5 p-3 rounded-xl bg-neutral-50 dark:bg-[#161616] border border-neutral-200 dark:border-[#2e2e2e] min-h-[50px]">
                      {editForm.skills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 font-semibold"
                        >
                          {skill}
                          <button
                            type="button"
                            onClick={() => handleRemoveSkill(skill)}
                            className="hover:text-rose-600"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 mt-2">
                      <Input
                        placeholder="Add skill (e.g. Docker, GraphQL, Go)"
                        value={newSkillInput}
                        onChange={(e) => setNewSkillInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddSkill(newSkillInput);
                          }
                        }}
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleAddSkill(newSkillInput)}
                        className="shrink-0"
                        icon={<Plus className="w-3.5 h-3.5" />}
                      >
                        Add
                      </Button>
                    </div>

                    <div className="mt-2.5">
                      <span className="text-[11px] text-neutral-400 block mb-1">Quick Add:</span>
                      <div className="flex flex-wrap gap-1">
                        {SUGGESTED_SKILLS.filter((s) => !editForm.skills.includes(s)).slice(0, 8).map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => handleAddSkill(s)}
                            className="text-[11px] px-2 py-0.5 rounded bg-neutral-100 hover:bg-neutral-200 dark:bg-[#282828] dark:hover:bg-[#333] text-neutral-700 dark:text-neutral-300"
                          >
                            + {s}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-neutral-100 dark:border-[#2e2e2e]">
                    <Input
                      label="GitHub Profile URL"
                      value={editForm.githubUrl}
                      placeholder="https://github.com/username"
                      onChange={(e) => setEditForm((prev) => ({ ...prev, githubUrl: e.target.value }))}
                    />
                    <Input
                      label="LinkedIn Profile URL"
                      value={editForm.linkedinUrl}
                      placeholder="https://linkedin.com/in/username"
                      onChange={(e) => setEditForm((prev) => ({ ...prev, linkedinUrl: e.target.value }))}
                    />
                    <Input
                      label="Portfolio / Personal Website"
                      value={editForm.portfolioUrl}
                      placeholder="https://mywebsite.dev"
                      onChange={(e) => setEditForm((prev) => ({ ...prev, portfolioUrl: e.target.value }))}
                    />
                  </div>
                </div>
              )}

              {/* TAB 3: PRIMARY IDENTITY KEY (TIME-BOUNDED GUARDIAN) */}
              {activeEditTab === 'identity' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/50 space-y-2">
                    <div className="flex items-center gap-2 text-indigo-900 dark:text-indigo-200 font-bold text-xs">
                      <Shield className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      Primary Identity Key Policy
                    </div>
                    <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                      Your Primary Identity Key represents your official campus registration or student roll number.
                      To prevent identity swapping and credential spoofing during contests:
                    </p>
                    <ul className="list-disc list-inside text-[11px] text-neutral-500 dark:text-neutral-400 font-mono space-y-1">
                      <li>Modifications are restricted to once every 60 days.</li>
                      <li>Changing your key requires administrative security confirmation.</li>
                      <li>Leaderboard verification will re-index under the new ID.</li>
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl bg-neutral-50 dark:bg-[#161616] border border-neutral-200 dark:border-[#2e2e2e] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-neutral-500">Current Key:</span>
                      <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 text-sm">
                        {profile.identityKey || 'Unset'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-neutral-500">Cooldown Status:</span>
                      <span className={isIdentityKeyLocked ? 'text-amber-600 font-semibold' : 'text-emerald-600 font-semibold'}>
                        {isIdentityKeyLocked ? `Locked (${daysRemainingInCooldown} days remaining)` : 'Available for update'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-neutral-500">Next Eligible Modification:</span>
                      <span className="font-mono text-neutral-700 dark:text-neutral-300">
                        {nextEligibleDate}
                      </span>
                    </div>

                    <Button
                      type="button"
                      onClick={() => {
                        if (isIdentityKeyLocked) {
                          toast({
                            type: 'error',
                            title: 'Cooldown Active 🔒',
                            message: `You must wait ${daysRemainingInCooldown} more days before you can change your Primary Identity Key.`,
                          });
                          return;
                        }
                        setNewIdentityKeyInput(profile.identityKey);
                        setIdentityConfirmPhrase('');
                        setShowIdentityChangeModal(true);
                      }}
                      disabled={isIdentityKeyLocked}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs disabled:opacity-50"
                      icon={<Lock className="w-3.5 h-3.5" />}
                    >
                      {isIdentityKeyLocked ? `Locked by 60-Day Policy` : 'Request Key Modification'}
                    </Button>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-100 dark:border-[#2e2e2e]">
                <Button type="button" variant="ghost" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSaving}
                  className="bg-brand-600 hover:bg-brand-700 text-white font-medium shadow-sm"
                  icon={<Save className="w-4 h-4" />}
                >
                  {isSaving ? 'Saving & Syncing...' : 'Save Profile Changes'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TIME-BOUNDED IDENTITY KEY CHANGE CONFIRMATION MODAL */}
      {/* ========================================================= */}
      {showIdentityChangeModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#202020] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-indigo-200 dark:border-indigo-900/60 space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-[#2e2e2e] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-200 dark:border-indigo-900/40">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-neutral-900 dark:text-[#eff1f6] text-base">
                    Change Primary Identity Key
                  </h3>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    High-security institutional identity modification
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowIdentityChangeModal(false)}
                className="text-neutral-400 hover:text-neutral-700 dark:hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-xs text-amber-900 dark:text-amber-200 space-y-1">
              <p className="font-bold">⚠️ Warning: Time-Bounded Action</p>
              <p className="text-[11px] leading-relaxed">
                Once changed, this identity key cannot be modified again for <strong>60 days</strong>.
                All campus guilds and contest standings will reflect this updated identifier.
              </p>
            </div>

            <form onSubmit={handleUpdateIdentityKey} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">
                  New Primary Identity Key (Student ID / Roll No.)
                </label>
                <Input
                  value={newIdentityKeyInput}
                  onChange={(e) => setNewIdentityKeyInput(e.target.value)}
                  placeholder="e.g. BMSCE-2024-CS-088"
                  className="font-mono uppercase font-bold"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">
                  Reason for Modification
                </label>
                <select
                  value={identityChangeReason}
                  onChange={(e) => setIdentityChangeReason(e.target.value)}
                  className="w-full text-xs border border-neutral-200 dark:border-[#383838] rounded-lg p-2.5 bg-white dark:bg-[#1a1a1a] text-neutral-800 dark:text-neutral-100"
                >
                  <option value="correction">Correction of Typo during Registration</option>
                  <option value="reallocation">University / Department Roll Number Reallocation</option>
                  <option value="transfer">Institution Transfer / Guild Migration</option>
                  <option value="legal">Formal Academic Name / ID Change</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">
                  Type <span className="font-mono font-bold text-indigo-600 select-all">CHANGE IDENTITY KEY</span> to confirm:
                </label>
                <Input
                  value={identityConfirmPhrase}
                  onChange={(e) => setIdentityConfirmPhrase(e.target.value)}
                  placeholder="CHANGE IDENTITY KEY"
                  className="font-mono text-xs uppercase font-bold text-center"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-100 dark:border-[#2e2e2e]">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowIdentityChangeModal(false)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={
                    identityConfirmPhrase.trim() !== 'CHANGE IDENTITY KEY' ||
                    !newIdentityKeyInput.trim() ||
                    isUpdatingIdentityKey
                  }
                  loading={isUpdatingIdentityKey}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs disabled:opacity-50"
                  icon={<ShieldCheck className="w-3.5 h-3.5" />}
                >
                  Confirm &amp; Lock for 60 Days
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MULTI-STAGE ACCOUNT DELETION MODAL */}
      {/* ========================================================= */}
      <DeleteAccountModal
        isOpen={showDeleteAccountModal}
        onClose={() => setShowDeleteAccountModal(false)}
        username={profile.username}
        userId={profile.id}
      />
    </div>
  );
}
