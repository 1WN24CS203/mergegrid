import React from 'react';
import Link from 'next/link';
import { ArrowLeft, FileText } from 'lucide-react';

export const metadata = {
  title: 'Terms of Service (Draft) | MergeGrid',
  description: 'Draft Terms of Service for MergeGrid — pending legal review.',
};

export default function TermsPage() {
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
            <FileText className="w-3.5 h-3.5" /> Draft for Owner Review
          </span>
        </div>

        <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/30 text-sm text-amber-200 leading-relaxed">
          <strong>Draft Notice:</strong> This Terms of Service document is a preliminary template created for review by the MergeGrid owner before public launch. It does not constitute legal advice and should be reviewed with qualified legal counsel.
        </div>

        <header className="space-y-2">
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Terms of Service
          </h1>
          <p className="text-sm text-neutral-400">
            Last updated: December 29, 2026 · Status: Draft
          </p>
        </header>

        <section className="space-y-6 text-sm text-neutral-300 leading-relaxed">
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-white">1. Acceptance of Terms</h2>
            <p>
              By accessing or using MergeGrid, you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree, do not create an account or use authenticated features.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold text-white">2. Accounts &amp; Demo Mode</h2>
            <p>
              Browsing public problem statements is available without an account. Submitting solutions, saving progress, creating contests, or joining groups requires a registered account. You are responsible for maintaining the confidentiality of your credentials. Demo mode is provided strictly as a limited, read-only preview environment and may not be used to alter real user data.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold text-white">3. Acceptable Use &amp; Code Execution</h2>
            <p>
              You agree not to submit malicious code, attempt to escape the code execution sandbox, probe undocumented APIs, scrape private user data, automate cheating during assessments, or harass other members. Violations may result in account suspension or removal.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold text-white">4. User Content &amp; Integrity</h2>
            <p>
              You retain ownership of code and content you submit while granting MergeGrid a limited license to execute, evaluate, and display your submissions solely to operate the platform. Assessment proctoring records and scores are visible only to you and the relevant assessment organizer.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold text-white">5. Service Availability &amp; Disclaimer</h2>
            <p>
              MergeGrid is provided &ldquo;as is&rdquo; without warranties of any kind. Features marked as &ldquo;Coming soon&rdquo; or in draft status may change or be removed without prior notice.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold text-white">6. Contact</h2>
            <p>
              <em>[Owner to insert official support email, legal entity name, and governing jurisdiction prior to launch.]</em>
            </p>
          </div>
        </section>

        <footer className="pt-6 border-t border-neutral-800 flex items-center justify-between text-xs text-neutral-400">
          <Link href="/privacy" className="hover:text-white underline">
            Privacy Policy (Draft)
          </Link>
          <Link href="/register" className="hover:text-white underline">
            Return to Sign Up
          </Link>
        </footer>
      </div>
    </div>
  );
}
