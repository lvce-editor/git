import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git-api-unstage-deleted-file'

export const test: Test = async ({ Command, FileSystem, Git, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const workspaceDir = `${tmpDir}/workspace`
  await Workspace.setUri(tmpDir)
  await Command.execute('ExtensionHost.executeCommand', 'git.loadFixture', import.meta.resolve('../fixtures/git-api-deleted-file'))
  await Workspace.setUri(workspaceDir)
  await Git.stage('deleted.txt')

  await Git.unstage('deleted.txt')

  const index = await FileSystem.readFile(`${workspaceDir}/.git/index`)
  if (!index.includes('deleted.txt')) {
    throw new Error('expected unstage to restore the deleted file to the index')
  }
}
