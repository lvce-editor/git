import * as GitOutputChannel from '../GitOutputChannel/GitOutputChannel.ts'

export const formatInvocation = (args: readonly string[], durationMs: number, stderr: string): string => {
  const line = `> git ${args.join(' ')} [${Math.round(durationMs)}ms]`
  const trimmedStderr = stderr.trimEnd()
  if (!trimmedStderr) {
    return line
  }
  return `${line}\n${trimmedStderr}`
}

export const trace = (args: readonly string[], durationMs: number, stderr: string): Promise<void> => {
  return GitOutputChannel.appendLine(formatInvocation(args, durationMs, stderr))
}
