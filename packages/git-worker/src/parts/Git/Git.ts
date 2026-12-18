import * as Exec from '../Exec/Exec.ts'
import { ExecError } from '../ExecError/ExecError.ts'
import * as ExitCode from '../ExitCode/ExitCode.ts'
import * as GetGitEnv from '../GetGitEnv/GetGitEnv.ts'
import * as GitInvocations from '../GitInvocations/GitInvocations.ts'

type ExecArgs = {
  args: readonly string[]
  cwd: string
  gitPath: string
  input?: string
  name?: string
  stripFinalNewline?: boolean
  throwError?: boolean
}

export const exec = async ({
  args,
  cwd,
  gitPath,
  input,
  name,
  stripFinalNewline,
  throwError = true,
}: Readonly<ExecArgs>): Promise<{ exitCode: number; name?: string; stderr: string; stdout: string }> => {
  if (typeof gitPath !== 'string') {
    throw new TypeError(`gitPath must be of type string, was ${gitPath}`)
  }
  if (typeof cwd !== 'string') {
    throw new TypeError(`cwd must be of type string, was ${cwd}`)
  }
  const env = GetGitEnv.getGitEnv()
  const options = {
    cwd,
    env,
    input,
    reject: false,
    ...(stripFinalNewline !== undefined && { stripFinalNewline }),
  }
  GitInvocations.add(cwd, args)
  const { exitCode, stderr, stdout } = await Exec.exec(gitPath, args, options)
  if (throwError && exitCode !== ExitCode.Success) {
    throw new ExecError(stdout, stderr, exitCode)
  }
  return {
    exitCode,
    name,
    stderr,
    stdout,
  }
}
