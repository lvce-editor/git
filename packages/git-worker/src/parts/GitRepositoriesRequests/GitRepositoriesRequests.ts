// import pTimeout from 'p-timeout'

import * as RefreshAfterGitCommand from '../RefreshAfterGitCommand/RefreshAfterGitCommand.ts'
import * as Rpc from '../Rpc/Rpc.ts'

// Remote operations update the same remote-tracking refs. Running them
// concurrently, for example a pull while the workspace-open fetch is still
// running, makes Git fail with "incorrect old value provided".
const remoteOperationIds = new Set(['fetch', 'fetchPrune', 'pull', 'pullAndRebase', 'sync'])

const state: { remoteOperationQueue: Promise<void> } = {
  remoteOperationQueue: Promise.resolve(),
}

const runRemoteOperation = async <Result>(fn: () => Promise<Result>): Promise<Result> => {
  const previous = state.remoteOperationQueue
  const { promise: finished, resolve: finish } = Promise.withResolvers<void>()
  state.remoteOperationQueue = finished
  try {
    await previous
    return await fn()
  } finally {
    finish()
  }
}

/**
@template Result
@template Args
@param {{id:string, fn: (args: Args)=>Promise<Result>, args: Args}} param0
*/
export const execute = async <Result, Args>({
  args,
  fn,
  id,
  showError = false,
}: Readonly<{ args: Args; fn: (args: Args) => Promise<Result>; id: string; showError?: boolean }>): Promise<Result> => {
  try {
    const r = remoteOperationIds.has(id) ? await runRemoteOperation(() => fn(args)) : await fn(args)
    await RefreshAfterGitCommand.refreshAfterGitCommand(id)
    return r
  } catch (error) {
    if (error && (typeof error === 'object' || typeof error === 'function')) {
      Object.assign(error, { isExpected: true })
    }
    const shouldShowError = showError || (await Rpc.invoke('Config.showErrorMessage'))
    if (shouldShowError) {
      await Rpc.invoke('Confirm.prompt', String(error))
    }
    // A sync can update the workspace during pull --rebase before push fails.
    // Refresh in that case while preserving the original Git error.
    if (id === 'sync') {
      await RefreshAfterGitCommand.refreshAfterGitCommand(id)
    }
    throw error
  }
}
