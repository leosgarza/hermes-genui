// Read producer-supplied state separately from model board data.
// This is a provisional page format, not proof of authorization
// or proof that the server produced a consistent snapshot.

import { readBlocksNoted } from "../core/readBlocks";

const SNAPSHOT_ID = "hb-standalone-state";

function objectValue(
  value: unknown,
): value is Record<string, unknown> {
  return value !== null &&
    typeof value === "object" &&
    !Array.isArray(value);
}

/** Updated boards draw as local previews until identity migration is supported. */
export function isEditedBoard(board: unknown): boolean {
  return objectValue(board) && typeof board.version === "number" &&
    Number.isSafeInteger(board.version) && board.version > 1;
}

export function readInitialBoardState(
  doc: Document,
  board: unknown,
): unknown {
  try {
    const matches = doc.querySelectorAll(
      `[id="${SNAPSHOT_ID}"]`,
    );

    if (matches.length !== 1) return undefined;

    const element = matches[0];

    if (
      element.tagName !== "SCRIPT" ||
      element.getAttribute("type") !== "application/json"
    ) return undefined;

    const metadata: unknown = JSON.parse(
      element.textContent ?? "",
    );

    if (
      !objectValue(metadata) ||
      metadata.current !== true ||
      metadata.boardVersion !== 1 ||
      !Object.hasOwn(metadata, "state") ||
      !objectValue(metadata.state)
    ) return undefined;

    // Fail closed for updated or ambiguous board versions.
    // Existing version-one boards may have no version field.
    if (
      objectValue(board) &&
      Object.hasOwn(board, "version") &&
      board.version !== 1
    ) return undefined;

    const noted = readBlocksNoted(board);

    if (
      noted.blocks.length === 0 ||
      (noted.version !== undefined && noted.version !== 1)
    ) return undefined;

    // The save coordinator validates nested JSON and limits,
    // and makes its own defensive copy.
    return metadata.state;
  } catch {
    return undefined;
  }
}
