import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git.renamed-file-diff-uses-original-path'

export const test: Test = async ({ Command, expect, FileSystem, Locator, SideBar, Workspace }) => {
  // arrange
  // `git mv renamed-before.ts renamed-after.ts` plus one unstaged edit: `RM renamed-before.ts -> renamed-after.ts`.
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const workspaceDir = `${tmpDir}/workspace`
  await Workspace.setUri(tmpDir)
  await Command.execute(
    'ExtensionHost.executeCommand',
    'git.loadFixture',
    import.meta.resolve('../fixtures/git.renamed-file-diff-uses-original-path'),
  )
  await FileSystem.writeFile(`${workspaceDir}/renamed-after.ts`, 'a\nB\nc\n')
  await Workspace.setUri(workspaceDir)
  await SideBar.open('Source Control')

  // act
  const stagedFile = Locator('.SourceControlItems .TreeItem').nth(1)
  const changedFile = Locator('.SourceControlItems .TreeItem').nth(3)
  await expect(stagedFile).toHaveText('renamed-after.ts')
  // The working tree change of the renamed file is listed with its new path, not as "old -> new".
  await expect(changedFile).toHaveText('renamed-after.ts')
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Open the diff through the real Source Control row click.
  await stagedFile.click()

  // assert
  // Like VS Code, the left side is the original path in HEAD: one changed line instead of an added file.
  const inlineDeletedRows = Locator('.InlineDiffEditor .EditorRow.Deletion')
  const inlineInsertedRows = Locator('.InlineDiffEditor .EditorRow.Insertion')
  const inlineDiffEditor = Locator('.InlineDiffEditor')
  await expect(inlineDiffEditor).toBeVisible()
  await expect(inlineDeletedRows).toHaveCount(1)
  await expect(inlineDeletedRows).toContainText('b')
  await expect(inlineInsertedRows).toHaveCount(1)
  await expect(inlineInsertedRows).toContainText('B')
}
