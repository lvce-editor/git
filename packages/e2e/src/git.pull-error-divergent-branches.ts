import type { Test } from '@lvce-editor/test-with-playwright'

// Requires the integrated Git extension and the command failure fixture for this dialog.
export const skip = true

export const name = 'git.pull-error-divergent-branches'

export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, QuickPick, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await using _extension = await Extension.addWebExtension('../fixtures/mock-git-exec')
  await Workspace.setUri(tmpDir)
  await Command.execute('mock-exec.setup', 'pull-error-divergent-branches')

  // act
  await QuickPick.executeCommand('Git: Pull')

  // assert
  const dialogErrorMessage = Locator('#DialogBodyErrorMessage')
  await expect(dialogErrorMessage).toBeVisible()
  // TODO error message could be improved, vscode has very good/short git error messages
  await expect(dialogErrorMessage).toHaveText('Error: Git: hint: You have divergent branches and need to specify how to reconcile them.')
}
