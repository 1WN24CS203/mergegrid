export const GATE_VIDEO_UNLOCK_PCT = 65;
const VIDEO_PROGRESS_STORAGE_KEY = 'mergegrid_gate_video_progress';

export interface TopicVideoWatchState {
  watchedSeconds: number;
  durationSeconds: number;
  watchedPct: number;
  unlocked: boolean;
  updatedAt: string;
}

export function readAllTopicVideoProgress(): Record<string, TopicVideoWatchState> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(VIDEO_PROGRESS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, TopicVideoWatchState>) : {};
  } catch {
    return {};
  }
}

export function readTopicVideoProgress(topicId: string): TopicVideoWatchState {
  const all = readAllTopicVideoProgress();
  const existing = all[topicId];
  if (existing && typeof existing.watchedPct === 'number') {
    return existing;
  }
  return {
    watchedSeconds: 0,
    durationSeconds: 0,
    watchedPct: 0,
    unlocked: false,
    updatedAt: '',
  };
}

export function saveTopicVideoProgress(
  topicId: string,
  state: TopicVideoWatchState
): Record<string, TopicVideoWatchState> {
  const all = readAllTopicVideoProgress();
  const prev = all[topicId];
  const merged: TopicVideoWatchState = {
    watchedSeconds: Math.max(prev?.watchedSeconds ?? 0, state.watchedSeconds),
    durationSeconds: state.durationSeconds > 0 ? state.durationSeconds : prev?.durationSeconds ?? 0,
    watchedPct: Math.max(prev?.watchedPct ?? 0, state.watchedPct),
    unlocked: Boolean(prev?.unlocked || state.unlocked || state.watchedPct >= GATE_VIDEO_UNLOCK_PCT),
    updatedAt: new Date().toISOString(),
  };
  const next = { ...all, [topicId]: merged };
  try {
    localStorage.setItem(VIDEO_PROGRESS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}
