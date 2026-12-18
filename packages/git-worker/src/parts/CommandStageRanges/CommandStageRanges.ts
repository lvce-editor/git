import type { StageLineRange } from '../GitRequests/GitRequests.ts'
import * as Git from '../Git/Git.ts'
import * as Repositories from '../GitRepositories/GitRepositories.ts'
import * as GitRepositoriesRequests from '../GitRepositoriesRequests/GitRepositoriesRequests.ts'
import * as GitRequests from '../GitRequests/GitRequests.ts'

const isLineRange = (value: unknown): value is StageLineRange => {
  if (!value || typeof value !== 'object') {
    return false
  }
  const { end, start } = value as Record<string, unknown>
  return Number.isSafeInteger(start) && Number.isSafeInteger(end) && (start as number) >= 0 && (end as number) >= (start as number)
}

// Stages the changes of one file that intersect the given working-tree line ranges
// (0-based, end exclusive). Used by the diff view's Stage Block and Stage Selected Ranges.
export const commandStageRanges = async (file: string, ranges: readonly unknown[]): Promise<void> => {
  if (typeof file !== 'string' || file === '') {
    throw new TypeError('file must be a non-empty string')
  }
  if (!Array.isArray(ranges) || !ranges.every(isLineRange)) {
    throw new TypeError('ranges must be an array of { start, end } line ranges')
  }
  const repository = await Repositories.getCurrent()
  await GitRepositoriesRequests.execute({
    args: {
      cwd: repository.path,
      exec: Git.exec,
      file,
      gitPath: repository.gitPath,
      ranges,
    },
    fn: GitRequests.stageRanges,
    id: 'stageRanges',
  })
}
