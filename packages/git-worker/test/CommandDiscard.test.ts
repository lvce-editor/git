/* eslint-disable jest/no-restricted-jest-methods */
import { jest } from '@jest/globals'
import type * as Git from '../src/parts/Git/Git.ts'
import type * as GitRepositories from '../src/parts/GitRepositories/GitRepositories.ts'
import type * as Rpc from '../src/parts/Rpc/Rpc.ts'

const mockExec = jest.fn<typeof Git.exec>()
const mockGetCurrent = jest.fn<typeof GitRepositories.getCurrent>()
const mockInvoke = jest.fn<typeof Rpc.invoke>()

jest.unstable_mockModule('../src/parts/Git/Git.ts', () => ({
  exec: mockExec,
}))

jest.unstable_mockModule('../src/parts/GitRepositories/GitRepositories.ts', () => ({
  getCurrent: mockGetCurrent,
}))

jest.unstable_mockModule('../src/parts/Rpc/Rpc.ts', () => ({
  invoke: mockInvoke,
}))

const CommandDiscard = await import('../src/parts/CommandDiscard/CommandDiscard.ts')

const setup = (status: string): void => {
  mockExec.mockImplementation(async ({ args }: { readonly args: readonly string[] }) => ({
    exitCode: 0,
    stderr: '',
    stdout: args[0] === 'status' ? status : '',
  }))
  mockInvoke.mockImplementation(async (method) => (method === 'Config.confirmDiscard' ? false : undefined))
  mockGetCurrent.mockResolvedValue({
    gitPath: '/test/git',
    gitVersion: '2.39.2',
    path: '/test/folder',
    remoteWorkspaceUri: '/test/folder',
    workspaceUri: '/test/folder',
  })
}

const getFileCalls = (): readonly unknown[] => {
  return mockInvoke.mock.calls.filter(
    (call: readonly unknown[]) => call[0] === 'FileSystem.remove' || (call[0] === 'Layout.handleWorkspaceRefresh' && call[1]),
  )
}

beforeEach(() => {
  jest.resetAllMocks()
})

test('discarding an untracked file reports it as changed after removing it, without a content reload', async (): Promise<void> => {
  setup('?? new file.txt')

  await CommandDiscard.commandDiscard('new file.txt')

  expect(getFileCalls()).toStrictEqual([
    ['FileSystem.remove', 'file:///test/folder/new%20file.txt'],
    ['Layout.handleWorkspaceRefresh', { changed: ['file:///test/folder/new%20file.txt'] }],
  ])
})

test('discarding a modified file reloads its restored content', async (): Promise<void> => {
  setup(' M file.txt')

  await CommandDiscard.commandDiscard('file.txt')

  expect(getFileCalls()).toStrictEqual([['Layout.handleWorkspaceRefresh', { changed: ['file:///test/folder/file.txt'], reloadContent: true }]])
})
