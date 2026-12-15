/**
 * Test-only Host services required by the 0.3.0 agent-preset registry and its
 * session projections. The real profile mounts `sessionData` and `agents`;
 * these minimal stubs let the gate/preset harness tests run a real Loader,
 * SessionProjections and AgentPresets without starting an Agent runtime.
 */
import type { Context } from '@deepseek-ai/cordis'
import AgentPresets from '@deepseek-ai/dsh-agent-preset-registry'
import SessionProjections from '@deepseek-ai/dsh-session-projection'

/** A callable disposer that also awaits to a projection handle. */
function sessionStateResult() {
  const handle = {
    stateOf: () => undefined,
    readerFor: () => () => undefined,
    dispose: async () => {},
  }
  const promise = Promise.resolve(handle)
  const dispose = async () => {}
  Object.defineProperties(dispose, {
    then: { value: promise.then.bind(promise) },
    catch: { value: promise.catch.bind(promise) },
    finally: { value: promise.finally.bind(promise) },
    [Symbol.toStringTag]: { value: 'Promise' },
  })
  return dispose
}

/**
 * Mount the 0.3.0 session projection service and the agent-preset registry on
 * a harness context. Must run after the Loader plugin is mounted.
 * @param ctx - harness root context.
 */
export async function mountPresetRegistry(ctx: Context): Promise<void> {
  await ctx.plugin({
    name: 'fixture-host-services',
    apply(child: Context) {
      child.provide('sessionData', { register: () => sessionStateResult() } as never)
      child.provide('agents', { turnBoundaryOf: () => ({ openTurnStartSeq: null }) } as never)
      child.provide('typert', { register: () => () => {} } as never)
    },
  })
  await ctx.plugin(SessionProjections)
  await ctx.plugin(AgentPresets, { default: 'standard' })
}
