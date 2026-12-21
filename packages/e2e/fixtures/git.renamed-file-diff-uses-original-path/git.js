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
    type: 'git-config',
    cwd: 'workspace',
    key: 'core.autocrlf',
    value: 'false',
  },
  {
    type: 'write-file',
    path: 'workspace/renamed-before.ts',
    content: 'a\nb\nc\n',
  },
  {
    type: 'git',
    cwd: 'workspace',
    args: ['add', '.'],
  },
  {
    type: 'git',
    cwd: 'workspace',
    args: ['commit', '-m', 'Initial commit'],
  },
  {
    type: 'git',
    cwd: 'workspace',
    args: ['mv', 'renamed-before.ts', 'renamed-after.ts'],
  },
]
