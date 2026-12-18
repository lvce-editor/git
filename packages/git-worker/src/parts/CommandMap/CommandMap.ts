import * as CommandAcceptInput from '../CommandAcceptInput/CommandAcceptInput.ts'
import * as CommandAdd from '../CommandAdd/CommandAdd.ts'
import * as CommandAddAll from '../CommandAddAll/CommandAddAll.ts'
import { commandAddToGitignore } from '../CommandAddToGitignore/CommandAddToGitignore.ts'
import * as CommandApplyStash from '../CommandApplyStash/CommandApplyStash.ts'
import * as CommandCheckout from '../CommandCheckout/CommandCheckout.ts'
import * as CommandCleanAll from '../CommandCleanAll/CommandCleanAll.ts'
import * as CommandClone from '../CommandClone/CommandClone.ts'
import * as CommandDeleteWorktreeSelect from '../CommandDeleteWorktreeSelect/CommandDeleteWorktreeSelect.ts'
import * as CommandDiscard from '../CommandDiscard/CommandDiscard.ts'
import * as CommandFetch from '../CommandFetch/CommandFetch.ts'
import * as CommandFetchPrune from '../CommandFetchPrune/CommandFetchPrune.ts'
import * as CommandGetBranchNames from '../CommandGetBranchNames/CommandGetBranchNames.ts'
import * as CommandGetFileDecorations from '../CommandGetFileDecorations/GetFileDecorations.ts'
import { commandGetPullRequestDefaults } from '../CommandGetPullRequestDefaults/CommandGetPullRequestDefaults.ts'
import * as CommandInit from '../CommandInit/CommandInit.ts'
import * as CommandLoadFixture from '../CommandLoadFixture/CommandLoadFixture.ts'
import * as CommandMerge from '../CommandMerge/CommandMerge.ts'
import * as CommandOpenFile from '../CommandOpenFile/CommandOpenFile.ts'
import * as CommandPull from '../CommandPull/CommandPull.ts'
import * as CommandPullRebase from '../CommandPullRebase/CommandPullRebase.ts'
import * as CommandStage from '../CommandStage/CommandStage.ts'
import * as CommandStageAll from '../CommandStageAll/CommandStageAll.ts'
import * as CommandStageAllMergeChanges from '../CommandStageAllMergeChanges/CommandStageAllMergeChanges.ts'
import * as CommandStageRanges from '../CommandStageRanges/CommandStageRanges.ts'
import * as CommandStash from '../CommandStash/CommandStash.ts'
import * as CommandSync from '../CommandSync/CommandSync.ts'
import * as CommandUndoLastCommit from '../CommandUndoLastCommit/CommandUndoLastCommit.ts'
import * as CommandUnstage from '../CommandUnstage/CommandUnstage.ts'
import * as CommandUnstageAll from '../CommandUnstageAll/CommandUnstageAll.ts'
import * as CommandUnstash from '../CommandUnstash/CommandUnstash.ts'
import * as Exec from '../Exec/Exec.ts'
import * as GetNewBranchName from '../GetNewBranchName/GetNewBranchName.ts'
import * as GitInvocations from '../GitInvocations/GitInvocations.ts'
import * as GitWorkerCommandType from '../GitWorkerCommandType/GitWorkerCommandType.ts'
import * as WrappedGitRequests from '../WrappedGitRequests/WrappedGitRequests.ts'

export const commandMap = {
  'Command.gitAddToGitignore': commandAddToGitignore,
  'Command.gitGetNewBranchName': GetNewBranchName.getNewBranchName,
  'Git.exec': Exec.exec,
  'Git.getPullRequestDefaults': commandGetPullRequestDefaults,
  [GitWorkerCommandType.CommandAcceptInput]: CommandAcceptInput.commandAcceptInput,
  [GitWorkerCommandType.CommandAdd]: CommandAdd.commandAdd,
  [GitWorkerCommandType.CommandAddAll]: CommandAddAll.commandAddAll,
  [GitWorkerCommandType.CommandApplyStash]: CommandApplyStash.commandApplyStash,
  [GitWorkerCommandType.CommandCheckoutRef]: CommandCheckout.commandCheckout,
  [GitWorkerCommandType.CommandCleanAll]: CommandCleanAll.commandCleanAll,
  [GitWorkerCommandType.CommandClone]: CommandClone.commandClone,
  [GitWorkerCommandType.CommandDeleteWorktreeSelect]: CommandDeleteWorktreeSelect.commandDeleteWorktreeSelect,
  [GitWorkerCommandType.CommandDiscard]: CommandDiscard.commandDiscard,
  [GitWorkerCommandType.CommandFetch]: CommandFetch.commandFetch,
  [GitWorkerCommandType.CommandFetchPrune]: CommandFetchPrune.commandFetchPrune,
  [GitWorkerCommandType.CommandInit]: CommandInit.commandInit,
  [GitWorkerCommandType.CommandLoadFixture]: CommandLoadFixture.commandLoadFixture,
  [GitWorkerCommandType.CommandMerge]: CommandMerge.commandMerge,
  [GitWorkerCommandType.CommandPull]: CommandPull.commandPull,
  [GitWorkerCommandType.CommandPullRebase]: CommandPullRebase.commandPullRebase,
  [GitWorkerCommandType.CommandStage]: CommandStage.commandStage,
  [GitWorkerCommandType.CommandStageAll]: CommandStageAll.commandStageAll,
  [GitWorkerCommandType.CommandStageAllMergeChanges]: CommandStageAllMergeChanges.commandStageAllMergeChanges,
  [GitWorkerCommandType.CommandStageRanges]: CommandStageRanges.commandStageRanges,
  [GitWorkerCommandType.CommandStash]: CommandStash.commandStash,
  [GitWorkerCommandType.CommandSync]: CommandSync.commandSync,
  [GitWorkerCommandType.CommandUndoLastCommit]: CommandUndoLastCommit.commandUndoLastCommit,
  [GitWorkerCommandType.CommandUnstage]: CommandUnstage.commandUnstage,
  [GitWorkerCommandType.CommandUnstageAll]: CommandUnstageAll.commandUnstageAll,
  [GitWorkerCommandType.CommandUnstash]: CommandUnstash.commandUnstash,
  [GitWorkerCommandType.GitAdd]: WrappedGitRequests.wrappedGitRequests.add,
  [GitWorkerCommandType.GitAddAll]: WrappedGitRequests.wrappedGitRequests.addAll,
  [GitWorkerCommandType.GitAddAllAndCommit]: WrappedGitRequests.wrappedGitRequests.addAllAndCommit,
  [GitWorkerCommandType.GitAddRemote]: WrappedGitRequests.wrappedGitRequests.addRemote,
  [GitWorkerCommandType.GitApplyStash]: WrappedGitRequests.wrappedGitRequests.applyStash,
  [GitWorkerCommandType.GitBranch]: WrappedGitRequests.wrappedGitRequests.branch,
  [GitWorkerCommandType.GitBranchNames]: CommandGetBranchNames.commandGetBranchNames,
  [GitWorkerCommandType.GitCheckout]: WrappedGitRequests.wrappedGitRequests.checkout,
  [GitWorkerCommandType.GitCherryPick]: WrappedGitRequests.wrappedGitRequests.cherryPick,
  [GitWorkerCommandType.GitCleanAll]: WrappedGitRequests.wrappedGitRequests.cleanAll,
  [GitWorkerCommandType.GitCommit]: WrappedGitRequests.wrappedGitRequests.commit,
  [GitWorkerCommandType.GitCreateWorktree]: WrappedGitRequests.wrappedGitRequests.createWorktree,
  [GitWorkerCommandType.GitDeleteBranch]: WrappedGitRequests.wrappedGitRequests.deleteBranch,
  [GitWorkerCommandType.GitDeleteRemoteTag]: WrappedGitRequests.wrappedGitRequests.deleteRemoteTag,
  [GitWorkerCommandType.GitDeleteTag]: WrappedGitRequests.wrappedGitRequests.deleteTag,
  [GitWorkerCommandType.GitDeleteWorktree]: WrappedGitRequests.wrappedGitRequests.deleteWorktree,
  [GitWorkerCommandType.GitDiscard]: WrappedGitRequests.wrappedGitRequests.discard,
  [GitWorkerCommandType.GitFetch]: WrappedGitRequests.wrappedGitRequests.fetch,
  [GitWorkerCommandType.GitFetchPrune]: WrappedGitRequests.wrappedGitRequests.fetchPrune,
  [GitWorkerCommandType.GitGetAddedFiles]: WrappedGitRequests.wrappedGitRequests.getAddedFiles,
  [GitWorkerCommandType.GitGetChangedFiles]: WrappedGitRequests.wrappedGitRequests.getChangedFiles,
  [GitWorkerCommandType.GitGetCommits]: WrappedGitRequests.wrappedGitRequests.getCommits,
  [GitWorkerCommandType.GitGetCurrentBranch]: WrappedGitRequests.wrappedGitRequests.getCurrentBranch,
  [GitWorkerCommandType.GitGetDefaultCommitMessage]: WrappedGitRequests.wrappedGitRequests.getDefaultCommitMessage,
  [GitWorkerCommandType.GitGetFileBefore]: WrappedGitRequests.wrappedGitRequests.getFileBefore,
  [GitWorkerCommandType.GitGetFileDecorations]: CommandGetFileDecorations.getFileDecorations,
  [GitWorkerCommandType.GitGetGroups]: WrappedGitRequests.wrappedGitRequests.getGroups,
  [GitWorkerCommandType.GitGetInvocations]: GitInvocations.get,
  [GitWorkerCommandType.GitGetRefs]: WrappedGitRequests.wrappedGitRequests.getRefs,
  [GitWorkerCommandType.GitGetUpstreamChanges]: WrappedGitRequests.wrappedGitRequests.getUpstreamChanges,
  [GitWorkerCommandType.GitInit]: WrappedGitRequests.wrappedGitRequests.init,
  [GitWorkerCommandType.GitIsClean]: WrappedGitRequests.wrappedGitRequests.isClean,
  [GitWorkerCommandType.GitMerge]: WrappedGitRequests.wrappedGitRequests.merge,
  [GitWorkerCommandType.GitOpenFile]: CommandOpenFile.commandOpenFile,
  [GitWorkerCommandType.GitPull]: WrappedGitRequests.wrappedGitRequests.pull,
  [GitWorkerCommandType.GitPullAndRebase]: WrappedGitRequests.wrappedGitRequests.pullAndRebase,
  [GitWorkerCommandType.GitPush]: WrappedGitRequests.wrappedGitRequests.push,
  [GitWorkerCommandType.GitSetConfig]: WrappedGitRequests.wrappedGitRequests.setConfig,
  [GitWorkerCommandType.GitStage]: WrappedGitRequests.wrappedGitRequests.stage,
  [GitWorkerCommandType.GitStageAll]: WrappedGitRequests.wrappedGitRequests.stageAll,
  [GitWorkerCommandType.GitStash]: WrappedGitRequests.wrappedGitRequests.stash,
  [GitWorkerCommandType.GitSync]: WrappedGitRequests.wrappedGitRequests.sync,
  [GitWorkerCommandType.GitTag]: WrappedGitRequests.wrappedGitRequests.tag,
  [GitWorkerCommandType.GitUndoLastCommit]: WrappedGitRequests.wrappedGitRequests.undoLastCommit,
  [GitWorkerCommandType.GitUnstage]: WrappedGitRequests.wrappedGitRequests.unstage,
  [GitWorkerCommandType.GitUnstageAll]: WrappedGitRequests.wrappedGitRequests.unstageAll,
  [GitWorkerCommandType.GitUnstash]: WrappedGitRequests.wrappedGitRequests.unstash,
}
