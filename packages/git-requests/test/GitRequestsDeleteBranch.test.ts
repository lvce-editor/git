import * as GitRequestsDeleteBranch from '../src/parts/GitRequestsDeleteBranch/GitRequestsDeleteBranch.js'

class ExecError extends Error {
  readonly stderr: string

  constructor(stderr: string) {
    super('')
    this.stderr = stderr
  }
}

test('deleteBranch - error - unknown git error', async (): Promise<void> => {
  const exec = (): never => {
    throw new ExecError('oops')
  }
  await expect(
    GitRequestsDeleteBranch.deleteBranch({
      cwd: '',
      exec,
      gitPath: '',
      name: '',
    }),
  ).rejects.toThrow(new Error('Git: oops'))
})
