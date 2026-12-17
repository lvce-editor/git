import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git.branch-picker-remote-icon'

export const test: Test = async ({ Command, expect, FileSystem, Locator, QuickPick, SideBar, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const workspaceDir = `${tmpDir}/workspace`
  await Workspace.setUri(tmpDir)
  const fixtureUrl = import.meta.resolve('../fixtures/git-status-bar-sync')
  await Command.execute('ExtensionHost.executeCommand', 'git.loadFixture', fixtureUrl)
  await Workspace.setUri(workspaceDir)
  await SideBar.open('Source Control')

  // act
  const branchPickerPromise = Command.execute('StatusBar.handleClick', 'git.showBranchPicker')

  // assert
  const remoteMainItem = Locator('#QuickPick .QuickPickItem').nth(3)
  const cloudIcon = remoteMainItem.locator('.MaskIconCloud')
  await expect(remoteMainItem).toContainText('origin/main')
  await expect(cloudIcon).toBeVisible()
  await QuickPick.selectItem('main')
  await branchPickerPromise
  const quickPick = Locator('#QuickPick')
  await expect(quickPick).toBeHidden()
}
