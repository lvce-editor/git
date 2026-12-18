import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git-api-stage-ranges-single-hunk'

export const test: Test = async ({ Command, FileSystem, Git, Settings, Workspace }) => {
  // arrange
  await Settings.update({ 'git.branchProtection': false, 'git.confirmDiscard': false })
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const fileName = 'file.txt'
  await Workspace.setUri(tmpDir)
  await Git.init()
  await Git.setConfig('user.name', 'Test User')
  await Git.setConfig('user.email', 'test@example.com')
  // Keep LF line endings on Windows runners, where Git defaults to core.autocrlf=true.
  await Git.setConfig('core.autocrlf', 'false')
  await FileSystem.writeFile(`${tmpDir}/${fileName}`, 'a\nb\nc\nd\ne\nf\ng\nh\n')
  await Git.add(fileName)
  await Git.commit('initial')
  // Two hunks: line 2 (b -> B) and line 7 (g -> G).
  await FileSystem.writeFile(`${tmpDir}/${fileName}`, 'a\nB\nc\nd\ne\nf\nG\nh\n')

  // act: stage only the first hunk, addressed by its working-tree line range (0-based, end exclusive)
  await Command.execute('ExtensionHost.executeCommand', 'git.stageRanges', `${tmpDir}/${fileName}`, [{ end: 2, start: 1 }])

  // assert: `git restore` replaces the working tree with the index version, so the file now shows
  // exactly what `git diff --cached` contains: the first hunk and not the second one.
  await Command.execute('ExtensionHost.executeCommand', 'git.discard', fileName)
  await FileSystem.shouldHaveFile(`${tmpDir}/${fileName}`, 'a\nB\nc\nd\ne\nf\ng\nh\n')
}
