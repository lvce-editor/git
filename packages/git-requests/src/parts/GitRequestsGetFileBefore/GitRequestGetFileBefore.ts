import type { GitErrorLike, GitExec } from '../Types/Types.ts'

export const getFileBefore = async ({
  exec,
  gitPath,
  repositoryPath,
  uri,
}: {
  readonly uri: string
  readonly repositoryPath: string
  readonly gitPath: string
  readonly exec: GitExec
}): Promise<string> => {
  try {
    const gitResult = await exec({
      args: ['show', `HEAD:${uri}`],
      cwd: repositoryPath,
      gitPath,
      name: 'getFileBefore',
      // File contents must be exact: keep the final newline of the HEAD version.
      stripFinalNewline: false,
    })
    return gitResult.stdout
  } catch (error) {
    // stderr keeps its final newline too because stripFinalNewline is disabled.
    const stderr = (error as GitErrorLike | undefined)?.stderr?.trimEnd()
    if (
      stderr === `fatal: invalid object name 'HEAD'.` ||
      /^fatal: path '.+' (?:exists on disk, but not|does not exist) in 'HEAD'\.?$/.test(stderr ?? '')
    ) {
      return ''
    }
    console.error(error)
    return ''
  }
}
