/**
@jest-environment lvce-editor
*/
import { expect, test } from '@jest/globals'
import * as ExtensionHostCommandGitCheckout from '../src/parts/ExtensionHostCommand/ExtensionHostCommandGitCheckout.js'

test('id', () => {
  expect(ExtensionHostCommandGitCheckout.id).toStrictEqual(expect.any(String))
})
