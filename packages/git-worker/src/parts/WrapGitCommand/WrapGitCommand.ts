import * as Confirm from '../Confirm/Confirm.ts'
import * as Git from '../Git/Git.ts'
import * as GitRepositories from '../GitRepositories/GitRepositories.ts'
import * as GitStates from '../GitStates/GitStates.ts'
import * as RefreshAfterGitCommand from '../RefreshAfterGitCommand/RefreshAfterGitCommand.ts'
import { toRemoteUri } from '../WorkspaceUris/WorkspaceUris.ts'

export const wrapGitCommand =
  <Args extends object, Result>(id: string, fn: (args: Args) => Promise<Result>) =>
  async ({ cwd: _cwd, ...args }: Readonly<{ cwd?: string } & Record<string, unknown>>): Promise<Result> => {
    const repository = await GitRepositories.getCurrent()
    const { gitPath, path } = repository
    const targetPath = typeof _cwd === 'string' && _cwd ? _cwd : path
    toRemoteUri(targetPath, path)
    GitStates.ensureRepository(path, targetPath)
    const getRepository = async (): Promise<typeof repository> => {
      return {
        ...repository,
        path: targetPath,
      }
    }
    const result = await fn({
      cwd: targetPath,
      gitPath,
      repositoryPath: targetPath,
      ...args,
      confirm: Confirm.confirm,
      confirmRestore: Confirm.confirmRestore,
      exec: Git.exec,
      getRepository,
    } as unknown as Args)
    if (id === 'getGroups' && Array.isArray(result)) {
      GitStates.setRepositoryGroups(path, targetPath, result)
    }
    await RefreshAfterGitCommand.refreshAfterGitCommand(id)
    return result
  }
