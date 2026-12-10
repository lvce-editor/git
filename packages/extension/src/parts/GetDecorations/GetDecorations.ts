import * as Assert from '../Assert/Assert.ts'
import * as GitWorker from '../GitWorker/GitWorker.ts'
import * as GitWorkerCommandType from '../GitWorkerCommandType/GitWorkerCommandType.ts'
import { isWorkspacePossiblyInGitRepository } from '../IsWorkspacePossiblyInGitRepository/IsWorkspacePossiblyInGitRepository.ts'

export const getDecorations = async (uris) => {
  if (!(await isWorkspacePossiblyInGitRepository())) {
    return []
  }
  const result = await GitWorker.invoke(GitWorkerCommandType.GitGetDecorations, uris)
  Assert.array(result)
  return result
}
