// Details in a standalone document are transient surfaces.
// Keep their state and confirmation ownership separate from
// the enclosing board, while retaining its chat restrictions.
import {
  useContext, useLayoutEffect, useState, type ReactNode,
} from "react";
import {
  BoardMemory, BoardMemoryPanel, BoardPersistence,
} from "../blockState";
import {
  TableSubmissions, TableSubmissionLifetime,
} from "../../blocks/table/submissionLifetime";
import { InInfo } from "./context";

export function DetailStateBoundary({
  children,
}: { children: ReactNode }) {
  const standalone = useContext(BoardMemory) !== null;

  return (
    <InInfo.Provider value={true}>
      {standalone
        ? <StandaloneDetailState>{children}</StandaloneDetailState>
        : children}
    </InInfo.Provider>
  );
}

function StandaloneDetailState({
  children,
}: { children: ReactNode }) {
  const parent = useContext(TableSubmissions);
  const [memory] = useState(() => new Map<string, unknown>());

  const [submissions] = useState(() =>
    new TableSubmissionLifetime(
      () => parent?.available() ?? false,
    ),
  );

  useLayoutEffect(() => {
    submissions.activate();
    return () => {
      submissions.dispose();
      memory.clear();
    };
  }, [submissions, memory]);

  return (
    <BoardPersistence.Provider value={null}>
      <BoardMemory.Provider value={memory}>
        <BoardMemoryPanel.Provider value="">
          <TableSubmissions.Provider value={submissions}>
            {children}
          </TableSubmissions.Provider>
        </BoardMemoryPanel.Provider>
      </BoardMemory.Provider>
    </BoardPersistence.Provider>
  );
}
