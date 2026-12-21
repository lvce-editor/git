import { expect, test } from '@jest/globals'
import { getParentPath, isPossiblyInGitRepository } from '../src/parts/IsPossiblyInGitRepository/IsPossiblyInGitRepository.ts'

const createExists = (existing: readonly string[]) => {
  const checked: string[] = []
  const exists = async (uri: string): Promise<boolean> => {
    checked.push(uri)
    return existing.includes(uri)
  }
  return { checked, exists }
}

test('getParentPath', () => {
  expect(getParentPath('/home/user/project')).toBe('/home/user')
  expect(getParentPath('/home')).toBe('/')
  expect(getParentPath('/')).toBe('/')
  expect(getParentPath('/C:/Users')).toBe('/C:/')
  expect(getParentPath('/C:/')).toBe('/C:/')
})

test('a workspace with a .git entry is a possible repository', async () => {
  const { checked, exists } = createExists(['file:///home/user/project/.git'])
  expect(await isPossiblyInGitRepository('file:///home/user/project', exists)).toBe(true)
  expect(checked).toStrictEqual(['file:///home/user/project/.git'])
})

test('a .git entry in a parent folder makes a subfolder a possible repository', async () => {
  const { checked, exists } = createExists(['file:///home/user/.git'])
  expect(await isPossiblyInGitRepository('file:///home/user/project/', exists)).toBe(true)
  expect(checked).toStrictEqual(['file:///home/user/project/.git', 'file:///home/user/.git'])
})

test('a folder without .git entries up to the root is not in a repository', async () => {
  const { checked, exists } = createExists([])
  expect(await isPossiblyInGitRepository('file:///tmp/workspace', exists)).toBe(false)
  expect(checked).toStrictEqual(['file:///tmp/workspace/.git', 'file:///tmp/.git', 'file:///.git'])
})

test('windows drive roots end the search', async () => {
  const { checked, exists } = createExists([])
  expect(await isPossiblyInGitRepository('file:///C:/work', exists)).toBe(false)
  expect(checked).toStrictEqual(['file:///C:/work/.git', 'file:///C:/.git'])
})

test('other schemes, unknown workspaces and failed checks count as possible repositories', async () => {
  const { checked, exists } = createExists([])
  expect(await isPossiblyInGitRepository('memfs:///workspace', exists)).toBe(true)
  expect(await isPossiblyInGitRepository('remote-ssh://host/work', exists)).toBe(true)
  expect(await isPossiblyInGitRepository('relative/path', exists)).toBe(true)
  expect(checked).toStrictEqual([])
  const failing = async (): Promise<boolean> => {
    throw new Error('no file system')
  }
  expect(await isPossiblyInGitRepository('file:///tmp/workspace', failing)).toBe(true)
})

test('without a workspace there is no repository', async () => {
  const { exists } = createExists([])
  expect(await isPossiblyInGitRepository('', exists)).toBe(false)
  expect(await isPossiblyInGitRepository(undefined, exists)).toBe(false)
})
