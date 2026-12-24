// Standalone pages deliberately have no calendar-download capability.
// The build substitutes this component for the native CalendarAdd.
import type { CalendarAddBlock } from "../blocks/calendar_add/read";

export function CalendarAdd(_block: Omit<CalendarAddBlock, "type">) {
  return null;
}
