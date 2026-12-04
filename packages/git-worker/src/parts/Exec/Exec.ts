import type { Options } from 'execa'
import * as Assert from '../Assert/Assert.ts'
import * as Rpc from '../Rpc/Rpc.ts'
import { getWorkspaceUris } from '../WorkspaceUris/WorkspaceUris.ts'

export interface ExecResult {
  readonly exitCode: number
  readonly stderr: string
  readonly stdout: string
}

export const exec = async (
  command: string,
  args: readonly string[],
  options: Readonly<Pick<Options, 'reject'>> & Readonly<Record<string, unknown>>,
): Promise<ExecResult> => {
  Assert.string(command)
  Assert.array(args)
  Assert.object(options)
  const actualOptions = typeof options.cwd === 'string' ? { ...options, cwd: getWorkspaceUris(options.cwd).remoteWorkspaceUri } : options
  return Rpc.invoke('Exec.exec', command, args, actualOptions)
}

export const isExecError = (error: unknown): error is { stderr: string } => {
  return error !== null && typeof error === 'object' && 'stderr' in error
}
