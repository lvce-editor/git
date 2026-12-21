/**
@jest-environment lvce-editor
*/
import { expect, test } from '@jest/globals'
import * as ExtensionHostCommandGitMerge from '../src/parts/ExtensionHostCommand/ExtensionHostCommandGitMerge.js'

test('id', () => {
  expect(ExtensionHostCommandGitMerge.id).toStrictEqual(expect.any(String))
})
