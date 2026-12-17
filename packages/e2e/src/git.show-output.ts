import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git.show-output'

export const test: Test = async ({ Command, expect, FileSystem, Git, Locator, QuickPick, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.writeFile(`${tmpDir}/file.txt`, 'content')
  await Workspace.setUri(tmpDir)
  await Git.init()
  await Command.execute('ExtensionHost.executeCommand', 'git.addAll')

  // act
  await QuickPick.open()
  await QuickPick.setValue('>show git output')
  await QuickPick.selectItem('Git: Show Git Output')

  // assert
  const select = Locator('[name="output"]')
  await expect(select).toBeVisible()
  await expect(select).toHaveValue('git')
  const content = Locator('.OutputContent')
  await expect(content).toContainText('> git add .')
}
