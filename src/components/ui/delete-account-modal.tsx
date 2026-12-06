'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Trash2,
  AlertTriangle,
  X,
  ShieldAlert,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { createClient } from '@/lib/supabase/client';

interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  username: string;
  userId?: string;
}

export function DeleteAccountModal({
  isOpen,
  onClose,
  username,
  userId,
}: DeleteAccountModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [step1Understood, setStep1Understood] = useState(false);
  const [step2Reason, setStep2Reason] = useState('leaving');
  const [step2Confirmed, setStep2Confirmed] = useState(false);
  const [confirmationPhrase, setConfirmationPhrase] = useState('');
  const [step3Acknowledge1, setStep3Acknowledge1] = useState(false);
  const [step3Acknowledge2, setStep3Acknowledge2] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { toast } = useToast();
  const router = useRouter();

  if (!isOpen) return null;

  const handleResetAndClose = () => {
    setStep(1);
    setStep1Understood(false);
    setStep2Confirmed(false);
    setConfirmationPhrase('');
    setStep3Acknowledge1(false);
    setStep3Acknowledge2(false);
    onClose();
  };

  const handleFinalDelete = async () => {
    if (confirmationPhrase.trim() !== 'DELETE MY ACCOUNT FOREVER') {
      toast({
        type: 'error',
        title: 'Confirmation Phrase Mismatch',
        message: 'You must type "DELETE MY ACCOUNT FOREVER" exactly as shown.',
      });
      return;
    }

    if (!step3Acknowledge1 || !step3Acknowledge2) {
      toast({
        type: 'error',
        title: 'Checkboxes Required',
        message: 'Please check both acknowledgement checkboxes to proceed.',
      });
      return;
    }

    setIsDeleting(true);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const activeUserId = user?.id || userId || 'current-user';

      // 1. Server-side deletion via authenticated session + delete_my_account() RPC + admin cleanup
      const deleteRes = await fetch('/api/account/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: activeUserId,
          confirmationPhrase: 'DELETE MY ACCOUNT FOREVER',
        }),
      });

      const deleteJson = await deleteRes.json().catch(() => ({}));
      if (!deleteRes.ok) {
        throw new Error(deleteJson.error || 'Account deletion request failed.');
      }

      // 2. Ensure client-side metadata wipe + RPC fallback is also executed if server session lacked it
      if (user && !deleteJson.deletedViaRpc) {
        try {
          await supabase.auth.updateUser({
            data: {
              onboarded: false,
              account_deleted: true,
              display_name: null,
              full_name: null,
              user_name: null,
              college: null,
            },
          });
          await supabase.rpc('delete_my_account');
        } catch {
          // Ignore if already removed or RPC not applied yet
        }
      }

      try {
        await supabase.auth.signOut({ scope: 'global' });
      } catch {
        // Continue (auth row may already be deleted)
      }

      // 3. Purge ALL mergegrid_* and Supabase auth tokens from localStorage, sessionStorage & cookies
      try {
        Object.keys(localStorage).forEach((key) => {
          if (key.startsWith('mergegrid_') || key.startsWith('sb-')) {
            localStorage.removeItem(key);
          }
        });
        Object.keys(sessionStorage).forEach((key) => {
          if (key.startsWith('mergegrid_') || key.startsWith('sb-')) {
            sessionStorage.removeItem(key);
          }
        });
        document.cookie = 'mergegrid_demo_session=; path=/; max-age=0';
        document.cookie = 'mergegrid_demo_onboarded=; path=/; max-age=0';
        document.cookie = 'mergegrid_onboarded_uid=; path=/; max-age=0';
        document.cookie.split(';').forEach((cookieStr) => {
          const name = cookieStr.split('=')[0]?.trim();
          if (name && (name.startsWith('mergegrid_') || name.startsWith('sb-'))) {
            document.cookie = `${name}=; path=/; max-age=0`;
          }
        });
      } catch {
        // Continue
      }

      toast({
        type: 'info',
        title: 'Account Permanently Deleted 🗑️',
        message:
          deleteJson.message ||
          'All your profile data, achievements, and account credentials have been removed.',
      });

      handleResetAndClose();
      // Hard navigation clears all in-memory React state cleanly
      window.location.href = '/login';
    } catch (err: any) {
      toast({
        type: 'error',
        title: 'Deletion Failed',
        message: err.message || 'Could not complete account deletion. Please try again.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#202020] rounded-2xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-rose-200 dark:border-rose-950/80 space-y-5 animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Top Header */}
        <div className="flex items-center justify-between border-b border-neutral-100 dark:border-[#2e2e2e] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center border border-rose-200 dark:border-rose-900/40">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-neutral-900 dark:text-[#eff1f6] text-base flex items-center gap-2">
                Delete Account
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 font-bold">
                  Step {step} of 3
                </span>
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Multi-stage permanent identity erasure
              </p>
            </div>
          </div>
          <button
            onClick={handleResetAndClose}
            className="text-neutral-400 hover:text-neutral-700 dark:hover:text-white p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ================= STEP 1: IMPACT WARNING ================= */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <div className="text-xs text-rose-900 dark:text-rose-200 space-y-1">
                <p className="font-bold">This action cannot be undone.</p>
                <p className="text-[11px] leading-relaxed">
                  Deleting your account will immediately and permanently erase all your MergeGrid assets,
                  statistics, and verified identities.
                </p>
              </div>
            </div>

            <div className="space-y-2 text-xs text-neutral-600 dark:text-neutral-300">
              <p className="font-semibold text-neutral-800 dark:text-neutral-200">
                The following records will be permanently destroyed:
              </p>
              <ul className="space-y-1.5 list-disc list-inside font-mono text-[11px] text-neutral-500 dark:text-neutral-400 bg-neutral-50 dark:bg-[#161616] p-3 rounded-xl border border-neutral-200 dark:border-[#2e2e2e]">
                <li>Your primary identity key and university verification</li>
                <li>All solved algorithmic problems and daily coding streaks</li>
                <li>Your assessment scores, rankings, and placement badges</li>
                <li>All collegiate guild memberships and discussion contributions</li>
              </ul>
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-neutral-50 dark:bg-[#161616] border border-neutral-200 dark:border-[#2e2e2e] cursor-pointer">
              <input
                type="checkbox"
                checked={step1Understood}
                onChange={(e) => setStep1Understood(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded text-rose-600 border-neutral-300 focus:ring-rose-500"
              />
              <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-200 select-none">
                I understand that deleting my account is permanent, non-refundable, and cannot be recovered by any administrator.
              </span>
            </label>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-100 dark:border-[#2e2e2e]">
              <Button variant="ghost" onClick={handleResetAndClose} className="text-xs">
                Cancel
              </Button>
              <Button
                disabled={!step1Understood}
                onClick={() => setStep(2)}
                className="bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs shadow-sm disabled:opacity-50"
                icon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Continue to Step 2
              </Button>
            </div>
          </div>
        )}

        {/* ================= STEP 2: REASON & SECOND VERIFICATION ================= */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-900 dark:text-amber-200 space-y-1">
                <p className="font-bold">Second Warning: Are you completely certain?</p>
                <p className="text-[11px] leading-relaxed">
                  You are preparing to delete the profile for{' '}
                  <strong className="underline">@{username}</strong>. There is no recovery grace period or recycle bin.
                </p>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1.5">
                Please select your primary reason for deleting this account:
              </label>
              <select
                value={step2Reason}
                onChange={(e) => setStep2Reason(e.target.value)}
                className="w-full text-xs border border-neutral-200 dark:border-[#383838] rounded-lg p-2.5 bg-white dark:bg-[#1a1a1a] text-neutral-800 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-rose-500"
              >
                <option value="leaving">Graduated / Transitioning away from collegiate coding</option>
                <option value="duplicate">Creating a new account with another university identity</option>
                <option value="privacy">Privacy concerns / Data removal request</option>
                <option value="bugs">Experienced technical issues / bugs</option>
                <option value="other">Other personal reason</option>
              </select>
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-neutral-50 dark:bg-[#161616] border border-neutral-200 dark:border-[#2e2e2e] cursor-pointer">
              <input
                type="checkbox"
                checked={step2Confirmed}
                onChange={(e) => setStep2Confirmed(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded text-rose-600 border-neutral-300 focus:ring-rose-500"
              />
              <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-200 select-none">
                I re-confirm that I am willing to lose all contest achievements, solved solutions, and verified badges.
              </span>
            </label>

            <div className="flex items-center justify-between pt-2 border-t border-neutral-100 dark:border-[#2e2e2e]">
              <Button
                variant="outline"
                onClick={() => setStep(1)}
                className="text-xs dark:bg-[#1a1a1a] dark:border-[#383838] dark:text-neutral-300"
                icon={<ArrowLeft className="w-3.5 h-3.5" />}
              >
                Back
              </Button>
              <Button
                disabled={!step2Confirmed}
                onClick={() => setStep(3)}
                className="bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs shadow-sm disabled:opacity-50"
                icon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Proceed to Final Step
              </Button>
            </div>
          </div>
        )}

        {/* ================= STEP 3: STRICT PHRASE CONFIRMATION ================= */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-rose-600 text-white space-y-1 shadow-md">
              <p className="font-bold text-xs flex items-center gap-1.5">
                <Trash2 className="w-4 h-4" /> Final Point of No Return
              </p>
              <p className="text-[11px] text-rose-100 leading-relaxed">
                Clicking the confirmation button will immediately delete all records belonging to{' '}
                <strong>@{username}</strong>.
              </p>
            </div>

            <div>
              <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 block mb-1">
                To confirm permanent deletion, type{' '}
                <span className="font-mono font-bold text-rose-600 dark:text-rose-400 select-all">
                  DELETE MY ACCOUNT FOREVER
                </span>{' '}
                below:
              </label>
              <Input
                value={confirmationPhrase}
                onChange={(e) => setConfirmationPhrase(e.target.value)}
                placeholder="DELETE MY ACCOUNT FOREVER"
                className="font-mono text-xs uppercase tracking-wider font-bold text-center border-rose-300 dark:border-rose-900 focus:border-rose-500 focus:ring-rose-500"
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-start gap-2 p-2.5 rounded-lg bg-neutral-50 dark:bg-[#161616] border border-neutral-200 dark:border-[#2e2e2e] cursor-pointer">
                <input
                  type="checkbox"
                  checked={step3Acknowledge1}
                  onChange={(e) => setStep3Acknowledge1(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded text-rose-600 border-neutral-300 focus:ring-rose-500"
                />
                <span className="text-[11px] text-neutral-600 dark:text-neutral-300 select-none">
                  I authorize the total purging of my profile, identity records, and code submissions.
                </span>
              </label>

              <label className="flex items-start gap-2 p-2.5 rounded-lg bg-neutral-50 dark:bg-[#161616] border border-neutral-200 dark:border-[#2e2e2e] cursor-pointer">
                <input
                  type="checkbox"
                  checked={step3Acknowledge2}
                  onChange={(e) => setStep3Acknowledge2(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded text-rose-600 border-neutral-300 focus:ring-rose-500"
                />
                <span className="text-[11px] text-neutral-600 dark:text-neutral-300 select-none">
                  I understand that this action cannot be reversed under any circumstance.
                </span>
              </label>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-neutral-100 dark:border-[#2e2e2e]">
              <Button
                variant="outline"
                onClick={() => setStep(2)}
                className="text-xs dark:bg-[#1a1a1a] dark:border-[#383838] dark:text-neutral-300"
                icon={<ArrowLeft className="w-3.5 h-3.5" />}
              >
                Back
              </Button>
              <Button
                loading={isDeleting}
                disabled={
                  confirmationPhrase.trim() !== 'DELETE MY ACCOUNT FOREVER' ||
                  !step3Acknowledge1 ||
                  !step3Acknowledge2
                }
                onClick={handleFinalDelete}
                className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md disabled:opacity-50"
                icon={<Trash2 className="w-3.5 h-3.5" />}
              >
                Permanently Delete Account
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

