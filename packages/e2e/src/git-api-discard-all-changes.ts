import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git-api-discard-all-changes'

// Requires the integrated Git extension and a local repository fixture for this command.
export const skip = 1

export const test: Test = async ({ Command, FileSystem, Git, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const workspaceDir = `${tmpDir}/workspace`

  await Workspace.setUri(tmpDir)
  const fixtureUrl = import.meta.resolve('../fixtures/git-api-discard-all-changes')
  await Command.execute('ExtensionHost.executeCommand', 'git.loadFixture', fixtureUrl)
  await Workspace.setUri(workspaceDir)

  // act
  if ('discardAllChanges' in Git && typeof Git.discardAllChanges === 'function') {
    await Git.discardAllChanges()
  } else {
    await Command.execute('ExtensionHost.executeCommand', 'git.cleanAll')
  }

  // assert
  await FileSystem.shouldHaveFile(`${workspaceDir}/file.txt`, 'initial content')
  const dirents = await FileSystem.readDir(workspaceDir)
  if (dirents.some((dirent) => dirent.name === 'created.txt')) {
    throw new Error('expected created.txt to be deleted after discarding all changes')
  }
}
