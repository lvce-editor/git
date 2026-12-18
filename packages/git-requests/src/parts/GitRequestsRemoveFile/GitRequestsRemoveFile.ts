import type { GitFileRequest } from '../Types/Types.ts'
import { GitError } from '../GitError/GitError.ts'

// Stages the deletion of a file that is unmerged (for example deleted by the other side).
export const removeFile = async ({ cwd, exec, file, gitPath }: GitFileRequest): Promise<void> => {
  try {
    await exec({
      args: ['rm', '--', file],
      cwd,
      gitPath,
      name: 'removeFile',
    })
  } catch (error) {
    throw new GitError(error, 'removeFile')
  }
}
