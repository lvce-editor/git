import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git.show-output-focus'

// Requires an LVCE runtime whose Layout.openOutput focuses the selected output channel.
export const skip = 1

export const test: Test = async ({ Command, expect, FileSystem, Git, Locator, QuickPick, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await Workspace.setUri(tmpDir)
  await Git.init()
  await Command.execute('ExtensionHost.executeCommand', 'git.addAll')

  // act
  await QuickPick.open()
  await QuickPick.setValue('>show git output')
  await QuickPick.selectItem('Git: Show Git Output')

  // assert
  const select = Locator('[name="output"]')
  await expect(select).toHaveValue('git')
  const content = Locator('.OutputContent')
  await expect(content).toBeFocused()
}
