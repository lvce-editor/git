/**
@jest-environment lvce-editor
*/
import { expect, test } from '@jest/globals'
import * as ExtensionHostCommandGitAddAll from '../src/parts/ExtensionHostCommand/ExtensionHostCommandGitAddAll.js'

test('id', () => {
  expect(ExtensionHostCommandGitAddAll.id).toStrictEqual(expect.any(String))
})
