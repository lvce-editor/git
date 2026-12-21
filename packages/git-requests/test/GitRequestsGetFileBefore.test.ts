import { expect, jest, test } from '@jest/globals'
import type { GitExec } from '../src/parts/Types/Types.js'
import * as GitRequestsGetFileBefore from '../src/parts/GitRequestsGetFileBefore/GitRequestGetFileBefore.js'

const createRequest = (exec: GitExec): Promise<string> =>
  GitRequestsGetFileBefore.getFileBefore({
    exec,
    gitPath: '/usr/bin/git',
    repositoryPath: '/repo',
    uri: 'file.txt',
  })

test('getFileBefore returns tracked file contents', async () => {
  const exec: GitExec = jest.fn(async () => ({ stderr: '', stdout: 'tracked contents' }))

  await expect(createRequest(exec)).resolves.toBe('tracked contents')
  expect(exec).toHaveBeenCalledWith({
    args: ['show', 'HEAD:file.txt'],
    cwd: '/repo',
    gitPath: '/usr/bin/git',
    name: 'getFileBefore',
    stripFinalNewline: false,
  })
})

test('getFileBefore reads the staged version for the INDEX ref', async () => {
  const exec: GitExec = jest.fn(async () => ({ stderr: '', stdout: 'staged contents\n' }))

  await expect(
    GitRequestsGetFileBefore.getFileBefore({
      exec,
      gitPath: '/usr/bin/git',
      ref: 'INDEX',
      repositoryPath: '/repo',
      uri: 'src/file.txt',
    }),
  ).resolves.toBe('staged contents\n')
  expect(exec).toHaveBeenCalledWith({
    args: ['show', ':src/file.txt'],
    cwd: '/repo',
    gitPath: '/usr/bin/git',
    name: 'getFileBefore',
    stripFinalNewline: false,
  })
})

test('getFileBefore reads the HEAD version for the HEAD ref', async () => {
  const exec: GitExec = jest.fn(async () => ({ stderr: '', stdout: 'committed contents' }))

  await GitRequestsGetFileBefore.getFileBefore({ exec, gitPath: '/usr/bin/git', ref: 'HEAD', repositoryPath: '/repo', uri: 'file.txt' })

  expect(exec).toHaveBeenCalledWith(expect.objectContaining({ args: ['show', 'HEAD:file.txt'] }))
})

test.each([
  `fatal: path 'file.txt' exists on disk, but not in the index`,
  `fatal: path 'file.txt' does not exist (neither on disk nor in the index)`,
  `fatal: path 'file.txt' exists on disk, but not in the index\n`,
])('getFileBefore returns empty contents when the path is absent from the index: %j', async (stderr) => {
  const exec: GitExec = jest.fn(async () => {
    throw Object.assign(new Error(stderr), { stderr })
  })
  const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

  try {
    await expect(
      GitRequestsGetFileBefore.getFileBefore({ exec, gitPath: '/usr/bin/git', ref: 'INDEX', repositoryPath: '/repo', uri: 'file.txt' }),
    ).resolves.toBe('')
    expect(errorSpy).not.toHaveBeenCalled()
  } finally {
    errorSpy.mockRestore()
  }
})

test.each(['line 1\nline 2\n', 'line 1\nline 2', '\n', ''])('getFileBefore preserves the final newline state: %j', async (stdout) => {
  const exec: GitExec = jest.fn(async () => ({ stderr: '', stdout }))

  await expect(createRequest(exec)).resolves.toBe(stdout)
})

test.each([
  `fatal: path 'file.txt' exists on disk, but not in 'HEAD'.`,
  `fatal: path 'file.txt' does not exist in 'HEAD'.`,
  `fatal: path 'file.txt' exists on disk, but not in 'HEAD'`,
  `fatal: path 'file.txt' does not exist in 'HEAD'`,
  `fatal: path 'file.txt' exists on disk, but not in 'HEAD'\n`,
  `fatal: path 'file.txt' does not exist in 'HEAD'\n`,
])('getFileBefore returns empty contents when the path is absent from HEAD and not renamed: %s', async (stderr) => {
  const exec = jest.fn<GitExec>(async ({ args }) => {
    if (args[0] === 'status') {
      return { stderr: '', stdout: 'A  file.txt' }
    }
    throw Object.assign(new Error(stderr), { stderr })
  })
  const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

  try {
    await expect(createRequest(exec)).resolves.toBe('')
    expect(errorSpy).not.toHaveBeenCalled()
    expect(exec).toHaveBeenCalledTimes(2)
  } finally {
    errorSpy.mockRestore()
  }
})

const missingInHead = (path: string): Error => {
  const stderr = `fatal: path '${path}' exists on disk, but not in 'HEAD'.\n`
  return Object.assign(new Error(stderr), { stderr })
}

const createRenameExec = (status: string, contents: Readonly<Record<string, string>>): GitExec => {
  return jest.fn<GitExec>(async ({ args }) => {
    if (args[0] === 'status') {
      return { stderr: '', stdout: status }
    }
    const objectName = args[1]
    if (objectName in contents) {
      return { stderr: '', stdout: contents[objectName] }
    }
    throw missingInHead(objectName.slice('HEAD:'.length))
  })
}

test.each(['R  old.txt -> file.txt', 'RM old.txt -> file.txt', 'M  other.txt\nRD old.txt -> file.txt'])(
  'getFileBefore reads the original path of a staged rename from HEAD: %j',
  async (status) => {
    const exec = createRenameExec(status, { 'HEAD:old.txt': 'old contents\n' })

    await expect(createRequest(exec)).resolves.toBe('old contents\n')
    expect(exec).toHaveBeenNthCalledWith(1, expect.objectContaining({ args: ['show', 'HEAD:file.txt'] }))
    expect(exec).toHaveBeenNthCalledWith(2, {
      args: ['status', '--porcelain', '--untracked-files=no'],
      cwd: '/repo',
      gitPath: '/usr/bin/git',
      name: 'getFileBefore',
    })
    expect(exec).toHaveBeenNthCalledWith(3, {
      args: ['show', 'HEAD:old.txt'],
      cwd: '/repo',
      gitPath: '/usr/bin/git',
      name: 'getFileBefore',
      stripFinalNewline: false,
    })
  },
)

test('getFileBefore reads the original path of a renamed file with quoted paths', async () => {
  const exec = createRenameExec('R  "old name.txt" -> "src/new name.txt"', { 'HEAD:old name.txt': 'old contents' })

  await expect(
    GitRequestsGetFileBefore.getFileBefore({ exec, gitPath: '/usr/bin/git', repositoryPath: '/repo', uri: 'src/new name.txt' }),
  ).resolves.toBe('old contents')
})

test('getFileBefore does not use the original path of another renamed file', async () => {
  const exec = createRenameExec('R  old.txt -> other.txt', { 'HEAD:old.txt': 'old contents' })

  await expect(createRequest(exec)).resolves.toBe('')
  expect(exec).toHaveBeenCalledTimes(2)
})

test('getFileBefore reads the new path of a staged rename from the index for the INDEX ref', async () => {
  const exec: GitExec = jest.fn(async () => ({ stderr: '', stdout: 'staged contents' }))

  await expect(
    GitRequestsGetFileBefore.getFileBefore({ exec, gitPath: '/usr/bin/git', ref: 'INDEX', repositoryPath: '/repo', uri: 'file.txt' }),
  ).resolves.toBe('staged contents')
  expect(exec).toHaveBeenCalledTimes(1)
  expect(exec).toHaveBeenCalledWith(expect.objectContaining({ args: ['show', ':file.txt'] }))
})

test('getFileBefore logs errors while reading the original path of a renamed file', async () => {
  const error = Object.assign(new Error('fatal: not a git repository'), { stderr: 'fatal: not a git repository' })
  const exec = jest.fn<GitExec>(async ({ args }) => {
    if (args[0] === 'status') {
      throw error
    }
    throw missingInHead('file.txt')
  })
  const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

  try {
    await expect(createRequest(exec)).resolves.toBe('')
    expect(errorSpy).toHaveBeenCalledWith(error)
  } finally {
    errorSpy.mockRestore()
  }
})

test.each([`fatal: invalid object name 'HEAD'.`, `fatal: invalid object name 'HEAD'.\n`])(
  'getFileBefore returns empty contents when HEAD is missing: %j',
  async (stderr) => {
    const exec: GitExec = jest.fn(async () => {
      throw Object.assign(new Error(stderr), { stderr })
    })
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

    try {
      await expect(createRequest(exec)).resolves.toBe('')
      expect(errorSpy).not.toHaveBeenCalled()
    } finally {
      errorSpy.mockRestore()
    }
  },
)

test('getFileBefore logs unrelated Git errors', async () => {
  const error = Object.assign(new Error('fatal: unable to read tree'), { stderr: 'fatal: unable to read tree' })
  const exec: GitExec = jest.fn(async () => {
    throw error
  })
  const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

  try {
    await expect(createRequest(exec)).resolves.toBe('')
    expect(errorSpy).toHaveBeenCalledWith(error)
  } finally {
    errorSpy.mockRestore()
  }
})
