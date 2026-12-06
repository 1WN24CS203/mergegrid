export interface ContestMetaPayload {
  presetLevel?: string;
  mode?: 'preset' | 'manual';
  questionCount?: number;
  questionLevels?: Array<'Easy' | 'Medium' | 'Hard'>;
  marksPerQuestion?: number;
  penaltyPerViolation?: number;
  randomizePerCandidate?: boolean;
  invitedMemberNames?: string[];
  createdByName?: string;
  groupName?: string;
  groupType?: 'friends' | 'official' | 'open';
}

export interface GroupMetaPayload {
  pendingUserIds?: string[];
  leaderName?: string;
}

const META_REGEX = /\n?<!--MG_META:([\s\S]*?)-->$/;

export function packMetaDescription<T>(visibleDescription: string, meta: T): string {
  const clean = (visibleDescription || '').replace(META_REGEX, '').trim();
  return `${clean}\n<!--MG_META:${JSON.stringify(meta)}-->`;
}

export function unpackMetaDescription<T>(rawDescription: string | null | undefined): {
  description: string;
  meta: Partial<T>;
} {
  const raw = rawDescription || '';
  const match = raw.match(META_REGEX);
  if (!match) {
    return { description: raw, meta: {} };
  }
  const clean = raw.replace(META_REGEX, '').trim();
  try {
    return { description: clean, meta: JSON.parse(match[1]) as Partial<T> };
  } catch {
    return { description: clean, meta: {} };
  }
}
