/**
@jest-environment lvce-editor
*/
import { expect, test } from '@jest/globals'
import * as ExtensionHostCommandGitUnstash from '../src/parts/ExtensionHostCommand/ExtensionHostCommandGitUnstash.js'

test('id', () => {
  expect(ExtensionHostCommandGitUnstash.id).toStrictEqual(expect.any(String))
})
