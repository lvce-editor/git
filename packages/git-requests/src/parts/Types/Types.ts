export type GitExecOptions = {
  readonly args: readonly string[]
  readonly cwd: string
  readonly gitPath: string
  readonly name: string
  readonly input?: string
  readonly stripFinalNewline?: boolean
  readonly throwError?: boolean
}

export type GitExecResult = {
  readonly exitCode?: number
  readonly stdout: string
  readonly stderr: string
}

export type GitExec = (options: GitExecOptions) => Promise<GitExecResult> | GitExecResult

type GitRepository = {
  readonly gitPath: string
  readonly path: string
  readonly gitVersion?: string
}

export type GetRepository = () => Promise<GitRepository>

export type GitRequestContext = {
  readonly cwd: string
  readonly exec: GitExec
  readonly gitPath: string
}

export type GitFileRequest = GitRequestContext & {
  readonly file: string
}

export type GitMessageRequest = GitRequestContext & {
  readonly message: string
}

export type GitRefRequest = GitRequestContext & {
  readonly ref: string
}

export type GitWorktreeRequest = GitRequestContext & {
  readonly worktreePath: string
  readonly ref?: string
}

export type GitNameRequest = GitRequestContext & {
  readonly name: string
  readonly startPoint?: string
}

export type GitTagRequest = GitRequestContext & {
  readonly tag: string
}

export type GitKeyValueRequest = GitRequestContext & {
  readonly key: string
  readonly value: string
}

export type GitRemoteRequest = GitRequestContext & {
  readonly name: string
  readonly url: string
}

export type GitInitRequest = GitRequestContext & {
  readonly bare?: boolean
  readonly initialBranch?: string
}

export type GitStashRequest = GitRequestContext & {
  readonly message?: string
}

export type GitApplyStashRequest = GitRequestContext & {
  readonly stashReference?: string
}

export type GitUnstashRequest = GitRequestContext & {
  readonly stashReference?: string
}

export type GitErrorLike = Error & {
  readonly code?: string
  readonly stderr?: string
}

export type GitCommit = {
  readonly hash: string
  readonly message: string
}

export type GitRef = {
  readonly authorName: string
  readonly commit: string
  readonly commitDate: string
  readonly name: string
  readonly remote: string
  readonly subject: string
  readonly symbolicRef?: string
  readonly type: number
}

export type GitStatusFile = {
  readonly file: string
  // The path before a rename or copy, for example `old.ts` in `R  old.ts -> new.ts`.
  readonly originalFile?: string
  readonly status: number
}

export type GitStatusGroupResult<T extends GitStatusFile = GitStatusFile> = {
  readonly indexGroup: readonly T[]
  readonly mergeGroup: readonly T[]
  readonly workingTreeGroup: readonly T[]
  readonly untrackedGroup: readonly T[]
}

export type GitStatusResult = {
  readonly index: readonly GitStatusFile[]
  readonly gitRoot: string
  readonly count: number
}

export type GitDecoration = GitStatusFile & {
  readonly icon: number
  readonly iconTitle: string
  readonly strikeThrough: boolean
}
