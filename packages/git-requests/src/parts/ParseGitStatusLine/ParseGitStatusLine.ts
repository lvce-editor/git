import type { GitStatusFile } from '../Types/Types.ts'
import * as FileStateType from '../FileStateType/FileStateType.ts'
import * as GitStatusType from '../GitStatusType/GitStatusType.ts'

const getStatusXY = (line: string): string => {
  return line.slice(0, 2)
}

const getStatusX = (line: string): string => {
  return line[0]
}

const getStatusY = (line: string): string => {
  return line[1]
}

const BELL = '\u{7}'
const BACKSPACE = '\u{8}'
const FORM_FEED = '\u{C}'
const LINE_FEED = '\u{A}'
const CARRIAGE_RETURN = '\u{D}'
const TAB = '\u{9}'
const VERTICAL_TAB = '\u{B}'

const gitPathEscapeMap: Readonly<Record<string, string>> = {
  a: BELL,
  b: BACKSPACE,
  f: FORM_FEED,
  n: LINE_FEED,
  r: CARRIAGE_RETURN,
  t: TAB,
  v: VERTICAL_TAB,
}

const decodeGitPath = (path: string): string => {
  if (!path.startsWith('"') || !path.endsWith('"')) {
    return path
  }
  const content = path.slice(1, -1)
  const bytes: number[] = []
  const encoder = new TextEncoder()
  for (let i = 0; i < content.length; i++) {
    const char = content[i]
    if (char !== '\\') {
      bytes.push(...encoder.encode(char))
      continue
    }
    const next = content[i + 1]
    const octal = content.slice(i + 1, i + 4)
    if (/^[0-7]{3}$/.test(octal)) {
      bytes.push(Number.parseInt(octal, 8))
      i += 3
      continue
    }
    if (next in gitPathEscapeMap) {
      bytes.push(...encoder.encode(gitPathEscapeMap[next]))
    } else if (next) {
      bytes.push(...encoder.encode(next))
    }
    i++
  }
  return new TextDecoder().decode(new Uint8Array(bytes))
}

interface GitStatusPaths {
  readonly file: string
  readonly originalFile?: string
}

const renameSeparator = ' -> '

// The end of a quoted path: the index after its closing quote, skipping escaped characters.
const getQuotedPathEnd = (paths: string): number => {
  for (let i = 1; i < paths.length; i++) {
    if (paths[i] === '\\') {
      i++
    } else if (paths[i] === '"') {
      return i + 1
    }
  }
  return -1
}

const getOriginalPathEnd = (paths: string): number => {
  if (paths.startsWith('"')) {
    const end = getQuotedPathEnd(paths)
    return paths.startsWith(renameSeparator, end) ? end : -1
  }
  return paths.indexOf(renameSeparator)
}

const isRenameOrCopy = (status: string): boolean => {
  return status === GitStatusType.IndexRenamed || status === GitStatusType.IndexCopied
}

// Renamed and copied files are listed as `R  old -> new`: the original path is needed to read
// their HEAD version, and every entry of the line, for example a working tree change, is the new path.
const getPaths = (line: string): GitStatusPaths => {
  const paths = line.slice(3)
  if (!isRenameOrCopy(getStatusX(line)) && !isRenameOrCopy(getStatusY(line))) {
    return { file: decodeGitPath(paths) }
  }
  const originalPathEnd = getOriginalPathEnd(paths)
  if (originalPathEnd === -1) {
    return { file: decodeGitPath(paths) }
  }
  return {
    file: decodeGitPath(paths.slice(originalPathEnd + renameSeparator.length)),
    originalFile: decodeGitPath(paths.slice(0, originalPathEnd)),
  }
}

export const parseGitStatusLine = (index: GitStatusFile[], line: string): void => {
  const { file, originalFile } = getPaths(line)
  const push = (status: number): void => {
    index.push({ file, status })
  }
  // Only the rename or copy itself names the original path, not other changes of the new file.
  const pushRenameOrCopy = (status: number): void => {
    index.push(originalFile === undefined ? { file, status } : { file, originalFile, status })
  }
  const statusXy = getStatusXY(line)
  switch (statusXy) {
    case GitStatusType.AddedByThem:
      push(FileStateType.AddedByThem)
      return
    case GitStatusType.AddedByUs:
      push(FileStateType.AddedByUs)
      return
    case GitStatusType.BothAdded:
      push(FileStateType.BothAdded)
      return
    case GitStatusType.BothDeleted:
      push(FileStateType.BothDeleted)
      return
    case GitStatusType.BothModified:
      push(FileStateType.BothModified)
      return
    case GitStatusType.DeletedByThem:
      push(FileStateType.DeletedByThem)
      return
    case GitStatusType.DeletedByUs:
      push(FileStateType.DeletedByUs)
      return
    case GitStatusType.Ignored:
      push(FileStateType.Modified)
      return
    case GitStatusType.Untracked:
      push(FileStateType.Untracked)
      return
    default:
      break
  }
  const statusX = getStatusX(line)
  switch (statusX) {
    case GitStatusType.IndexAdded:
      push(FileStateType.IndexAdded)
      break
    case GitStatusType.IndexCopied:
      pushRenameOrCopy(FileStateType.IndexModified)
      break
    case GitStatusType.IndexDeleted:
      push(FileStateType.IndexDeleted)
      break
    case GitStatusType.IndexModified:
      push(FileStateType.IndexModified)
      break
    case GitStatusType.IndexRenamed:
      pushRenameOrCopy(FileStateType.IndexRenamed)
      break
    default:
      break
  }
  const statusY = getStatusY(line)
  switch (statusY) {
    case GitStatusType.Added:
      push(FileStateType.IntentToAdd)
      break
    case GitStatusType.Deleted:
      push(FileStateType.Deleted)
      break
    case GitStatusType.IndexRenamed:
      pushRenameOrCopy(FileStateType.IntentToRename)
      break
    case GitStatusType.Modified:
      push(FileStateType.Modified)
      break
    case GitStatusType.TypeChanged:
      push(FileStateType.TypeChanged)
      break
    default:
      break
  }
}
