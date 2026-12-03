import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git-api-push'

// export const skip = 1

export const test: Test = async ({ Command, FileSystem, Git, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const workspaceDir = `${tmpDir}/workspace`
  const verifyDir = `${tmpDir}/verify`

  await Workspace.setUri(tmpDir)
  const setupFixtureUrl = import.meta.resolve('../fixtures/git-api-push')
  await Command.execute('ExtensionHost.executeCommand', 'git.loadFixture', setupFixtureUrl)
  await Workspace.setUri(workspaceDir)

  // act
  await Git.push({
    setUpstream: ['origin', 'main'],
  })

  // assert
  await Workspace.setUri(tmpDir)
  const verifyFixtureUrl = import.meta.resolve('../fixtures/git-api-push-verify')
  await Command.execute('ExtensionHost.executeCommand', 'git.loadFixture', verifyFixtureUrl)
  const content = await FileSystem.readFile(`${verifyDir}/new-file.txt`)
  if (content !== 'pushed content') {
    throw new Error(`expected pushed content, got ${content}`)
  }
  const config = await FileSystem.readFile(`${workspaceDir}/.git/config`)
  if (!config.includes('[branch "main"]') || !config.includes('remote = origin') || !config.includes('merge = refs/heads/main')) {
    throw new Error(`expected main to track origin/main, got ${config}`)
  }
}
