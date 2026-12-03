import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git-api-undo-last-commit-with-working-change'

export const test: Test = async ({ Command, FileSystem, Git, Settings, Workspace }) => {
  type GitCommit = {
    readonly message: string
  }
  await Settings.update({ 'git.branchProtection': false })
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const fileName = 'file.txt'

  await Workspace.setUri(tmpDir)
  await Git.init()
  await Git.setConfig('user.name', 'Test User')
  await Git.setConfig('user.email', 'test@example.com')
  await FileSystem.writeFile(`${tmpDir}/${fileName}`, 'first')
  await Git.add(fileName)
  await Git.commit('first')
  await FileSystem.writeFile(`${tmpDir}/${fileName}`, 'second')
  await Git.add(fileName)
  await Git.commit('second')
  await FileSystem.writeFile(`${tmpDir}/${fileName}`, 'working change')

  await Git.undoLastCommit()

  const commits = (await Command.execute('ExtensionHost.executeCommand', 'git.getCommits')) as readonly GitCommit[]
  if (commits.length !== 1 || commits[0].message !== 'first') {
    throw new Error(`expected first commit after undo, got ${JSON.stringify(commits)}`)
  }
  await FileSystem.shouldHaveFile(`${tmpDir}/${fileName}`, 'working change')
}
