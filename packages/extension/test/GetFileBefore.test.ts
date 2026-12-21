/* eslint-disable jest/no-restricted-jest-methods */
import { beforeEach, expect, jest, test } from '@jest/globals'
import * as GitWorkerCommandType from '../src/parts/GitWorkerCommandType/GitWorkerCommandType.ts'

const invoke = jest.fn(async (..._args: readonly unknown[]) => 'contents')

jest.unstable_mockModule('../src/parts/GitWorker/GitWorker.ts', () => ({
  invoke,
}))

const GetFileBefore = await import('../src/parts/GetFileBefore/GetFileBefore.ts')

beforeEach(() => {
  invoke.mockClear()
})

test('getFileBefore reads the HEAD version without a ref', async () => {
  await expect(GetFileBefore.getFileBefore('src/a.ts')).resolves.toBe('contents')
  expect(invoke).toHaveBeenCalledWith(GitWorkerCommandType.GitGetFileBefore, { uri: 'src/a.ts' })
})

test('getFileBefore passes the requested version to the Git worker', async () => {
  await expect(GetFileBefore.getFileBefore('src/a.ts', 'INDEX')).resolves.toBe('contents')
  expect(invoke).toHaveBeenCalledWith(GitWorkerCommandType.GitGetFileBefore, { ref: 'INDEX', uri: 'src/a.ts' })
})
