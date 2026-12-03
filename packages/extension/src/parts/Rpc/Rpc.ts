import type { Rpc as WorkerRpc } from '@lvce-editor/rpc'
import { createNodeRpc } from '@lvce-editor/api'

type Rpc = Pick<WorkerRpc, 'invoke'>

const state = {
  rpcPromise: undefined as Promise<Rpc> | undefined,
}

const createRpc = async (): Promise<Rpc> => {
  const rpc = await createNodeRpc({
    id: 'git-client',
  })
  return rpc
}

export const invoke = async (method, ...params) => {
  if (!state.rpcPromise) {
    state.rpcPromise = createRpc()
  }
  const rpc = await state.rpcPromise
  const result = await rpc.invoke(method, ...params)
  return result
}
