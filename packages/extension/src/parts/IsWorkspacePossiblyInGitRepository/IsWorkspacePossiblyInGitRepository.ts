import { exists, getWorkspaceUri } from '@lvce-editor/api'
import { isPossiblyInGitRepository } from '../IsPossiblyInGitRepository/IsPossiblyInGitRepository.ts'

export const isWorkspacePossiblyInGitRepository = async (): Promise<boolean> => {
  return isPossiblyInGitRepository(await getWorkspaceUri(), exists)
}
