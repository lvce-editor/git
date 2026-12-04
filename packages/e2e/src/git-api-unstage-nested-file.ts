import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git-api-unstage-nested-file'

export const test: Test = async ({ FileSystem, Git, Settings, Workspace }) => {
  await Settings.update({ 'git.branchProtection': false })
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const folderName = 'nested'
  const fileName = `${folderName}/new.txt`

  await Workspace.setUri(tmpDir)
  await Git.init()
  await Git.setConfig('user.name', 'Test User')
  await Git.setConfig('user.email', 'test@example.com')
  await FileSystem.writeFile(`${tmpDir}/tracked.txt`, 'tracked')
  await Git.add('tracked.txt')
  await Git.commit('initial')
  await FileSystem.mkdir(`${tmpDir}/${folderName}`)
  await FileSystem.writeFile(`${tmpDir}/${fileName}`, 'new')
  await Git.add(fileName)

  await Git.unstage(fileName)

  const indexContent = await FileSystem.readFile(`${tmpDir}/.git/index`)
  if (indexContent.includes('new.txt')) {
    throw new Error(`expected ${fileName} to be removed from git index`)
  }
}
