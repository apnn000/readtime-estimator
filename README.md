# readtime-estimator

A small TypeScript utility for estimating how long a Markdown file takes to read. It ignores front matter and fenced code blocks, counts prose words, and divides the total by a configurable words-per-minute rate. The implementation uses only Node.js built-ins and erasable TypeScript syntax.

## Quick start

```
node --experimental-strip-types src/cli.ts post.md --wpm 220
```

The command prints one line:

```
post.md: 812 words, 3.69 min read at 220 wpm (221s)
```

Machine-readable output is available for editors and build steps:

```
node --experimental-strip-types src/cli.ts post.md --json
```

```
{
  "file": "post.md",
  "words": 812,
  "minutes": 3.69,
  "seconds": 221,
  "wpm": 220
}
```

## Flags

| Flag | Value | Default | Notes |
| --- | --- | --- | --- |
| `--wpm` | integer 80-600 | 220 | Reading speed; values outside the range are rejected. |
| `--json` | none | off | Emit a machine-readable estimate. |
| `-h`, `--help` | none | off | Print usage and exit 0. |

The positional argument is the Markdown file to read. Only one file is accepted per invocation.

## Exit codes

| Code | Meaning |
| --- | --- |
| 0 | Estimate produced or help shown |
| 1 | File could not be read |
| 2 | Invalid arguments or WPM value |

## Counting rules

- YAML front matter delimited by `---` is ignored.
- Fenced code blocks opened with triple backticks are ignored.
- Link labels are counted; URL targets are not.
- Heading markers, emphasis markers, and HTML tags are removed before counting.

## Development

```
node --experimental-strip-types --test tests/*.test.ts
```

The test suite uses `node:test` and `node:assert/strict`.
