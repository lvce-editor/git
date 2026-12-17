import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git-api-merge-conflict-open-file'

export const test: Test = async ({ expect, FileSystem, Git, Locator, Settings, SourceControl, Workspace }) => {
  await Settings.update({ 'git.branchProtection': false })
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const fileName = 'conflict.txt'
  await Workspace.setUri(tmpDir)
  await Git.init({ initialBranch: 'main' })
  await Git.setConfig('user.name', 'Test User')
  await Git.setConfig('user.email', 'test@example.com')
  await FileSystem.writeFile(`${tmpDir}/${fileName}`, 'base\n')
  await Git.addAll()
  await Git.commit('base')
  await Git.branch('feature')
  await Git.checkout('feature')
  await FileSystem.writeFile(`${tmpDir}/${fileName}`, 'feature\n')
  await Git.addAll()
  await Git.commit('feature changes')
  await Git.checkout('main')
  await FileSystem.writeFile(`${tmpDir}/${fileName}`, 'main\n')
  await Git.addAll()
  await Git.commit('main changes')

  let mergeFailed = false
  try {
    await Git.merge('feature')
  } catch {
    mergeFailed = true
  }
  if (!mergeFailed) {
    throw new Error('expected merge to fail with conflicts')
  }

  await SourceControl.show()

  const treeItems = Locator('.SourceControlItems .TreeItem')
  const mergeGroup = treeItems.nth(0)
  const conflictFile = treeItems.nth(1)
  await expect(mergeGroup).toHaveText('Merge Changes1')
  await expect(conflictFile).toHaveText(fileName)
  const openFileButton = conflictFile.locator('.SourceControlButton[aria-label="Open File"][title="Open File"]')
  const stageFileButton = conflictFile.locator('.SourceControlButton[aria-label="Stage File"][title="Stage File"]')
  await expect(openFileButton).toHaveCount(1)
  await expect(stageFileButton).toHaveCount(1)

  await SourceControl.handleClickSourceControlButtons(1, 'Open File')

  const editor = Locator('.Editor')
  await expect(editor).toBeVisible()
  await expect(editor).toContainText('<<<<<<< HEAD')
  await expect(editor).toContainText('>>>>>>> feature')
}
