import type { GitStatusFile } from '../../../../git-requests/src/parts/Types/Types.ts'
import * as FileStateType from '../../../../git-requests/src/parts/FileStateType/FileStateType.ts'
import * as Rpc from '../Rpc/Rpc.ts'

// Staging a file that one side deleted and the other side changed asks what to keep,
// like VS Code does. Button indexes match the order of `buttons` below.
const DELETE_FILE = 0
const KEEP = 2

export type MergeConflictAction = 'cancel' | 'delete' | 'keep'

export type DeletedConflict = 'deletedByThem' | 'deletedByUs'

const getBaseName = (file: string): string => {
  const parts = file.split(/[\\/]/)
  return parts.at(-1) || file
}

// Git reports UD as deleted by them and DU as deleted by us.
export const getDeletedConflict = (index: readonly GitStatusFile[], file: string): DeletedConflict | undefined => {
  const item = index.find((status) => status.file === file)
  if (item?.status === FileStateType.DeletedByThem) {
    return 'deletedByThem'
  }
  if (item?.status === FileStateType.DeletedByUs) {
    return 'deletedByUs'
  }
  return undefined
}

export const confirmDeletedConflict = async (file: string, conflict: DeletedConflict): Promise<MergeConflictAction> => {
  const name = getBaseName(file)
  const isDeletedByThem = conflict === 'deletedByThem'
  const description = isDeletedByThem ? 'deleted by them and modified by us' : 'deleted by us and modified by them'
  const keepLabel = isDeletedByThem ? 'Keep Our Version' : 'Keep Their Version'
  const choice = await Rpc.invoke('Dialog.showMessageBox', {
    buttons: ['Delete File', 'Cancel', keepLabel],
    defaultId: 1,
    message: `File "${name}" was ${description}. What would you like to do?`,
    type: 'warning',
  })
  if (choice === DELETE_FILE) {
    return 'delete'
  }
  if (choice === KEEP) {
    return 'keep'
  }
  return 'cancel'
}
