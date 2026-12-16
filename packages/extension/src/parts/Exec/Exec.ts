import * as Assert from '../Assert/Assert.ts'
import { getInvoke } from '../GetInvoke/GetInvoke.ts'
import * as Trace from '../Trace/Trace.ts'

/**

@param {string} command
@param {string[]} args
@param {import('execa').Options} options
@returns
*/
export const exec = async (command, args, options) => {
  Assert.string(command)
  Assert.array(args)
  Assert.object(options)
  const start = performance.now()
  const invoke = getInvoke(options.cwd)
  let result
  try {
    result = await invoke('Exec.exec', command, args, options)
  } catch (error) {
    void Trace.trace(args, performance.now() - start, String(error))
    throw error
  }
  const { stdout, stderr, exitCode } = result
  void Trace.trace(args, performance.now() - start, typeof stderr === 'string' ? stderr : '')
  return {
    stdout,
    stderr,
    exitCode,
  }
}
