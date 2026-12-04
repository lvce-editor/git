import { test, expect } from '@jest/globals'
import { registerCommand } from '../src/GitCommands/GitCommands.ts'
import { exec } from '../src/GitWebExec/GitWebExec.ts'
import { registerMockRpc } from '../src/RegisterMockRpc/RegisterMockRpc.ts'
import { handleVersion } from '../src/VersionCommand/VersionCommand.ts'

// Register commands for testing
registerCommand('--version', handleVersion)

test('exec with valid git command', async (): Promise<void> => {
  const mockRpc = registerMockRpc({
    'FileSystem.exists'(path: string) {
      return false // No git config exists
    },
  })

  const result = await exec('git', ['--version'], { cwd: 'web://test' })

  expect(result).toEqual({
    exitCode: 0,
    stderr: '',
    stdout: 'git version 2.34.1 (web-emulated)',
  })

  // --version command doesn't make any RPC calls
  expect(mockRpc.invocations).toEqual([])
})

test('exec with invalid gitPath throws error', async (): Promise<void> => {
  await expect(exec(null as unknown as Parameters<typeof exec>[0], ['--version'], { cwd: 'web://test' })).rejects.toThrow('gitPath must be of type string, was null')
})

test('exec with invalid args throws error', async (): Promise<void> => {
  await expect(exec('git', null as unknown as Parameters<typeof exec>[1], { cwd: 'web://test' })).rejects.toThrow('args must be an array, was null')
})

test('exec with invalid options throws error', async (): Promise<void> => {
  await expect(exec('git', ['--version'], null as unknown as Parameters<typeof exec>[2])).rejects.toThrow('options must be an object, was null')
})

test.skip('exec with invalid cwd throws error', async (): Promise<void> => {
  await expect(exec('git', ['--version'], { cwd: null as unknown as string })).rejects.toThrow('cwd must be of type string, was null')
})

test('exec with unknown command throws error', async (): Promise<void> => {
  const mockRpc = registerMockRpc({
    'FileSystem.exists'(path: string) {
      return false // No git config exists
    },
  })

  await expect(exec('git', ['unknown-command'], { cwd: 'web://test' })).rejects.toThrow(
    "git: 'unknown-command' is not a git command. See 'git --help'.",
  )

  // Unknown commands don't make any RPC calls
  expect(mockRpc.invocations).toEqual([])
})

test('exec with empty args throws error', async (): Promise<void> => {
  const mockRpc = registerMockRpc({
    'FileSystem.exists'(path: string) {
      return false // No git config exists
    },
  })

  await expect(exec('git', [], { cwd: 'web://test' })).rejects.toThrow('usage: git')

  // Empty args don't make any RPC calls
  expect(mockRpc.invocations).toEqual([])
})
