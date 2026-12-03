import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git-api-commit-staged-rename'

export const test: Test = async ({ Command, FileSystem, Git, Settings, Workspace }) => {
  type GitCommit = {
    readonly message: string
  }
  await Settings.update({ 'git.branchProtection': false })
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const workspaceDir = `${tmpDir}/workspace`
  await Workspace.setUri(tmpDir)
  await Command.execute('ExtensionHost.executeCommand', 'git.loadFixture', import.meta.resolve('../fixtures/git-api-branch'))
  await Workspace.setUri(workspaceDir)
  await FileSystem.rename(`${workspaceDir}/file.txt`, `${workspaceDir}/renamed.txt`)
  await Command.execute('ExtensionHost.executeCommand', 'git.stageAll')

  await Command.execute('ExtensionHost.executeCommand', 'git.commitStaged', 'rename file')

  const commits = (await Command.execute('ExtensionHost.executeCommand', 'git.getCommits')) as readonly GitCommit[]
  if (commits[0]?.message !== 'rename file') {
    throw new Error(`expected rename commit, got ${JSON.stringify(commits)}`)
  }
  await FileSystem.shouldHaveFile(`${workspaceDir}/renamed.txt`, 'main branch')
  const index = await FileSystem.readFile(`${workspaceDir}/.git/index`)
  if (index.includes('file.txt') || !index.includes('renamed.txt')) {
    throw new Error('expected only renamed path in committed index')
  }
}
