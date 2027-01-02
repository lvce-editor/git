import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git.branch-protection-disabled'

export const test: Test = async ({ Command, Extension, FileSystem, Git, Settings, Workspace }) => {
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/branch-protection-dialog'))
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await Workspace.setUri(tmpDir)
  await Command.execute('ExtensionHost.executeCommand', 'git.loadFixture', import.meta.resolve('../fixtures/git-api-push'))
  const workspaceDir = `${tmpDir}/workspace`
  await FileSystem.writeFile(`${workspaceDir}/new-file.txt`, 'protected commit')
  await Workspace.setUri(workspaceDir)
  await Git.stage('new-file.txt')
  await Command.execute('ExtensionHost.executeCommand', 'test.configureBranchDialog', 0)
  await Settings.update({ 'git.branchProtection': false })
  const committing = Command.execute('ExtensionHost.executeCommand', 'git.commit', 'Protected commit')
  await committing
  const options = await Command.execute('ExtensionHost.executeCommand', 'test.getBranchDialogOptions')
  if (options !== undefined && options !== null) {
    throw new Error(`Unexpected branch protection dialog: ${JSON.stringify(options)}`)
  }
  await FileSystem.shouldHaveFile(`${workspaceDir}/.git/HEAD`, 'ref: refs/heads/main\n')
  const commits1 = await Command.execute<readonly { readonly message: string }[]>('ExtensionHost.executeCommand', 'git.getCommits')
  if (commits1[0]?.message !== 'Protected commit') {
    throw new Error(`Unexpected commits: ${JSON.stringify(commits1)}`)
  }
}
