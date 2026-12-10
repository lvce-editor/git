import * as OperationProgress from '../OperationProgress/OperationProgress.ts'
import { refreshEditorGutterDecorations } from '@lvce-editor/api'
import * as GitWorker from '../GitWorker/GitWorker.ts'
import * as CommandAcceptInput from '../ExtensionHostCommand/ExtensionHostCommandGitAcceptInput.ts'
import * as CommandAdd from '../ExtensionHostCommand/ExtensionHostCommandGitAdd.ts'
import * as CommandFetch from '../ExtensionHostCommand/ExtensionHostCommandGitFetch.ts'
import * as GetBadgeCount from '../GetBadgeCount/GetBadgeCount.ts'
import * as GetChangedFiles from '../GetChangedFiles/GetChangedFiles.ts'
import { createGetChangedFilesWithRefresh } from '../GetChangedFilesWithRefresh/GetChangedFilesWithRefresh.ts'
import * as GetCurrentBranch from '../GetCurrentBranch/GetCurrentBranch.ts'
import * as GetDefaultCommitMessage from '../GetDefaultCommitMessage/GetDefaultCommitMessage.ts'
import * as GetFileBefore from '../GetFileBefore/GetFileBefore.ts'
import * as GetGroups from '../GetGroups/GetGroups.ts'
import { createGetGroupsWithRefresh } from '../GetGroupsWithRefresh/GetGroupsWithRefresh.ts'
import * as GetDecorations from '../GetDecorations/GetDecorations.ts'
import * as IsActive from '../IsActive/IsActive.ts'
import { isWorkspacePossiblyInGitRepository } from '../IsWorkspacePossiblyInGitRepository/IsWorkspacePossiblyInGitRepository.ts'
import * as StatusBarCheckout from '../StatusBarCheckout/StatusBarCheckout.ts'
import * as StatusBarSync from '../StatusBarSync/StatusBarSync.ts'

export const id = 'git'

export const label = 'Git'

export const acceptInput = CommandAcceptInput.execute

export const add = CommandAdd.execute

export const discard = CommandAdd.execute

export const isActive = IsActive.createIsActive({
  clearCheckout: StatusBarCheckout.clear,
  clearSync: StatusBarSync.clear,
  execute: (command, args, options) => GitWorker.invoke('Git.exec', command, args, options),
  isPossiblyInGitRepository: isWorkspacePossiblyInGitRepository,
  refreshCheckout: StatusBarCheckout.refresh,
  refreshSync: StatusBarSync.refresh,
})

export const getBadgeCount = GetBadgeCount.getBadgeCount

export const getChangedFiles = createGetChangedFilesWithRefresh({
  getChangedFiles: GetChangedFiles.getChangedFiles,
  refreshEditorGutterDecorations,
})

export const getCurrentBranch = GetCurrentBranch.getCurrentBranch

export const getDefaultCommitMessage = GetDefaultCommitMessage.getDefaultCommitMessage

export const getFileDecorations = GetDecorations.getDecorations

export const getGroups = createGetGroupsWithRefresh({
  getGroups: GetGroups.getGroups,
  refreshEditorGutterDecorations,
})

export const getFileBefore = GetFileBefore.getFileBefore

export const fetch = CommandFetch

export const getProgress = OperationProgress.getProgress
