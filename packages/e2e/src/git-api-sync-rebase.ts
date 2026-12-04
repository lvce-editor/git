import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git-api-sync-rebase'

// Requires the integrated Git extension and a local repository fixture for this command.
export const skip = 1

export const test: Test = async ({ Command, FileSystem, Git, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const workspaceDir = `${tmpDir}/workspace`
  const verifyDir = `${tmpDir}/verify`

  await Workspace.setUri(tmpDir)
  const fixtureUrl = import.meta.resolve('../fixtures/git-api-sync-rebase')
  await Command.execute('ExtensionHost.executeCommand', 'git.loadFixture', fixtureUrl)
  await Workspace.setUri(workspaceDir)

  // act
  await Command.execute('ExtensionHost.executeCommand', 'git.syncRebase')

  // assert
  await FileSystem.shouldHaveFile(`${workspaceDir}/remote-file.txt`, 'remote change')
  await FileSystem.shouldHaveFile(`${workspaceDir}/local-file.txt`, 'local change')

  await Workspace.setUri(tmpDir)
  const verifyFixtureUrl = import.meta.resolve('../fixtures/git-api-sync-rebase-verify')
  await Command.execute('ExtensionHost.executeCommand', 'git.loadFixture', verifyFixtureUrl)
  await FileSystem.shouldHaveFile(`${verifyDir}/remote-file.txt`, 'remote change')
  await FileSystem.shouldHaveFile(`${verifyDir}/local-file.txt`, 'local change')

  await Git.shouldHaveInvocations([
    {
      command: ['git', 'pull', '--rebase'],
      cwd: decodeURIComponent(new URL(workspaceDir).pathname).replace(/^\/(?=[A-Za-z]:)/, ''),
    },
    {
      command: ['git', 'push'],
      cwd: decodeURIComponent(new URL(workspaceDir).pathname).replace(/^\/(?=[A-Za-z]:)/, ''),
    },
  ])
}
