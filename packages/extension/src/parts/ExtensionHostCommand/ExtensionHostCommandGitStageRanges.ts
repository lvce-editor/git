import * as CommandId from '../CommandId/CommandId.ts'
import * as GitWorker from '../GitWorker/GitWorker.ts'

export const id = CommandId.GitStageRanges

/**
@param {string} file
@param {readonly { start: number, end: number }[]} ranges 0-based, end exclusive working-tree line ranges
*/
export const execute = async (file, ranges) => {
  return GitWorker.invoke('Command.gitStageRanges', file, ranges)
}
