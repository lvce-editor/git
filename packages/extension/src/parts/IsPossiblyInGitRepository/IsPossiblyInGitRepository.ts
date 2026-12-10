// Running git needs the git worker and the git node process. For local folders
// which cannot be part of a repository, automatic requests (status bar,
// source control, badge, file decorations) can skip starting them and use the
// result git would return there anyway.

const FilePrefix = 'file://'

export type Exists = (uri: string) => Promise<boolean>

const trimTrailingSlashes = (path: string): string => {
  let end = path.length
  while (end > 1 && path[end - 1] === '/' && path[end - 2] !== ':') {
    end--
  }
  return path.slice(0, end)
}

export const getParentPath = (path: string): string => {
  const index = path.lastIndexOf('/')
  if (index <= 0) {
    return '/'
  }
  const parent = path.slice(0, index)
  // Keep the slash of Windows drive roots, e.g. `/C:/`.
  if (parent.endsWith(':')) {
    return `${parent}/`
  }
  return parent
}

const getGitUri = (path: string): string => {
  return path.endsWith('/') ? `${FilePrefix}${path}.git` : `${FilePrefix}${path}/.git`
}

/**
Returns `false` only when `workspaceUri` is a `file://` uri and neither the
folder nor one of its parent folders contains a `.git` entry (a folder for
repositories, a file for worktrees and submodules). Other schemes, e.g.
`memfs://` or remote workspaces, and failed checks count as possibly being
in a repository.
*/
export const isPossiblyInGitRepository = async (workspaceUri: string | undefined, exists: Exists): Promise<boolean> => {
  if (!workspaceUri) {
    return false
  }
  if (!workspaceUri.startsWith(FilePrefix)) {
    return true
  }
  let current = trimTrailingSlashes(workspaceUri.slice(FilePrefix.length))
  if (!current.startsWith('/')) {
    return true
  }
  while (true) {
    try {
      if (await exists(getGitUri(current))) {
        return true
      }
    } catch {
      return true
    }
    const parent = getParentPath(current)
    if (parent === current) {
      return false
    }
    current = parent
  }
}
