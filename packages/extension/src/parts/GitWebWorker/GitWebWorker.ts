import type { Rpc as WorkerRpc } from '@lvce-editor/rpc'
import * as LaunchGitWebWorker from '../LaunchGitWebWorker/LaunchGitWebWorker.ts'

type Rpc = Pick<WorkerRpc, 'invoke'>

const state = {
  ipc: undefined,
  rpcPromise: undefined as Promise<Rpc> | undefined,
}

const getOrCreateRpc = async (): Promise<Rpc> => {
  if (!state.rpcPromise) {
    state.rpcPromise = LaunchGitWebWorker.launchGitWebWorker()
  }
  return state.rpcPromise
}

export const invoke = async (method, ...params) => {
  const rpc = await getOrCreateRpc()
  return rpc.invoke(method, ...params)
}
