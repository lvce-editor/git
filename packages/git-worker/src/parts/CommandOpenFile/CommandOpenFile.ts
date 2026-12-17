import * as Rpc from '../Rpc/Rpc.ts'
import { toFileUri } from '../ToFileUri/ToFileUri.ts'

const RE_URI = /^[a-z][a-z\d+.-]*:\/\//i
const RE_ABSOLUTE_PATH = /^(?:\/|\\\\|[a-z]:[\\/])/i

const toUri = (path: string): string => {
  if (RE_URI.test(path)) {
    return path
  }
  return toFileUri(path)
}

const getFileUri = async (file: string): Promise<string> => {
  if (RE_URI.test(file) || RE_ABSOLUTE_PATH.test(file)) {
    return toUri(file)
  }
  const workspaceFolder = await Rpc.invoke('Config.getWorkspaceFolder')
  if (!workspaceFolder) {
    throw new Error('no workspace folder is open')
  }
  const baseUri = `${toUri(workspaceFolder).replace(/\/$/, '')}/`
  const relativePath = file.replaceAll('\\', '/').split('/').map(encodeURIComponent).join('/')
  return new URL(relativePath, baseUri).href
}

export const commandOpenFile = async (file: string): Promise<void> => {
  const uri = await getFileUri(file)
  await Rpc.invoke('Main.openUri', uri)
}
