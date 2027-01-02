import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git-api-merge-conflict-stage-dialog'

// Button indexes of the merge conflict dialog: Delete File, Cancel, Keep Our Version.
const DELETE_FILE = 0
const CANCEL = 1
const KEEP_OUR_VERSION = 2

// A file deleted on one side has only the base and our index stages while it is unresolved.
const assertUnresolvedEntries = async (
  FileSystem: { readonly readFile: (uri: string) => Promise<string> },
  indexPath: string,
  fileName: string,
): Promise<void> => {
  const indexContent = await FileSystem.readFile(indexPath)
  const count = indexContent.split(fileName).length - 1
  if (count !== 2) {
    throw new Error(`expected 2 unresolved index entries for ${fileName}, got ${count}`)
  }
}

export const test: Test = async ({ Command, Extension, FileSystem, Git, Settings, Workspace }) => {
  // The branch protection dialog would otherwise intercept the final merge commit
  await Settings.update({ 'git.branchProtection': false })
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/branch-protection-dialog'))
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const workspaceDir = `${tmpDir}/workspace`

  // arrange: both files are deleted by the feature branch and modified on main
  await Workspace.setUri(tmpDir)
  const fixtureUrl = import.meta.resolve('../fixtures/git-api-merge-conflict-stage-dialog')
  await Command.execute('ExtensionHost.executeCommand', 'git.loadFixture', fixtureUrl)
  await Workspace.setUri(workspaceDir)

  // act
  let mergeFailed = false
  try {
    await Git.merge('feature')
  } catch {
    mergeFailed = true
  }
  if (!mergeFailed) {
    throw new Error('expected merge to fail with a conflict')
  }
  const keepFile = 'keep.txt'
  const deleteFile = 'delete.txt'
  const indexPath = `${workspaceDir}/.git/index`
  // deleted by them: the index keeps the base and our stages only
  await assertUnresolvedEntries(FileSystem, indexPath, keepFile)
  await assertUnresolvedEntries(FileSystem, indexPath, deleteFile)

  // Cancel leaves the index and the working tree unchanged
  await Command.execute('ExtensionHost.executeCommand', 'test.configureBranchDialog', CANCEL)
  await Command.execute('ExtensionHost.executeCommand', 'git.stage', keepFile)
  const cancelOptions = await Command.execute('ExtensionHost.executeCommand', 'test.getBranchDialogOptions')
  const expectedOptions = {
    buttons: ['Delete File', 'Cancel', 'Keep Our Version'],
    defaultId: 1,
    message: `File "${keepFile}" was deleted by them and modified by us. What would you like to do?`,
    type: 'warning',
  }
  if (JSON.stringify(cancelOptions) !== JSON.stringify(expectedOptions)) {
    throw new Error(`Unexpected merge conflict dialog: ${JSON.stringify(cancelOptions)}`)
  }
  await assertUnresolvedEntries(FileSystem, indexPath, keepFile)
  await FileSystem.shouldHaveFile(`${workspaceDir}/${keepFile}`, 'main\n')

  // Keep Our Version stages the working tree version and resolves the conflict
  await Command.execute('ExtensionHost.executeCommand', 'test.configureBranchDialog', KEEP_OUR_VERSION)
  await Command.execute('ExtensionHost.executeCommand', 'git.stage', keepFile)
  await FileSystem.shouldHaveFile(`${workspaceDir}/${keepFile}`, 'main\n')

  // Delete File removes the file with git rm, so it becomes a staged deletion
  await Command.execute('ExtensionHost.executeCommand', 'test.configureBranchDialog', DELETE_FILE)
  await Command.execute('ExtensionHost.executeCommand', 'git.stage', deleteFile)
  const entries = await FileSystem.readDir(workspaceDir)
  if (entries.some((entry) => entry.name === deleteFile)) {
    throw new Error(`expected ${deleteFile} to be removed from the working tree`)
  }

  // A file that is not in conflict stages without any dialog
  await Command.execute('ExtensionHost.executeCommand', 'test.configureBranchDialog', KEEP_OUR_VERSION)
  await FileSystem.writeFile(`${workspaceDir}/new.txt`, 'new\n')
  await Command.execute('ExtensionHost.executeCommand', 'git.stage', 'new.txt')
  const plainOptions = await Command.execute('ExtensionHost.executeCommand', 'test.getBranchDialogOptions')
  if (plainOptions) {
    throw new Error(`expected no dialog for a non-conflicted file, got ${JSON.stringify(plainOptions)}`)
  }

  // Both conflicts are resolved only if the merge commit succeeds, which removes MERGE_HEAD
  await Git.commit('resolve merge conflict')
  const gitEntries = await FileSystem.readDir(`${workspaceDir}/.git`)
  if (gitEntries.some((entry) => entry.name === 'MERGE_HEAD')) {
    throw new Error('expected the merge to be committed after resolving every conflict')
  }
  await FileSystem.shouldHaveFile(`${workspaceDir}/${keepFile}`, 'main\n')
}
