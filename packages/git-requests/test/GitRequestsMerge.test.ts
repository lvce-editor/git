import { jest } from '@jest/globals'
import type { GitExec } from '../src/parts/Types/Types.ts'
import * as GitRequestsMerge from '../src/parts/GitRequestsMerge/GitRequestsMerge.js'

class ExecError extends Error {
  readonly stderr: string

  constructor(stderr: string) {
    super('')
    this.stderr = stderr
  }
}

test('merge - passes ref argument', async () => {
  const exec: GitExec = jest.fn(async () => ({
    exitCode: 0,
    stderr: '',
    stdout: '',
  }))
  await GitRequestsMerge.merge({
    cwd: '/test/test-folder',
    exec,
    gitPath: 'git',
    ref: 'other/main',
  })
  expect(exec).toHaveBeenCalledTimes(1)
  expect(exec).toHaveBeenCalledWith({
    args: ['merge', 'other/main'],
    cwd: '/test/test-folder',
    gitPath: 'git',
    name: 'merge',
  })
})

test('merge - error - unknown git error', async (): Promise<void> => {
  const exec = (): never => {
    throw new ExecError('oops')
  }
  await expect(
    GitRequestsMerge.merge({
      cwd: '/test/test-folder',
      exec,
      gitPath: '',
      ref: 'other/main',
    }),
  ).rejects.toThrow(new Error('Git: oops'))
})
