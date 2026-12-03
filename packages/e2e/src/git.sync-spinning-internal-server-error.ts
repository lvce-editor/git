import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git.sync-spinning-internal-server-error'

// Requires the integrated Git extension and status bar during a Git sync.
export const skip = true

export const test: Test = async ({ expect, FileSystem, Locator, Main, QuickPick, Settings, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await Workspace.setUri(tmpDir)
  const file = `${tmpDir}/test.txt`
  await FileSystem.writeFile(file, 'div')
  const gitPath = await FileSystem.createExecutableFrom('fixtures/git.sync-spinning-internal-server-error/git.js')
  await Settings.update({ 'git.path': gitPath })
  await Main.openUri(file)
  await QuickPick.executeCommand('Git: Sync')
  const dialogErrorMessage = Locator('#DialogBodyErrorMessage')
  await expect(dialogErrorMessage).toBeVisible()
  await expect(dialogErrorMessage).toHaveText('Error: Git: remote: Internal Server Error')
}
