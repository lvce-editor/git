import * as CommandId from '../CommandId/CommandId.ts'
import * as GitWorker from '../GitWorker/GitWorker.ts'
import * as GitWorkerCommandType from '../GitWorkerCommandType/GitWorkerCommandType.ts'

export const id = CommandId.GitApplyStash

// Extension host command arguments are untyped at runtime.
export const execute = async (options?: unknown) => {
  if (options && typeof options === 'object') {
    return GitWorker.invoke(GitWorkerCommandType.GitApplyStash, options)
  }
  return GitWorker.invoke('Command.gitApplyStash')
}
