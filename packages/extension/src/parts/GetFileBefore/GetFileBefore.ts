import * as Assert from '../Assert/Assert.ts'
import * as GitWorker from '../GitWorker/GitWorker.ts'
import * as GitWorkerCommandType from '../GitWorkerCommandType/GitWorkerCommandType.ts'

// Source control asks for the HEAD version (ref undefined or 'HEAD') or the staged version ('INDEX').
export const getFileBefore = async (uri, ref?) => {
  Assert.string(uri)
  const result = await GitWorker.invoke(GitWorkerCommandType.GitGetFileBefore, ref ? { ref, uri } : { uri })
  return result
}
