import test from 'node:test';
import assert from 'node:assert/strict';
import { countWords, estimateReading, normalizeMarkdown, parseWpm } from '../src/readtime.ts';
import { parseArgs } from '../src/cli.ts';

test('counts plain prose', () => {
  assert.equal(countWords('One two three.'), 3);
});

test('ignores front matter', () => {
  const markdown = '---\ntitle: Post\n---\nHello world';
  assert.equal(countWords(markdown), 2);
});

test('ignores fenced code blocks', () => {
  const markdown = 'Intro\n```ts\nconst value = 1;\n```\nOutro';
  assert.equal(countWords(markdown), 2);
});

test('keeps link labels without targets', () => {
  assert.equal(countWords('See [the notes](#notes) now.'), 4);
});

test('normalizes markdown punctuation', () => {
  assert.equal(normalizeMarkdown('## Title\n\n**Bold** and `code`'), 'Title Bold and code');
});

test('parses wpm defaults and bounds', () => {
  assert.equal(parseWpm(undefined), 220);
  assert.equal(parseWpm('180'), 180);
  assert.throws(() => parseWpm('79'), /between/);
  assert.throws(() => parseWpm('220.5'), /integer/);
});

test('estimates minutes and seconds', () => {
  const markdown = 'word '.repeat(220);
  const result = estimateReading(markdown, { wpm: 220 });
  assert.equal(result.words, 220);
  assert.equal(result.minutes, 1);
  assert.equal(result.seconds, 60);
  assert.equal(result.wpm, 220);
});

test('parses cli options', () => {
  assert.deepEqual(parseArgs(['post.md']), { file: 'post.md', wpm: 220, json: false });
  assert.deepEqual(parseArgs(['post.md', '--wpm', '180', '--json']), {
    file: 'post.md',
    wpm: 180,
    json: true,
  });
  assert.throws(() => parseArgs([]), /missing input file/);
  assert.throws(() => parseArgs(['--wpm', '900', 'post.md']), /between/);
});
