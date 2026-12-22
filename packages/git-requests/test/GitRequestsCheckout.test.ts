import type { GitExec } from '../src/parts/Types/Types.js'
import * as GitRequestsCheckout from '../src/parts/GitRequestsCheckout/GitRequestsCheckout.js'

// TODO mock exec instead
class ExecError extends Error {
  readonly stderr: string

  constructor(stderr: string) {
    super('')
    this.stderr = stderr
  }
}

test('checkout - error - pathspec did not match any files known to git', async (): Promise<void> => {
  const exec = (): never => {
    throw new ExecError(`error: pathspec 'abc' did not match any file(s) known to git`)
  }
  await expect(
    GitRequestsCheckout.checkout({
      cwd: '',
      exec,
      gitPath: '',
      ref: 'abc',
    }),
  ).rejects.toThrow(new Error(`Git: error: pathspec 'abc' did not match any file(s) known to git`))
})

test('checkout - error - unknown git error', async (): Promise<void> => {
  const exec = (): never => {
    throw new ExecError('oops')
  }
  await expect(
    GitRequestsCheckout.checkout({
      cwd: '',
      exec,
      gitPath: '',
      ref: '',
    }),
  ).rejects.toThrow(new Error('Git: oops'))
})

test('checkout - tracks remote branch', async (): Promise<void> => {
  const calls: string[][] = []
  const exec: GitExec = (options) => {
    calls.push([...options.args])
    return { stderr: '', stdout: '' }
  }
  await GitRequestsCheckout.checkout({
    cwd: '/test/folder',
    exec,
    gitPath: '/test/git',
    ref: 'origin/feature',
    track: true,
  })
  expect(calls).toStrictEqual([['checkout', '--track', 'origin/feature']])
})
