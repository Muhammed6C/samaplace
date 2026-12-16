import type { ExecutionContext } from '@core/contracts/ports';
import { localFieldAgentAdapter } from '@modules/field-agent/infrastructure/local-field-agent.adapter';

export function useFieldAgent(ctx: ExecutionContext) {
  return {
    getTour: () => localFieldAgentAdapter.getPrioritizedTour(ctx, ctx.actorUserId),
    listSyncQueue: () => localFieldAgentAdapter.listSyncQueue(ctx),
    flushSyncQueue: () => localFieldAgentAdapter.flushSyncQueue(ctx),
  };
}
