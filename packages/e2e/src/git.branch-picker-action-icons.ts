import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git.branch-picker-action-icons'

export const test: Test = async ({ Command, expect, FileSystem, Locator, QuickPick, SideBar, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const workspaceDir = `${tmpDir}/workspace`
  await Workspace.setUri(tmpDir)
  const fixtureUrl = import.meta.resolve('../fixtures/git-api-checkout')
  await Command.execute('ExtensionHost.executeCommand', 'git.loadFixture', fixtureUrl)
  await Workspace.setUri(workspaceDir)
  await SideBar.open('Source Control')

  // act
  const branchPickerPromise = Command.execute('StatusBar.handleClick', 'git.showBranchPicker')

  // assert
  const quickPickItems = Locator('#QuickPick .QuickPickItem')
  const createBranchItem = quickPickItems.nth(0)
  const createBranchFromItem = quickPickItems.nth(1)
  await expect(createBranchItem).toContainText('Create new branch...')
  await expect(createBranchFromItem).toContainText('Create new branch from...')
  const createBranchIcon = quickPickItems.nth(0).locator('.MaskIconAdd')
  const createBranchFromIcon = quickPickItems.nth(1).locator('.MaskIconAdd')
  await expect(createBranchIcon).toBeVisible()
  await expect(createBranchFromIcon).toBeVisible()
  await QuickPick.selectItem('main')
  await branchPickerPromise
  const quickPick = Locator('#QuickPick')
  await expect(quickPick).toBeHidden()
}
