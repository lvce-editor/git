import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git-api-checkout-restores-branch-content'

export const test: Test = async ({ Command, FileSystem, Git, Settings, Workspace }) => {
  await Settings.update({ 'git.branchProtection': false })
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const workspaceDir = `${tmpDir}/workspace`
  await Workspace.setUri(tmpDir)
  await Command.execute('ExtensionHost.executeCommand', 'git.loadFixture', import.meta.resolve('../fixtures/git-api-branch'))
  await Workspace.setUri(workspaceDir)
  await Git.branch('feature')
  await Git.checkout('feature')
  await FileSystem.writeFile(`${workspaceDir}/file.txt`, 'feature branch')
  await Git.add('file.txt')
  await Git.commit('feature content')

  await Git.checkout('main')

  await FileSystem.shouldHaveFile(`${workspaceDir}/file.txt`, 'main branch')
}
