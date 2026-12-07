import * as GitWorkerCommandType from '../GitWorkerCommandType/GitWorkerCommandType.ts'

export interface CommitOptions {
  readonly all?: boolean
  readonly postCommitCommand?: string
}

export interface CommitDependencies {
  readonly executeCommand: (id: string, ...args: readonly unknown[]) => Promise<unknown>
  readonly getPreference: (key: string) => Promise<unknown>
  readonly getWorkspaceFolder: () => Promise<string>
  readonly invoke: (id: string, options: Readonly<Record<string, unknown>>) => Promise<unknown>
  readonly refresh: () => Promise<void>
  readonly refreshCheckout: () => Promise<void>
  readonly setSpinning: (value: boolean) => Promise<void>
  readonly showQuickInput: (options: { readonly placeholder: string; readonly value: string }) => Promise<string | undefined>
}

const prepareBranch = async (cwd: string, dependencies: CommitDependencies): Promise<string | false | undefined> => {
  if ((await dependencies.getPreference('git.branchProtection')) === false) {
    return undefined
  }
  const branch = (await dependencies.invoke(GitWorkerCommandType.GitGetCurrentBranch, { cwd })) as string
  if (branch.trim() !== 'main') {
    return undefined
  }
  const choice = await dependencies.executeCommand('Dialog.showMessageBox', {
    buttons: ['Commit Anyway', 'Cancel', 'Commit to a New Branch'],
    defaultId: 2,
    message: 'You are trying to commit to a protected branch. How would you like to proceed?',
    type: 'warning',
  })
  if (choice !== 0 && choice !== 2) {
    return false
  }
  let newBranch: string | undefined
  if (choice === 2) {
    newBranch = await dependencies.showQuickInput({
      placeholder: "Please provide a new branch name (Press 'Enter' to confirm or 'Escape' to cancel)",
      value: 'feature/',
    })
    if (!newBranch) {
      return false
    }
  }
  const currentBranch = (await dependencies.invoke(GitWorkerCommandType.GitGetCurrentBranch, { cwd })) as string
  if (currentBranch.trim() !== 'main') {
    throw new Error('The current branch changed while confirming the commit. Please try again.')
  }
  return newBranch
}

const runPostCommitAction = async (cwd: string, action: unknown, newBranch: string | undefined, dependencies: CommitDependencies): Promise<void> => {
  if (action !== 'push' && action !== 'sync') {
    return
  }
  if (newBranch) {
    await dependencies.invoke(GitWorkerCommandType.GitPush, { cwd, setUpstream: ['origin', newBranch] })
    return
  }
  const command = action === 'push' ? GitWorkerCommandType.GitPush : GitWorkerCommandType.GitSync
  await dependencies.invoke(command, { cwd })
}

const commitAndPublishInParallel = async (
  cwd: string,
  newBranch: string,
  command: string,
  commitOptions: Readonly<Record<string, unknown>>,
  dependencies: CommitDependencies,
): Promise<void> => {
  const pushOptions = { cwd, setUpstream: ['origin', newBranch] }
  // Publish the new branch while committing, then push the new commit.
  const [commitResult, publishResult] = await Promise.allSettled([
    dependencies.invoke(command, commitOptions),
    dependencies.invoke(GitWorkerCommandType.GitPush, pushOptions),
  ])
  if (commitResult.status === 'rejected') {
    throw commitResult.reason
  }
  if (publishResult.status === 'rejected') {
    throw publishResult.reason
  }
  await dependencies.invoke(GitWorkerCommandType.GitPush, pushOptions)
}

const shouldPublishInParallel = async (action: unknown, dependencies: CommitDependencies): Promise<boolean> => {
  if (action !== 'push' && action !== 'sync') {
    return false
  }
  return (await dependencies.getPreference('git.parallelCommitAndPush')) === true
}

const shouldRunPostCommitAction = async (
  cwd: string,
  action: unknown,
  newBranch: string | undefined,
  allowMissingUpstream: boolean,
  dependencies: CommitDependencies,
): Promise<boolean> => {
  if (action !== 'sync' || newBranch) {
    return Boolean(action)
  }
  try {
    const changes = (await dependencies.invoke(GitWorkerCommandType.GitGetUpstreamChanges, { cwd })) as Readonly<{ upstream?: string }> | undefined
    return !allowMissingUpstream || Boolean(changes?.upstream)
  } catch (error) {
    if (allowMissingUpstream && error instanceof Error && /no upstream|no tracking information|no such branch: 'HEAD\.\.\.'/i.test(error.message)) {
      return false
    }
    throw error
  }
}

const confirmEmptyCommit = async (cwd: string, options: CommitOptions, dependencies: CommitDependencies): Promise<boolean | undefined> => {
  if (options.all && (await dependencies.invoke(GitWorkerCommandType.GitIsClean, { cwd }))) {
    const branch = (await dependencies.invoke(GitWorkerCommandType.GitGetCurrentBranch, { cwd })) as string
    const choice = await dependencies.executeCommand('Notification.showWithOptions', 'info', 'There are no changes to commit', [
      'Create Empty Commit',
    ])
    if (choice !== 0) {
      return undefined
    }
    if (
      (await dependencies.getWorkspaceFolder()) !== cwd ||
      ((await dependencies.invoke(GitWorkerCommandType.GitGetCurrentBranch, { cwd })) as string) !== branch
    ) {
      throw new Error('The repository changed while confirming the empty commit. Please try again.')
    }
    return true
  }
  return false
}

export const runCommit = async (message: string | undefined, options: CommitOptions, dependencies: CommitDependencies): Promise<boolean | void> => {
  if (message === undefined) {
    message = await dependencies.showQuickInput({ placeholder: 'Commit message', value: '' })
    if (!message?.trim()) {
      return false
    }
  }
  if (!message.trim()) {
    throw new Error('Aborting commit due to empty commit message.')
  }
  const cwd = await dependencies.getWorkspaceFolder()
  const allowEmpty = await confirmEmptyCommit(cwd, options, dependencies)
  if (allowEmpty === undefined) {
    return false
  }
  const postCommitCommand = options.postCommitCommand
  const newBranch = await prepareBranch(cwd, dependencies)
  if (newBranch === false) {
    return false
  }
  try {
    await dependencies.setSpinning(true)
    if (newBranch) {
      await dependencies.invoke(GitWorkerCommandType.GitCheckout, { create: true, cwd, ref: newBranch })
      await dependencies.refreshCheckout()
    }
    const runPostCommit = await shouldRunPostCommitAction(cwd, postCommitCommand, newBranch, options.all === true, dependencies)
    const command = options.all ? GitWorkerCommandType.GitAddAllAndCommit : GitWorkerCommandType.GitCommit
    const commitOptions = options.all ? { ...(allowEmpty && { allowEmpty }), cwd, message, newBranch, push: !runPostCommit } : { cwd, message }
    if (newBranch && runPostCommit && (await shouldPublishInParallel(postCommitCommand, dependencies))) {
      await commitAndPublishInParallel(cwd, newBranch, command, commitOptions, dependencies)
      return
    }
    await dependencies.invoke(command, commitOptions)
    if (runPostCommit) {
      await runPostCommitAction(cwd, postCommitCommand, newBranch, dependencies)
    }
  } finally {
    try {
      await dependencies.refresh()
    } finally {
      await dependencies.setSpinning(false)
    }
  }
}
