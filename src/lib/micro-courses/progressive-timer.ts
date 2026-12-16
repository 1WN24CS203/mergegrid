export type ChessBonusTier = 'BLITZ' | 'FAST' | 'STEADY' | 'CLUTCH';

export interface ProgressiveTimerConfig {
  initialSeconds: number;
  minBonusSeconds: number;
  maxBonusSeconds: number;
  decayPerSecond: number;
  maxBankSeconds: number;
}

export interface ChessBonusResult {
  bonusSeconds: number;
  tier: ChessBonusTier;
}

export const FLASH_SPRINT_TIMER_CONFIG: ProgressiveTimerConfig = {
  initialSeconds: 30,
  minBonusSeconds: 3,
  maxBonusSeconds: 12,
  decayPerSecond: 0.7,
  maxBankSeconds: 180,
};

export const MCQ_SPRINT_TIMER_CONFIG: ProgressiveTimerConfig = {
  initialSeconds: 30,
  minBonusSeconds: 5,
  maxBonusSeconds: 16,
  decayPerSecond: 0.6,
  maxBankSeconds: 300,
};

export const CBT_CHESS_INCREMENT_CONFIG: ProgressiveTimerConfig = {
  initialSeconds: 45,
  minBonusSeconds: 8,
  maxBonusSeconds: 25,
  decayPerSecond: 0.45,
  maxBankSeconds: 1800,
};

/**
 * Computes Fischer-style progressive clock increment earned on a CORRECT answer.
 * Faster response -> higher time bonus added to the live clock.
 */
export function calculateChessTimeBonus(
  responseTimeSec: number,
  config: ProgressiveTimerConfig = MCQ_SPRINT_TIMER_CONFIG,
): ChessBonusResult {
  const elapsed = Math.max(0.5, responseTimeSec);
  const raw = config.maxBonusSeconds - (elapsed - 1.5) * config.decayPerSecond;
  const bonusSeconds = Math.max(
    config.minBonusSeconds,
    Math.min(config.maxBonusSeconds, Math.round(raw)),
  );

  let tier: ChessBonusTier = 'CLUTCH';
  if (bonusSeconds >= config.maxBonusSeconds - 2) {
    tier = 'BLITZ';
  } else if (bonusSeconds >= Math.round((config.minBonusSeconds + config.maxBonusSeconds) * 0.6)) {
    tier = 'FAST';
  } else if (bonusSeconds > config.minBonusSeconds) {
    tier = 'STEADY';
  }

  return { bonusSeconds, tier };
}
