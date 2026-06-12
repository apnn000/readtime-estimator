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

export function stripFrontMatter(markdown: string): string {
  const lines = markdown.split(/\r?\n/);
  if (lines[0]?.trim() !== '---') {
    return markdown;
  }
  const end = lines.findIndex((line, index) => index > 0 && line.trim() === '---');
  if (end === -1) {
    return markdown;
  }
  return lines.slice(end + 1).join('\n');
}

export function stripCodeBlocks(markdown: string): string {
  const lines = markdown.split(/\r?\n/);
  const kept: string[] = [];
  let inFence = false;
  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (!inFence) {
      kept.push(line);
    }
  }
  return kept.join('\n');
}

export function normalizeMarkdown(markdown: string): string {
  return stripCodeBlocks(stripFrontMatter(markdown))
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`~|-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function countWords(markdown: string): number {
  const text = normalizeMarkdown(markdown);
  if (text.length === 0) {
    return 0;
  }
  return text.split(/\s+/).filter((word) => word.length > 0).length;
}

export function estimateReading(markdown: string, options: EstimateOptions = {}): ReadingEstimate {
  const wpm = parseWpm(options.wpm ?? DEFAULT_WPM);
  const words = countWords(markdown);
  const minutes = words === 0 ? 0 : words / wpm;
  return {
    words,
    minutes: Math.round(minutes * 100) / 100,
    seconds: Math.round(minutes * 60),
    wpm,
  };
}
