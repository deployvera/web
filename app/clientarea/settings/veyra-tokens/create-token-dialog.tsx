import { useId, useState, type FormEvent } from "react";
import { TriangleAlert } from "lucide-react";
import type { ApiDeployment } from "../../../api/client";
import { Modal } from "../../../components/confirmation-dialog";
import { usePreferences } from "../../../i18n/context";
import { fill, veyraTokenCopy, type VeyraTokenCopy } from "./copy";
import { TokenErrorText, type TokenError } from "./error-text";
import {
  EXPIRY_OPTIONS, MAX_PROJECTS_PER_TOKEN, NAME_MAX_LENGTH, toggleId, validateCreateForm,
  type CreateForm, type FormIssue,
} from "./model";

const inputClass = "mt-1.5 w-full rounded-xl border border-panel-border bg-panel-bg px-3.5 py-2.5 text-sm text-fg outline-none transition-colors placeholder:text-fg-subtle focus:border-accent/60";

type Projects = { loading: boolean; items: readonly Pick<ApiDeployment, "id" | "name">[] };

const ISSUE_TEXT: Record<FormIssue, keyof VeyraTokenCopy> = {
  name: "issueName", projects: "issueProjects", tooManyProjects: "issueTooMany", expiry: "issueExpiry",
};

function ProjectPicker({ projects, selected, onToggle, c }: {
  projects: Projects; selected: readonly string[]; onToggle: (id: string) => void; c: VeyraTokenCopy;
}) {
  if (projects.loading) return <p className="mt-2 text-xs text-panel-muted">{c.projectsLoading}</p>;
  if (projects.items.length === 0) return <p className="mt-2 text-xs text-panel-muted">{c.projectsEmpty}</p>;
  return (
    <ul className="mt-2 max-h-56 space-y-1 overflow-auto rounded-xl border border-panel-border p-2">
      {projects.items.map((project) => (
        <li key={project.id}>
          <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-fg hover:bg-panel-hover">
            <input type="checkbox" checked={selected.includes(project.id)} onChange={() => onToggle(project.id)} />
            <span className="min-w-0 break-words">{project.name}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}

function ExpiryChoice({ value, onChange, c }: { value: number; onChange: (days: number) => void; c: VeyraTokenCopy }) {
  return (
    <fieldset className="mt-5">
      <legend className="text-xs font-medium text-panel-muted">{c.expiryLegend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {EXPIRY_OPTIONS.map((days) => (
          <label key={days} className="flex cursor-pointer items-center gap-2 rounded-full border border-panel-border px-3.5 py-1.5 text-sm text-fg has-[:checked]:border-accent/60 has-[:focus-visible]:outline has-[:focus-visible]:outline-2">
            <input type="radio" name="veyra-expiry" checked={value === days} onChange={() => onChange(days)} />
            {fill(c.expiryDays, { days })}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function CreateTokenDialog({ form, onChange, projects, error, onSubmit, onClose }: {
  form: CreateForm;
  onChange: (next: CreateForm) => void;
  projects: Projects;
  error: TokenError | null;
  onSubmit: () => void;
  onClose: () => void;
}) {
  const { lang } = usePreferences();
  const c = veyraTokenCopy(lang);
  const warningId = useId();
  const [attempted, setAttempted] = useState(false);
  const issues = attempted ? validateCreateForm(form) : [];

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setAttempted(true);
    if (validateCreateForm(form).length === 0) onSubmit();
  };

  return (
    <Modal title={c.dialogTitle} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <label className="block text-xs font-medium text-panel-muted">
          {c.nameLabel}
          <input
            data-dialog-focus=""
            value={form.name}
            maxLength={NAME_MAX_LENGTH}
            autoComplete="off"
            placeholder={c.namePlaceholder}
            aria-invalid={issues.includes("name")}
            aria-describedby="veyra-name-hint"
            onChange={(event) => onChange({ ...form, name: event.target.value })}
            className={inputClass}
          />
          <span id="veyra-name-hint" className="mt-1 block text-[11px] font-normal">{c.nameHint}</span>
        </label>

        <fieldset className="mt-5">
          <legend className="text-xs font-medium text-panel-muted">{c.projectsLegend}</legend>
          <p className="mt-1 text-[11px] text-panel-muted">{c.projectsHint} ({form.deploymentIds.length}/{MAX_PROJECTS_PER_TOKEN})</p>
          <ProjectPicker projects={projects} selected={form.deploymentIds} c={c}
            onToggle={(id) => onChange({ ...form, deploymentIds: toggleId(form.deploymentIds, id) })} />
        </fieldset>

        <ExpiryChoice value={form.expiresInDays} c={c} onChange={(expiresInDays) => onChange({ ...form, expiresInDays })} />

        <div className="mt-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p id={`${warningId}-label`} className="text-sm text-fg">{c.logsToggle}</p>
            <p id={warningId} className="mt-1 flex items-start gap-1.5 text-xs leading-relaxed text-panel-muted">
              <TriangleAlert size={13} aria-hidden="true" className="mt-0.5 shrink-0 text-warning" />
              <span>{c.logsWarning}</span>
            </p>
          </div>
          <button type="button" role="switch" aria-checked={form.allowLogs} aria-labelledby={`${warningId}-label`}
            aria-describedby={warningId} onClick={() => onChange({ ...form, allowLogs: !form.allowLogs })}
            className="panel-toggle mt-0.5 shrink-0" />
        </div>

        {issues.length > 0 && (
          <ul role="alert" className="mt-5 list-disc space-y-1 pl-5 text-xs text-danger">
            {issues.map((issue) => <li key={issue}>{c[ISSUE_TEXT[issue]]}</li>)}
          </ul>
        )}
        {error && <p role="alert" className="mt-4 text-xs text-danger"><TokenErrorText error={error} /></p>}

        <div className="mt-7 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-full border border-panel-border px-5 py-2.5 text-sm hover:bg-panel-hover">{c.cancel}</button>
          <button type="submit" className="nv-btn nv-btn-primary">{c.submit}</button>
        </div>
      </form>
    </Modal>
  );
}
