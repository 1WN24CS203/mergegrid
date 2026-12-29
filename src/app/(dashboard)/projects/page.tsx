'use client';

import React from 'react';
import Link from 'next/link';
import { FolderKanban, Clock } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function ProjectsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display text-[var(--text)] tracking-tight">
          Projects Showcase
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Student builds, capstone projects, and open-source collaboration.
        </p>
      </div>

      <Card className="p-10 text-center border-dashed border border-[var(--border-strong)] bg-[var(--surface)]">
        <div className="w-12 h-12 bg-[var(--surface-muted)] border border-[var(--border)] text-[var(--text)] flex items-center justify-center mx-auto mb-3">
          <Clock className="w-6 h-6" />
        </div>
        <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 border border-[var(--border-strong)] bg-[var(--surface-muted)] text-[var(--text)] mb-3">
          <FolderKanban className="w-3.5 h-3.5" /> Coming Soon
        </div>
        <h2 className="text-base font-bold text-[var(--text)]">
          Shared project submissions are coming soon
        </h2>
        <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto mt-1.5 leading-relaxed">
          We are connecting project submissions and upvotes to Supabase with proper RLS policies. Until ready, local-only mock submissions have been disabled.
        </p>
        <div className="mt-5">
          <Link href="/problems">
            <Button size="sm" variant="outline">
              Solve a problem
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
