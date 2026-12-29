import { expect, test } from '@jest/globals'
import { readFileSync } from 'node:fs'

test('all commands have labels', () => {
  const manifestUrl = new URL('../extension.json', import.meta.url)
  const manifest = JSON.parse(readFileSync(manifestUrl, 'utf8'))
  const missingLabels = manifest.commands.filter((command) => !command.label).map((command) => command.id)

  expect(missingLabels).toEqual([])
})

test('all command activation events reference declared commands', () => {
  const manifestUrl = new URL('../extension.json', import.meta.url)
  const manifest = JSON.parse(readFileSync(manifestUrl, 'utf8'))
  const commandIds = new Set(manifest.commands.map((command) => command.id))
  const undeclaredCommands = manifest.activation
    .filter((event) => event.startsWith('onCommand:'))
    .map((event) => event.slice('onCommand:'.length))
    .filter((commandId) => !commandIds.has(commandId))

  expect(undeclaredCommands).toEqual([])
})

test('declares the git client node rpc', () => {
  const manifestUrl = new URL('../extension.json', import.meta.url)
  const manifest = JSON.parse(readFileSync(manifestUrl, 'utf8'))

  expect(manifest.rpc).toContainEqual({
    id: 'git-client',
    name: 'Git',
    onRemote: 'runOnRemote',
    type: 'node-process',
    url: 'src/gitProcess.ts',
  })
})

test('enables fetch on workspace open by default', () => {
  const manifestUrl = new URL('../extension.json', import.meta.url)
  const manifest = JSON.parse(readFileSync(manifestUrl, 'utf8'))

  expect(manifest.configuration['git.runFetchOnWorkspaceOpen'].default).toBe(true)
})

test('contributes the clone command and default clone location setting', () => {
  const manifestUrl = new URL('../extension.json', import.meta.url)
  const manifest = JSON.parse(readFileSync(manifestUrl, 'utf8'))

  expect(manifest.commands).toContainEqual({
    id: 'git.clone',
    label: 'Git: Clone',
  })
  expect(manifest.configuration['git.defaultCloneLocation']).toEqual({
    type: 'string',
    description: 'Directory in which cloned repositories are created. Defaults to the Documents directory inside the user data directory.',
  })
})

test('enables main branch protection by default', () => {
  const manifest = JSON.parse(readFileSync(new URL('../extension.json', import.meta.url), 'utf8'))
  expect(manifest.configuration['git.branchProtection']).toMatchObject({ type: 'boolean', default: true })
})

test('describes Git settings', () => {
  const manifest = JSON.parse(readFileSync(new URL('../extension.json', import.meta.url), 'utf8'))
  const { configuration } = manifest

  expect(configuration['git.path'].description).toBe('Path to the Git executable. Defaults to git on your system path.')
  expect(configuration['git.showErrorMessage'].description).toBe('Show an error prompt when a Git operation fails.')
  expect(configuration['git.inlineBlame'].description).toBe('Show the author, date, and commit summary for the current line.')
  expect(configuration['git.gutterDecorations'].description).toBe('Mark added, changed, and deleted lines compared with the current commit.')
  expect(configuration['git.defaultCloneLocation'].description).toBeTruthy()
  expect(configuration['git.runFetchOnWorkspaceOpen'].description).toBeTruthy()
  expect(configuration['git.branchProtection'].description).toBeTruthy()
})

test('all Git settings have descriptions', () => {
  const manifest = JSON.parse(readFileSync(new URL('../extension.json', import.meta.url), 'utf8'))
  const missingDescriptions = Object.keys(manifest.configuration).filter((key) => key.startsWith('git.') && !manifest.configuration[key].description)

  expect(missingDescriptions).toEqual([])
})

test('contributes the show git output command and git output channel', () => {
  const manifest = JSON.parse(readFileSync(new URL('../extension.json', import.meta.url), 'utf8'))
  expect(manifest.commands).toContainEqual({ id: 'git.showOutput', label: 'Git: Show Git Output' })
  expect(manifest.activation).toContain('onCommand:git.showOutput')
  expect(manifest.outputChannels).toEqual([{ id: 'git', label: 'Git' }])
})
