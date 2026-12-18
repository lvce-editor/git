import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git-api-merge-conflict-stage-dialog'

// Button indexes of the merge conflict dialog: Delete File, Cancel, Keep Our Version.
const DELETE_FILE = 0
const CANCEL = 1
const KEEP_OUR_VERSION = 2

export const test: Test = async ({ Command, Extension, FileSystem, Git, Workspace }) => {
  await Extension.addWebExtension(import.meta.resolve('../fixtures/branch-protection-dialog'))
  // arrange: the feature branch deletes two files that main modifies, so both are deleted by them and modified by us
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const keepFile = 'keep.txt'
  const deleteFile = 'delete.txt'
  const indexPath = `${tmpDir}/.git/index`

  await Workspace.setUri(tmpDir)
  await Git.init({
    initialBranch: 'main',
  })
  await Git.setConfig('user.name', 'Test User')
  await Git.setConfig('user.email', 'test@example.com')

  await FileSystem.setFiles([
    { content: 'base\n', uri: `${tmpDir}/${keepFile}` },
    { content: 'base\n', uri: `${tmpDir}/${deleteFile}` },
  ])
  await Git.add(keepFile)
  await Git.add(deleteFile)
  await Git.commit('root')

  await Git.branch('feature')
  await Git.checkout('feature')
  await FileSystem.remove(`${tmpDir}/${keepFile}`)
  await FileSystem.remove(`${tmpDir}/${deleteFile}`)
  await Git.add(keepFile)
  await Git.add(deleteFile)
  await Git.commit('feature deletes files')

  await Git.checkout('main')
  await FileSystem.setFiles([
    { content: 'main\n', uri: `${tmpDir}/${keepFile}` },
    { content: 'main\n', uri: `${tmpDir}/${deleteFile}` },
  ])
  await Git.add(keepFile)
  await Git.add(deleteFile)
  await Git.commit('main change')

  let mergeError: unknown = undefined
  try {
    await Git.merge('feature')
  } catch (error) {
    mergeError = error
  }
  if (!mergeError) {
    throw new Error('expected merge to fail with a conflict')
  }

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
  await assertUnmergedEntries(FileSystem, indexPath, keepFile, 3)
  await FileSystem.shouldHaveFile(`${tmpDir}/${keepFile}`, 'main\n')

  // Keep Our Version stages the working tree version and resolves the conflict
  await Command.execute('ExtensionHost.executeCommand', 'test.configureBranchDialog', KEEP_OUR_VERSION)
  await Command.execute('ExtensionHost.executeCommand', 'git.stage', keepFile)
  await assertUnmergedEntries(FileSystem, indexPath, keepFile, 1)
  await FileSystem.shouldHaveFile(`${tmpDir}/${keepFile}`, 'main\n')

  // Delete File removes the file with git rm, so it becomes a staged deletion
  await Command.execute('ExtensionHost.executeCommand', 'test.configureBranchDialog', DELETE_FILE)
  await Command.execute('ExtensionHost.executeCommand', 'git.stage', deleteFile)
  const entries = await FileSystem.readDir(tmpDir)
  if (entries.some((entry) => entry.name === deleteFile)) {
    throw new Error(`expected ${deleteFile} to be removed from the working tree`)
  }
  await assertUnmergedEntries(FileSystem, indexPath, deleteFile, 0)

  // A file that is not in conflict stages without any dialog
  await Command.execute('ExtensionHost.executeCommand', 'test.configureBranchDialog', KEEP_OUR_VERSION)
  await FileSystem.writeFile(`${tmpDir}/new.txt`, 'new\n')
  await Command.execute('ExtensionHost.executeCommand', 'git.stage', 'new.txt')
  const plainOptions = await Command.execute('ExtensionHost.executeCommand', 'test.getBranchDialogOptions')
  if (plainOptions !== undefined) {
    throw new Error(`expected no dialog for a non-conflicted file, got ${JSON.stringify(plainOptions)}`)
  }
}

const assertUnmergedEntries = async (
  FileSystem: { readonly readFile: (uri: string) => Promise<string> },
  indexPath: string,
  fileName: string,
  expected: number,
): Promise<void> => {
  const indexContent = await FileSystem.readFile(indexPath)
  const count = indexContent.split(fileName).length - 1
  if (count !== expected) {
    throw new Error(`expected ${expected} index entries for ${fileName}, got ${count}`)
  }
}
