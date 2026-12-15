export interface RunFetchOnWorkspaceOpenDependencies {
  readonly fetch: () => Promise<unknown>
  readonly getRunFetchOnWorkspaceOpen: () => Promise<unknown>
}

export const runFetchOnWorkspaceOpen = async (dependencies: RunFetchOnWorkspaceOpenDependencies): Promise<void> => {
  // The setting defaults to true. Extension configuration defaults are not
  // applied to preferences, so an unset value must also enable fetching.
  if ((await dependencies.getRunFetchOnWorkspaceOpen()) === false) {
    return
  }
  try {
    await dependencies.fetch()
  } catch {
    // Opening a folder that is not a Git repository must not fail extension activation.
  }
}
