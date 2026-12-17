import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git-api-discard-deleted-file-confirm-restore'

export const test: Test = async ({ Command, Dialog, FileSystem, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const workspaceDir = `${tmpDir}/workspace`

  await Workspace.setUri(tmpDir)
  const fixtureUrl = import.meta.resolve('../fixtures/git-api-deleted-file')
  await Command.execute('ExtensionHost.executeCommand', 'git.loadFixture', fixtureUrl)
  await Workspace.setUri(workspaceDir)
  const prompts: unknown[] = []
  await Dialog.mockConfirm((message, options) => {
    prompts.push({ confirmMessage: (options as { readonly confirmMessage?: string } | undefined)?.confirmMessage, message })
    return true
  })

  // act
  await Command.execute('ExtensionHost.executeCommand', 'git.discard', 'deleted.txt')

  // assert
  const expected = [{ confirmMessage: 'Restore File', message: "Are you sure you want to restore 'deleted.txt'?" }]
  if (JSON.stringify(prompts) !== JSON.stringify(expected)) {
    throw new Error(`Unexpected restore confirmation: ${JSON.stringify(prompts)}`)
  }
  await FileSystem.shouldHaveFile(`${workspaceDir}/deleted.txt`, 'tracked content')
}
