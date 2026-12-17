import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git-api-discard-deleted-file-cancel-restore'

export const test: Test = async ({ Command, Dialog, FileSystem, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const workspaceDir = `${tmpDir}/workspace`

  await Workspace.setUri(tmpDir)
  const fixtureUrl = import.meta.resolve('../fixtures/git-api-deleted-file')
  await Command.execute('ExtensionHost.executeCommand', 'git.loadFixture', fixtureUrl)
  await Workspace.setUri(workspaceDir)
  const messages: string[] = []
  await Dialog.mockConfirm((message) => {
    messages.push(message)
    return false
  })

  // act
  await Command.execute('ExtensionHost.executeCommand', 'git.discard', 'deleted.txt')

  // assert
  if (JSON.stringify(messages) !== JSON.stringify(["Are you sure you want to restore 'deleted.txt'?"])) {
    throw new Error(`Unexpected restore confirmation: ${JSON.stringify(messages)}`)
  }
  const dirents = await FileSystem.readDir(workspaceDir)
  if (dirents.some((dirent) => dirent.name === 'deleted.txt')) {
    throw new Error('expected deleted.txt to stay deleted after cancelling the restore')
  }
}
