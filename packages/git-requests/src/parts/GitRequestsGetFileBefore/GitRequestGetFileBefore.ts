import type { GitErrorLike, GitExec } from '../Types/Types.ts'
import * as ParseGitStatus from '../ParseGitStatus/ParseGitStatus.ts'

// The version to read: HEAD (the default) for the last commit, INDEX for the staged version.
const indexRef = 'INDEX'

// `git show HEAD:<path>` reads the committed version, `git show :<path>` the staged version.
const getObjectName = (uri: string, ref: string | undefined): string => {
  if (ref === indexRef) {
    return `:${uri}`
  }
  return `HEAD:${uri}`
}

// The path is not in HEAD, but HEAD exists: the file can be the new path of a staged rename.
const isMissingInHeadError = (stderr: string): boolean => {
  return /^fatal: path '.+' (?:exists on disk, but not|does not exist) in 'HEAD'\.?$/.test(stderr)
}

// Untracked, added or deleted files have no version in HEAD or in the index.
const isMissingVersionError = (stderr: string): boolean => {
  return (
    stderr === `fatal: invalid object name 'HEAD'.` ||
    isMissingInHeadError(stderr) ||
    /^fatal: path '.+' (?:exists on disk, but not in the index|does not exist \(neither on disk nor in the index\))\.?$/.test(stderr)
  )
}

interface GetFileBeforeOptions {
  readonly exec: GitExec
  readonly gitPath: string
  readonly repositoryPath: string
}

const getStderr = (error: unknown): string => {
  // stderr keeps its final newline too because stripFinalNewline is disabled.
  return (error as GitErrorLike | undefined)?.stderr?.trimEnd() ?? ''
}

const show = async ({ exec, gitPath, repositoryPath }: GetFileBeforeOptions, objectName: string): Promise<string> => {
  const gitResult = await exec({
    args: ['show', objectName],
    cwd: repositoryPath,
    gitPath,
    name: 'getFileBefore',
    // File contents must be exact: keep the final newline of the HEAD or staged version.
    stripFinalNewline: false,
  })
  return gitResult.stdout
}

// Like VS Code, a staged rename (`R  old -> new` in `git status --porcelain`) compares the new
// path with the original path in HEAD. Untracked files can't be renames, so they aren't listed.
const getOriginalPath = async ({ exec, gitPath, repositoryPath }: GetFileBeforeOptions, uri: string): Promise<string> => {
  const gitResult = await exec({
    args: ['status', '--porcelain', '--untracked-files=no'],
    cwd: repositoryPath,
    gitPath,
    name: 'getFileBefore',
  })
  const lines = gitResult.stdout === '' ? [] : gitResult.stdout.split('\n')
  const renamed = ParseGitStatus.parseGitStatus(lines).find((item) => item.file === uri && item.originalFile)
  return renamed?.originalFile ?? ''
}

const getOriginalFileBefore = async (options: GetFileBeforeOptions, uri: string): Promise<string> => {
  try {
    const originalPath = await getOriginalPath(options, uri)
    if (!originalPath) {
      return ''
    }
    return await show(options, getObjectName(originalPath, undefined))
  } catch (error) {
    if (isMissingVersionError(getStderr(error))) {
      return ''
    }
    console.error(error)
    return ''
  }
}

export const getFileBefore = async ({
  exec,
  gitPath,
  ref,
  repositoryPath,
  uri,
}: {
  readonly uri: string
  readonly ref?: string
  readonly repositoryPath: string
  readonly gitPath: string
  readonly exec: GitExec
}): Promise<string> => {
  const options: GetFileBeforeOptions = { exec, gitPath, repositoryPath }
  try {
    return await show(options, getObjectName(uri, ref))
  } catch (error) {
    const stderr = getStderr(error)
    if (ref !== indexRef && isMissingInHeadError(stderr)) {
      return getOriginalFileBefore(options, uri)
    }
    if (isMissingVersionError(stderr)) {
      return ''
    }
    console.error(error)
    return ''
  }
}
