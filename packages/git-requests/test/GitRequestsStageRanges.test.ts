import { jest } from '@jest/globals'
import * as GitRequestsStageRanges from '../src/parts/GitRequestsStageRanges/GitRequestsStageRanges.js'

const twoHunkDiff = `diff --git a/file.txt b/file.txt
index 71ac1b5..50bec89 100644
--- a/file.txt
+++ b/file.txt
@@ -2 +2 @@ a
-b
+B
@@ -7 +7 @@ f
-g
+G
`

test('parseDiff - drops the index line and splits hunks', (): void => {
  const { header, hunks } = GitRequestsStageRanges.parseDiff(twoHunkDiff)
  expect(header).toStrictEqual(['diff --git a/file.txt b/file.txt', '--- a/file.txt', '+++ b/file.txt'])
  expect(hunks).toStrictEqual([
    { lines: ['-b', '+B'], newCount: 1, newStart: 2, oldCount: 1, oldStart: 2 },
    { lines: ['-g', '+G'], newCount: 1, newStart: 7, oldCount: 1, oldStart: 7 },
  ])
})

test('parseDiff - keeps the no newline marker with its hunk', (): void => {
  const { hunks } = GitRequestsStageRanges.parseDiff(`diff --git a/file.txt b/file.txt
--- a/file.txt
+++ b/file.txt
@@ -8,0 +9 @@ h
+new
\\ No newline at end of file
`)
  expect(hunks).toStrictEqual([{ lines: ['+new', '\\ No newline at end of file'], newCount: 1, newStart: 9, oldCount: 0, oldStart: 8 }])
})

test('selectHunks - selects hunks overlapping a range', (): void => {
  const { hunks } = GitRequestsStageRanges.parseDiff(twoHunkDiff)
  expect(GitRequestsStageRanges.selectHunks(hunks, [{ end: 2, start: 1 }])).toStrictEqual([hunks[0]])
  expect(GitRequestsStageRanges.selectHunks(hunks, [{ end: 7, start: 6 }])).toStrictEqual([hunks[1]])
  expect(GitRequestsStageRanges.selectHunks(hunks, [{ end: 6, start: 2 }])).toStrictEqual([])
  expect(GitRequestsStageRanges.selectHunks(hunks, [{ end: 8, start: 0 }])).toStrictEqual(hunks)
})

test('selectHunks - a pure deletion belongs to the following line', (): void => {
  const { hunks } = GitRequestsStageRanges.parseDiff(`diff --git a/file.txt b/file.txt
--- a/file.txt
+++ b/file.txt
@@ -2 +1,0 @@ a
-b
`)
  expect(GitRequestsStageRanges.selectHunks(hunks, [{ end: 1, start: 1 }])).toStrictEqual(hunks)
  expect(GitRequestsStageRanges.selectHunks(hunks, [{ end: 2, start: 1 }])).toStrictEqual(hunks)
  expect(GitRequestsStageRanges.selectHunks(hunks, [{ end: 1, start: 0 }])).toStrictEqual([])
})

test('createPatch - recomputes new starts for the selected hunks', (): void => {
  const { header, hunks } = GitRequestsStageRanges.parseDiff(`diff --git a/file.txt b/file.txt
--- a/file.txt
+++ b/file.txt
@@ -2 +1,0 @@ a
-b
@@ -7 +6 @@ f
-g
+G
@@ -8,0 +8 @@ h
+new
`)
  // Without the deletion before it, the insertion lands after line 8 of the index version.
  expect(GitRequestsStageRanges.createPatch(header, [hunks[2]])).toBe(`diff --git a/file.txt b/file.txt
--- a/file.txt
+++ b/file.txt
@@ -8,0 +9,1 @@
+new
`)
  expect(GitRequestsStageRanges.createPatch(header, [hunks[0], hunks[2]])).toBe(`diff --git a/file.txt b/file.txt
--- a/file.txt
+++ b/file.txt
@@ -2,1 +1,0 @@
-b
@@ -8,0 +8,1 @@
+new
`)
})

test('stageRanges - applies only the selected hunk to the index', async (): Promise<void> => {
  const exec = jest.fn(async (options: { readonly args: readonly string[] }) => {
    if (options.args[0] === 'diff') {
      return { stderr: '', stdout: twoHunkDiff }
    }
    return { stderr: '', stdout: '' }
  })
  await GitRequestsStageRanges.stageRanges({
    cwd: '/test/folder',
    exec,
    file: 'file.txt',
    gitPath: 'git',
    ranges: [{ end: 2, start: 1 }],
  })
  expect(exec).toHaveBeenCalledTimes(2)
  expect(exec).toHaveBeenNthCalledWith(1, {
    args: ['diff', '--no-color', '--no-ext-diff', '--no-textconv', '--unified=0', '--src-prefix=a/', '--dst-prefix=b/', '--', 'file.txt'],
    cwd: '/test/folder',
    gitPath: 'git',
    name: 'stageRanges',
    stripFinalNewline: false,
  })
  expect(exec).toHaveBeenNthCalledWith(2, {
    args: ['apply', '--cached', '--unidiff-zero', '--whitespace=nowarn', '-'],
    cwd: '/test/folder',
    gitPath: 'git',
    input: `diff --git a/file.txt b/file.txt
--- a/file.txt
+++ b/file.txt
@@ -2,1 +2,1 @@
-b
+B
`,
    name: 'stageRanges',
  })
})

test('stageRanges - does nothing when no hunk intersects the ranges', async (): Promise<void> => {
  const exec = jest.fn(async () => ({ stderr: '', stdout: twoHunkDiff }))
  await GitRequestsStageRanges.stageRanges({
    cwd: '/test/folder',
    exec,
    file: 'file.txt',
    gitPath: 'git',
    ranges: [{ end: 4, start: 3 }],
  })
  expect(exec).toHaveBeenCalledTimes(1)
})

test('stageRanges - error', async (): Promise<void> => {
  const exec = jest.fn(async () => {
    throw new Error("fatal: pathspec 'file.txt' did not match any files")
  })
  await expect(
    GitRequestsStageRanges.stageRanges({
      cwd: '/test/folder',
      exec,
      file: 'file.txt',
      gitPath: 'git',
      ranges: [{ end: 1, start: 0 }],
    }),
  ).rejects.toThrow("Git: fatal: pathspec 'file.txt' did not match any files")
})
