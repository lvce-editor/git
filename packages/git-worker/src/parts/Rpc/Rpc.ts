import type { Rpc } from '@lvce-editor/rpc'
export const invoke = async (method: string, ...params: readonly unknown[]): ReturnType<Rpc['invoke']> => {
  const result = await globalThis.rpc.invoke(method, ...params)
  return result
}
