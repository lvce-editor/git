import type { GitErrorLike, GitExec } from '../Types/Types.ts'

// The version to read: HEAD (the default) for the last commit, INDEX for the staged version.
const indexRef = 'INDEX'

// `git show HEAD:<path>` reads the committed version, `git show :<path>` the staged version.
const getObjectName = (uri: string, ref: string | undefined): string => {
  if (ref === indexRef) {
    return `:${uri}`
  }
  return `HEAD:${uri}`
}

// Untracked, added or deleted files have no version in HEAD or in the index.
const isMissingVersionError = (stderr: string): boolean => {
  return (
    stderr === `fatal: invalid object name 'HEAD'.` ||
    /^fatal: path '.+' (?:exists on disk, but not|does not exist) in 'HEAD'\.?$/.test(stderr) ||
    /^fatal: path '.+' (?:exists on disk, but not in the index|does not exist \(neither on disk nor in the index\))\.?$/.test(stderr)
  )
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
  try {
    const gitResult = await exec({
      args: ['show', getObjectName(uri, ref)],
      cwd: repositoryPath,
      gitPath,
      name: 'getFileBefore',
      // File contents must be exact: keep the final newline of the HEAD or staged version.
      stripFinalNewline: false,
    })
    return gitResult.stdout
  } catch (error) {
    // stderr keeps its final newline too because stripFinalNewline is disabled.
    const stderr = (error as GitErrorLike | undefined)?.stderr?.trimEnd()
    if (isMissingVersionError(stderr ?? '')) {
      return ''
    }
    console.error(error)
    return ''
  }
}
