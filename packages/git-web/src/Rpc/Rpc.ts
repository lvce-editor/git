import type { Rpc } from '@lvce-editor/rpc'
import * as RpcRegistry from '@lvce-editor/rpc-registry'
import { RpcId } from '../RpcId/RpcId.ts'

export const invoke = async (method: string, ...parameters: readonly unknown[]): ReturnType<Rpc['invoke']> => {
  const rpc = RpcRegistry.get(RpcId) || globalThis.rpc
  return rpc.invoke(method, ...parameters)
}
