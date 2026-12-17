import type { GitRequestContext } from '../Types/Types.ts'
import * as FileStateType from '../FileStateType/FileStateType.ts'
import { GitError } from '../GitError/GitError.ts'
import { getModifiedFiles } from '../GitRequestsGetModifiedFiles/GitRequestsGetModifiedFiles.ts'

const partitionFiles = (files: readonly string[], untracked: readonly string[]): { toDelete: string[]; toRestore: string[] } => {
  const toDelete: string[] = []
  const toRestore: string[] = []
  for (const file of files) {
    if (untracked.includes(file)) {
      toDelete.push(file)
    } else {
      toRestore.push(file)
    }
  }
  return {
    toDelete,
    toRestore,
  }
}

const getBaseName = (file: string): string => {
  const parts = file.split(/[\\/]/)
  return parts.at(-1) || file
}

const isDeleted = (statusFiles: readonly { readonly file: string; readonly status: number }[], file: string): boolean => {
  return statusFiles.some((item) => item.file === file && item.status === FileStateType.Deleted)
}

export const discard = async ({
  confirm,
  confirmRestore,
  cwd,
  exec,
  file,
  gitPath,
  refresh,
  remove,
}: GitRequestContext & {
  readonly confirm: (message: string) => boolean | Promise<boolean>
  readonly confirmRestore?: (message: string) => boolean | Promise<boolean>
  readonly file: string
  readonly refresh?: () => void | Promise<void>
  readonly remove: (path: string) => void | Promise<void>
}): Promise<void> => {
  try {
    const status = await getModifiedFiles({
      cwd,
      exec,
      gitPath,
    })
    // Discarding a deleted file restores it, so ask about restoring instead.
    const confirmResult =
      confirmRestore && isDeleted(status.index, file)
        ? await confirmRestore(`Are you sure you want to restore '${getBaseName(file)}'?`)
        : await confirm(`Are you sure you want to discard ${file}`)
    if (!confirmResult) {
      return
    }
    const untracked = status.index.filter((item) => item.status === FileStateType.Untracked).map((item) => item.file)

    const { toDelete, toRestore } = partitionFiles([file], untracked)

    // TODO could parallelize this
    for (const item of toDelete) {
      await remove(`${cwd}/${item}`)
    }

    for (const item of toRestore) {
      await exec({
        args: ['restore', '--', item],
        cwd,
        gitPath,
        name: 'discard',
      })
    }
    if (refresh && toRestore.length > 0) {
      await refresh()
    }
  } catch (error) {
    throw new GitError(error, 'discard')
  }
}
