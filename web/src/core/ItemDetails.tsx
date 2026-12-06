import { useRef, useState } from "react";
import { ChartDetail } from "../blocks/chart/ChartDetail";
import type { DetailItem } from "./DetailItems";

/** One value to show beside a reusable details list in the shared item dialog. */
export type ItemDetailValue = { name: string; value: string };

/** A keyboard-accessible trigger for the accepted chart details dialog, with the same list and Ask action. */
export function ItemDetails({
  label,
  kind,
  items,
  values = [],
}: {
  label: string;
  kind: string;
  items?: DetailItem[];
  values?: ItemDetailValue[];
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  if (!items?.length) return null;
  return (
    <>
      <button ref={trigger} type="button" className="hb-item-details-trigger"
        aria-label={`Show details for ${label}`} onClick={() => setOpen(true)}>Details</button>
      {open && <ChartDetail detail={{
        datum: label,
        kind,
        rows: values.map((row) => ({ colour: "var(--hb-chart-1)", ...row })),
        items,
        subjectType: "item",
      }} onClose={() => {
        setOpen(false);
        trigger.current?.focus();
      }} />}
    </>
  );
}
