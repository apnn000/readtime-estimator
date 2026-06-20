import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import { DEFAULT_WPM, MAX_WPM, MIN_WPM, estimateReading, parseWpm, type ReadingEstimate } from './readtime.ts';

export interface CliOptions {
  file: string;
  wpm: number;
  json: boolean;
}

export function usage(): string {
  return [
    'Usage: readtime <file.md> [--wpm <number>] [--json]',
    '',
    'Options:',
    `  --wpm <number>  Words per minute (${MIN_WPM}-${MAX_WPM}, default ${DEFAULT_WPM})`,
    '  --json          Print JSON instead of text',
    '  -h, --help      Show this help',
  ].join('\n');
}

export function parseArgs(argv: string[]): CliOptions | null {
  let file = '';
  let wpm = DEFAULT_WPM;
  let json = false;

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') {
      return null;
    }
    if (arg === '--json') {
      json = true;
      continue;
    }
    if (arg === '--wpm') {
      const value = argv[index + 1];
      if (value === undefined) {
        throw new Error('--wpm requires a value');
      }
      wpm = parseWpm(value);
      index += 1;
      continue;
    }
    if (arg.startsWith('--wpm=')) {
      wpm = parseWpm(arg.slice('--wpm='.length));
      continue;
    }
    if (arg.startsWith('-')) {
      throw new Error(`unknown option: ${arg}`);
    }
    if (file.length > 0) {
      throw new Error('only one input file is supported');
    }
    file = arg;
  }

  if (file.length === 0) {
    throw new Error('missing input file');
  }

  return { file, wpm, json };
}

function formatText(file: string, estimate: ReadingEstimate): string {
  const name = basename(file);
  const minutes = estimate.words > 0 && estimate.minutes < 1 ? '<1' : String(estimate.minutes);
  return `${name}: ${estimate.words} words, ${minutes} min read at ${estimate.wpm} wpm (${estimate.seconds}s)`;
}

export async function main(argv: string[] = process.argv.slice(2)): Promise<number> {
  let options: CliOptions | null;
  try {
    options = parseArgs(argv);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    return 2;
  }

  if (options === null) {
    console.log(usage());
    return 0;
  }

  try {
    const markdown = await readFile(options.file, 'utf8');
    const estimate = estimateReading(markdown, { wpm: options.wpm });
    if (options.json) {
      console.log(JSON.stringify({ file: options.file, ...estimate }, null, 2));
    } else {
      console.log(formatText(options.file, estimate));
    }
    return 0;
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    return 1;
  }
}

const entry = process.argv[1];
if (entry !== undefined && import.meta.url === pathToFileURL(entry).href) {
  main().then((code) => {
    process.exitCode = code;
  });
}
