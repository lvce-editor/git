import * as CommandId from '../CommandId/CommandId.ts'
import * as GitWorker from '../GitWorker/GitWorker.ts'
import * as GitWorkerCommandType from '../GitWorkerCommandType/GitWorkerCommandType.ts'

export const id = CommandId.GitOpenFile

/**
@param {string} file
*/
export const execute = async (file) => {
  return GitWorker.invoke(GitWorkerCommandType.GitOpenFile, file)
}
