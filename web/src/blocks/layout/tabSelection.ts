import { createContext } from "react";

/** Only the containing tab panel can select a sibling tab; no ambient board or host navigation. */
export const TabSelection = createContext<((key: string) => void) | undefined>(undefined);
