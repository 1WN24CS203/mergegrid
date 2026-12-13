'use client';

import React, { useState } from 'react';
import { ExternalLink, Link2, PlayCircle, RotateCcw, Tv } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { GateTopicVideo } from '@/lib/micro-courses/gate-cbt-types';
import { parseYouTubeToEmbed } from '@/lib/micro-courses/gate-mcq/helpers';

const CUSTOM_YT_STORAGE_KEY = 'mergegrid_gate_custom_yt_links';

interface StoredCustomVideo {
  youtubeUrl: string;
  embedUrl: string;
}

interface GateVideoPlayerProps {
  scopeId: string;
  topicTitle: string;
  videos: GateTopicVideo[];
  compact?: boolean;
}

function readSavedCustomVideo(scopeId: string): StoredCustomVideo | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CUSTOM_YT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, StoredCustomVideo>;
      if (parsed && parsed[scopeId]?.embedUrl) {
        return parsed[scopeId];
      }
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

export function GateVideoPlayer({
  scopeId,
  topicTitle,
  videos,
  compact = false,
}: GateVideoPlayerProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [customVideo, setCustomVideo] = useState<StoredCustomVideo | null>(() =>
    readSavedCustomVideo(scopeId)
  );
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [urlInput, setUrlInput] = useState(() => readSavedCustomVideo(scopeId)?.youtubeUrl ?? '');
  const [urlError, setUrlError] = useState<string | null>(null);

  const activeCurated = videos[selectedIdx] ?? videos[0];
  const activeEmbedUrl = customVideo?.embedUrl ?? activeCurated?.embedUrl ?? '';
  const activeYoutubeUrl = customVideo?.youtubeUrl ?? activeCurated?.youtubeUrl ?? '';
  const ytSearchFallbackUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(`GATE CSE ${topicTitle}`)}`;

  const handleSaveCustomUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseYouTubeToEmbed(urlInput);
    if (!parsed) {
      setUrlError('Please paste a valid YouTube video or playlist URL (youtube.com / youtu.be).');
      return;
    }
    setUrlError(null);
    setCustomVideo(parsed);
    setShowCustomInput(false);
    try {
      const raw = localStorage.getItem(CUSTOM_YT_STORAGE_KEY);
      const map: Record<string, StoredCustomVideo> = raw ? JSON.parse(raw) : {};
      map[scopeId] = parsed;
      localStorage.setItem(CUSTOM_YT_STORAGE_KEY, JSON.stringify(map));
    } catch {
      // Ignore storage errors
    }
  };

  const handleResetCustom = () => {
    setCustomVideo(null);
    setUrlInput('');
    setUrlError(null);
    setShowCustomInput(false);
    try {
      const raw = localStorage.getItem(CUSTOM_YT_STORAGE_KEY);
      if (raw) {
        const map = JSON.parse(raw) as Record<string, StoredCustomVideo>;
        delete map[scopeId];
        localStorage.setItem(CUSTOM_YT_STORAGE_KEY, JSON.stringify(map));
      }
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="rounded-2xl border border-rose-500/30 bg-[#0d1424] overflow-hidden shadow-xl">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#0b1120] px-4 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-rose-500/15 border border-rose-500/30 text-rose-400">
            <PlayCircle className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <div className="text-xs font-bold text-white truncate">
              {customVideo ? 'Custom Attached Lecture' : activeCurated?.label ?? topicTitle}
            </div>
            <div className="text-[10px] text-slate-400 truncate">
              Topic: {topicTitle} • Watch inline without leaving MergeGrid
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {!customVideo && videos.length > 1 && (
            <div className="flex items-center gap-1 mr-1">
              {videos.map((v, idx) => (
                <button
                  key={v.label}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    idx === selectedIdx
                      ? 'border-rose-500/60 bg-rose-500/20 text-rose-200'
                      : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'
                  }`}
                >
                  {v.channel}
                </button>
              ))}
            </div>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowCustomInput((v) => !v)}
            className="h-7 border-slate-700 bg-slate-900 text-[11px] text-slate-200 hover:text-white px-2.5 gap-1 cursor-pointer"
          >
            <Link2 className="h-3 w-3 text-sky-400" />
            {customVideo ? 'Edit YT Link' : 'Paste YT Link'}
          </Button>

          {customVideo && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleResetCustom}
              className="h-7 text-[11px] text-amber-300 hover:text-amber-200 px-2 gap-1 cursor-pointer"
              title="Restore default curated GATE lecture"
            >
              <RotateCcw className="h-3 w-3" />
              Default
            </Button>
          )}

          {activeYoutubeUrl && (
            <a
              href={activeYoutubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 text-[11px] font-medium text-slate-300 hover:text-white transition-colors"
              title="Open lecture directly on YouTube"
            >
              <ExternalLink className="h-3 w-3" />
              YT
            </a>
          )}
        </div>
      </div>

      {/* Custom YouTube URL Input Bar */}
      {showCustomInput && (
        <form
          onSubmit={handleSaveCustomUrl}
          className="border-b border-slate-800 bg-[#070b14] px-4 py-3 space-y-2"
        >
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Paste any YouTube video or playlist link (e.g. https://www.youtube.com/watch?v=...)"
              className="h-8 bg-slate-900 border-slate-700 text-xs text-white placeholder:text-slate-500"
            />
            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                type="submit"
                size="sm"
                className="h-8 bg-rose-600 hover:bg-rose-500 text-white text-xs px-3 cursor-pointer"
              >
                Load Video
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowCustomInput(false)}
                className="h-8 text-xs text-slate-400 hover:text-white px-2 cursor-pointer"
              >
                Cancel
              </Button>
            </div>
          </div>
          {urlError && <p className="text-[11px] text-rose-400">{urlError}</p>}
        </form>
      )}

      {/* Embedded YouTube Player */}
      {activeEmbedUrl ? (
        <div className={`relative w-full bg-black ${compact ? 'aspect-video max-h-[320px]' : 'aspect-video max-h-[460px]'}`}>
          <iframe
            key={activeEmbedUrl}
            src={activeEmbedUrl}
            title={`GATE Lecture: ${topicTitle}`}
            className="absolute inset-0 h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="p-8 text-center space-y-2 text-slate-400">
          <Tv className="h-8 w-8 mx-auto text-slate-500" />
          <p className="text-xs">No video selected for this topic yet. Paste a YouTube link above.</p>
        </div>
      )}

      {/* Footer note */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#070b14] px-4 py-2 text-[11px] text-slate-400 border-t border-slate-800/80">
        <span>
          Playlist embeds include the topic lecture &amp; full subject series — use the player&apos;s top-right playlist icon to jump between lectures.
        </span>
        <a
          href={ytSearchFallbackUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sky-400 hover:underline inline-flex items-center gap-1 shrink-0"
        >
          Find more on YouTube <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
}
