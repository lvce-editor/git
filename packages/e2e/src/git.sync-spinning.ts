import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git.sync-spinning'

// Requires the integrated Git extension and status bar during a Git sync.
export const skip = true

export const test: Test = async ({ expect, FileSystem, Locator, Main, QuickPick, Settings, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await Workspace.setUri(tmpDir)
  const file = `${tmpDir}/test.txt`
  await FileSystem.writeFile(file, 'div')
  const gitPath = await FileSystem.createExecutableFrom('fixtures/git.sync-spinning/git.js')
  await Settings.update({ 'git.path': gitPath })
  await Main.openUri(file)
  await QuickPick.executeCommand('Git: Sync')
  const statusBarItemSyncIcon = Locator('.StatusBarItem[data-name="sync head"] .StatusBarIcon')
  await expect(statusBarItemSyncIcon).toBeVisible()
  await expect(statusBarItemSyncIcon).toHaveClass('StatusBarIcon AnimationSpin')
  await expect(statusBarItemSyncIcon).toHaveClass('StatusBarIcon')
}
