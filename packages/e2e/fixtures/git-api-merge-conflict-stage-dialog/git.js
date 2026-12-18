// The feature branch deletes both files that main modifies, so merging feature
// leaves both files deleted by them and modified by us.
export const actions = [
  {
    type: 'mkdir',
    path: 'workspace',
  },
  {
    type: 'git-init',
    cwd: 'workspace',
    initialBranch: 'main',
  },
  {
    type: 'git-config',
    cwd: 'workspace',
    key: 'user.name',
    value: 'Test User',
  },
  {
    type: 'git-config',
    cwd: 'workspace',
    key: 'user.email',
    value: 'test@example.com',
  },
  {
    type: 'write-file',
    path: 'workspace/keep.txt',
    content: 'base\n',
  },
  {
    type: 'write-file',
    path: 'workspace/delete.txt',
    content: 'base\n',
  },
  {
    type: 'git',
    cwd: 'workspace',
    args: ['add', '.'],
  },
  {
    type: 'git',
    cwd: 'workspace',
    args: ['commit', '-m', 'root'],
  },
  {
    type: 'git',
    cwd: 'workspace',
    args: ['checkout', '-b', 'feature'],
  },
  {
    type: 'git',
    cwd: 'workspace',
    args: ['rm', 'keep.txt', 'delete.txt'],
  },
  {
    type: 'git',
    cwd: 'workspace',
    args: ['commit', '-m', 'feature deletes files'],
  },
  {
    type: 'git',
    cwd: 'workspace',
    args: ['checkout', 'main'],
  },
  {
    type: 'write-file',
    path: 'workspace/keep.txt',
    content: 'main\n',
  },
  {
    type: 'write-file',
    path: 'workspace/delete.txt',
    content: 'main\n',
  },
  {
    type: 'git',
    cwd: 'workspace',
    args: ['add', '.'],
  },
  {
    type: 'git',
    cwd: 'workspace',
    args: ['commit', '-m', 'main change'],
  },
]
