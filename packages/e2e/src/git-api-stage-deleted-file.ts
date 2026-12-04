import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git-api-stage-deleted-file'

export const test: Test = async ({ Command, FileSystem, Git, Settings, Workspace }) => {
  await Settings.update({ 'git.branchProtection': false })
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const workspaceDir = `${tmpDir}/workspace`
  const fileName = 'deleted.txt'

  await Workspace.setUri(tmpDir)
  const fixtureUrl = import.meta.resolve('../fixtures/git-api-deleted-file')
  await Command.execute('ExtensionHost.executeCommand', 'git.loadFixture', fixtureUrl)
  await Workspace.setUri(workspaceDir)

  await Git.stage(fileName)
  await Git.commit('delete file')

  const entries = await FileSystem.readDir(workspaceDir)
  if (entries.some((entry) => entry.name === fileName)) {
    throw new Error(`expected ${fileName} to remain deleted`)
  }
}
