/* eslint-disable jest/no-restricted-jest-methods */
import { jest } from '@jest/globals'
import type * as Git from '../src/parts/Git/Git.ts'
import type * as GitRepositories from '../src/parts/GitRepositories/GitRepositories.ts'
import type * as GitRepositoriesRequests from '../src/parts/GitRepositoriesRequests/GitRepositoriesRequests.ts'
import type * as Rpc from '../src/parts/Rpc/Rpc.ts'

const mockGetCurrent = jest.fn<typeof GitRepositories.getCurrent>()
const mockExecute = jest.fn<typeof GitRepositoriesRequests.execute>()
const mockInvoke = jest.fn<typeof Rpc.invoke>()
const mockGitExec = jest.fn<typeof Git.exec>()

jest.unstable_mockModule('../src/parts/GitRepositories/GitRepositories.ts', () => ({ getCurrent: mockGetCurrent }))
jest.unstable_mockModule('../src/parts/GitRepositoriesRequests/GitRepositoriesRequests.ts', () => ({ execute: mockExecute }))
jest.unstable_mockModule('../src/parts/Rpc/Rpc.ts', () => ({ invoke: mockInvoke }))
jest.unstable_mockModule('../src/parts/Git/Git.ts', () => ({ exec: mockGitExec }))

const CommandStage = await import('../src/parts/CommandStage/CommandStage.ts')
const CommandAdd = await import('../src/parts/CommandAdd/CommandAdd.ts')
const GitRequests = await import('../src/parts/GitRequests/GitRequests.ts')

const repository = {
  gitPath: '/test/git',
  gitVersion: '2.39.2',
  path: '/test/folder',
  remoteWorkspaceUri: '/test/folder',
  workspaceUri: '/test/folder',
}

const status = (stdout: string): { readonly exitCode: number; readonly name: string; readonly stderr: string; readonly stdout: string } => ({
  exitCode: 0,
  name: 'getModifiedFiles',
  stderr: '',
  stdout,
})

beforeEach(() => {
  jest.resetAllMocks()
  mockGetCurrent.mockResolvedValue(repository)
  mockExecute.mockResolvedValue(undefined)
})

test.each([
  ['commandStage', CommandStage.commandStage, GitRequests.stageRootRelative],
  ['commandAdd', CommandAdd.commandAdd, GitRequests.add],
])('%s stages a file that is not in conflict without a dialog', async (_name, command, fn): Promise<void> => {
  mockGitExec.mockResolvedValue(status('?? new.txt'))
  await command('new.txt')
  expect(mockInvoke).not.toHaveBeenCalled()
  expect(mockExecute).toHaveBeenCalledTimes(1)
  expect(mockExecute.mock.calls[0][0].fn).toBe(fn)
})

test('commandStage keeps the working tree version of a deleted-by-them file when chosen', async (): Promise<void> => {
  mockGitExec.mockResolvedValue(status('UD measure.ts'))
  mockInvoke.mockResolvedValue(2)
  await CommandStage.commandStage('measure.ts')
  expect(mockInvoke).toHaveBeenCalledTimes(1)
  expect(mockExecute).toHaveBeenCalledWith({
    args: {
      cwd: '/test/folder',
      exec: expect.any(Function),
      file: 'measure.ts',
      gitPath: '/test/git',
    },
    fn: GitRequests.stageRootRelative,
    id: 'stage',
  })
})

test('commandStage removes a deleted-by-us file when Delete File is chosen', async (): Promise<void> => {
  mockGitExec.mockResolvedValue(status('DU measure.ts'))
  mockInvoke.mockResolvedValue(0)
  await CommandStage.commandStage('measure.ts')
  expect(mockExecute).toHaveBeenCalledWith({
    args: {
      cwd: '/test/folder',
      exec: expect.any(Function),
      file: 'measure.ts',
      gitPath: '/test/git',
    },
    fn: GitRequests.removeRootRelative,
    id: 'remove',
  })
})

test('commandAdd removes a deleted-by-them file when Delete File is chosen', async (): Promise<void> => {
  mockGitExec.mockResolvedValue(status('UD measure.ts'))
  mockInvoke.mockResolvedValue(0)
  await CommandAdd.commandAdd('measure.ts')
  expect(mockExecute.mock.calls[0][0].fn).toBe(GitRequests.removeRootRelative)
})

test.each([1, undefined])('commandStage does nothing when the dialog is cancelled (%s)', async (choice): Promise<void> => {
  mockGitExec.mockResolvedValue(status('UD measure.ts'))
  mockInvoke.mockResolvedValue(choice)
  await CommandStage.commandStage('measure.ts')
  expect(mockExecute).not.toHaveBeenCalled()
})
