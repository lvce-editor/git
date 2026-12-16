import type { OutputChannel } from '@lvce-editor/api'
import { afterEach, expect, jest, test } from '@jest/globals'
import * as GitOutputChannel from '../src/parts/GitOutputChannel/GitOutputChannel.ts'
import * as Trace from '../src/parts/Trace/Trace.ts'

const createChannel = (appendLine: OutputChannel['appendLine']): OutputChannel => {
  return {
    append: jest.fn(async () => {}),
    appendLine,
    clear: jest.fn(async () => {}),
    getLogs: jest.fn(async () => ''),
    replace: jest.fn(async () => {}),
  }
}

afterEach(() => {
  GitOutputChannel.reset()
})

test('formats git invocations like the VS Code git output', () => {
  expect(Trace.formatInvocation(['status', '--porcelain'], 12.4, '')).toBe('> git status --porcelain [12ms]')
})

test('includes stderr of git invocations', () => {
  expect(Trace.formatInvocation(['pull'], 3, 'fatal: not a git repository\n')).toBe('> git pull [3ms]\nfatal: not a git repository')
})

test('creates the git output channel once', () => {
  const createOutputChannel = jest.fn((id: string) => createChannel(jest.fn(async () => {})))

  GitOutputChannel.initialize(createOutputChannel)
  GitOutputChannel.initialize(createOutputChannel)

  expect(createOutputChannel).toHaveBeenCalledTimes(1)
  expect(createOutputChannel).toHaveBeenCalledWith('git')
})

test('writes traced git invocations to the output channel', async () => {
  const appendLine = jest.fn<OutputChannel['appendLine']>(async () => {})
  GitOutputChannel.initialize(() => createChannel(appendLine))

  await Trace.trace(['fetch'], 5, '')

  expect(appendLine).toHaveBeenCalledWith('> git fetch [5ms]')
})

test('ignores traces before the output channel is created', async () => {
  await expect(Trace.trace(['fetch'], 5, '')).resolves.toBeUndefined()
})

test('output channel failures do not break git commands', async () => {
  GitOutputChannel.initialize(() =>
    createChannel(
      jest.fn<OutputChannel['appendLine']>(async () => {
        throw new Error('storage failed')
      }),
    ),
  )

  await expect(Trace.trace(['fetch'], 5, '')).resolves.toBeUndefined()
})
