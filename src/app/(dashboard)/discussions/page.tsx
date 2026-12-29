'use client';

import React from 'react';
import Link from 'next/link';
import { MessageSquare, Clock } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function DiscussionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900 dark:text-[#eff1f6] tracking-tight">
          Developer Discussions
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
          Community Q&amp;A, algorithm debriefs, and architecture discussions.
        </p>
      </div>

      <Card className="p-10 text-center border-dashed border-2 border-neutral-200 dark:border-[#383838] bg-white dark:bg-[#282828]">
        <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto mb-3">
          <Clock className="w-6 h-6" />
        </div>
        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 mb-3">
          <MessageSquare className="w-3.5 h-3.5" /> Coming Soon
        </div>
        <h2 className="text-base font-bold text-neutral-900 dark:text-[#eff1f6]">
          Shared discussions backend is coming soon
        </h2>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-md mx-auto mt-1.5 leading-relaxed">
          Database-backed threads and moderation are not yet enabled. Local-only browser posts were removed so you never see fake or unshared data.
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
