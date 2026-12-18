import { strictEqual } from 'node:assert/strict'
import { mkdtemp, realpath, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { exec } from '../src/parts/Exec/Exec.js'

test('remote Git runs in the decoded workspace directory', { skip: process.platform === 'win32' }, async () => {
  const cwd = await mkdtemp(join(tmpdir(), 'git remote workspace '))
  try {
    const uri = new URL('remote-ssh://user@host:2222/')
    uri.pathname = cwd
    await exec('git', ['init', '--quiet'], { cwd: uri.href })
    const result = await exec('git', ['rev-parse', '--show-toplevel'], { cwd: uri.href })
    strictEqual(result.stdout, await realpath(cwd))
  } finally {
    await rm(cwd, { recursive: true, force: true })
  }
})

const createRepository = async () => {
  const cwd = await mkdtemp(join(tmpdir(), 'git show final newline '))
  await exec('git', ['init', '--quiet'], { cwd })
  await exec('git', ['config', 'user.name', 'Test User'], { cwd })
  await exec('git', ['config', 'user.email', 'test@example.com'], { cwd })
  await exec('git', ['config', 'core.autocrlf', 'false'], { cwd })
  await writeFile(join(cwd, 'with-newline.txt'), 'a\nb\n')
  await writeFile(join(cwd, 'without-newline.txt'), 'a\nb')
  await exec('git', ['add', '.'], { cwd })
  await exec('git', ['commit', '--quiet', '-m', 'initial'], { cwd })
  return cwd
}

test('git show keeps the final newline when stripFinalNewline is false', async () => {
  const cwd = await createRepository()
  try {
    const withNewline = await exec('git', ['show', 'HEAD:with-newline.txt'], { cwd, stripFinalNewline: false })
    strictEqual(withNewline.stdout, 'a\nb\n')
    const withoutNewline = await exec('git', ['show', 'HEAD:without-newline.txt'], { cwd, stripFinalNewline: false })
    strictEqual(withoutNewline.stdout, 'a\nb')
  } finally {
    await rm(cwd, { recursive: true, force: true })
  }
})

test('other commands still strip the final newline by default', async () => {
  const cwd = await createRepository()
  try {
    const result = await exec('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd })
    strictEqual(result.stdout.endsWith('\n'), false)
  } finally {
    await rm(cwd, { recursive: true, force: true })
  }
})

test('git show returns the complete content of a file larger than 500,000 characters', async () => {
  const cwd = await createRepository()
  try {
    const lines = Array.from({ length: 7000 }, (_, index) => `line-${index}-${'x'.repeat(88)}`)
    const lastLine = lines.at(-1)
    const content = lines.join('\n')
    strictEqual(content.length > 500_000, true)
    await writeFile(join(cwd, 'big.txt'), content)
    await exec('git', ['add', 'big.txt'], { cwd })
    await exec('git', ['commit', '--quiet', '-m', 'big'], { cwd })
    const result = await exec('git', ['show', 'HEAD:big.txt'], { cwd, stripFinalNewline: false })
    strictEqual(result.stdout.length, content.length)
    strictEqual(result.stdout.endsWith(lastLine), true)
    strictEqual(result.stdout, content)
  } finally {
    await rm(cwd, { recursive: true, force: true })
  }
})
