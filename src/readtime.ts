export interface EstimateOptions {
  wpm?: number;
}

export interface ReadingEstimate {
  words: number;
  minutes: number;
  seconds: number;
  wpm: number;
}

export const DEFAULT_WPM = 220;
export const MIN_WPM = 80;
export const MAX_WPM = 600;

export function parseWpm(value: string | number | undefined): number {
  if (value === undefined || value === '') {
    return DEFAULT_WPM;
  }
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(parsed) || !Number.isInteger(parsed)) {
    throw new RangeError('wpm must be an integer');
  }
  if (parsed < MIN_WPM || parsed > MAX_WPM) {
    throw new RangeError(`wpm must be between ${MIN_WPM} and ${MAX_WPM}`);
  }
  return parsed;
}
