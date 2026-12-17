import { jest } from '@jest/globals'
import * as GitRequestsDiscard from '../src/parts/GitRequestsDiscard/GitRequestsDiscard.js'

test('discard', async (): Promise<void> => {
  const exec = jest.fn(async () => ({ stderr: '', stdout: '' }))
  const confirm = jest.fn(() => true)
  const refresh = jest.fn<() => void>()
  await GitRequestsDiscard.discard({
    confirm,
    cwd: '/test/test-folder',
    exec,
    file: 'index.js',
    gitPath: 'git',
    refresh,
    remove() {},
  })
  expect(exec).toHaveBeenCalledTimes(2)
  expect(exec).toHaveBeenCalledWith({ args: ['restore', '--', 'index.js'], cwd: '/test/test-folder', gitPath: 'git', name: 'discard' })
  expect(refresh).toHaveBeenCalledTimes(1)
})

test('discard - confirm false', async (): Promise<void> => {
  const exec = jest.fn(async () => ({ stderr: '', stdout: '' }))
  const confirm = jest.fn(() => false)
  const refresh = jest.fn<() => void>()
  await GitRequestsDiscard.discard({
    confirm,
    cwd: '/test/test-folder',
    exec,
    file: 'index.js',
    gitPath: 'git',
    refresh,
    remove() {},
  })
  expect(exec).toHaveBeenCalledTimes(1)
  expect(exec).toHaveBeenCalledWith({ args: ['status', '--porcelain', '-uall'], cwd: '/test/test-folder', gitPath: 'git', name: 'getModifiedFiles' })
  expect(refresh).not.toHaveBeenCalled()
})

test('discard deleted file asks whether to restore it', async (): Promise<void> => {
  const exec = jest.fn(async ({ args }: { readonly args: readonly string[] }) => ({
    stderr: '',
    stdout: args[0] === 'status' ? ' D src/deleted.txt' : '',
  }))
  const confirm = jest.fn(() => true)
  const confirmRestore = jest.fn(() => true)
  const refresh = jest.fn<() => void>()
  await GitRequestsDiscard.discard({
    confirm,
    confirmRestore,
    cwd: '/test/test-folder',
    exec,
    file: 'src/deleted.txt',
    gitPath: 'git',
    refresh,
    remove() {},
  })
  expect(confirm).not.toHaveBeenCalled()
  expect(confirmRestore).toHaveBeenCalledTimes(1)
  expect(confirmRestore).toHaveBeenCalledWith("Are you sure you want to restore 'deleted.txt'?")
  expect(exec).toHaveBeenCalledWith({ args: ['restore', '--', 'src/deleted.txt'], cwd: '/test/test-folder', gitPath: 'git', name: 'discard' })
  expect(refresh).toHaveBeenCalledTimes(1)
})

test('discard deleted file does not restore it when restore is cancelled', async (): Promise<void> => {
  const exec = jest.fn(async ({ args }: { readonly args: readonly string[] }) => ({
    stderr: '',
    stdout: args[0] === 'status' ? ' D deleted.txt' : '',
  }))
  const confirm = jest.fn(() => true)
  const confirmRestore = jest.fn(async () => false)
  const refresh = jest.fn<() => void>()
  const remove = jest.fn<(path: string) => void>()
  await GitRequestsDiscard.discard({
    confirm,
    confirmRestore,
    cwd: '/test/test-folder',
    exec,
    file: 'deleted.txt',
    gitPath: 'git',
    refresh,
    remove,
  })
  expect(confirm).not.toHaveBeenCalled()
  expect(confirmRestore).toHaveBeenCalledWith("Are you sure you want to restore 'deleted.txt'?")
  expect(exec).toHaveBeenCalledTimes(1)
  expect(remove).not.toHaveBeenCalled()
  expect(refresh).not.toHaveBeenCalled()
})

test('discard modified file uses the discard confirmation', async (): Promise<void> => {
  const exec = jest.fn(async ({ args }: { readonly args: readonly string[] }) => ({ stderr: '', stdout: args[0] === 'status' ? ' M index.js' : '' }))
  const confirm = jest.fn(() => true)
  const confirmRestore = jest.fn(() => true)
  await GitRequestsDiscard.discard({
    confirm,
    confirmRestore,
    cwd: '/test/test-folder',
    exec,
    file: 'index.js',
    gitPath: 'git',
    remove() {},
  })
  expect(confirmRestore).not.toHaveBeenCalled()
  expect(confirm).toHaveBeenCalledWith('Are you sure you want to discard index.js')
  expect(exec).toHaveBeenCalledWith({ args: ['restore', '--', 'index.js'], cwd: '/test/test-folder', gitPath: 'git', name: 'discard' })
})

test('discard deleted file falls back to the discard confirmation without restore confirmation', async (): Promise<void> => {
  const exec = jest.fn(async ({ args }: { readonly args: readonly string[] }) => ({
    stderr: '',
    stdout: args[0] === 'status' ? ' D deleted.txt' : '',
  }))
  const confirm = jest.fn(() => true)
  await GitRequestsDiscard.discard({
    confirm,
    cwd: '/test/test-folder',
    exec,
    file: 'deleted.txt',
    gitPath: 'git',
    remove() {},
  })
  expect(confirm).toHaveBeenCalledWith('Are you sure you want to discard deleted.txt')
  expect(exec).toHaveBeenCalledWith({ args: ['restore', '--', 'deleted.txt'], cwd: '/test/test-folder', gitPath: 'git', name: 'discard' })
})

test('discard does not refresh when restore fails', async (): Promise<void> => {
  const exec = jest.fn(async () => {
    throw new Error('restore failed')
  })
  const refresh = jest.fn<() => void>()
  await expect(
    GitRequestsDiscard.discard({
      confirm: () => true,
      cwd: '/test/test-folder',
      exec,
      file: 'index.js',
      gitPath: 'git',
      refresh,
      remove() {},
    }),
  ).rejects.toThrow('restore failed')
  expect(refresh).not.toHaveBeenCalled()
})
