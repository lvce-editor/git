import type { Test } from '@lvce-editor/test-with-playwright'

// Requires the integrated Git extension and the command failure fixture for this dialog.
export const skip = true

export const name = 'git.pull-error-connection-timed-out'

export const test: Test = async ({ expect, FileSystem, Locator, QuickPick, Settings, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await Workspace.setUri(tmpDir)
  const gitPath = await FileSystem.createExecutableFrom(`fixtures/git.pull-error-connection-timed-out/git.js`)
  await Settings.update({
    'git.path': gitPath,
  })

  // act
  await QuickPick.executeCommand('Git: Pull')

  // assert
  const dialogErrorMessage = Locator('#DialogBodyErrorMessage')
  await expect(dialogErrorMessage).toBeVisible()
  // TODO error message could be improved, should include full git error message
  await expect(dialogErrorMessage).toHaveText('Error: Git: ssh: connect to host github.com port 22: Connection timed out')
}
