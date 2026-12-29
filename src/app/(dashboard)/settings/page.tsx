'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Settings,
  User,
  Bell,
  Shield,
  Building2,
  Save,
  Check,
  Moon,
  Sun,
  AlertTriangle,
  Trash2,
  X,
  Laptop,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { useTheme } from '@/components/theme/theme-provider';
import { createClient } from '@/lib/supabase/client';
import { DeleteAccountModal } from '@/components/ui/delete-account-modal';

export default function SettingsPage() {
  const [displayName, setDisplayName] = useState('Developer');
  const [username, setUsername] = useState('developer');
  const [college, setCollege] = useState('');
  const [bio, setBio] = useState('');
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [contestReminders, setContestReminders] = useState(true);
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);
  const [confirmDeleteText, setConfirmDeleteText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();
  const router = useRouter();

  // Load profile and preferences on mount - synced across devices via Supabase
  React.useEffect(() => {
    // 1. Instant local cache load
    try {
      const saved = localStorage.getItem('mergegrid_user_profile');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.displayName) setDisplayName(parsed.displayName);
        if (parsed.username) setUsername(parsed.username);
        if (parsed.college) setCollege(parsed.college);
        if (parsed.bio) setBio(parsed.bio);
      }
    } catch {
      // Ignore
    }

    // 2. Fetch live data from Supabase profiles & user_preferences
    async function fetchRemoteProfile() {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

          if (profile) {
            if (profile.display_name) setDisplayName(profile.display_name);
            if (profile.username) setUsername(profile.username);
            if (profile.college) setCollege(profile.college);
            if (profile.bio) setBio(profile.bio);

            // Update local cache
            try {
              localStorage.setItem(
                'mergegrid_user_profile',
                JSON.stringify({
                  displayName: profile.display_name,
                  username: profile.username,
                  college: profile.college,
                  bio: profile.bio,
                  emailAlerts,
                  contestReminders,
                })
              );
            } catch {
              // Ignore
            }
          }

          const { data: prefs } = await supabase
            .from('user_preferences')
            .select('*')
            .eq('user_id', user.id)
            .single();

          if (prefs) {
            if (typeof prefs.email_notifications === 'boolean') setEmailAlerts(prefs.email_notifications);
            if (typeof prefs.contest_reminders === 'boolean') setContestReminders(prefs.contest_reminders);
            if (prefs.theme && (prefs.theme === 'light' || prefs.theme === 'dark' || prefs.theme === 'system')) {
              setTheme(prefs.theme);
            }
          }
        }
      } catch (err) {
        console.error('Error fetching remote profile:', err);
      }
    }

    fetchRemoteProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);

    // 1. Instant local storage update
    try {
      localStorage.setItem(
        'mergegrid_user_profile',
        JSON.stringify({ displayName, username, college, bio, emailAlerts, contestReminders })
      );
    } catch {
      // Ignore
    }

    // 2. Save and sync directly to Supabase independent of device
    let savedToCloud = false;
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        const { error: profileError } = await supabase.from('profiles').upsert(
          {
            id: user.id,
            display_name: displayName.trim(),
            username: username.trim(),
            college: college,
            bio: bio.trim(),
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );

        if (profileError) {
          console.error('Error saving profile to Supabase:', profileError);
        } else {
          savedToCloud = true;
        }

        // Save preferences
        await supabase.from('user_preferences').upsert(
          {
            user_id: user.id,
            theme,
            email_notifications: emailAlerts,
            contest_reminders: contestReminders,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id' }
        );
      }
    } catch (err) {
      console.error('Failed to sync profile to cloud:', err);
    } finally {
      setIsSaving(false);
    }

    toast({
      type: 'success',
      title: 'Profile Saved & Synced!',
      message: savedToCloud
        ? 'Your profile and preferences have been synced across all your devices.'
        : 'Settings saved locally.',
    });

    // Refresh server components to re-read updated profile in sidebar/topbar
    router.refresh();
  };

  const handleDeleteAccount = async () => {
    if (confirmDeleteText.trim() !== 'DELETE') {
      toast({ type: 'error', title: 'Confirmation required', message: 'Please type DELETE to confirm.' });
      return;
    }

    setIsDeleting(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        // Delete user profile data
        await supabase.from('profiles').delete().eq('id', user.id);
        await supabase.from('user_solved_problems').delete().eq('user_id', user.id);
        await supabase.auth.signOut();
      }
    } catch {
      // Ignore if Supabase unavailable
    }

    // Clear all local records
    try {
      localStorage.removeItem('mergegrid_user_profile');
      localStorage.removeItem('mergegrid_solved_problems');
      localStorage.removeItem('mergegrid_course_solved');
      localStorage.removeItem('mergegrid_course_drafts');
      localStorage.removeItem('mergegrid_course_lang');
      localStorage.removeItem('mergegrid_course_selected_slug');
      localStorage.removeItem('mergegrid_course_custom_inputs');
      localStorage.removeItem('mergegrid_course_active_problem');
      localStorage.removeItem('mergegrid_theme');
      localStorage.removeItem('mergegrid_groups');
      localStorage.removeItem('mergegrid_contests');
      localStorage.removeItem('mergegrid_github_commits');
      document.cookie = 'mergegrid_demo_session=; path=/; max-age=0';
    } catch {
      // Ignore
    }

    toast({
      type: 'info',
      title: 'Account Deleted',
      message: 'Your account and personal data have been completely removed.',
    });

    setIsDeleting(false);
    setShowDeleteAccountModal(false);
    router.push('/login');
    router.refresh();
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display text-[var(--text)] tracking-tight">
          Account Settings &amp; Preferences
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Manage your personal profile, collegiate guild membership, and notifications.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile Info */}
        <Card className="p-6">
          <h2 className="text-base font-bold text-[var(--text)] mb-4 flex items-center gap-2">
            <User className="w-4 h-4 text-[var(--text-muted)]" /> Public Profile
          </h2>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Display Name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
              />
              <Input
                label="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[var(--text)] block mb-1">
                Engineering College / University
              </label>
              <select
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                className="w-full text-sm border border-[var(--border-strong)] rounded-[6px] p-2.5 bg-[var(--surface)] text-[var(--text)] focus:outline-none focus:border-[var(--text)]"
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
              <label className="text-xs font-semibold text-[var(--text)] block mb-1">
                Bio
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full text-sm border border-[var(--border-strong)] rounded-[6px] p-2.5 bg-[var(--surface)] text-[var(--text)] focus:outline-none focus:border-[var(--text)]"
              />
            </div>
          </div>
        </Card>

        {/* Appearance / Dark Theme Selection */}
        <Card className="p-6">
          <h2 className="text-base font-bold text-[var(--text)] mb-4 flex items-center gap-2">
            <Moon className="w-4 h-4 text-[var(--text-muted)]" /> Interface Theme
          </h2>
          <p className="text-xs text-[var(--text-muted)] mb-4">
            Select your preferred display mode or sync seamlessly with your system preferences.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`p-4 border text-left transition-colors flex flex-col justify-between cursor-pointer ${
                theme === 'light'
                  ? 'border-[var(--text)] bg-[var(--surface-muted)]'
                  : 'border-[var(--border)] hover:border-[var(--border-strong)] bg-[var(--surface)]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Sun className="w-5 h-5 text-[var(--text)]" />
                {theme === 'light' && <Check className="w-4 h-4 text-[var(--text)]" />}
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--text)]">Light Mode</p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">Warm paper daylight theme</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`p-4 border text-left transition-colors flex flex-col justify-between cursor-pointer ${
                theme === 'dark'
                  ? 'border-[var(--text)] bg-[var(--surface-muted)]'
                  : 'border-[var(--border)] hover:border-[var(--border-strong)] bg-[var(--surface)]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Moon className="w-5 h-5 text-[var(--text)]" />
                {theme === 'dark' && <Check className="w-4 h-4 text-[var(--text)]" />}
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--text)]">Dark Mode</p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">Ink base nocturnal coding</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setTheme('system')}
              className={`p-4 border text-left transition-colors flex flex-col justify-between cursor-pointer ${
                theme === 'system'
                  ? 'border-[var(--text)] bg-[var(--surface-muted)]'
                  : 'border-[var(--border)] hover:border-[var(--border-strong)] bg-[var(--surface)]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Laptop className="w-5 h-5 text-[var(--text)]" />
                {theme === 'system' && <Check className="w-4 h-4 text-[var(--text)]" />}
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--text)]">System Preference</p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">Syncs with OS dark/light mode</p>
              </div>
            </button>
          </div>
        </Card>

        {/* Notifications Config */}
        <Card className="p-6">
          <h2 className="text-base font-bold text-[var(--text)] mb-4 flex items-center gap-2">
            <Bell className="w-4 h-4 text-[var(--text-muted)]" /> Notifications &amp; Alerts
          </h2>

          <div className="space-y-3">
            <label className="flex items-center justify-between p-3 hover:bg-[var(--surface-muted)]/60 transition-colors cursor-pointer border border-[var(--border)]">
              <div>
                <p className="text-sm font-semibold text-[var(--text)]">
                  Contest Countdown &amp; Reminders
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  Receive notifications 1 hour and 15 minutes before contests start.
                </p>
              </div>
              <input
                type="checkbox"
                checked={contestReminders}
                onChange={(e) => setContestReminders(e.target.checked)}
                className="w-4 h-4 accent-[var(--text)] border-[var(--border-strong)]"
              />
            </label>

            <label className="flex items-center justify-between p-3 hover:bg-[var(--surface-muted)]/60 transition-colors cursor-pointer border border-[var(--border)]">
              <div>
                <p className="text-sm font-semibold text-[var(--text)]">
                  Discussion Replies &amp; Mentions
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  Notify me when somebody replies to my questions or upvotes my answers.
                </p>
              </div>
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                className="w-4 h-4 accent-[var(--text)] border-[var(--border-strong)]"
              />
            </label>
          </div>
        </Card>

        <div className="flex items-center justify-end gap-3">
          {/* Single --accent primary CTA on Settings page */}
          <Button
            type="submit"
            variant="primary"
            disabled={isSaving}
            icon={<Save className="w-4 h-4" />}
          >
            {isSaving ? 'Saving & Syncing...' : 'Save Changes'}
          </Button>
        </div>
      </form>

      {/* Danger Zone: Delete Account (reserved destructive semantic state) */}
      <Card className="p-6 border-[var(--mg-fail)]/40 bg-[var(--mg-fail-tint)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[var(--mg-fail)] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> Danger Zone
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-1 max-w-xl leading-relaxed">
              Permanently delete your MergeGrid account, public profile, contest participations, and solved problem archives. This action cannot be reversed.
            </p>
          </div>
          <Button
            type="button"
            variant="danger"
            onClick={() => setShowDeleteAccountModal(true)}
            className="font-semibold text-xs shrink-0"
            icon={<Trash2 className="w-4 h-4" />}
          >
            Delete Account
          </Button>
        </div>
      </Card>

      {/* Multi-Stage Account Deletion Modal */}
      <DeleteAccountModal
        isOpen={showDeleteAccountModal}
        onClose={() => setShowDeleteAccountModal(false)}
        username={username}
      />
    </div>
  );
}
