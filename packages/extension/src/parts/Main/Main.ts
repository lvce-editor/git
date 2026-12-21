import {
  activate as activateExtensionApi,
  createOutputChannel,
  getPreference,
  registerCommand,
  registerEditorGutterDecorationProvider,
  registerEditorLineDecorationProvider,
  registerSourceControlProvider,
} from '@lvce-editor/api'
import * as ExtensionHostCommand from '../ExtensionHostCommand/ExtensionHostCommand.ts'
import * as GitOutputChannel from '../GitOutputChannel/GitOutputChannel.ts'
import * as GutterDecorationProvider from '../GutterDecorationProvider/GutterDecorationProvider.ts'
import * as InlineBlameProvider from '../InlineBlameProvider/InlineBlameProvider.ts'
import { isWorkspacePossiblyInGitRepository } from '../IsWorkspacePossiblyInGitRepository/IsWorkspacePossiblyInGitRepository.ts'
import { runFetchOnWorkspaceOpen } from '../RunFetchOnWorkspaceOpen/RunFetchOnWorkspaceOpen.ts'
import * as StatusBarCheckout from '../StatusBarCheckout/StatusBarCheckout.ts'
import * as StatusBarSync from '../StatusBarSync/StatusBarSync.ts'
import * as SourceControlProviderGit from '../UiSourceControlProvider/UiSourceControlProviderGit.ts'

const state = {
  isActivated: false,
}

export const activate = async (): Promise<void> => {
  if (state.isActivated) {
    return
  }
  state.isActivated = true
  await activateExtensionApi()
  GitOutputChannel.initialize(createOutputChannel)

  for (const command of Object.values(ExtensionHostCommand)) {
    // Each command declares its own arguments; the registry passes them through unchanged.
    registerCommand<readonly never[], unknown>(command)
  }

  registerSourceControlProvider(SourceControlProviderGit)
  registerEditorGutterDecorationProvider(GutterDecorationProvider)
  registerEditorLineDecorationProvider(InlineBlameProvider)
  StatusBarCheckout.initialize()
  StatusBarSync.initialize()
  // Outside of repositories the status bar items stay empty; don't start git.
  if (!(await isWorkspacePossiblyInGitRepository())) {
    return
  }
  await StatusBarCheckout.refresh()
  await StatusBarSync.refresh()
  await runFetchOnWorkspaceOpen({
    fetch: ExtensionHostCommand.GitFetch.execute,
    getRunFetchOnWorkspaceOpen: () => getPreference('git.runFetchOnWorkspaceOpen'),
  })
}

export const deactivate = (): void => {}
