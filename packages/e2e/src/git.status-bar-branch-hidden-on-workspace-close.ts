import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git.status-bar-branch-hidden-on-workspace-close'
// Requires the integrated Git extension and its workspace-driven status bar entries.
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

  const statusBarItemBranch = Locator('.StatusBarItem[data-name="git.selectBranch"]')
  await expect(statusBarItemBranch).toBeVisible()

  // act
  await Workspace.close()

  // assert
  await expect(statusBarItemBranch).toBeHidden()
}
