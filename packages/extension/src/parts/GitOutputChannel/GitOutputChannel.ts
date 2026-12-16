import type { OutputChannel } from '@lvce-editor/api'

export const id = 'git'

interface State {
  channel: OutputChannel | undefined
}

const state: State = {
  channel: undefined,
}

export const initialize = (createOutputChannel: (id: string) => OutputChannel): void => {
  if (state.channel) {
    return
  }
  state.channel = createOutputChannel(id)
}

export const appendLine = async (line: string): Promise<void> => {
  const { channel } = state
  if (!channel) {
    return
  }
  try {
    await channel.appendLine(line)
  } catch {
    // Logging is best effort; a failing output channel must not break git commands.
  }
}

export const reset = (): void => {
  state.channel = undefined
}
