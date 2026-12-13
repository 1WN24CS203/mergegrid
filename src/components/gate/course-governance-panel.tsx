'use client';

import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Crown,
  ExternalLink,
  Flag,
  History,
  Loader2,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';
import {
  COMMUNITY_ROLE_META,
  FOUNDER_USERNAME,
  type CommunityMonitoringMetrics,
  type CommunityReportEntry,
  type CourseGovernanceRole,
  type GovernanceAuditEntry,
  type GovernanceRoleEntry,
  type ReportCategory,
  type ReportStatus,
  type StoredMicroCourseSubmission,
} from '@/lib/course-governance-types';

export interface GovernanceState {
  loaded: boolean;
  actor: { userId: string; displayName: string; username: string } | null;
  myRole: CourseGovernanceRole;
  founder: GovernanceRoleEntry | null;
  annualHead: GovernanceRoleEntry | null;
  leadershipRoster: GovernanceRoleEntry[];
  directoryUsers: Array<{ id: string; displayName: string; username: string }>;
  reports: CommunityReportEntry[];
  auditLogs: GovernanceAuditEntry[];
  metrics: CommunityMonitoringMetrics | null;
}

interface CourseGovernancePanelProps {
  governance: GovernanceState;
  pendingCourses: StoredMicroCourseSubmission[];
  mySubmissions: StoredMicroCourseSubmission[];
  showReportForm: boolean;
  onToggleReportForm: (open: boolean) => void;
  onRefresh: () => Promise<void>;
}

const ROLE_BADGE_STYLE: Record<CourseGovernanceRole, string> = {
  founder: 'border-amber-500/50 bg-amber-500/15 text-amber-300',
  annual_head: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
  curriculum_head: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  community_mod: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
  community_mentor: 'border-violet-500/40 bg-violet-500/15 text-violet-300',
  member: 'border-[#30363D] bg-[#0D1117] text-[#C9D1D9]',
};

const REPORT_CATEGORY_LABELS: Record<ReportCategory, string> = {
  broken_video: 'Broken / Unavailable Video',
  question_error: 'Wrong Question / Answer',
  spam_or_fake_course: 'Unverified / Spam Course',
  community_conduct: 'Community Conduct / Abuse',
  platform_bug: 'Platform Bug / Glitch',
};

export function CourseGovernancePanel({
  governance,
  pendingCourses,
  mySubmissions,
  showReportForm,
  onToggleReportForm,
  onRefresh,
}: CourseGovernancePanelProps) {
  const { toast } = useToast();
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [showConsole, setShowConsole] = useState(false);
  const [activeTab, setActiveTab] = useState<'monitoring' | 'approvals' | 'council' | 'audit'>('monitoring');

  // Role appointment & Annual Head rotation state
  const [annualTargetInput, setAnnualTargetInput] = useState('');
  const [annualTermYear, setAnnualTermYear] = useState(() => {
    const y = new Date().getFullYear();
    return `${y}-${y + 1}`;
  });
  const [appointInput, setAppointInput] = useState('');
  const [selectedAssignRole, setSelectedAssignRole] = useState<
    'curriculum_head' | 'community_mod' | 'community_mentor'
  >('community_mod');

  // Review & moderation notes
  const [rejectNotes, setRejectNotes] = useState<Record<string, string>>({});
  const [reportNotes, setReportNotes] = useState<Record<string, string>>({});

  // Community report submission state
  const [reportCategory, setReportCategory] = useState<ReportCategory>('broken_video');
  const [reportTargetTitle, setReportTargetTitle] = useState('');
  const [reportDetails, setReportDetails] = useState('');

  if (!governance.loaded) return null;

  const isFounder = governance.myRole === 'founder';
  const isAnnualHead = governance.myRole === 'annual_head';
  const canReview =
    isFounder || isAnnualHead || governance.myRole === 'curriculum_head';
  const canModerate =
    canReview || governance.myRole === 'community_mod';
  const openReportCount = governance.reports.filter(
    (r) => r.status === 'open' || r.status === 'in_review'
  ).length;

  const handleAppointOrRotate = async (params: {
    action: 'appoint_role' | 'rotate_annual_head' | 'revoke_role';
    role?: CourseGovernanceRole;
    userId?: string;
    displayName?: string;
    username?: string;
    usernameOrId?: string;
    termYear?: string;
  }) => {
    setBusyAction(`${params.action}:${params.userId || params.usernameOrId || 'form'}`);
    try {
      const res = await fetch('/api/courses/governance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: params.action,
          role: params.role,
          termYear: params.termYear,
          targetUserId: params.userId,
          targetDisplayName: params.displayName,
          targetUsername: params.username,
          usernameOrId: params.usernameOrId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({
          type: 'error',
          title: 'Governance Update Rejected',
          message: data.error || 'Permission denied or member not found.',
        });
        return;
      }
      if (params.action === 'rotate_annual_head') setAnnualTargetInput('');
      if (params.action === 'appoint_role') setAppointInput('');
      toast({
        type: 'success',
        title:
          params.action === 'rotate_annual_head'
            ? 'Annual Community Head Updated'
            : params.action === 'revoke_role'
            ? 'Leadership Role Revoked'
            : 'Community Role Appointed',
      });
      await onRefresh();
    } catch {
      toast({ type: 'error', title: 'Request Failed' });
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

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction('submit_report');
    try {
      const res = await fetch('/api/courses/governance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submit_report',
          category: reportCategory,
          targetTitle: reportTargetTitle,
          details: reportDetails,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({
          type: 'error',
          title: 'Could Not Submit Report',
          message: data.error || 'Please sign in first and provide details.',
        });
        return;
      }
      setReportTargetTitle('');
      setReportDetails('');
      onToggleReportForm(false);
      toast({
        type: 'success',
        title: 'Report Sent to Community Leaders',
        message: 'Moderators & Heads can now inspect and resolve this alert.',
      });
      await onRefresh();
    } finally {
      setBusyAction(null);
    }
  };

  const handleResolveReport = async (reportId: string, status: ReportStatus) => {
    setBusyAction(`report:${reportId}`);
    try {
      const res = await fetch('/api/courses/governance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'resolve_report',
          reportId,
          status,
          resolutionNote: reportNotes[reportId]?.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: 'error', title: 'Moderation Failed', message: data.error || 'Unauthorized.' });
        return;
      }
      toast({ type: 'success', title: `Report marked ${status.replace('_', ' ')}` });
      await onRefresh();
    } finally {
      setBusyAction(null);
    }
  };

  const founderDisplay = governance.founder
    ? `${governance.founder.displayName} (@${governance.founder.username})`
    : `@${FOUNDER_USERNAME}`;

  return (
    <div className="space-y-3">
      {/* Unified Leadership & Community Governance Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#30363D] bg-[#161B22]/90 px-4 py-3 text-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge className={`${ROLE_BADGE_STYLE[governance.myRole]} gap-1.5 font-semibold`}>
            {isFounder ? (
              <Crown className="h-3.5 w-3.5 text-amber-400" />
            ) : isAnnualHead ? (
              <CalendarClock className="h-3.5 w-3.5 text-rose-400" />
            ) : canModerate ? (
              <ShieldCheck className="h-3.5 w-3.5" />
            ) : (
              <UserCheck className="h-3.5 w-3.5" />
            )}
            You: {COMMUNITY_ROLE_META[governance.myRole].shortLabel}
          </Badge>

          <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/25 bg-amber-500/5 px-2.5 py-1 text-[11px] text-[#E6EDF3]">
            <Lock className="h-3 w-3 text-amber-400" />
            <span className="text-[#8B949E]">Founder &amp; Head:</span>
            <strong className="text-amber-200">{founderDisplay}</strong>
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/25 bg-rose-500/5 px-2.5 py-1 text-[11px] text-[#E6EDF3]">
            <CalendarClock className="h-3 w-3 text-rose-400" />
            <span className="text-[#8B949E]">Annual Head:</span>
            {governance.annualHead ? (
              <>
                <strong className="text-white">@{governance.annualHead.username}</strong>
                <span className="text-[10px] font-mono text-rose-300">
                  ({governance.annualHead.termYear || '1-Yr Term'}
                  {governance.annualHead.isTermExpired
                    ? ' · Term Expired'
                    : governance.annualHead.daysRemaining !== null &&
                      governance.annualHead.daysRemaining !== undefined
                    ? ` · ${governance.annualHead.daysRemaining}d left`
                    : ''}
                  )
                </span>
              </>
            ) : (
              <span className="text-[#8B949E] italic">Vacant (Appointed yearly by Founder)</span>
            )}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => onToggleReportForm(!showReportForm)}
            className="h-7 border-[#30363D] bg-[#0D1117] text-[11px] text-amber-300 hover:bg-[#21262D] gap-1 cursor-pointer"
          >
            <Flag className="h-3 w-3" />
            Report Issue
          </Button>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setShowConsole((v) => !v)}
            className="h-7 border-[#30363D] bg-[#0D1117] text-[11px] text-white hover:bg-[#21262D] gap-1.5 cursor-pointer"
          >
            <ShieldAlert className="h-3.5 w-3.5 text-emerald-400" />
            {canModerate
              ? `Monitor Community (${openReportCount} alerts · ${pendingCourses.length} approvals)`
              : `Community Council & Submissions (${governance.leadershipRoster.length})`}
          </Button>
        </div>
      </div>

      {/* Inline Report / Flag Community Issue Drawer */}
      {showReportForm && (
        <Card className="border-amber-500/35 bg-[#12161F] p-4">
          <form onSubmit={handleSubmitReport} className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <Flag className="h-4 w-4 text-amber-400" />
                Report Content, Video, Question or Community Conduct Issue
              </div>
              <button
                type="button"
                onClick={() => onToggleReportForm(false)}
                className="text-[11px] text-[#8B949E] hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <select
                value={reportCategory}
                onChange={(e) => setReportCategory(e.target.value as ReportCategory)}
                className="h-8 rounded-md border border-[#30363D] bg-[#0D1117] px-2.5 text-xs text-white"
              >
                {Object.entries(REPORT_CATEGORY_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
              <Input
                value={reportTargetTitle}
                onChange={(e) => setReportTargetTitle(e.target.value)}
                placeholder="Affected course / topic / post..."
                className="sm:col-span-2 h-8 bg-[#0D1117] border-[#30363D] text-xs text-white"
                required
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Describe what happened so moderators & heads can inspect and fix it..."
                className="h-8 bg-[#0D1117] border-[#30363D] text-xs text-white"
                required
              />
              <Button
                type="submit"
                size="sm"
                disabled={busyAction === 'submit_report'}
                className="h-8 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs shrink-0 cursor-pointer"
              >
                {busyAction === 'submit_report' ? 'Sending...' : 'Send to Moderators'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Community Leadership, Governance & Monitoring Console */}
      {showConsole && (
        <Card className="border-[#30363D] bg-[#10151D] p-5 space-y-5">
          {/* Console Tab Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#30363D] pb-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {canModerate && (
                <button
                  type="button"
                  onClick={() => setActiveTab('monitoring')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'monitoring'
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                      : 'text-[#8B949E] hover:text-white border border-transparent'
                  }`}
                >
                  <Activity className="h-3.5 w-3.5" />
                  Monitoring &amp; Alerts ({openReportCount})
                </button>
              )}

              {canReview && (
                <button
                  type="button"
                  onClick={() => setActiveTab('approvals')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'approvals'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'text-[#8B949E] hover:text-white border border-transparent'
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Course Approvals ({pendingCourses.length})
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveTab('council')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'council' || (!canModerate && activeTab === 'monitoring')
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'text-[#8B949E] hover:text-white border border-transparent'
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                Leadership Roles &amp; Annual Head
              </button>

              {canModerate && (
                <button
                  type="button"
                  onClick={() => setActiveTab('audit')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'audit'
                      ? 'bg-violet-500/20 text-violet-300 border border-violet-500/40'
                      : 'text-[#8B949E] hover:text-white border border-transparent'
                  }`}
                >
                  <History className="h-3.5 w-3.5" />
                  Audit Log ({governance.auditLogs.length})
                </button>
              )}
            </div>

            <span className="text-[11px] text-[#8B949E]">
              Governance anchored to <strong className="text-amber-300">@{FOUNDER_USERNAME}</strong>
            </span>
          </div>

          {/* TAB 1: COMMUNITY MONITORING & REPORTS */}
          {canModerate && activeTab === 'monitoring' && (
            <div className="space-y-4">
              {governance.metrics && (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  <div className="rounded-lg border border-amber-500/30 bg-[#0D1117] p-3">
                    <div className="text-[10px] uppercase text-[#8B949E]">Open Alerts</div>
                    <div className="text-xl font-bold font-mono text-amber-300">
                      {governance.metrics.openReports + governance.metrics.inReviewReports}
                    </div>
                  </div>
                  <div className="rounded-lg border border-emerald-500/30 bg-[#0D1117] p-3">
                    <div className="text-[10px] uppercase text-[#8B949E]">Pending Courses</div>
                    <div className="text-xl font-bold font-mono text-emerald-300">
                      {governance.metrics.pendingCourses}
                    </div>
                  </div>
                  <div className="rounded-lg border border-sky-500/30 bg-[#0D1117] p-3">
                    <div className="text-[10px] uppercase text-[#8B949E]">Published Custom</div>
                    <div className="text-xl font-bold font-mono text-sky-300">
                      {governance.metrics.approvedCourses}
                    </div>
                  </div>
                  <div className="rounded-lg border border-[#30363D] bg-[#0D1117] p-3">
                    <div className="text-[10px] uppercase text-[#8B949E]">Council Leaders</div>
                    <div className="text-xl font-bold font-mono text-white">
                      {governance.metrics.leadershipCount}
                    </div>
                  </div>
                  <div className="rounded-lg border border-rose-500/30 bg-[#0D1117] p-3">
                    <div className="text-[10px] uppercase text-[#8B949E]">Proctor Alerts</div>
                    <div className="text-xl font-bold font-mono text-rose-300">
                      {governance.metrics.recentIncidents}
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <AlertTriangle className="h-4 w-4 text-amber-400" />
                  Community Monitoring Reports ({governance.reports.length})
                </h3>
                {governance.reports.length === 0 ? (
                  <p className="text-xs text-[#8B949E]">
                    All clear — no community incidents or broken course reports in the queue right now.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {governance.reports.map((rep) => (
                      <div
                        key={rep.id}
                        className="rounded-xl border border-[#30363D] bg-[#161B22] p-3.5 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge className="border-amber-500/30 bg-amber-500/10 text-amber-200 text-[10px]">
                              {REPORT_CATEGORY_LABELS[rep.category] || rep.category}
                            </Badge>
                            <span className="text-xs font-bold text-white">{rep.targetTitle}</span>
                          </div>
                          <Badge
                            className={
                              rep.status === 'resolved'
                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 text-[10px]'
                                : rep.status === 'dismissed'
                                ? 'bg-slate-500/15 text-slate-300 border-slate-500/30 text-[10px]'
                                : 'bg-rose-500/15 text-rose-300 border-rose-500/30 text-[10px]'
                            }
                          >
                            {rep.status.replace('_', ' ')}
                          </Badge>
                        </div>
                        <p className="text-xs text-[#C9D1D9]">{rep.details}</p>
                        <div className="text-[11px] text-[#8B949E]">
                          Reported by {rep.reporterName} • {new Date(rep.createdAt).toLocaleString()}
                          {rep.resolvedByName && ` • Action by ${rep.resolvedByName}`}
                        </div>
                        {(rep.status === 'open' || rep.status === 'in_review') && (
                          <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#30363D]">
                            <Input
                              value={reportNotes[rep.id] || ''}
                              onChange={(e) =>
                                setReportNotes((prev) => ({ ...prev, [rep.id]: e.target.value }))
                              }
                              placeholder="Resolution / action note..."
                              className="h-7 bg-[#0D1117] border-[#30363D] text-xs text-white"
                            />
                            <div className="flex items-center gap-1.5 shrink-0">
                              <Button
                                type="button"
                                size="sm"
                                disabled={busyAction === `report:${rep.id}`}
                                onClick={() => handleResolveReport(rep.id, 'in_review')}
                                className="h-7 bg-sky-600 hover:bg-sky-500 text-white text-[11px] px-2.5 cursor-pointer"
                              >
                                Mark Reviewing
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                disabled={busyAction === `report:${rep.id}`}
                                onClick={() => handleResolveReport(rep.id, 'resolved')}
                                className="h-7 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] px-2.5 cursor-pointer"
                              >
                                Resolve
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                disabled={busyAction === `report:${rep.id}`}
                                onClick={() => handleResolveReport(rep.id, 'dismissed')}
                                className="h-7 text-[11px] text-[#8B949E] hover:text-white px-2 cursor-pointer"
                              >
                                Dismiss
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: PENDING MICRO-COURSE APPROVALS */}
          {canReview && activeTab === 'approvals' && (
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
                          <span>
                            Submitted by: <strong>{pc.submittedByName}</strong>
                          </span>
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

                      <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#30363D]">
                        <Input
                          value={rejectNotes[pc.id] || ''}
                          onChange={(e) =>
                            setRejectNotes((prev) => ({ ...prev, [pc.id]: e.target.value }))
                          }
                          placeholder="Optional review note (e.g. reason for approval/rejection)..."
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

          {/* TAB 3: LEADERSHIP COUNCIL & ANNUAL HEAD ROTATION */}
          {(activeTab === 'council' || (!canModerate && activeTab === 'monitoring')) && (
            <div className="space-y-5">
              {/* Role Guide Cards — all roles needed to lead the community */}
              <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
                {(['founder', 'annual_head', 'curriculum_head', 'community_mod', 'community_mentor', 'member'] as const).map(
                  (roleKey) => (
                    <div
                      key={roleKey}
                      className="rounded-xl border border-[#30363D] bg-[#0D1117] p-3 space-y-1"
                    >
                      <Badge className={`${ROLE_BADGE_STYLE[roleKey]} text-[10px]`}>
                        {COMMUNITY_ROLE_META[roleKey].label}
                      </Badge>
                      <p className="text-[11px] text-[#8B949E] leading-relaxed">
                        {COMMUNITY_ROLE_META[roleKey].duties}
                      </p>
                    </div>
                  )
                )}
              </div>

              {/* Annual Head Rotation Controls (Founder @prathyushjain_m_16 only) */}
              {isFounder && (
                <div className="rounded-xl border border-rose-500/35 bg-rose-500/5 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                        <RefreshCw className="h-4 w-4 text-rose-400" />
                        Appoint / Rotate Annual Community Head (1-Year Term · Founder Only)
                      </h3>
                      <p className="text-[11px] text-[#C9D1D9]">
                        Rotates each year cleanly. Appointing a new Annual Head replaces the previous term and logs the handover automatically.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Input
                      value={annualTargetInput}
                      onChange={(e) => setAnnualTargetInput(e.target.value)}
                      placeholder="Member username (without @) or user ID..."
                      className="h-8 bg-[#0D1117] border-[#30363D] text-xs text-white"
                    />
                    <Input
                      value={annualTermYear}
                      onChange={(e) => setAnnualTermYear(e.target.value)}
                      placeholder="Term (e.g. 2026-2027)"
                      className="sm:w-36 h-8 bg-[#0D1117] border-[#30363D] text-xs text-white font-mono"
                    />
                    <Button
                      type="button"
                      size="sm"
                      disabled={!annualTargetInput.trim() || Boolean(busyAction)}
                      onClick={() =>
                        handleAppointOrRotate({
                          action: 'rotate_annual_head',
                          usernameOrId: annualTargetInput,
                          termYear: annualTermYear,
                        })
                      }
                      className="h-8 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shrink-0 cursor-pointer"
                    >
                      Set Annual Head
                    </Button>
                  </div>
                </div>
              )}

              {/* Appoint Curriculum Reviewer / Community Moderator / Mentor (Founder or Annual Head) */}
              {(isFounder || isAnnualHead) && (
                <div className="rounded-xl border border-[#30363D] bg-[#161B22] p-4 space-y-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <UserPlus className="h-4 w-4 text-emerald-400" />
                    Appoint Community Council Member
                  </h3>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <select
                      value={selectedAssignRole}
                      onChange={(e) =>
                        setSelectedAssignRole(
                          e.target.value as 'curriculum_head' | 'community_mod' | 'community_mentor'
                        )
                      }
                      className="h-8 rounded-md border border-[#30363D] bg-[#0D1117] px-2.5 text-xs text-white"
                    >
                      {isFounder && (
                        <option value="curriculum_head">Curriculum Reviewer (Subject Head)</option>
                      )}
                      <option value="community_mod">Community Moderator</option>
                      <option value="community_mentor">Community Mentor</option>
                    </select>
                    <Input
                      value={appointInput}
                      onChange={(e) => setAppointInput(e.target.value)}
                      placeholder="Enter registered member username or ID..."
                      className="h-8 bg-[#0D1117] border-[#30363D] text-xs text-white"
                    />
                    <Button
                      type="button"
                      size="sm"
                      disabled={!appointInput.trim() || Boolean(busyAction)}
                      onClick={() =>
                        handleAppointOrRotate({
                          action: 'appoint_role',
                          role: selectedAssignRole,
                          usernameOrId: appointInput,
                        })
                      }
                      className="h-8 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shrink-0 cursor-pointer"
                    >
                      {busyAction?.startsWith('appoint_role') ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        'Appoint Role'
                      )}
                    </Button>
                  </div>

                  {governance.directoryUsers.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] uppercase tracking-wider text-[#8B949E] mr-1">
                        Quick Pick Member:
                      </span>
                      {governance.directoryUsers.slice(0, 8).map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => setAppointInput(u.username)}
                          className="rounded-md border border-[#30363D] bg-[#0D1117] hover:border-emerald-500/60 px-2 py-0.5 text-[11px] text-[#C9D1D9] hover:text-white cursor-pointer"
                        >
                          @{u.username}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Active Leadership Roster */}
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-white">
                  Active Community Leadership Roster ({governance.leadershipRoster.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {governance.leadershipRoster.map((leader) => {
                    const canRevokeThis =
                      leader.role !== 'founder' &&
                      (isFounder ||
                        (isAnnualHead &&
                          (leader.role === 'community_mod' || leader.role === 'community_mentor')));
                    return (
                      <div
                        key={`${leader.role}:${leader.username}`}
                        className="rounded-xl border border-[#30363D] bg-[#0D1117] px-3.5 py-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge className={`${ROLE_BADGE_STYLE[leader.role]} text-[10px]`}>
                              {COMMUNITY_ROLE_META[leader.role].shortLabel}
                            </Badge>
                            {leader.termYear && (
                              <span className="text-[10px] font-mono text-[#8B949E]">
                                Term: {leader.termYear}
                              </span>
                            )}
                          </div>
                          <div className="text-xs font-semibold text-white truncate mt-1">
                            {leader.displayName} (@{leader.username})
                          </div>
                        </div>
                        {leader.role === 'founder' ? (
                          <Lock className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                        ) : (
                          canRevokeThis && (
                            <button
                              type="button"
                              disabled={Boolean(busyAction)}
                              onClick={() =>
                                handleAppointOrRotate({
                                  action: 'revoke_role',
                                  userId: leader.userId,
                                  displayName: leader.displayName,
                                  username: leader.username,
                                })
                              }
                              className="text-rose-300 hover:text-rose-200 p-1 cursor-pointer"
                              title="Revoke leadership role"
                            >
                              <UserMinus className="h-3.5 w-3.5" />
                            </button>
                          )
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: GOVERNANCE AUDIT LOG */}
          {canModerate && activeTab === 'audit' && (
            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-white">Governance Audit Trail</h3>
              {governance.auditLogs.length === 0 ? (
                <p className="text-xs text-[#8B949E]">No recorded governance actions yet.</p>
              ) : (
                <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                  {governance.auditLogs.map((log) => (
                    <div
                      key={log.id}
                      className="rounded-lg border border-[#30363D] bg-[#0D1117] px-3 py-2 text-xs flex flex-wrap items-center justify-between gap-2"
                    >
                      <div>
                        <span className="font-mono text-amber-300 uppercase text-[10px] mr-2">
                          {log.action.replace('_', ' ')}
                        </span>
                        <span className="text-white font-semibold">{log.targetLabel}</span>
                        {log.details && <span className="text-[#8B949E]"> — {log.details}</span>}
                      </div>
                      <span className="text-[10px] text-[#8B949E]">
                        {log.actorName} • {new Date(log.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Member's Own Submissions Status */}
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
