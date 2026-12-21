/**
@jest-environment lvce-editor
*/
import { expect, test } from '@jest/globals'
import * as ExtensionHostCommandGitAcceptInput from '../src/parts/ExtensionHostCommand/ExtensionHostCommandGitAcceptInput.js'

test('id', () => {
  expect(ExtensionHostCommandGitAcceptInput.id).toStrictEqual(expect.any(String))
})
