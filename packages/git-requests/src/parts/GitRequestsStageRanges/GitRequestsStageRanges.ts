import type { GitFileRequest } from '../Types/Types.ts'
import { GitError } from '../GitError/GitError.ts'

// A line range on the working-tree (modified) side of a file: 0-based, end exclusive.
// An empty range (start === end) marks a position, for example where lines were deleted.
export interface StageLineRange {
  readonly end: number
  readonly start: number
}

export interface DiffHunk {
  readonly lines: readonly string[]
  readonly newCount: number
  readonly newStart: number
  readonly oldCount: number
  readonly oldStart: number
}

export interface ParsedDiff {
  readonly header: readonly string[]
  readonly hunks: readonly DiffHunk[]
}

const RE_HUNK_HEADER = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/

const parseCount = (value: string | undefined): number => {
  return value === undefined ? 1 : Math.trunc(Number(value))
}

// Parses `git diff --unified=0` output for a single file.
export const parseDiff = (diff: string): ParsedDiff => {
  const header: string[] = []
  const hunks: DiffHunk[] = []
  let current: { lines: string[]; newCount: number; newStart: number; oldCount: number; oldStart: number } | undefined
  const lines = diff.split('\n')
  if (lines.at(-1) === '') {
    lines.pop()
  }
  for (const line of lines) {
    const match = RE_HUNK_HEADER.exec(line)
    if (match) {
      current = {
        lines: [],
        newCount: parseCount(match[4]),
        newStart: Math.trunc(Number(match[3])),
        oldCount: parseCount(match[2]),
        oldStart: Math.trunc(Number(match[1])),
      }
      hunks.push(current)
      continue
    }
    if (current) {
      current.lines.push(line)
      continue
    }
    // Blob ids describe the full change; a partial patch has a different result.
    if (!line.startsWith('index ')) {
      header.push(line)
    }
  }
  return { header, hunks }
}

// 0-based index of the first line of a unified range. A zero-length range is
// written as the line before it, so its start is the header number itself.
const getStartIndex = (start: number, count: number): number => {
  return count === 0 ? start : start - 1
}

const rangeMatchesHunk = (range: StageLineRange, hunk: DiffHunk): boolean => {
  const hunkStart = getStartIndex(hunk.newStart, hunk.newCount)
  const hunkEnd = hunkStart + hunk.newCount
  if (range.start === range.end) {
    if (hunk.newCount === 0) {
      return range.start === hunkStart
    }
    return range.start >= hunkStart && range.start < hunkEnd
  }
  if (hunk.newCount === 0) {
    // A pure deletion belongs to the line that follows the removed block.
    return hunkStart >= range.start && hunkStart < range.end
  }
  return hunkStart < range.end && range.start < hunkEnd
}

export const selectHunks = (hunks: readonly DiffHunk[], ranges: readonly StageLineRange[]): readonly DiffHunk[] => {
  return hunks.filter((hunk) => ranges.some((range) => rangeMatchesHunk(range, hunk)))
}

// Builds a zero-context patch from the selected hunks. `git apply --unidiff-zero` positions
// hunks without context by their new-side start, so the new starts are recomputed as if
// only the selected hunks were applied to the index version.
export const createPatch = (header: readonly string[], hunks: readonly DiffHunk[]): string => {
  const lines = [...header]
  let delta = 0
  for (const hunk of hunks) {
    const startIndex = getStartIndex(hunk.oldStart, hunk.oldCount) + delta
    const newStart = hunk.newCount === 0 ? startIndex : startIndex + 1
    lines.push(`@@ -${hunk.oldStart},${hunk.oldCount} +${newStart},${hunk.newCount} @@`, ...hunk.lines)
    delta += hunk.newCount - hunk.oldCount
  }
  return `${lines.join('\n')}\n`
}

// Stages the working-tree changes of one file that intersect the given line ranges.
// The diff is computed against the index, so already staged changes are not staged again.
export const stageRanges = async ({
  cwd,
  exec,
  file,
  gitPath,
  ranges,
}: GitFileRequest & {
  readonly ranges: readonly StageLineRange[]
}): Promise<void> => {
  try {
    const diffResult = await exec({
      args: ['diff', '--no-color', '--no-ext-diff', '--no-textconv', '--unified=0', '--src-prefix=a/', '--dst-prefix=b/', '--', file],
      cwd,
      gitPath,
      name: 'stageRanges',
      stripFinalNewline: false,
    })
    const { header, hunks } = parseDiff(diffResult.stdout)
    const selected = selectHunks(hunks, ranges)
    if (selected.length === 0) {
      return
    }
    await exec({
      args: ['apply', '--cached', '--unidiff-zero', '--whitespace=nowarn', '-'],
      cwd,
      gitPath,
      input: createPatch(header, selected),
      name: 'stageRanges',
    })
  } catch (error) {
    throw new GitError(error, 'stageRanges')
  }
}
