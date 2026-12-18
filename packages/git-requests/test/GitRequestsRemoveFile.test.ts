import { jest } from '@jest/globals'
import type { GitExec } from '../src/parts/Types/Types.js'
import * as GitRequestsRemoveFile from '../src/parts/GitRequestsRemoveFile/GitRequestsRemoveFile.js'

test('removeFile runs git rm with the file after an end-of-options marker', async (): Promise<void> => {
  const exec = jest.fn<GitExec>(async () => ({ stderr: '', stdout: '' }))

  await GitRequestsRemoveFile.removeFile({
    cwd: '/test/test-folder',
    exec,
    file: '-danger.txt',
    gitPath: 'git',
  })

  expect(exec).toHaveBeenCalledWith({
    args: ['rm', '--', '-danger.txt'],
    cwd: '/test/test-folder',
    gitPath: 'git',
    name: 'removeFile',
  })
})

test('removeFile wraps git errors', async (): Promise<void> => {
  const exec = jest.fn<GitExec>(async () => {
    throw new Error('fatal: pathspec did not match')
  })

  await expect(
    GitRequestsRemoveFile.removeFile({
      cwd: '/test/test-folder',
      exec,
      file: 'missing.txt',
      gitPath: 'git',
    }),
  ).rejects.toThrow('Git: fatal: pathspec did not match')
})
