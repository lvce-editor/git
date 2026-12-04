import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git.quick-pick-select-branch'

// The branch picker assertion requires the status bar click currently disabled in this fixture.
export const skip = 1

export const test: Test = async ({ Command, expect, FileSystem, Locator, SideBar, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const workspaceDir = `${tmpDir}/workspace`
  await Workspace.setUri(tmpDir)
  const fixtureUrl = import.meta.resolve('../fixtures/git-api-checkout')
  await Command.execute('ExtensionHost.executeCommand', 'git.loadFixture', fixtureUrl)
  await Workspace.setUri(workspaceDir)
  await SideBar.open('Source Control')

  // act
  // const branchStatusBarItem = Locator('.StatusBarItem[data-name="git.showBranchPicker"]')
  // await branchStatusBarItem.click()

  // assert
  const mainBranchItem = Locator('#QuickPick .QuickPickItem', { hasText: 'main' })
  const featureBranchItem = Locator('#QuickPick .QuickPickItem', { hasText: 'feature' })
  await expect(mainBranchItem).toBeVisible()
  await expect(featureBranchItem).toBeVisible()
}
