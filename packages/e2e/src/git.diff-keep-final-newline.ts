import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git.diff-keep-final-newline'

export const test: Test = async ({ Command, expect, FileSystem, Locator, SideBar, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const workspaceDir = `${tmpDir}/workspace`
  await Workspace.setUri(tmpDir)
  await Command.execute('ExtensionHost.executeCommand', 'git.loadFixture', import.meta.resolve('../fixtures/git.diff-keep-final-newline'))
  await FileSystem.writeFile(`${workspaceDir}/file.txt`, 'a\nb\nc\n')
  await Workspace.setUri(workspaceDir)
  await SideBar.open('Source Control')

  // act
  const file = Locator('.SourceControlItems .TreeItem').nth(1)
  await expect(file).toHaveText('file.txt')
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Open the HEAD diff through the real Source Control row click.
  await file.click()

  // assert
  const inlineDeletedRows = Locator('.InlineDiffEditor .EditorRow.Deletion')
  const inlineInsertedRows = Locator('.InlineDiffEditor .EditorRow.Insertion')
  const inlineDiffEditor = Locator('.InlineDiffEditor')
  await expect(inlineDiffEditor).toBeVisible()
  await expect(inlineInsertedRows).toHaveCount(1)
  await expect(inlineInsertedRows).toContainText('c')
  await expect(inlineDeletedRows).toHaveCount(0)

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this diff view command
  await Command.execute('DiffView.toggleDiffMode')
  const deletedRows = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  const insertedRows = Locator('.DiffEditorContentRight .EditorRow.Insertion')
  const sideBySideContent = Locator('.DiffEditorContentRight')
  await expect(sideBySideContent).toBeVisible()
  await expect(insertedRows).toHaveCount(1)
  await expect(insertedRows).toHaveText('c')
  await expect(deletedRows).toHaveCount(0)
}
