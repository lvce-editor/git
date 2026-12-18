/* eslint-disable jest/no-restricted-jest-methods */
import { jest } from '@jest/globals'
import type * as Rpc from '../src/parts/Rpc/Rpc.ts'

const mockInvoke = jest.fn<typeof Rpc.invoke>()

jest.unstable_mockModule('../src/parts/Rpc/Rpc.ts', () => ({ invoke: mockInvoke }))

const ConfirmMergeConflict = await import('../src/parts/ConfirmMergeConflict/ConfirmMergeConflict.ts')

beforeEach(() => {
  jest.resetAllMocks()
})

test('getDeletedConflict detects UD as deleted by them', (): void => {
  const index = [{ file: 'a.txt', status: 13 }]
  expect(ConfirmMergeConflict.getDeletedConflict(index, 'a.txt')).toBe('deletedByThem')
})

test('getDeletedConflict detects DU as deleted by us', (): void => {
  const index = [{ file: 'a.txt', status: 15 }]
  expect(ConfirmMergeConflict.getDeletedConflict(index, 'a.txt')).toBe('deletedByUs')
})

test('getDeletedConflict ignores other statuses and other files', (): void => {
  const index = [
    { file: 'a.txt', status: 17 },
    { file: 'b.txt', status: 1 },
    { file: 'c.txt', status: 13 },
  ]
  expect(ConfirmMergeConflict.getDeletedConflict(index, 'a.txt')).toBeUndefined()
  expect(ConfirmMergeConflict.getDeletedConflict(index, 'b.txt')).toBeUndefined()
  expect(ConfirmMergeConflict.getDeletedConflict(index, 'missing.txt')).toBeUndefined()
})

test('confirmDeletedConflict offers Keep Our Version for deleted by them', async (): Promise<void> => {
  mockInvoke.mockResolvedValueOnce(2)
  await expect(ConfirmMergeConflict.confirmDeletedConflict('src/measureMemory.ts', 'deletedByThem')).resolves.toBe('keep')
  expect(mockInvoke).toHaveBeenCalledWith('Dialog.showMessageBox', {
    buttons: ['Delete File', 'Cancel', 'Keep Our Version'],
    defaultId: 1,
    message: 'File "measureMemory.ts" was deleted by them and modified by us. What would you like to do?',
    type: 'warning',
  })
})

test('confirmDeletedConflict offers Keep Their Version for deleted by us', async (): Promise<void> => {
  mockInvoke.mockResolvedValueOnce(2)
  await expect(ConfirmMergeConflict.confirmDeletedConflict('a.txt', 'deletedByUs')).resolves.toBe('keep')
  expect(mockInvoke).toHaveBeenCalledWith('Dialog.showMessageBox', {
    buttons: ['Delete File', 'Cancel', 'Keep Their Version'],
    defaultId: 1,
    message: 'File "a.txt" was deleted by us and modified by them. What would you like to do?',
    type: 'warning',
  })
})

test('confirmDeletedConflict maps Delete File to delete', async (): Promise<void> => {
  mockInvoke.mockResolvedValueOnce(0)
  await expect(ConfirmMergeConflict.confirmDeletedConflict('a.txt', 'deletedByThem')).resolves.toBe('delete')
})

test.each([1, undefined, -1])('confirmDeletedConflict treats choice %s as cancel', async (choice) => {
  mockInvoke.mockResolvedValueOnce(choice)
  await expect(ConfirmMergeConflict.confirmDeletedConflict('a.txt', 'deletedByThem')).resolves.toBe('cancel')
})
