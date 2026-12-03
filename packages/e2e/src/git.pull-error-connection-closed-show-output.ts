import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git.pull-error-connection-closed-show-output'

// Requires the integrated Git extension and the command failure fixture for this dialog.
export const skip = true

const trimLines = (string: string): string => {
  return string.replaceAll('\n', '')
}

export const test: Test = async ({ Command, expect, FileSystem, Locator, QuickPick, Settings, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await Workspace.setUri(tmpDir)
  const gitPath = await FileSystem.createExecutableFrom(`fixtures/git.pull-error-connection-closed-show-output/git.js`)
  await Settings.update({
    'git.path': gitPath,
  })

  // act
  await QuickPick.executeCommand('Git: Pull')

  // assert
  const dialogErrorMessage = Locator('#DialogBodyErrorMessage')
  await expect(dialogErrorMessage).toBeVisible()
  // TODO error message could be improved, should include full git error message
  await expect(dialogErrorMessage).toHaveText('Error: Git: Connection closed by 0.0.0.0 port 22')

  // act
  const buttonShowCommandOutput = Locator('dialog button', { hasText: 'Show Command Output' })
  await expect(buttonShowCommandOutput).toBeVisible()
  await Command.execute('Dialog.handleClick', 0)

  // assert
  const editor = Locator('.Editor')
  await expect(editor).toHaveText(
    trimLines(`Connection closed by 0.0.0.0 port 22
fatal: Could not read from remote repository.

Please make sure you have the correct access rights
and the repository exists.`),
  )
}
