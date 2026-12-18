import * as ConfirmMergeConflict from '../ConfirmMergeConflict/ConfirmMergeConflict.ts'
import * as Git from '../Git/Git.ts'
import * as Repositories from '../GitRepositories/GitRepositories.ts'
import * as GitRepositoriesRequests from '../GitRepositoriesRequests/GitRepositoriesRequests.ts'
import * as GitRequests from '../GitRequests/GitRequests.ts'

/**
@param {string} file
*/
export const commandStage = async (file: string): Promise<void> => {
  const repository = await Repositories.getCurrent()
  const args = {
    cwd: repository.path,
    exec: Git.exec,
    file,
    gitPath: repository.gitPath,
  }
  const { index } = await GitRequests.getModifiedFiles(args)
  const conflict = ConfirmMergeConflict.getDeletedConflict(index, file)
  const action = conflict ? await ConfirmMergeConflict.confirmDeletedConflict(file, conflict) : 'keep'
  if (action === 'cancel') {
    return
  }
  if (action === 'delete') {
    await GitRepositoriesRequests.execute({
      args,
      fn: GitRequests.removeRootRelative,
      id: 'remove',
    })
    return
  }
  await GitRepositoriesRequests.execute({
    args,
    fn: GitRequests.stageRootRelative,
    id: 'stage',
  })
}
