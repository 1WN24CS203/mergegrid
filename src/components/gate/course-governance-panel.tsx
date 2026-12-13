'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Crown,
  ExternalLink,
  Loader2,
  Lock,
  ShieldCheck,
  UserCheck,
  UserMinus,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';
import type {
  CourseGovernanceRole,
  GovernanceRoleEntry,
  StoredMicroCourseSubmission,
} from '@/lib/course-governance-store';

export interface GovernanceState {
  loaded: boolean;
  actor: { userId: string; displayName: string; username: string } | null;
  myRole: CourseGovernanceRole;
  hasMainHead: boolean;
  mainHead: GovernanceRoleEntry | null;
  heads: GovernanceRoleEntry[];
  directoryUsers: Array<{ id: string; displayName: string; username: string }>;
}

interface CourseGovernancePanelProps {
  governance: GovernanceState;
  pendingCourses: StoredMicroCourseSubmission[];
  mySubmissions: StoredMicroCourseSubmission[];
  onRefresh: () => Promise<void>;
}

export function CourseGovernancePanel({
  governance,
  pendingCourses,
  mySubmissions,
  onRefresh,
}: CourseGovernancePanelProps) {
  const { toast } = useToast();
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [appointInput, setAppointInput] = useState('');
  const [rejectNotes, setRejectNotes] = useState<Record<string, string>>({});
  const [showManageDrawer, setShowManageDrawer] = useState(false);

  if (!governance.loaded) return null;

  const isMainHead = governance.myRole === 'main_head';
  const isAnyHead = governance.myRole === 'main_head' || governance.myRole === 'head';

  const handleClaimMainHead = async () => {
    setBusyAction('claim');
    try {
      const res = await fetch('/api/courses/governance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'claim_main_head' }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({
          type: 'error',
          title: 'Could Not Claim Main Head',
          message: data.error || 'Sign in first or Main Head is already locked.',
        });
        return;
      }
      toast({
        type: 'success',
        title: 'Main Head Role Claimed & Locked',
        message: 'You are now the locked Main Head. You can appoint other Heads and approve courses.',
      });
      await onRefresh();
    } catch {
      toast({ type: 'error', title: 'Request Failed', message: 'Network error claiming Main Head.' });
    } finally {
      setBusyAction(null);
    }
  };

  const handleAppointHead = async (target: { userId?: string; displayName?: string; username?: string; usernameOrId?: string }) => {
    setBusyAction('appoint');
    try {
      const res = await fetch('/api/courses/governance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'appoint_head',
          targetUserId: target.userId,
          targetDisplayName: target.displayName,
          targetUsername: target.username,
          usernameOrId: target.usernameOrId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: 'error', title: 'Appoint Failed', message: data.error || 'Unable to appoint Head.' });
        return;
      }
      setAppointInput('');
      toast({ type: 'success', title: 'Head Appointed', message: 'User can now review and approve micro-courses.' });
      await onRefresh();
    } catch {
      toast({ type: 'error', title: 'Request Failed' });
    } finally {
      setBusyAction(null);
    }
  };

  const handleRevokeHead = async (userId: string) => {
    setBusyAction(`revoke:${userId}`);
    try {
      const res = await fetch('/api/courses/governance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'revoke_head', targetUserId: userId }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: 'error', title: 'Revoke Failed', message: data.error || 'Unable to revoke Head.' });
        return;
      }
      toast({ type: 'info', title: 'Head Role Revoked' });
      await onRefresh();
    } finally {
      setBusyAction(null);
    }
  };

  const handleReviewSubmission = async (courseId: string, decision: 'approved' | 'rejected') => {
    setBusyAction(`review:${courseId}`);
    try {
      const res = await fetch('/api/courses/submissions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId,
          decision,
          reviewNote: rejectNotes[courseId]?.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: 'error', title: 'Review Failed', message: data.error || 'Permission denied.' });
        return;
      }
      toast({
        type: decision === 'approved' ? 'success' : 'info',
        title: decision === 'approved' ? 'Course Approved & Published' : 'Course Rejected',
      });
      await onRefresh();
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="space-y-3">
      {/* Temporary Claim Main Head Banner — ONLY shown when NO main_head exists */}
      {!governance.hasMainHead && (
        <Card className="border-amber-500/50 bg-gradient-to-r from-[#241A0E] via-[#1B1714] to-[#141720] p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Crown className="h-4 w-4 text-amber-400" />
                <span className="text-sm font-bold text-white">
                  Course Governance Lead Unclaimed (Temporary Setup)
                </span>
              </div>
              <p className="text-xs text-amber-200/80">
                The first user to claim this role becomes the locked <strong>Main Head</strong> who approves verified micro-courses and appoints other Heads. Once claimed, this button disappears permanently unless the Main Head deletes their account.
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              disabled={busyAction === 'claim'}
              onClick={handleClaimMainHead}
              className="shrink-0 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs gap-1.5 cursor-pointer"
            >
              {busyAction === 'claim' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Crown className="h-3.5 w-3.5" />
              )}
              Claim Main Head Role
            </Button>
          </div>
        </Card>
      )}

      {/* Role Status Strip + Governance Drawer Trigger */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#30363D] bg-[#161B22]/90 px-4 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[#8B949E] font-medium">Course Role:</span>
          {isMainHead ? (
            <Badge className="border-amber-500/40 bg-amber-500/15 text-amber-300 gap-1 font-semibold">
              <Lock className="h-3 w-3" />
              Main Head (Locked)
            </Badge>
          ) : governance.myRole === 'head' ? (
            <Badge className="border-emerald-500/40 bg-emerald-500/15 text-emerald-300 gap-1 font-semibold">
              <UserCheck className="h-3 w-3" />
              Appointed Course Head
            </Badge>
          ) : (
            <Badge className="border-[#30363D] bg-[#0D1117] text-[#C9D1D9]">
              Member (Submit Verified Courses for Approval)
            </Badge>
          )}

          {governance.mainHead && (
            <span className="text-[11px] text-[#8B949E] flex items-center gap-1">
              <Lock className="h-3 w-3 text-amber-400" />
              Main Head: <strong className="text-white">{governance.mainHead.displayName}</strong> (@{governance.mainHead.username})
            </span>
          )}
        </div>

        {(isAnyHead || mySubmissions.length > 0) && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setShowManageDrawer((v) => !v)}
            className="h-7 border-[#30363D] bg-[#0D1117] text-[11px] text-white hover:bg-[#21262D] gap-1.5 cursor-pointer"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            {isAnyHead
              ? `Approvals (${pendingCourses.length}) & Heads (${governance.heads.length})`
              : `My Submissions (${mySubmissions.length})`}
          </Button>
        )}
      </div>

      {/* Expandable Governance & Approvals Panel */}
      {showManageDrawer && (
        <Card className="border-[#30363D] bg-[#10151D] p-5 space-y-5">
          {/* Main Head: Appoint / Revoke Delegated Heads */}
          {isMainHead && (
            <div className="space-y-3 border-b border-[#30363D] pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <UserPlus className="h-4 w-4 text-amber-400" />
                    Appoint / Manage Course Heads (Main Head Only)
                  </h3>
                  <p className="text-[11px] text-[#8B949E]">
                    Appointed Heads can verify and approve submitted micro-courses. Main Head remains permanently locked.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <Input
                  value={appointInput}
                  onChange={(e) => setAppointInput(e.target.value)}
                  placeholder="Enter exact username or user ID to appoint as Head..."
                  className="h-8 bg-[#0D1117] border-[#30363D] text-xs text-white"
                />
                <Button
                  type="button"
                  size="sm"
                  disabled={!appointInput.trim() || busyAction === 'appoint'}
                  onClick={() => handleAppointHead({ usernameOrId: appointInput })}
                  className="h-8 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs shrink-0 cursor-pointer"
                >
                  Appoint Head
                </Button>
              </div>

              {governance.directoryUsers.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] uppercase tracking-wider text-[#8B949E] mr-1">
                    Quick Appoint:
                  </span>
                  {governance.directoryUsers
                    .filter((u) => !governance.heads.some((h) => h.userId === u.id))
                    .slice(0, 6)
                    .map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() =>
                          handleAppointHead({
                            userId: u.id,
                            displayName: u.displayName,
                            username: u.username,
                          })
                        }
                        className="rounded-md border border-[#30363D] bg-[#161B22] hover:border-amber-500/60 px-2 py-0.5 text-[11px] text-[#C9D1D9] hover:text-white cursor-pointer"
                      >
                        + {u.displayName} (@{u.username})
                      </button>
                    ))}
                </div>
              )}

              {governance.heads.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {governance.heads.map((h) => (
                    <div
                      key={h.userId}
                      className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-200"
                    >
                      <span>
                        {h.displayName} (@{h.username})
                      </span>
                      <button
                        type="button"
                        disabled={busyAction === `revoke:${h.userId}`}
                        onClick={() => handleRevokeHead(h.userId)}
                        className="text-rose-300 hover:text-rose-200 cursor-pointer"
                        title="Revoke Head role"
                      >
                        <UserMinus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Pending Approvals Queue (Main Head & Appointed Heads) */}
          {isAnyHead && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-white">
                Pending Micro-Course Approvals ({pendingCourses.length})
              </h3>
              {pendingCourses.length === 0 ? (
                <p className="text-xs text-[#8B949E]">No pending micro-course submissions right now.</p>
              ) : (
                <div className="space-y-3">
                  {pendingCourses.map((pc) => (
                    <div
                      key={pc.id}
                      className="rounded-xl border border-[#30363D] bg-[#161B22] p-4 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge className="border-amber-500/30 bg-amber-500/15 text-amber-300 text-[10px]">
                              {pc.programType.toUpperCase()} · PENDING APPROVAL
                            </Badge>
                            <Badge className="border-emerald-500/30 bg-emerald-500/15 text-emerald-300 text-[10px]">
                              {pc.authorityTier}
                            </Badge>
                          </div>
                          <h4 className="text-sm font-bold text-white mt-1">{pc.title}</h4>
                          <p className="text-xs text-[#8B949E]">{pc.description}</p>
                          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] text-[#C9D1D9]">
                            <span>Submitted by: <strong>{pc.submittedByName}</strong></span>
                            <span>{pc.topics.length} Topic(s)</span>
                            <span>{pc.topics.reduce((s, t) => s + t.questions.length, 0)} Qs</span>
                            <a
                              href={pc.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sky-400 hover:underline inline-flex items-center gap-1"
                            >
                              Source URL <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#30363D]">
                        <Input
                          value={rejectNotes[pc.id] || ''}
                          onChange={(e) =>
                            setRejectNotes((prev) => ({ ...prev, [pc.id]: e.target.value }))
                          }
                          placeholder="Optional review note (e.g. reason for rejection)..."
                          className="h-8 bg-[#0D1117] border-[#30363D] text-xs text-white"
                        />
                        <div className="flex items-center gap-2 shrink-0">
                          <Button
                            type="button"
                            size="sm"
                            disabled={busyAction === `review:${pc.id}`}
                            onClick={() => handleReviewSubmission(pc.id, 'approved')}
                            className="h-8 bg-emerald-600 hover:bg-emerald-500 text-white text-xs gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Approve &amp; Publish
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={busyAction === `review:${pc.id}`}
                            onClick={() => handleReviewSubmission(pc.id, 'rejected')}
                            className="h-8 border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 text-xs gap-1 cursor-pointer"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Submitter's Own Submissions Status */}
          {mySubmissions.length > 0 && (
            <div className="space-y-2 border-t border-[#30363D] pt-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#8B949E]">
                Your Submitted Micro-Courses
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {mySubmissions.map((sub) => (
                  <div
                    key={sub.id}
                    className="rounded-lg border border-[#30363D] bg-[#0D1117] px-3 py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-white truncate">{sub.title}</div>
                      {sub.reviewNote && (
                        <div className="text-[10px] text-[#8B949E] truncate">{sub.reviewNote}</div>
                      )}
                    </div>
                    <Badge
                      className={
                        sub.status === 'approved'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 text-[10px]'
                          : sub.status === 'rejected'
                            ? 'bg-rose-500/15 text-rose-300 border-rose-500/30 text-[10px]'
                            : 'bg-amber-500/15 text-amber-300 border-amber-500/30 text-[10px]'
                      }
                    >
                      {sub.status.replace('_', ' ')}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
