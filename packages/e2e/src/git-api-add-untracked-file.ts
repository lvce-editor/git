import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'git-api-add-untracked-file'

export const test: Test = async ({ FileSystem, Git, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  const fileName = 'untracked.txt'

  await Workspace.setUri(tmpDir)
  await FileSystem.writeFile(`${tmpDir}/${fileName}`, 'new content')
  await Git.init()

  // act
  await Git.add(fileName)

  // assert
  const indexContent = await FileSystem.readFile(`${tmpDir}/.git/index`)
  if (!indexContent.includes(fileName)) {
    throw new Error(`expected ${fileName} in git index`)
  }
  await Git.shouldHaveInvocations([
    {
      command: ['git', 'add', fileName],
      cwd: decodeURIComponent(new URL(tmpDir).pathname).replace(/^\/(?=[A-Za-z]:)/, ''),
    },
  ])
}
