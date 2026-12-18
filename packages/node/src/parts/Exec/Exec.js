import { fileURLToPath } from 'node:url'
import { execa } from 'execa'
import * as Assert from '../Assert/Assert.js'

const getActualOptions = (options) => {
  if (options?.cwd?.startsWith('remote-ssh://')) {
    return { ...options, cwd: decodeURIComponent(new URL(options.cwd).pathname) }
  }
  if (options && options.cwd && options.cwd.startsWith('file://')) {
    return {
      ...options,
      cwd: fileURLToPath(options.cwd).toString(),
    }
  }

  return options
}

const truncate = (item, maxSize) => {
  if (item.length < maxSize) {
    return item
  }
  return item.slice(0, maxSize)
}

/**
 *
 * @param {string} command
 * @param {string[]} args
 * @param {import('execa').Options & { cwd?: string }} options
 * @returns
 */
export const exec = async (command, args, options) => {
  Assert.string(command)
  Assert.array(args)
  Assert.object(options)
  const actualOptions = getActualOptions(options)
  const { stdout, stderr, exitCode } = await execa(command, args, actualOptions)
  // stdout is returned in full: silently truncating file contents (e.g. `git show HEAD:file`)
  // produces a wrong document. execa still rejects with an explicit error past its maxBuffer.
  const maxStderrSize = 500_000
  return {
    stdout,
    stderr: truncate(stderr, maxStderrSize),
    exitCode,
  }
}
