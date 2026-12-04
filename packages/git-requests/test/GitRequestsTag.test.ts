import * as GitRequestsTag from '../src/parts/GitRequestsTag/GitRequestsTag.js'

class ExecError extends Error {
  readonly stderr: string

  constructor(stderr: string) {
    super('')
    this.stderr = stderr
  }
}

test('tag - error - tag already exists', async (): Promise<void> => {
  const exec = (): never => {
    throw new ExecError(`fatal: tag 'abc' already exists`)
  }
  await expect(
    GitRequestsTag.tag({
      cwd: '/test/test-folder',
      exec,
      gitPath: '',
      tag: 'v0.1',
    }),
  ).rejects.toThrow(new Error("Git: fatal: tag 'abc' already exists"))
})
