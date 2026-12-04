// import pTimeout from 'p-timeout'

import * as RefreshAfterGitCommand from '../RefreshAfterGitCommand/RefreshAfterGitCommand.ts'
import * as Rpc from '../Rpc/Rpc.ts'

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
    const r = await fn(args)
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
