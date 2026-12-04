import * as Git from '../Git/Git.ts'
import * as Repositories from '../GitRepositories/GitRepositories.ts'
import * as GitRepositoriesRequests from '../GitRepositoriesRequests/GitRepositoriesRequests.ts'
import * as GitRequests from '../GitRequests/GitRequests.ts'
import { toGitPath, toResourceUri, toWorkspaceUri } from '../WorkspaceUris/WorkspaceUris.ts'

export interface FileDecoration {
  readonly decoration: 'ignore'
  readonly uri: string
}

const parseDecorations = (stdout: string): readonly FileDecoration[] => {
  if (!stdout) {
    return []
  }
  const decorations: FileDecoration[] = []
  const items = stdout.split('\0')
  for (let i = 0; i < items.length; i += 4) {
    const pattern = items[i + 2]
    const path = items[i + 3]
    if (pattern && !pattern.startsWith('!')) {
      decorations.push({
        decoration: 'ignore',
        uri: path,
      })
    }
  }
  return decorations
}

export const getFileDecorations = async (uris: readonly string[]): Promise<readonly FileDecoration[]> => {
  const repository = await Repositories.getCurrent()
  const gitResult = await GitRepositoriesRequests.execute({
    args: {
      cwd: repository.path,
      exec: Git.exec,
      gitPath: repository.gitPath,
      uris,
    },
    fn: GitRequests.getDecorations,
    id: 'decorations',
  })
  const parsed = parseDecorations(gitResult.stdout)
  const originalUris = new Map(uris.map((uri) => [toGitPath(toResourceUri(uri, repository.path), repository.path), uri]))
  return parsed.map((item) => ({ ...item, uri: originalUris.get(item.uri) ?? toWorkspaceUri(item.uri, repository.path) }))
}
