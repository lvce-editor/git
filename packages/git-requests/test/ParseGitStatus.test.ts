import * as FileStateType from '../src/parts/FileStateType/FileStateType.js'
import * as ParseGitStatus from '../src/parts/ParseGitStatus/ParseGitStatus.js'

test('parseLines', () => {
  const stdout = ` M extensions/builtin.git/src/parts/GitRequestsGetModifiedFiles/GitRequestsGetModifiedFiles.js
 M packages/extension-host/src/parts/InternalCommand/InternalCommand.js`
  const lines = stdout.split('\n')
  expect(ParseGitStatus.parseGitStatus(lines)).toStrictEqual([
    {
      file: 'extensions/builtin.git/src/parts/GitRequestsGetModifiedFiles/GitRequestsGetModifiedFiles.js',
      status: FileStateType.Modified,
    },
    {
      file: 'packages/extension-host/src/parts/InternalCommand/InternalCommand.js',
      status: FileStateType.Modified,
    },
  ])
})

test('parseLines - both deleted', () => {
  const stdout = `DD index.js
UA index2.js
AU new-file.js`
  const lines = stdout.split('\n')
  expect(ParseGitStatus.parseGitStatus(lines)).toStrictEqual([
    {
      file: 'index.js',
      status: FileStateType.BothDeleted,
    },
    {
      file: 'index2.js',
      status: FileStateType.AddedByThem,
    },
    {
      file: 'new-file.js',
      status: FileStateType.AddedByUs,
    },
  ])
})

test('parseLines - quoted paths', () => {
  const stdout = `UU "conflict one.txt"
R  "old name.txt" -> "new name.txt"`
  const lines = stdout.split('\n')
  expect(ParseGitStatus.parseGitStatus(lines)).toStrictEqual([
    {
      file: 'conflict one.txt',
      status: FileStateType.BothModified,
    },
    {
      file: 'new name.txt',
      originalFile: 'old name.txt',
      status: FileStateType.IndexRenamed,
    },
  ])
})

test('parseLines - both added', () => {
  const stdout = `AA index.js`
  const lines = stdout.split('\n')
  expect(ParseGitStatus.parseGitStatus(lines)).toStrictEqual([
    {
      file: 'index.js',
      status: FileStateType.BothAdded,
    },
  ])
})

test('parseLines - deleted by us', () => {
  const stdout = `DU index.js`
  const lines = stdout.split('\n')
  expect(ParseGitStatus.parseGitStatus(lines)).toStrictEqual([
    {
      file: 'index.js',
      status: FileStateType.DeletedByUs,
    },
  ])
})

test('parseLines - deleted by them', () => {
  const stdout = `UD index.js`
  const lines = stdout.split('\n')
  expect(ParseGitStatus.parseGitStatus(lines)).toStrictEqual([
    {
      file: 'index.js',
      status: FileStateType.DeletedByThem,
    },
  ])
})

test('parseLines - y - modified', () => {
  const stdout = ` M index.js`
  const lines = stdout.split('\n')
  expect(ParseGitStatus.parseGitStatus(lines)).toStrictEqual([
    {
      file: 'index.js',
      status: FileStateType.Modified,
    },
  ])
})

test('parseLines - y - deleted', () => {
  const stdout = ` D index.js`
  const lines = stdout.split('\n')
  expect(ParseGitStatus.parseGitStatus(lines)).toStrictEqual([
    {
      file: 'index.js',
      status: FileStateType.Deleted,
    },
  ])
})

test('parseLines - y - added', () => {
  const stdout = ` A index.js`
  const lines = stdout.split('\n')
  expect(ParseGitStatus.parseGitStatus(lines)).toStrictEqual([
    {
      file: 'index.js',
      status: FileStateType.IntentToAdd,
    },
  ])
})

test('parseLines - y - renamed', () => {
  const stdout = ` R index.js`
  const lines = stdout.split('\n')
  expect(ParseGitStatus.parseGitStatus(lines)).toStrictEqual([
    {
      file: 'index.js',
      status: FileStateType.IntentToRename,
    },
  ])
})

test('parseLines - y - type changed', () => {
  const stdout = ` T index.js`
  const lines = stdout.split('\n')
  expect(ParseGitStatus.parseGitStatus(lines)).toStrictEqual([
    {
      file: 'index.js',
      status: FileStateType.TypeChanged,
    },
  ])
})

test('parseLines - x - deleted', () => {
  const stdout = `D  static/objects.json`
  const lines = stdout.split('\n')
  expect(ParseGitStatus.parseGitStatus(lines)).toStrictEqual([
    {
      file: 'static/objects.json',
      status: FileStateType.IndexDeleted,
    },
  ])
})

test('parseLines - r - staged and renamed', () => {
  const stdout = 'R  index.js -> index.ts'
  const lines = stdout.split('\n')
  expect(ParseGitStatus.parseGitStatus(lines)).toStrictEqual([
    {
      file: 'index.ts',
      originalFile: 'index.js',
      status: FileStateType.IndexRenamed,
    },
  ])
})

test('parseLines - r - staged rename with working tree changes', () => {
  const stdout = 'RM renamed-before.ts -> renamed-after.ts'
  const lines = stdout.split('\n')
  expect(ParseGitStatus.parseGitStatus(lines)).toStrictEqual([
    {
      file: 'renamed-after.ts',
      originalFile: 'renamed-before.ts',
      status: FileStateType.IndexRenamed,
    },
    {
      file: 'renamed-after.ts',
      status: FileStateType.Modified,
    },
  ])
})

test('parseLines - r - staged rename deleted in the working tree', () => {
  const stdout = 'RD index.js -> index.ts'
  const lines = stdout.split('\n')
  expect(ParseGitStatus.parseGitStatus(lines)).toStrictEqual([
    {
      file: 'index.ts',
      originalFile: 'index.js',
      status: FileStateType.IndexRenamed,
    },
    {
      file: 'index.ts',
      status: FileStateType.Deleted,
    },
  ])
})

test('parseLines - r - quoted paths containing the rename separator', () => {
  const stdout = 'R  "a -> b.txt" -> "c d.txt"'
  const lines = stdout.split('\n')
  expect(ParseGitStatus.parseGitStatus(lines)).toStrictEqual([
    {
      file: 'c d.txt',
      originalFile: 'a -> b.txt',
      status: FileStateType.IndexRenamed,
    },
  ])
})

test('parseLines - r - quoted original path with an escaped quote', () => {
  const stdout = 'R  "a\\"b.txt" -> c.txt'
  const lines = stdout.split('\n')
  expect(ParseGitStatus.parseGitStatus(lines)).toStrictEqual([
    {
      file: 'c.txt',
      originalFile: 'a"b.txt',
      status: FileStateType.IndexRenamed,
    },
  ])
})

test('parseLines - c - staged copy', () => {
  const stdout = 'CM index.js -> copy.js'
  const lines = stdout.split('\n')
  expect(ParseGitStatus.parseGitStatus(lines)).toStrictEqual([
    {
      file: 'copy.js',
      originalFile: 'index.js',
      status: FileStateType.IndexModified,
    },
    {
      file: 'copy.js',
      status: FileStateType.Modified,
    },
  ])
})

test('parseLines - deleted and updated', () => {
  const stdout = ` D index.js
?? index.ts`
  const lines = stdout.split('\n')
  expect(ParseGitStatus.parseGitStatus(lines)).toStrictEqual([
    {
      file: 'index.js',
      status: FileStateType.Deleted,
    },
    {
      file: 'index.ts',
      status: FileStateType.Untracked,
    },
  ])
})
