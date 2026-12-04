import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git-api-commit-staged-modification-only'

export const test: Test = async ({ Command, FileSystem, Git, Settings, Workspace }) => {
  type GitCommit = {
    readonly message: string
  }
  await Settings.update({ 'git.branchProtection': false })
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const workspaceDir = `${tmpDir}/workspace`
  await Workspace.setUri(tmpDir)
  await Command.execute('ExtensionHost.executeCommand', 'git.loadFixture', import.meta.resolve('../fixtures/git-api-branch'))
  await Workspace.setUri(workspaceDir)
  await FileSystem.setFiles([
    { content: 'staged change', uri: `${workspaceDir}/file.txt` },
    { content: 'not staged', uri: `${workspaceDir}/untracked.txt` },
  ])
  await Git.stage('file.txt')

  await Command.execute('ExtensionHost.executeCommand', 'git.commitStaged', 'commit tracked modification')

  const commits = (await Command.execute('ExtensionHost.executeCommand', 'git.getCommits')) as readonly GitCommit[]
  if (commits[0]?.message !== 'commit tracked modification') {
    throw new Error(`expected staged modification commit, got ${JSON.stringify(commits)}`)
  }
  const index = await FileSystem.readFile(`${workspaceDir}/.git/index`)
  if (index.includes('untracked.txt')) {
    throw new Error('expected untracked file to remain outside the commit')
  }
}
