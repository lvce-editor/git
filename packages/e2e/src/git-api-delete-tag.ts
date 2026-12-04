import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git-api-delete-tag'

// Requires the integrated Git extension and a local repository fixture for this command.
export const skip = 1

export const test: Test = async ({ Command, FileSystem, Git, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const workspaceDir = `${tmpDir}/workspace`
  const tagName = 'v0.1'

  await Workspace.setUri(tmpDir)
  const fixtureUrl = import.meta.resolve('../fixtures/git-api-delete-tag')
  await Command.execute('ExtensionHost.executeCommand', 'git.loadFixture', fixtureUrl)
  await Workspace.setUri(workspaceDir)

  // act
  await Command.execute('ExtensionHost.executeCommand', 'git.deleteTag', tagName)

  // assert
  try {
    await FileSystem.readFile(`${workspaceDir}/.git/refs/tags/${tagName}`)
    throw new Error(`expected tag ${tagName} to be deleted`)
  } catch {
    // expected: reading the deleted tag ref should fail
  }
  await Git.shouldHaveInvocations([
    {
      command: ['git', 'tag', '-d', tagName],
      cwd: decodeURIComponent(new URL(workspaceDir).pathname).replace(/^\/(?=[A-Za-z]:)/, ''),
    },
  ])
}
