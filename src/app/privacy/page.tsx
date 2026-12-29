import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Shield } from 'lucide-react';

export const metadata = {
  title: 'Privacy Policy (Draft) | MergeGrid',
  description: 'Draft Privacy Policy for MergeGrid — pending legal review.',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#0a0d12] text-neutral-200 px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center justify-between gap-4 border-b border-neutral-800 pb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to MergeGrid
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
            <Shield className="w-3.5 h-3.5" /> Draft for Owner Review
          </span>
        </div>

        <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/30 text-sm text-amber-200 leading-relaxed">
          <strong>Draft Notice:</strong> This Privacy Policy is a preliminary template created for review by the MergeGrid owner before public launch. Confirm retention schedules, third-party processors, and regional legal requirements (e.g., DPDP Act, GDPR, CCPA) with legal counsel.
        </div>

        <header className="space-y-2">
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-sm text-neutral-400">
            Last updated: December 29, 2026 · Status: Draft
          </p>
        </header>

        <section className="space-y-6 text-sm text-neutral-300 leading-relaxed">
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-white">1. Data We Collect</h2>
            <p>
              When you register, we collect authentication information (email address or GitHub OAuth profile identifier) via Supabase Auth. During onboarding, you may provide your display name, username, college/organization, headline, bio, skills, and GitHub URL. We also record your problem completion status, assessment results, and group memberships.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold text-white">2. How Data Is Protected</h2>
            <p>
              Database access is enforced using PostgreSQL Row Level Security (RLS). Your individual solved-problem history, preferences, assessment results, and proctoring incidents are restricted to you (and, for assessments you take, the organizer of that assessment). Hidden test cases and unpublished solutions are denied to public and authenticated client queries.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold text-white">3. Code Execution &amp; Third Parties</h2>
            <p>
              Code submitted for evaluation is processed via MergeGrid&apos;s judge service (and, when configured, external runners such as Judge0). Authentication and database storage are powered by Supabase. We do not sell personal data.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold text-white">4. Cookies &amp; Local Storage</h2>
            <p>
              MergeGrid uses strictly necessary session cookies for authentication and a read-only demo flag when exploring Demo Mode. Local storage may cache theme settings and code editor drafts inside your browser.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold text-white">5. Account Deletion &amp; Rights</h2>
            <p>
              You may permanently delete your account and associated profile data at any time from Settings. Access, correction, and deletion requests can also be sent to the contact address below once finalized.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold text-white">6. Contact</h2>
            <p>
              <em>[Owner to insert privacy contact email, controller identity, and data retention policy prior to launch.]</em>
            </p>
          </div>
        </section>

        <footer className="pt-6 border-t border-neutral-800 flex items-center justify-between text-xs text-neutral-400">
          <Link href="/terms" className="hover:text-white underline">
            Terms of Service (Draft)
          </Link>
          <Link href="/register" className="hover:text-white underline">
            Return to Sign Up
          </Link>
        </footer>
      </div>
    </div>
  );
}
