/* eslint-disable jest/no-restricted-jest-methods */
import { beforeEach, expect, jest, test } from '@jest/globals'

const state: { invocations: unknown[][]; workspaceFolder: string } = { invocations: [], workspaceFolder: '' }
jest.unstable_mockModule('../src/parts/Rpc/Rpc.ts', () => ({
  invoke: async (method: string, ...args: readonly unknown[]): Promise<unknown> => {
    switch (method) {
      case 'Config.getWorkspaceFolder':
        return state.workspaceFolder
      case 'Main.openUri':
        state.invocations.push([method, ...args])
        return undefined
      default:
        throw new Error(`Unexpected RPC ${method}`)
    }
  },
}))
const { commandOpenFile } = await import('../src/parts/CommandOpenFile/CommandOpenFile.ts')

beforeEach(() => {
  state.invocations = []
  state.workspaceFolder = ''
})

test.each([
  ['file:///test/workspace', 'conflict.txt', 'file:///test/workspace/conflict.txt'],
  ['file:///test/workspace/', 'src/a b#1.txt', 'file:///test/workspace/src/a%20b%231.txt'],
  ['/test/workspace', 'src/conflict.txt', 'file:///test/workspace/src/conflict.txt'],
  ['C:\\test\\workspace', 'src\\conflict.txt', 'file:///C:/test/workspace/src/conflict.txt'],
  ['remote-ssh://host/test/workspace', 'conflict.txt', 'remote-ssh://host/test/workspace/conflict.txt'],
])('opens relative file in workspace %s', async (workspaceFolder, file, expected) => {
  state.workspaceFolder = workspaceFolder
  await commandOpenFile(file)
  expect(state.invocations).toStrictEqual([['Main.openUri', expected]])
})

test('opens absolute uri unchanged', async () => {
  await commandOpenFile('file:///test/workspace/conflict.txt')
  expect(state.invocations).toStrictEqual([['Main.openUri', 'file:///test/workspace/conflict.txt']])
})

test('throws when no workspace folder is open', async () => {
  await expect(commandOpenFile('conflict.txt')).rejects.toThrow('no workspace folder is open')
  expect(state.invocations).toStrictEqual([])
})
