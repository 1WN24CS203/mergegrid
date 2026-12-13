'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Clock, ExternalLink, Link2, Lock, PlayCircle, RotateCcw, Tv } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { GateTopicVideo } from '@/lib/micro-courses/gate-cbt-types';
import { parseYouTubeToEmbed } from '@/lib/micro-courses/gate-mcq/helpers';
import {
  GATE_VIDEO_UNLOCK_PCT,
  readTopicVideoProgress,
  saveTopicVideoProgress,
  type TopicVideoWatchState,
} from '@/lib/micro-courses/gate-video-progress';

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
  requiredPct?: number;
  onProgressChange?: (state: TopicVideoWatchState) => void;
}

interface YTPlayerInstance {
  getDuration?: () => number;
  getCurrentTime?: () => number;
  getPlayerState?: () => number;
  destroy?: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player?: new (
        element: HTMLElement | string,
        options: {
          events?: {
            onReady?: (event: { target: YTPlayerInstance }) => void;
            onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
          };
        }
      ) => YTPlayerInstance;
      PlayerState?: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<void> | null = null;

function loadYouTubeIframeApi(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.YT?.Player) return Promise.resolve();
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<void>((resolve) => {
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevCallback) prevCallback();
      resolve();
    };
    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!existing) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    } else if (window.YT?.Player) {
      resolve();
    }
  });
  return ytApiPromise;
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

function formatMmSs(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function GateVideoPlayer({
  scopeId,
  topicTitle,
  videos,
  compact = false,
  requiredPct = GATE_VIDEO_UNLOCK_PCT,
  onProgressChange,
}: GateVideoPlayerProps) {
  const rawId = useId();
  const iframeDomId = useMemo(() => `yt-player-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`, [rawId]);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [customVideo, setCustomVideo] = useState<StoredCustomVideo | null>(() =>
    readSavedCustomVideo(scopeId)
  );
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [urlInput, setUrlInput] = useState(() => readSavedCustomVideo(scopeId)?.youtubeUrl ?? '');
  const [urlError, setUrlError] = useState<string | null>(null);

  const [watchState, setWatchState] = useState<TopicVideoWatchState>(() =>
    readTopicVideoProgress(scopeId)
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const watchStateRef = useRef<TopicVideoWatchState>(watchState);
  const onProgressRef = useRef(onProgressChange);

  useEffect(() => {
    watchStateRef.current = watchState;
    onProgressRef.current = onProgressChange;
  }, [watchState, onProgressChange]);

  const activeCurated = videos[selectedIdx] ?? videos[0];
  const rawEmbedUrl = customVideo?.embedUrl ?? activeCurated?.embedUrl ?? '';
  const activeYoutubeUrl = customVideo?.youtubeUrl ?? activeCurated?.youtubeUrl ?? '';
  const ytSearchFallbackUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(`GATE CSE ${topicTitle}`)}`;

  const activeEmbedUrl = useMemo(() => {
    if (!rawEmbedUrl) return '';
    const sep = rawEmbedUrl.includes('?') ? '&' : '?';
    const origin = typeof window !== 'undefined' ? `&origin=${encodeURIComponent(window.location.origin)}` : '';
    return `${rawEmbedUrl}${sep}enablejsapi=1${origin}`;
  }, [rawEmbedUrl]);

  // Attach YouTube IFrame API to track real playback seconds while PLAYING
  useEffect(() => {
    if (!activeEmbedUrl) return;
    let cancelled = false;
    let pollTimer: ReturnType<typeof setInterval> | null = null;

    const tickPlayback = () => {
      const player = playerRef.current;
      if (!player) return;
      const pState = player.getPlayerState?.();
      const playingNow = pState === 1;
      setIsPlaying(playingNow);
      if (!playingNow) return;

      const rawDur = player.getDuration?.() ?? 0;
      const dur = Number.isFinite(rawDur) && rawDur > 0 ? Math.round(rawDur) : watchStateRef.current.durationSeconds;
      const nextWatched = watchStateRef.current.watchedSeconds + 1;
      const pct =
        dur > 0
          ? Math.min(100, Math.round((nextWatched / dur) * 100))
          : watchStateRef.current.watchedPct;

      const nextState: TopicVideoWatchState = {
        watchedSeconds: nextWatched,
        durationSeconds: dur,
        watchedPct: Math.max(watchStateRef.current.watchedPct, pct),
        unlocked: Boolean(watchStateRef.current.unlocked || pct >= requiredPct),
        updatedAt: new Date().toISOString(),
      };
      watchStateRef.current = nextState;
      setWatchState(nextState);
      saveTopicVideoProgress(scopeId, nextState);
      onProgressRef.current?.(nextState);
    };

    loadYouTubeIframeApi().then(() => {
      if (cancelled || !iframeRef.current || !window.YT?.Player) return;
      try {
        playerRef.current = new window.YT.Player(iframeRef.current, {
          events: {
            onReady: (e) => {
              const dur = Math.round(e.target.getDuration?.() ?? 0);
              if (dur > 0 && watchStateRef.current.durationSeconds === 0) {
                const updated: TopicVideoWatchState = {
                  ...watchStateRef.current,
                  durationSeconds: dur,
                };
                watchStateRef.current = updated;
                setWatchState(updated);
                saveTopicVideoProgress(scopeId, updated);
              }
            },
            onStateChange: (e) => {
              const playing = e.data === 1;
              setIsPlaying(playing);
              if (e.data === 0) {
                // Video ended: if watched at least 50% of real playback, complete to 100%
                const dur = Math.round(e.target.getDuration?.() ?? watchStateRef.current.durationSeconds);
                if (dur > 0 && watchStateRef.current.watchedSeconds >= dur * 0.5) {
                  const finished: TopicVideoWatchState = {
                    watchedSeconds: Math.max(watchStateRef.current.watchedSeconds, dur),
                    durationSeconds: dur,
                    watchedPct: 100,
                    unlocked: true,
                    updatedAt: new Date().toISOString(),
                  };
                  watchStateRef.current = finished;
                  setWatchState(finished);
                  saveTopicVideoProgress(scopeId, finished);
                  onProgressRef.current?.(finished);
                }
              }
            },
          },
        });
        pollTimer = setInterval(tickPlayback, 1000);
      } catch {
        // Ignore player init error if blocked by CSP/adblock
      }
    });

    return () => {
      cancelled = true;
      if (pollTimer) clearInterval(pollTimer);
      try {
        playerRef.current?.destroy?.();
      } catch {
        // Ignore destroy errors
      }
      playerRef.current = null;
    };
  }, [activeEmbedUrl, scopeId, requiredPct]);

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

  const remainingPct = Math.max(0, requiredPct - watchState.watchedPct);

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
              Topic: {topicTitle} • Watch at least {requiredPct}% to unlock topic questions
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
        <div className={`relative w-full bg-black ${compact ? 'aspect-video max-h-[340px]' : 'aspect-video max-h-[520px]'}`}>
          <iframe
            ref={iframeRef}
            id={iframeDomId}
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

      {/* Watch Progress & Unlock Bar */}
      <div className="bg-[#080d18] px-4 py-3 border-t border-slate-800/80 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            {watchState.unlocked ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Questions Unlocked ({watchState.watchedPct}% watched)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
                <Lock className="h-3 w-3" />
                {remainingPct}% more needed to unlock questions ({requiredPct}% required)
              </span>
            )}
            {isPlaying && (
              <span className="inline-flex items-center gap-1 text-[11px] text-rose-300 font-mono">
                <span className="h-2 w-2 rounded-full bg-rose-400 animate-pulse" />
                Tracking watch time...
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px] text-slate-300">
            <Clock className="h-3 w-3 text-slate-400" />
            <span>
              {formatMmSs(watchState.watchedSeconds)}
              {watchState.durationSeconds > 0 ? ` / ${formatMmSs(watchState.durationSeconds)}` : ''}
            </span>
            <span className="font-bold text-white">{watchState.watchedPct}%</span>
          </div>
        </div>

        <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
          {/* 65% threshold marker */}
          <div
            className="absolute top-0 bottom-0 z-10 w-0.5 bg-white/80"
            style={{ left: `${requiredPct}%` }}
            title={`${requiredPct}% Unlock Threshold`}
          />
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              watchState.unlocked
                ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                : 'bg-gradient-to-r from-rose-500 via-amber-500 to-yellow-400'
            }`}
            style={{ width: `${Math.min(100, watchState.watchedPct)}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>
            Play the lecture inside the player above — actual playback time is tracked (skipping ahead does not bypass the {requiredPct}% learning gate).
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
    </div>
  );
}
