// A form in a reply: the user changes the model's prefilled answers and presses Send, which sends one plain message
// (formMessage.ts) as the user. Desktop retains its historical completed form after an acknowledged draft;
// standalone forms complete only after a confirmed send.
// Inside a `::blocks` tag the sent state is saved with the board (sentForm.ts), so it stays sent after a reload.
// Both answers live on the BOARD, keyed by the form's identity — the unsent draft the reader is typing (filed from
// the keystroke) and the sent record (positionally until an update makes the board living). An update that moves the
// form, a reopen of the board, a reload: the form comes back as the reader left it, and a different form wearing the
// vacated position reads nothing of it.
import { useContext, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { BlockActions, SENT_WORDS, type SendResult } from "../../host/actions";
import { RenderCapabilities } from "../../core/renderCapabilities";
import { BlockSlot, BoardMemoryPanel, BoardPersistence, useStoredValue } from "../../core/blockState";
import {
  EMPTY_SUBMISSION,
  FormSubmissionLifetime,
  subscribeNone,
} from "./submissionLifetime";
import { formatWithUnit } from "../../lib/format";
import { TEXT_VALUE, type CheckboxField, type ChoiceField, type FormBlock, type FormField, type FormOption } from "./read";
import { InlineText } from "../../lib/InlineText";
import { answerMessage, canSend, startingValues, startsGroup, type FormValue, type FormValues } from "./formMessage";
import { draftFits, readSent, sentRecord, type SentRecord } from "./sentForm";

export function Form(form: FormBlock) {
  const { send, blockId, sessionScope } = useContext(BlockActions);
  const chain = useContext(BlockSlot);
  const { chatActions, completeDraftedForms } = useContext(RenderCapabilities);
  const submissionLifetime = useContext(FormSubmissionLifetime);
  const persistence = useContext(BoardPersistence);
  const panelScope = useContext(BoardMemoryPanel);
  const schema = JSON.stringify(form);
  const submissionKey =
    submissionLifetime !== null && chain !== null
      ? JSON.stringify([panelScope, chain, schema])
      : null;

  const submission = useSyncExternalStore(
    submissionLifetime?.subscribe ?? subscribeNone,
    () => submissionLifetime !== null && submissionKey !== null
      ? submissionLifetime.getSnapshot(submissionKey)
      : EMPTY_SUBMISSION,
    () => EMPTY_SUBMISSION,
  );
  const [draft, writeDraft] = useStoredValue<FormValues>({
    door: "identity", field: "~v",
    initial: () => startingValues(form),
    revive: (saved) => draftFits(saved, form),
    stored: (value) => value,
  });
  const [storedRecord, setRecord] = useStoredValue<SentRecord | null>({
    path: form.path, door: "always",
    standaloneDurable: true,
    initial: () => null,
    revive: (saved) => (readSent(saved, form) !== null ? (saved as SentRecord) : null),
    stored: (value) => value,
  });
  const record = storedRecord ?? submission.record;
  type Status = SendResult | "pending" | null;
  const [nativeStatus, setStatus] = useState<Status>(null);
  const status = submissionKey === null
    ? nativeStatus
    : submission.status;
  const phase = useRef<Status>(null);
  const lifetime = useRef<object | null>(null);
  const currentRecord = useRef({ record, setRecord });

  // Use the latest committed persistence callback, never a callback
  // captured before an addressed board update.
  useLayoutEffect(() => {
    currentRecord.current = { record, setRecord };
  });

  function report(next: Status) {
    phase.current = next;
    setStatus(next);
  }

  // The submission belongs to this particular mounted form and owner.
  // An acknowledgement from an invalidated scope cannot save into it.
  // This local lifecycle guard is not cross-view delivery deduplication.
  useLayoutEffect(() => {
    const token = {};
    lifetime.current = token;

    if (phase.current === "pending") {
      report("unknown");
    }

    return () => {
      lifetime.current = null;
    };
  }, [blockId, sessionScope, chain, schema, chatActions]);

  const sent = record !== null;
  const answers = record !== null ? readSent(record, form) : null;
  const values = answers ?? draft;
  const locked = sent || status === "pending" || status === "unknown" || status === "sent";
  const heldDraft = status === "drafted" || status === "blocked";
  const ready = chatActions && !locked && !heldDraft && canSend(form, values, sent);

  function onChange(id: string, value: FormValue) {
    if (submissionLifetime !== null && submissionKey !== null) {
      if (
        currentRecord.current.record !== null ||
        !submissionLifetime.edit(submissionKey)
      ) return;

      writeDraft({ ...values, [id]: value });
      return;
    }

    if (
      currentRecord.current.record !== null ||
      phase.current === "pending" ||
      phase.current === "unknown" ||
      phase.current === "sent"
    ) return;

    if (phase.current !== null) report(null);
    writeDraft({ ...values, [id]: value });
  }

  async function onSend() {
    const token = lifetime.current;

    if (!ready || currentRecord.current.record !== null) return;

    // Standalone submissions belong to the board-owned slot.
    // Native submissions retain their original mounted-view guard.
    let boardToken: object | null = null;

    if (submissionLifetime !== null && submissionKey !== null) {
      boardToken = submissionLifetime.begin(submissionKey);
      if (boardToken === null) return;
    } else {
      if (
        token === null ||
        phase.current === "pending" ||
        phase.current === "sent" ||
        phase.current === "unknown" ||
        phase.current === "drafted" ||
        phase.current === "blocked"
      ) return;

      // Lock synchronously before React commits the disabled form.
      report("pending");
    }
    const submitted = sentRecord(values);
    let where: SendResult = "unknown";

    try {
      const answer = await send(answerMessage(form, submitted.values));
      if (
        typeof answer === "string" &&
        Object.prototype.hasOwnProperty.call(SENT_WORDS, answer)
      ) where = answer;
    } catch {
      // A thrown transport call may already have dispatched.
      // Do not convert uncertainty into a retryable failure.
    }

    if (
      submissionLifetime !== null &&
      submissionKey !== null &&
      boardToken !== null
    ) {
      submissionLifetime.finish(
        submissionKey,
        boardToken,
        where,
        submitted,
        persistence !== null && form.path.length > 0
          ? (confirmed) => {
              // The submission lifetime has validated the owner
              // and consumed the token. Persist the original
              // submitted record, even if this form is hidden.
              persistence.edit(form.path, confirmed);
            }
          : undefined,
      );
      return;
    }

    if (lifetime.current !== token) return;

    // A restored historical record outranks this local submission.
    if (currentRecord.current.record !== null) {
      report("sent");
      return;
    }

    // Keep the historical Desktop completion record without forcing a long answer to send.
    // Standalone remains acknowledgement-strict, including when no board slot is available.
    if (where === "sent" || (
      where === "drafted" && completeDraftedForms === true && submissionLifetime === null
    )) {
      currentRecord.current.setRecord(submitted);
    }

    report(where);
  }
  return (
    <form className={sent ? "hb-card hb-form hb-form-sent" : "hb-card hb-form"} aria-disabled={locked}
      onSubmit={(e) => { e.preventDefault(); void onSend(); }}
      onKeyDown={(e) => {
        // Sandboxed pages cannot rely on the browser's implicit
        // form submission. Preserve Enter for single-line text.
        // Textareas, selects, option buttons and IME composition
        // retain their own keyboard behavior.
        const input = e.target;

        if (
          e.defaultPrevented ||
          e.key !== "Enter" ||
          e.nativeEvent.isComposing ||
          e.keyCode === 229 ||
          e.altKey || e.ctrlKey || e.metaKey || e.shiftKey ||
          !(input instanceof HTMLInputElement) ||
          input.type !== "text" ||
          input.form !== e.currentTarget
        ) return;

        e.preventDefault();

        if (!e.repeat) void onSend();
      }}>
      {form.title && <div className="hb-card-title"><InlineText text={form.title} /></div>}
      <fieldset disabled={locked}>
        {form.fields.map((field, i) => (
          <div key={field.id}>
            {startsGroup(form.fields, i) && <div className="hb-form-group"><InlineText text={field.group!} /></div>}
            <FieldView field={field} value={values[field.id]}
              onChange={(v) => onChange(field.id, v)} />
          </div>
        ))}
      </fieldset>
      <div className="hb-form-foot">
        {!chatActions && !sent && <span role="note">Sending unavailable in this view.</span>}
        {sent && <span className="hb-form-done" role="status">✓ Sent</span>}
        {!sent && status !== null && status !== "sent" &&
          <span className="hb-form-note" role="status">
            {status === "pending" ? "Sending…" : SENT_WORDS[status]}
          </span>}
        <button
          type="submit"
          className="hb-pill hb-pill-solid"
          disabled={!ready}
          onClick={(e) => {
            // This is a board action, not a browser form submission.
            // Invoke it before the sandbox can suppress the default
            // submit event. Keyboard activation of a real button
            // reaches the same click handler.
            e.preventDefault();
            void onSend();
          }}
        >{form.submit}</button>
      </div>
    </form>
  );
}

function FieldView({ field, value, onChange }: { field: FormField; value: FormValue | undefined; onChange: (v: FormValue) => void }) {
  if (field.kind === "slider") {
    const at = typeof value === "number" ? value : field.value;
    return (
      <label className="hb-form-field">
        <span className="hb-calc-head">
          <span className="hb-calc-label"><InlineText text={field.label} /></span>
          <span className="hb-calc-value">{formatWithUnit(at, field.unit)}</span>
        </span>
        <input type="range" className="hb-range" min={field.min} max={field.max} step={field.step} value={at}
          onChange={(e) => onChange(Number(e.target.value))} />
        {field.ends && <span className="hb-form-ends"><span>{field.ends[0]}</span><span>{field.ends[1]}</span></span>}
      </label>
    );
  }
  if (field.kind === "text") {
    const text = typeof value === "string" ? value : "";
    const props = { className: "hb-input", value: text, maxLength: TEXT_VALUE, placeholder: field.placeholder };
    return (
      <label className="hb-form-field">
        <span className="hb-form-label"><InlineText text={field.label} /></span>
        {field.multiline
          ? <textarea {...props} rows={3} onChange={(e) => onChange(e.target.value)} />
          : <input type="text" {...props} onChange={(e) => onChange(e.target.value)} />}
      </label>
    );
  }
  if (field.kind === "select") {
    const chosen = field.options.find((o) => o.value === value);
    return (
      <label className="hb-form-field">
        <span className="hb-form-label"><InlineText text={field.label} /></span>
        <select className="hb-input" value={chosen ? chosen.value : ""} onChange={(e) => onChange(e.target.value)}>
          {!chosen && <option value="" disabled>Choose…</option>}
          {field.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        {chosen?.note && <span className="hb-form-note">{chosen.note}</span>}
      </label>
    );
  }
  return <Pills field={field} value={value} onChange={onChange} />;
}

/** Radio and checkbox options as pills, each with its note under its label. A radio tap picks that option; a checkbox
 *  tap ticks or unticks it, keeping the ticked ones in the options' order.
 *  checkbox [Music] tap "Food stops" → [Music, Food stops];  tap "Music" → [] */
function Pills({ field, value, onChange }: { field: ChoiceField | CheckboxField; value: FormValue | undefined; onChange: (v: FormValue) => void }) {
  const isRadio = field.kind === "radio";
  const picked = isRadio ? [String(value ?? "")] : Array.isArray(value) ? value : [];
  function tap(option: FormOption) {
    if (isRadio) return onChange(option.value);
    const ticked = picked.includes(option.value) ? picked.filter((v) => v !== option.value) : [...picked, option.value];
    onChange(field.options.map((o) => o.value).filter((v) => ticked.includes(v)));
  }
  return (
    <div className="hb-form-field" role={isRadio ? "radiogroup" : "group"} aria-label={field.label}>
      <span className="hb-form-label"><InlineText text={field.label} /></span>
      <div className="hb-options">
        {field.options.map((o) => {
          const on = picked.includes(o.value);
          return (
            <button key={o.value} type="button" role={isRadio ? "radio" : "checkbox"} aria-checked={on} onClick={() => tap(o)}
              className={on ? "hb-option hb-option-on" : "hb-option"}>
              {o.label}
              {o.note && <span className="hb-option-note">{o.note}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
