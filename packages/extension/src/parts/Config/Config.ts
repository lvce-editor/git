import {
  confirm,
  executeCommand,
  exists as fileSystemExists,
  getPreference,
  getUserDataDir as getUserDataDirFromApi,
  getWorkspaceFolder as getWorkspaceFolderFromApi,
  getWorkspaceUri as getWorkspaceUriFromApi,
  handleWorkspaceRefresh as handleWorkspaceRefreshFromApi,
  mkdir as makeDirectory,
  openUri as openUriFromApi,
  readDirWithFileTypes,
  readFile as readFileFromApi,
  remove as removeFromApi,
  stat as statFromApi,
  setWorkspaceUri as setWorkspaceUriFromApi,
  writeFile,
} from '@lvce-editor/api'

export const getWorkspaceUri = () => getWorkspaceUriFromApi()

export const getWorkspaceFolder = () => {
  return getWorkspaceFolderFromApi()
}

const toFileSystemPath = (value: string): string => {
  if (!value.startsWith('file://')) {
    return value
  }
  const url = new URL(value)
  const path = decodeURIComponent(url.pathname)
  if (url.hostname) {
    return `//${url.hostname}${path}`
  }
  return /^\/[A-Za-z]:/.test(path) ? path.slice(1) : path
}

export const getGitPaths = async () => {
  const configuredGitPath = await getPreference('git.path')
  if (typeof configuredGitPath === 'string' && configuredGitPath) {
    return [toFileSystemPath(configuredGitPath)]
  }
  return ['git']
}

export const confirmDiscard = async () => {
  return getPreference('git.confirmDiscard')
}

export const showErrorMessage = async () => {
  return getPreference('git.showErrorMessage')
}

export const getDefaultCloneLocation = async () => {
  return getPreference('git.defaultCloneLocation')
}

export const getUserDataDir = async () => {
  return getUserDataDirFromApi()
}

export const setWorkspaceUri = async (uri: string) => {
  await setWorkspaceUriFromApi(uri)
}

export const exists = async (uri) => {
  try {
    return await fileSystemExists(uri)
  } catch {
    return false
  }
}

export const mkdir = async (uri) => {
  return makeDirectory(uri)
}

export const remove = async (uri) => {
  await removeFromApi(uri)
}

export const write = async (uri, content) => {
  return writeFile(uri, content)
}
export const readFile = async (uri) => {
  return readFileFromApi(uri)
}

export const readDir = async (uri) => {
  return readDirWithFileTypes(uri)
}

export const stat = async (uri) => {
  return statFromApi(uri)
}

export const confirmPrompt = async (message, options?: { readonly confirmMessage?: string }) => {
  if (options) {
    return Boolean(await executeCommand('ConfirmPrompt.prompt', message, options))
  }
  return confirm(message)
}

// Shows a message box in the workbench and resolves to the index of the chosen button.
export const showMessageBox = (options: Readonly<Record<string, unknown>>): Promise<unknown> => {
  return executeCommand('Dialog.showMessageBox', options)
}

export const handleWorkspaceRefresh = async (changes?: {
  readonly changed?: readonly string[]
  readonly deleted?: readonly string[]
  readonly reloadContent?: boolean
  readonly reloadAll?: boolean
}) => {
  await handleWorkspaceRefreshFromApi(changes)
}

export const openUri = async (uri) => {
  await openUriFromApi(uri)
}
