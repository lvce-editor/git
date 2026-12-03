import * as RpcRegistry from '@lvce-editor/rpc-registry'
import { RpcId } from '../RpcId/RpcId.ts'

export const registerMockRpc = (commandMap: Readonly<Record<string, unknown>>): RpcRegistry.MockRpc => RpcRegistry.registerMockRpc(RpcId, commandMap)
