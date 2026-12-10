import * as GitWorker from '../GitWorker/GitWorker.ts'
import * as GitWorkerCommandType from '../GitWorkerCommandType/GitWorkerCommandType.ts'
import { isWorkspacePossiblyInGitRepository } from '../IsWorkspacePossiblyInGitRepository/IsWorkspacePossiblyInGitRepository.ts'

export const getBadgeCount = async (): Promise<number> => {
  if (!(await isWorkspacePossiblyInGitRepository())) {
    return 0
  }
  const groups = await GitWorker.invoke(GitWorkerCommandType.GitGetGroups, {})
  if (!Array.isArray(groups)) {
    return 0
  }
  let badgeCount = 0
  for (const group of groups) {
    if (!group || !Array.isArray(group.items)) {
      continue
    }
    badgeCount += group.items.length
  }
  return badgeCount
}
