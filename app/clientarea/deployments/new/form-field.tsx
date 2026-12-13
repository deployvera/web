import { Children, cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from "react";

export const inputClass =
  "w-full rounded-xl border border-panel-border bg-panel-bg px-4 py-2.5 text-sm text-fg outline-none transition-colors placeholder:text-fg-subtle focus:border-accent/60";

const CONTROLS = new Set(["input", "select", "textarea"]);

/** Ties the label to the first plain control that has no id or aria-label of its own. */
function withControlId(children: ReactNode, id: string): ReactNode {
  let assigned = false;
  return Children.map(children, (child) => {
    if (assigned || !isValidElement(child) || typeof child.type !== "string" || !CONTROLS.has(child.type)) return child;
    const props = (child as ReactElement<Record<string, unknown>>).props;
    if (props.id || props["aria-label"]) return child;
    assigned = true;
    return cloneElement(child as ReactElement<{ id: string }>, { id });
  });
}

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-panel-muted">{label}</label>
      <div className="mt-2">{withControlId(children, id)}</div>
      {error ? (
        <p className="mt-1.5 text-xs text-danger">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-fg-subtle">{hint}</p>
      ) : null}
    </div>
  );
}
