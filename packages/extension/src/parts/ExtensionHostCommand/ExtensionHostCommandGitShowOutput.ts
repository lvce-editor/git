import { openOutputView } from '@lvce-editor/api'
import * as CommandId from '../CommandId/CommandId.ts'
import * as GitOutputChannel from '../GitOutputChannel/GitOutputChannel.ts'

export const id = CommandId.GitShowOutput

export const execute = async (): Promise<void> => {
  await openOutputView({ channel: GitOutputChannel.id })
}
