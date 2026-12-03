import * as GetFirstLine from '../GetFirstLine/GetFirstLine.ts'

export class ExecError extends Error {
  readonly stdout: string
  readonly stderr: string
  readonly exitCode: number

  constructor(stdout: string, stderr: string, exitCode: number) {
    const firstLine = GetFirstLine.getFirstLine(stderr)
    super(firstLine)
    this.stdout = stdout
    this.stderr = stderr
    this.exitCode = exitCode
    this.name = 'ExecError'
  }
}
