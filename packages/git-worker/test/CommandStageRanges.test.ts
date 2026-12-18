/* eslint-disable jest/no-restricted-jest-methods */
import { jest } from '@jest/globals'
import type * as Git from '../src/parts/Git/Git.ts'
import type * as GitRepositories from '../src/parts/GitRepositories/GitRepositories.ts'
import type * as GitRepositoriesRequests from '../src/parts/GitRepositoriesRequests/GitRepositoriesRequests.ts'

const mockGetCurrent = jest.fn<typeof GitRepositories.getCurrent>()
const mockExecute = jest.fn<typeof GitRepositoriesRequests.execute>()
const mockGitExec = jest.fn<typeof Git.exec>()

jest.unstable_mockModule('../src/parts/GitRepositories/GitRepositories.ts', () => ({ getCurrent: mockGetCurrent }))
jest.unstable_mockModule('../src/parts/GitRepositoriesRequests/GitRepositoriesRequests.ts', () => ({ execute: mockExecute }))
jest.unstable_mockModule('../src/parts/Git/Git.ts', () => ({ exec: mockGitExec }))

const CommandStageRanges = await import('../src/parts/CommandStageRanges/CommandStageRanges.ts')
const GitRequests = await import('../src/parts/GitRequests/GitRequests.ts')

const repository = {
  gitPath: '/test/git',
  gitVersion: '2.39.2',
  path: '/test/folder',
  remoteWorkspaceUri: '/test/folder',
  workspaceUri: '/test/folder',
}

beforeEach(() => {
  jest.resetAllMocks()
  mockGetCurrent.mockResolvedValue(repository)
  mockExecute.mockResolvedValue(undefined)
})

test('commandStageRanges stages the given ranges of the file', async (): Promise<void> => {
  await CommandStageRanges.commandStageRanges('/test/folder/file.txt', [{ end: 2, start: 1 }])
  expect(mockExecute).toHaveBeenCalledTimes(1)
  expect(mockExecute).toHaveBeenCalledWith({
    args: {
      cwd: '/test/folder',
      exec: mockGitExec,
      file: '/test/folder/file.txt',
      gitPath: '/test/git',
      ranges: [{ end: 2, start: 1 }],
    },
    fn: GitRequests.stageRanges,
    id: 'stageRanges',
  })
})

test('commandStageRanges accepts an empty range for a deletion', async (): Promise<void> => {
  await CommandStageRanges.commandStageRanges('file.txt', [{ end: 3, start: 3 }])
  expect(mockExecute).toHaveBeenCalledTimes(1)
})

test.each([
  ['missing file', '', [{ end: 1, start: 0 }]],
  ['ranges not an array', 'file.txt', undefined],
  ['negative start', 'file.txt', [{ end: 1, start: -1 }]],
  ['end before start', 'file.txt', [{ end: 1, start: 2 }]],
  ['fractional line', 'file.txt', [{ end: 1.5, start: 0 }]],
])('commandStageRanges rejects invalid input: %s', async (_name: string, file: string, ranges: unknown): Promise<void> => {
  await expect(CommandStageRanges.commandStageRanges(file, ranges as readonly unknown[])).rejects.toThrow(TypeError)
  expect(mockExecute).not.toHaveBeenCalled()
})
