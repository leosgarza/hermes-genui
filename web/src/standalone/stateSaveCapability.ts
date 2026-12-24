// Provisional standalone persistence capability.
// The eventual host owns authorization, routing and validation.
// This adapter cannot select a destination or discover browser globals.

import {
  StateSaveCoordinator,
  type BoardState,
  type SaveResult,
  type SaveTransport,
} from "./stateSaveCoordinator";

export interface HermesBoardPersistence {
  saveState(state: BoardState): Promise<SaveResult>;
}

/**
 * Capture one explicit host method for one coordinator lifetime.
 * Chat methods are neither required nor consulted.
 *
 * The caller must supply the trusted initial state separately
 * from model-authored board content and dispose the coordinator
 * when its document owner expires.
 */
export function createStateSaveCoordinator(
  initial: unknown,
  candidate: unknown,
): StateSaveCoordinator {
  let transport: SaveTransport | undefined;

  try {
    if (
      candidate !== null &&
      typeof candidate === "object"
    ) {
      const host =
        candidate as Partial<HermesBoardPersistence>;

      const save = host.saveState;

      if (typeof save === "function") {
        const call = save.bind(host);

        transport = async (state): Promise<SaveResult> => {
          try {
            // No destination arguments, generic REST or fallback.
            const response: unknown = call(state);

            // A synchronous value is not a valid host acknowledgement.
            if (
              response === null ||
              (
                typeof response !== "object" &&
                typeof response !== "function"
              ) ||
              typeof (
                response as PromiseLike<unknown>
              ).then !== "function"
            ) {
              return "unknown";
            }

            const result: unknown = await response;

            return result === "saved" || result === "failed"
              ? result
              : "unknown";
          } catch {
            // The operation may already have reached the host.
            return "unknown";
          }
        };
      }
    }
  } catch {
    // Unreadable or missing capability remains unavailable.
  }

  return new StateSaveCoordinator(initial, transport);
}
